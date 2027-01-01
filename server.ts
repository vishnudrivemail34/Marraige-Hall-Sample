import express from 'express';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { asc, desc, eq } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import {
  blockedDates,
  bookings,
  enquiries,
  eventCategories,
  facilities,
  faqs,
  galleryImages,
  ownerProfiles,
  testimonials,
  uploadedAssets,
  websiteSettings,
  whyChooseUs,
} from './src/db/schema.ts';
import {
  blockDateTransactional,
  claimInitialOwner,
  createBookingTransactional,
  createPublicEnquiry,
  getAssetById,
  getDashboardSummary,
  getOwnerStatusForUser,
  getPublicSiteData,
  listAllEnquiries,
  updateBookingTransactional,
} from './src/db/queries.ts';
import { requireAuth, requireOwner, type AuthRequest } from './src/middleware/auth.ts';
import {
  adminEnquiryUpdateSchema,
  blockedDateSchema,
  bookingCreateSchema,
  bookingUpdateSchema,
  detectImageMime,
  escapeCsvCell,
  eventCategorySchema,
  facilitySchema,
  faqSchema,
  galleryImageSchema,
  publicEnquirySchema,
  settingsUpdateSchema,
  testimonialSchema,
  whyChooseSchema,
} from './src/lib/validation.ts';

dotenv.config();

const app = express();
app.set('trust proxy', 1);

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '1mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const parsePositiveId = (raw: string | undefined): number | null => {
  if (!raw || !/^\d+$/.test(raw)) return null;
  const num = Number(raw);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
};

// Lightweight in-memory rate limit for public enquiry submission
const enquiryRateMap = new Map<string, { count: number; resetAt: number }>();
const checkEnquiryRateLimit = (ip: string): boolean => {
  const now = Date.now();
  const entry = enquiryRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    enquiryRateMap.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 12) return false;
  entry.count += 1;
  return true;
};

const sendRouteError = (res: express.Response, error: unknown, fallback: string) => {
  const statusCode =
    (error as { statusCode?: number })?.statusCode &&
    Number.isInteger((error as { statusCode?: number }).statusCode)
      ? (error as { statusCode: number }).statusCode
      : 500;
  const message =
    statusCode < 500 && error instanceof Error ? error.message : fallback;
  if (statusCode >= 500) console.error(fallback, error);
  res.status(statusCode).json({ error: message });
};

// ---------------------------------------------------------------------------
// PUBLIC ROUTES (No PII exposed)
// ---------------------------------------------------------------------------

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/public/site-data', async (_req, res) => {
  try {
    const data = await getPublicSiteData();
    res.json(data);
  } catch (error) {
    sendRouteError(res, error, 'Unable to load venue information.');
  }
});

app.post('/api/public/enquiries', async (req, res) => {
  try {
    const clientIp = req.ip || 'unknown';
    if (!checkEnquiryRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many enquiry requests from this connection. Please wait a few minutes and try again.',
      });
      return;
    }

    const parsed = publicEnquirySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Please check the enquiry details and try again.',
        issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      });
      return;
    }

    const created = await createPublicEnquiry(parsed.data);
    res.status(201).json({ enquiry: created });
  } catch (error) {
    sendRouteError(res, error, 'Failed to submit your enquiry. Please try again.');
  }
});

app.get('/api/assets/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      res.status(400).send('Invalid asset ID');
      return;
    }
    const asset = await getAssetById(id);
    if (!asset) {
      res.status(404).send('Asset not found');
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(asset.mimeType)) {
      res.status(400).send('Unsupported asset format');
      return;
    }
    const buffer = Buffer.from(asset.dataBase64, 'base64');
    res.setHeader('Content-Type', asset.mimeType);
    res.setHeader('Content-Length', String(buffer.length));
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(buffer);
  } catch (error) {
    sendRouteError(res, error, 'Failed to load image.');
  }
});

