import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { ownerProfiles } from '../db/schema.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  owner?: typeof ownerProfiles.$inferSelect;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token.' });
    return;
  }

  try {
    req.user = await adminAuth.verifyIdToken(token);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session.' });
  }
};

export const requireOwner = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.user?.uid) {
    res.status(401).json({ error: 'Unauthorized: Sign in required.' });
    return;
  }

  try {
    const rows = await db
      .select()
      .from(ownerProfiles)
      .where(eq(ownerProfiles.authUserId, req.user.uid))
      .limit(1);

    const owner = rows[0];
    if (!owner || owner.role !== 'owner') {
      res.status(403).json({
        error: 'Forbidden: This account is not authorized to access venue administration.',
      });
      return;
    }

    req.owner = owner;
    next();
  } catch (error) {
    console.error('Owner verification query failed:', error);
    res.status(500).json({ error: 'Unable to verify authorization right now.' });
  }
};