// ---------------------------------------------------------------------------
// OWNER AUTH & BOOTSTRAP ROUTES
// ---------------------------------------------------------------------------

app.get('/api/admin/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = (req.user!.email || '').toLowerCase();
    const status = await getOwnerStatusForUser(uid);
    const configuredOwnerEmail = (process.env['OWNER_EMAIL'] || '').trim().toLowerCase();

    const canClaim =
      !status.hasOwner && (!configuredOwnerEmail || configuredOwnerEmail === email);

    res.json({
      hasOwner: status.hasOwner,
      isOwner: status.isOwner,
      canClaim,
      requiresEmailMatch: Boolean(configuredOwnerEmail) && !status.hasOwner,
      userEmail: email,
      owner: status.owner,
    });
  } catch (error) {
    sendRouteError(res, error, 'Failed to verify owner account.');
  }
});

app.post('/api/admin/claim', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = (req.user!.email || '').toLowerCase();
    const displayName = req.user!.name || 'Venue Owner';

    if (!email) {
      res.status(400).json({ error: 'Your Google account must provide an email address.' });
      return;
    }

    const configuredOwnerEmail = (process.env['OWNER_EMAIL'] || '').trim().toLowerCase();
    if (configuredOwnerEmail && configuredOwnerEmail !== email) {
      res.status(403).json({
        error: 'This account does not match the configured venue owner email.',
      });
      return;
    }

    const result = await claimInitialOwner(uid, email, displayName);
    res.status(result.alreadyOwned ? 200 : 201).json({
      owner: {
        id: result.owner.id,
        email: result.owner.email,
        displayName: result.owner.displayName,
        role: result.owner.role,
        createdAt: result.owner.createdAt,
      },
    });
  } catch (error) {
    sendRouteError(res, error, 'Unable to register owner access.');
  }
});

// ---------------------------------------------------------------------------
// PROTECTED OWNER ADMIN ROUTES
// ---------------------------------------------------------------------------

const admin = express.Router();
admin.use(requireAuth, requireOwner);

admin.get('/dashboard', async (_req, res) => {
  try {
    const summary = await getDashboardSummary();
    res.json(summary);
  } catch (error) {
    sendRouteError(res, error, 'Failed to load dashboard metrics.');
  }
});

// Enquiries CRUD + Export
admin.get('/enquiries', async (req, res) => {
  try {
    const rows = await listAllEnquiries({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      eventType: typeof req.query.eventType === 'string' ? req.query.eventType : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      date: typeof req.query.date === 'string' ? req.query.date : undefined,
    });
    res.json({ enquiries: rows });
  } catch (error) {
    sendRouteError(res, error, 'Failed to fetch enquiries.');
  }
});

admin.get('/enquiries/export', async (req, res) => {
  try {
    const rows = await listAllEnquiries({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      eventType: typeof req.query.eventType === 'string' ? req.query.eventType : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      date: typeof req.query.date === 'string' ? req.query.date : undefined,
    });

    const header = [
      'ID',
      'Full Name',
      'Mobile',
      'WhatsApp',
      'Event Type',
      'Event Date',
      'Guest Count',
      'Requirements',
      'Status',
      'Submitted At',
    ];
    const csvLines = [
      header.map(escapeCsvCell).join(','),
      ...rows.map((r) =>
        [
          r.id,
          r.fullName,
          r.mobile,
          r.whatsapp,
          r.eventType,
          r.eventDate,
          r.guestCount,
          r.requirements,
          r.status,
          new Date(r.createdAt).toISOString(),
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="sri-lakshmi-mahal-enquiries.csv"');
    res.send(csvLines.join('\n'));
  } catch (error) {
    sendRouteError(res, error, 'Failed to export enquiries CSV.');
  }
});

admin.patch('/enquiries/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid enquiry ID.' });
      return;
    }
    const parsed = adminEnquiryUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid enquiry data.' });
      return;
    }
    const [updated] = await db
      .update(enquiries)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(enquiries.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ enquiry: updated });
  } catch (error) {
    sendRouteError(res, error, 'Failed to update enquiry.');
  }
});

admin.delete('/enquiries/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid enquiry ID.' });
      return;
    }
    const [deleted] = await db.delete(enquiries).where(eq(enquiries.id, id)).returning();
    if (!deleted) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ deletedId: id });
  } catch (error) {
    sendRouteError(res, error, 'Failed to delete enquiry.');
  }
});

// Bookings CRUD + Double-booking protection
admin.get('/bookings', async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(bookings)
      .orderBy(desc(bookings.eventDate), desc(bookings.id));
    res.json({ bookings: rows });
  } catch (error) {
    sendRouteError(res, error, 'Failed to fetch bookings.');
  }
});

admin.post('/bookings', async (req, res) => {
  try {
    const parsed = bookingCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid booking data.' });
      return;
    }
    const created = await createBookingTransactional(parsed.data);
    res.status(201).json({ booking: created });
  } catch (error) {
    sendRouteError(res, error, 'Failed to create booking.');
  }
});

admin.patch('/bookings/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid booking ID.' });
      return;
    }
    const parsed = bookingUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid booking update.' });
      return;
    }
    const updated = await updateBookingTransactional(id, parsed.data);
    res.json({ booking: updated });
  } catch (error) {
    sendRouteError(res, error, 'Failed to update booking.');
  }
});

admin.delete('/bookings/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid booking ID.' });
      return;
    }
    const [deleted] = await db.delete(bookings).where(eq(bookings.id, id)).returning();
    if (!deleted) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    res.json({ deletedId: id });
  } catch (error) {
    sendRouteError(res, error, 'Failed to delete booking.');
  }
});

// Availability Calendar & Blocked Dates
admin.get('/calendar', async (req, res) => {
  try {
    const rawMonth = typeof req.query.month === 'string' ? req.query.month : '';
    const month = /^\d{4}-\d{2}$/.test(rawMonth)
      ? rawMonth
      : new Date().toISOString().slice(0, 7);

    const [allBookings, allEnquiries, allBlocked] = await Promise.all([
      db.select().from(bookings).orderBy(asc(bookings.eventDate)),
      db.select().from(enquiries).orderBy(asc(enquiries.eventDate)),
      db.select().from(blockedDates).orderBy(asc(blockedDates.blockedDate)),
    ]);

    res.json({
      month,
      bookings: allBookings.filter((b) => b.eventDate.startsWith(month)),
      enquiries: allEnquiries.filter(
        (e) => e.eventDate.startsWith(month) && e.status !== 'cancelled'
      ),
      blockedDates: allBlocked.filter((d) => d.blockedDate.startsWith(month)),
    });
  } catch (error) {
    sendRouteError(res, error, 'Failed to load availability calendar.');
  }
});

admin.post('/blocked-dates', async (req, res) => {
  try {
    const parsed = blockedDateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid date payload.' });
      return;
    }
    const created = await blockDateTransactional(parsed.data.blockedDate, parsed.data.reason);
    res.status(201).json({ blockedDate: created });
  } catch (error) {
    sendRouteError(res, error, 'Failed to block date.');
  }
});

admin.delete('/blocked-dates/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid blocked date ID.' });
      return;
    }
    const [deleted] = await db
      .delete(blockedDates)
      .where(eq(blockedDates.id, id))
      .returning();
    if (!deleted) {
      res.status(404).json({ error: 'Blocked date not found.' });
      return;
    }
    res.json({ deletedId: id });
  } catch (error) {
    sendRouteError(res, error, 'Failed to unblock date.');
  }
});

// Gallery Upload & Management
admin.get('/gallery', async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(galleryImages)
      .orderBy(desc(galleryImages.createdAt), desc(galleryImages.id));
    res.json({ galleryImages: rows });
  } catch (error) {
    sendRouteError(res, error, 'Failed to load gallery.');
  }
});

admin.post('/gallery/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'Please select an image file (JPG, PNG, or WebP).' });
      return;
    }
    const detectedMime = detectImageMime(req.file.buffer);
    if (!detectedMime) {
      res.status(400).json({ error: 'Only valid JPG, PNG, or WebP images are permitted.' });
      return;
    }
    const safeName = path.basename(req.file.originalname || 'venue-photo').slice(0, 120);
    const [asset] = await db
      .insert(uploadedAssets)
      .values({
        originalName: safeName,
        mimeType: detectedMime,
        sizeBytes: req.file.size,
        dataBase64: req.file.buffer.toString('base64'),
      })
      .returning({ id: uploadedAssets.id, mimeType: uploadedAssets.mimeType });

    const imageUrl = `/api/assets/${asset.id}`;
    res.status(201).json({ assetId: asset.id, imageUrl, mimeType: asset.mimeType });
  } catch (error) {
    sendRouteError(res, error, 'Failed to upload image.');
  }
});

admin.post('/gallery', async (req, res) => {
  try {
    const parsed = galleryImageSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid gallery item.' });
      return;
    }
    const [created] = await db.insert(galleryImages).values(parsed.data).returning();
    res.status(201).json({ galleryImage: created });
  } catch (error) {
    sendRouteError(res, error, 'Failed to add gallery photo.');
  }
});

admin.patch('/gallery/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid gallery ID.' });
      return;
    }
    const parsed = galleryImageSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid gallery update.' });
      return;
    }
    const [updated] = await db
      .update(galleryImages)
      .set(parsed.data)
      .where(eq(galleryImages.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Gallery photo not found.' });
      return;
    }
    res.json({ galleryImage: updated });
  } catch (error) {
    sendRouteError(res, error, 'Failed to update gallery photo.');
  }
});

admin.delete('/gallery/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid gallery ID.' });
      return;
    }
    const [deleted] = await db
      .delete(galleryImages)
      .where(eq(galleryImages.id, id))
      .returning();
    if (!deleted) {
      res.status(404).json({ error: 'Gallery photo not found.' });
      return;
    }
    // Clean up backing uploaded asset row if it was uploaded directly
    const assetMatch = /^\/api\/assets\/(\d+)$/.exec(deleted.imageUrl);
    if (assetMatch) {
      await db.delete(uploadedAssets).where(eq(uploadedAssets.id, Number(assetMatch[1])));
    }
    res.json({ deletedId: id });
  } catch (error) {
    sendRouteError(res, error, 'Failed to delete gallery photo.');
  }
});

// Website Content Management Routes
admin.get('/content', async (_req, res) => {
  try {
    const [
      settingsRows,
      facilityRows,
      eventRows,
      testimonialRows,
      faqRows,
      whyRows,
      ownerRows,
    ] = await Promise.all([
      db.select().from(websiteSettings).orderBy(asc(websiteSettings.id)).limit(1),
      db.select().from(facilities).orderBy(asc(facilities.displayOrder), asc(facilities.id)),
      db.select().from(eventCategories).orderBy(asc(eventCategories.displayOrder), asc(eventCategories.id)),
      db.select().from(testimonials).orderBy(desc(testimonials.createdAt), desc(testimonials.id)),
      db.select().from(faqs).orderBy(asc(faqs.displayOrder), asc(faqs.id)),
      db.select().from(whyChooseUs).orderBy(asc(whyChooseUs.displayOrder), asc(whyChooseUs.id)),
      db.select({ id: ownerProfiles.id, email: ownerProfiles.email, displayName: ownerProfiles.displayName, role: ownerProfiles.role, createdAt: ownerProfiles.createdAt }).from(ownerProfiles).limit(1),
    ]);
    res.json({
      settings: settingsRows[0] ?? null,
      facilities: facilityRows,
      eventCategories: eventRows,
      testimonials: testimonialRows,
      faqs: faqRows,
      whyChooseUs: whyRows,
      owner: ownerRows[0] ?? null,
    });
  } catch (error) {
    sendRouteError(res, error, 'Failed to load website content.');
  }
});

admin.put('/settings', async (req, res) => {
  try {
    const parsed = settingsUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid settings payload.' });
      return;
    }
    const existing = await db.select({ id: websiteSettings.id }).from(websiteSettings).limit(1);
    if (existing.length > 0) {
      const [updated] = await db
        .update(websiteSettings)
        .set({ ...parsed.data, updatedAt: new Date() })
        .where(eq(websiteSettings.id, existing[0].id))
        .returning();
      res.json({ settings: updated });
    } else {
      const [created] = await db.insert(websiteSettings).values(parsed.data).returning();
      res.json({ settings: created });
    }
  } catch (error) {
    sendRouteError(res, error, 'Failed to save website settings.');
  }
});

// Facilities CRUD
admin.post('/facilities', async (req, res) => {
  try {
    const parsed = facilitySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid facility data.' });
      return;
    }
    const [created] = await db.insert(facilities).values(parsed.data).returning();
    res.status(201).json({ facility: created });
  } catch (error) {
    sendRouteError(res, error, 'Failed to add facility.');
  }
});

admin.patch('/facilities/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return void res.status(400).json({ error: 'Invalid facility ID.' });
    const parsed = facilitySchema.partial().safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid facility update.' });
    const [updated] = await db.update(facilities).set(parsed.data).where(eq(facilities.id, id)).returning();
    if (!updated) return void res.status(404).json({ error: 'Facility not found.' });
    res.json({ facility: updated });
  } catch (error) {
    sendRouteError(res, error, 'Failed to update facility.');
  }
});

admin.delete('/facilities/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return void res.status(400).json({ error: 'Invalid facility ID.' });
    const [deleted] = await db.delete(facilities).where(eq(facilities.id, id)).returning();
    if (!deleted) return void res.status(404).json({ error: 'Facility not found.' });
    res.json({ deletedId: id });
  } catch (error) {
    sendRouteError(res, error, 'Failed to delete facility.');
  }
});

// Event Categories CRUD
admin.post('/events', async (req, res) => {
  try {
    const parsed = eventCategorySchema.safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid event data.' });
    const [created] = await db.insert(eventCategories).values(parsed.data).returning();
    res.status(201).json({ eventCategory: created });
  } catch (error) {
    sendRouteError(res, error, 'Failed to add event category.');
  }
});

admin.patch('/events/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return void res.status(400).json({ error: 'Invalid event ID.' });
    const parsed = eventCategorySchema.partial().safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid event update.' });
    const [updated] = await db.update(eventCategories).set(parsed.data).where(eq(eventCategories.id, id)).returning();
    if (!updated) return void res.status(404).json({ error: 'Event category not found.' });
    res.json({ eventCategory: updated });
  } catch (error) {
    sendRouteError(res, error, 'Failed to update event category.');
  }
});

admin.delete('/events/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return void res.status(400).json({ error: 'Invalid event ID.' });
    const [deleted] = await db.delete(eventCategories).where(eq(eventCategories.id, id)).returning();
    if (!deleted) return void res.status(404).json({ error: 'Event category not found.' });
    res.json({ deletedId: id });
  } catch (error) {
    sendRouteError(res, error, 'Failed to delete event category.');
  }
});

// Testimonials CRUD
admin.post('/testimonials', async (req, res) => {
  try {
    const parsed = testimonialSchema.safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid testimonial.' });
    const [created] = await db.insert(testimonials).values(parsed.data).returning();
    res.status(201).json({ testimonial: created });
  } catch (error) {
    sendRouteError(res, error, 'Failed to add testimonial.');
  }
});

admin.patch('/testimonials/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return void res.status(400).json({ error: 'Invalid testimonial ID.' });
    const parsed = testimonialSchema.partial().safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update.' });
    const [updated] = await db.update(testimonials).set(parsed.data).where(eq(testimonials.id, id)).returning();
    if (!updated) return void res.status(404).json({ error: 'Testimonial not found.' });
    res.json({ testimonial: updated });
  } catch (error) {
    sendRouteError(res, error, 'Failed to update testimonial.');
  }
});

admin.delete('/testimonials/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return void res.status(400).json({ error: 'Invalid testimonial ID.' });
    const [deleted] = await db.delete(testimonials).where(eq(testimonials.id, id)).returning();
    if (!deleted) return void res.status(404).json({ error: 'Testimonial not found.' });
    res.json({ deletedId: id });
  } catch (error) {
    sendRouteError(res, error, 'Failed to delete testimonial.');
  }
});

// FAQs CRUD
admin.post('/faqs', async (req, res) => {
  try {
    const parsed = faqSchema.safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid FAQ.' });
    const [created] = await db.insert(faqs).values(parsed.data).returning();
    res.status(201).json({ faq: created });
  } catch (error) {
    sendRouteError(res, error, 'Failed to add FAQ.');
  }
});

admin.patch('/faqs/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return void res.status(400).json({ error: 'Invalid FAQ ID.' });
    const parsed = faqSchema.partial().safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid FAQ update.' });
    const [updated] = await db.update(faqs).set(parsed.data).where(eq(faqs.id, id)).returning();
    if (!updated) return void res.status(404).json({ error: 'FAQ not found.' });
    res.json({ faq: updated });
  } catch (error) {
    sendRouteError(res, error, 'Failed to update FAQ.');
  }
});

admin.delete('/faqs/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return void res.status(400).json({ error: 'Invalid FAQ ID.' });
    const [deleted] = await db.delete(faqs).where(eq(faqs.id, id)).returning();
    if (!deleted) return void res.status(404).json({ error: 'FAQ not found.' });
    res.json({ deletedId: id });
  } catch (error) {
    sendRouteError(res, error, 'Failed to delete FAQ.');
  }
});

// Why Choose Us CRUD
admin.post('/why-choose', async (req, res) => {
  try {
    const parsed = whyChooseSchema.safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid item.' });
    const [created] = await db.insert(whyChooseUs).values(parsed.data).returning();
    res.status(201).json({ item: created });
  } catch (error) {
    sendRouteError(res, error, 'Failed to add feature.');
  }
});

admin.patch('/why-choose/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return void res.status(400).json({ error: 'Invalid ID.' });
    const parsed = whyChooseSchema.partial().safeParse(req.body);
    if (!parsed.success) return void res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update.' });
    const [updated] = await db.update(whyChooseUs).set(parsed.data).where(eq(whyChooseUs.id, id)).returning();
    if (!updated) return void res.status(404).json({ error: 'Feature not found.' });
    res.json({ item: updated });
  } catch (error) {
    sendRouteError(res, error, 'Failed to update feature.');
  }
});

admin.delete('/why-choose/:id', async (req, res) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) return void res.status(400).json({ error: 'Invalid ID.' });
    const [deleted] = await db.delete(whyChooseUs).where(eq(whyChooseUs.id, id)).returning();
    if (!deleted) return void res.status(404).json({ error: 'Feature not found.' });
    res.json({ deletedId: id });
  } catch (error) {
    sendRouteError(res, error, 'Failed to delete feature.');
  }
});

app.use('/api/admin', admin);

// Handle multer size errors gracefully
app.use((err: Error & { code?: string }, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    res.status(400).json({ error: 'Uploaded image must be smaller than 5 MB.' });
    return;
  }
  next(err);
});

const PORT = Number(process.env['PORT'] || 3000);

async function startServer() {
  if (process.env['NODE_ENV'] !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sri Lakshmi Mahal server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
