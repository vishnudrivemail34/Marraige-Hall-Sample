import { and, asc, desc, eq, gte, sql } from 'drizzle-orm';
import { db } from './index.ts';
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
} from './schema.ts';

const dbWrap = async <T>(label: string, fn: () => Promise<T>): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    console.error(`Database error during ${label}:`, error);
    const pgCode =
      (error as { code?: string; cause?: { code?: string } })?.code ||
      (error as { code?: string; cause?: { code?: string } })?.cause?.code;
    if (pgCode === '23505') {
      const conflictErr = new Error('A confirmed booking or record already exists for this date.');
      (conflictErr as Error & { statusCode?: number }).statusCode = 409;
      throw conflictErr;
    }
    throw new Error('Database operation failed. Please try again later.', { cause: error });
  }
};

export async function getPublicSiteData() {
  return dbWrap('getPublicSiteData', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const [
      settingsRows,
      facilityRows,
      eventRows,
      galleryRows,
      testimonialRows,
      faqRows,
      whyRows,
      confirmedDateRows,
      blockedRows,
    ] = await Promise.all([
      db.select().from(websiteSettings).orderBy(asc(websiteSettings.id)).limit(1),
      db
        .select()
        .from(facilities)
        .where(eq(facilities.isActive, true))
        .orderBy(asc(facilities.displayOrder), asc(facilities.id)),
      db
        .select()
        .from(eventCategories)
        .where(eq(eventCategories.isActive, true))
        .orderBy(asc(eventCategories.displayOrder), asc(eventCategories.id)),
      db
        .select()
        .from(galleryImages)
        .where(eq(galleryImages.isPublished, true))
        .orderBy(desc(galleryImages.createdAt), desc(galleryImages.id)),
      db
        .select()
        .from(testimonials)
        .where(eq(testimonials.isPublished, true))
        .orderBy(desc(testimonials.createdAt), desc(testimonials.id)),
      db
        .select()
        .from(faqs)
        .where(eq(faqs.isPublished, true))
        .orderBy(asc(faqs.displayOrder), asc(faqs.id)),
      db
        .select()
        .from(whyChooseUs)
        .where(eq(whyChooseUs.isActive, true))
        .orderBy(asc(whyChooseUs.displayOrder), asc(whyChooseUs.id)),
      db
        .select({ date: bookings.eventDate })
        .from(bookings)
        .where(and(eq(bookings.bookingStatus, 'confirmed'), gte(bookings.eventDate, today))),
      db
        .select({ date: blockedDates.blockedDate })
        .from(blockedDates)
        .where(gte(blockedDates.blockedDate, today)),
    ]);

    const unavailableSet = new Set<string>();
    for (const r of confirmedDateRows) unavailableSet.add(r.date);
    for (const r of blockedRows) unavailableSet.add(r.date);

    return {
      settings: settingsRows[0] ?? null,
      facilities: facilityRows,
      eventCategories: eventRows,
      galleryImages: galleryRows,
      testimonials: testimonialRows,
      faqs: faqRows,
      whyChooseUs: whyRows,
      unavailableDates: Array.from(unavailableSet).sort(),
    };
  });
}

export async function getAssetById(id: number) {
  return dbWrap('getAssetById', async () => {
    const rows = await db
      .select()
      .from(uploadedAssets)
      .where(eq(uploadedAssets.id, id))
      .limit(1);
    return rows[0] ?? null;
  });
}

export async function getOwnerStatusForUser(uid: string) {
  return dbWrap('getOwnerStatusForUser', async () => {
    const existingOwners = await db.select().from(ownerProfiles).limit(2);
    const hasOwner = existingOwners.length > 0;
    const matched = existingOwners.find((o) => o.authUserId === uid) ?? null;
    return {
      hasOwner,
      isOwner: Boolean(matched),
      owner: matched
        ? {
            id: matched.id,
            email: matched.email,
            displayName: matched.displayName,
            role: matched.role,
            createdAt: matched.createdAt,
          }
        : null,
    };
  });
}

export async function claimInitialOwner(uid: string, email: string, displayName: string) {
  return dbWrap('claimInitialOwner', async () => {
    return db.transaction(async (tx) => {
      const existing = await tx.select().from(ownerProfiles).limit(1);
      if (existing.length > 0) {
        if (existing[0].authUserId === uid) {
          return { owner: existing[0], alreadyOwned: true };
        }
        const err = new Error('An owner account has already been configured for this venue.');
        (err as Error & { statusCode?: number }).statusCode = 403;
        throw err;
      }

      const [inserted] = await tx
        .insert(ownerProfiles)
        .values({
          authUserId: uid,
          email: email.toLowerCase(),
          displayName: displayName || 'Venue Owner',
          role: 'owner',
        })
        .returning();

      return { owner: inserted, alreadyOwned: false };
    });
  });
}

export async function createPublicEnquiry(input: {
  fullName: string;
  mobile: string;
  whatsapp: string;
  eventType: string;
  eventDate: string;
  guestCount: number;
  requirements: string;
}) {
  return dbWrap('createPublicEnquiry', async () => {
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
    const duplicate = await db
      .select({ id: enquiries.id })
      .from(enquiries)
      .where(
        and(
          eq(enquiries.mobile, input.mobile),
          eq(enquiries.eventDate, input.eventDate),
          eq(enquiries.eventType, input.eventType),
          gte(enquiries.createdAt, fiveMinAgo)
        )
      )
      .limit(1);

    if (duplicate.length > 0) {
      const err = new Error(
        'We have already received an enquiry with the same mobile number, date, and event type a moment ago. Our team will reach out shortly.'
      );
      (err as Error & { statusCode?: number }).statusCode = 409;
      throw err;
    }

    const [created] = await db
      .insert(enquiries)
      .values({
        fullName: input.fullName,
        mobile: input.mobile,
        whatsapp: input.whatsapp,
        eventType: input.eventType,
        eventDate: input.eventDate,
        guestCount: input.guestCount,
        requirements: input.requirements,
        status: 'new',
      })
      .returning({
        id: enquiries.id,
        fullName: enquiries.fullName,
        eventType: enquiries.eventType,
        eventDate: enquiries.eventDate,
        guestCount: enquiries.guestCount,
      });

    return created;
  });
}

export async function getDashboardSummary() {
  return dbWrap('getDashboardSummary', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const [allEnquiries, allBookings] = await Promise.all([
      db.select().from(enquiries).orderBy(desc(enquiries.createdAt), desc(enquiries.id)),
      db.select().from(bookings).orderBy(asc(bookings.eventDate), desc(bookings.id)),
    ]);

    const newEnquiries = allEnquiries.filter((e) => e.status === 'new').length;
    const contactedEnquiries = allEnquiries.filter((e) => e.status === 'contacted').length;
    const confirmedBookings = allBookings.filter((b) => b.bookingStatus === 'confirmed').length;
    const cancelledBookings = allBookings.filter((b) => b.bookingStatus === 'cancelled').length;
    const upcomingBookings = allBookings.filter(
      (b) => b.bookingStatus === 'confirmed' && b.eventDate >= today
    );

    let totalContractValue = 0;
    let totalAdvanceReceived = 0;
    let totalRemainingBalance = 0;
    for (const b of allBookings) {
      if (b.bookingStatus !== 'cancelled') {
        totalContractValue += Number(b.amount || 0);
        totalAdvanceReceived += Number(b.advanceAmount || 0);
        totalRemainingBalance += Number(b.remainingAmount || 0);
      }
    }

    // Build last 6 months trend buckets from real DB timestamps
    const monthBuckets = new Map<string, { month: string; enquiries: number; bookings: number }>();
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      monthBuckets.set(key, { month: label, enquiries: 0, bookings: 0 });
    }

    for (const e of allEnquiries) {
      const key = new Date(e.createdAt).toISOString().slice(0, 7);
      const bucket = monthBuckets.get(key);
      if (bucket) bucket.enquiries += 1;
    }

    for (const b of allBookings) {
      const key = b.eventDate.slice(0, 7);
      const bucket = monthBuckets.get(key);
      if (bucket && b.bookingStatus !== 'cancelled') bucket.bookings += 1;
    }

    const eventMap = new Map<string, number>();
    for (const e of allEnquiries) {
      eventMap.set(e.eventType, (eventMap.get(e.eventType) ?? 0) + 1);
    }

    return {
      metrics: {
        totalEnquiries: allEnquiries.length,
        newEnquiries,
        contactedEnquiries,
        confirmedBookings,
        cancelledBookings,
        upcomingEvents: upcomingBookings.length,
        totalContractValue,
        totalAdvanceReceived,
        totalRemainingBalance,
      },
      monthlyTrends: Array.from(monthBuckets.values()),
      eventTypeBreakdown: Array.from(eventMap.entries())
        .map(([eventType, count]) => ({ eventType, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6),
      recentEnquiries: allEnquiries.slice(0, 6),
      upcomingBookings: upcomingBookings.slice(0, 6),
    };
  });
}

export async function listAllEnquiries(filters: {
  search?: string;
  eventType?: string;
  status?: string;
  date?: string;
}) {
  return dbWrap('listAllEnquiries', async () => {
    const rows = await db
      .select()
      .from(enquiries)
      .orderBy(desc(enquiries.createdAt), desc(enquiries.id));

    return rows.filter((row) => {
      if (filters.status && filters.status !== 'all' && row.status !== filters.status) {
        return false;
      }
      if (filters.eventType && filters.eventType !== 'all' && row.eventType !== filters.eventType) {
        return false;
      }
      if (filters.date && row.eventDate !== filters.date) {
        return false;
      }
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match =
          row.fullName.toLowerCase().includes(q) ||
          row.mobile.toLowerCase().includes(q) ||
          row.whatsapp.toLowerCase().includes(q) ||
          row.eventType.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  });
}

export async function createBookingTransactional(input: {
  enquiryId?: number | null;
  customerName: string;
  mobile: string;
  eventType: string;
  eventDate: string;
  guestCount: number;
  amount: number;
  advanceAmount: number;
  paymentStatus: 'pending' | 'partial' | 'paid' | 'refunded';
  bookingStatus: 'confirmed' | 'cancelled' | 'completed';
  notes: string;
}) {
  return dbWrap('createBookingTransactional', async () => {
    return db.transaction(async (tx) => {
      if (input.bookingStatus === 'confirmed') {
        const blocked = await tx
          .select()
          .from(blockedDates)
          .where(eq(blockedDates.blockedDate, input.eventDate))
          .limit(1);

        if (blocked.length > 0) {
          const err = new Error(
            `Cannot confirm booking: ${input.eventDate} is currently blocked (${blocked[0].reason}).`
          );
          (err as Error & { statusCode?: number }).statusCode = 409;
          throw err;
        }

        const existingBooking = await tx
          .select({ id: bookings.id, customerName: bookings.customerName })
          .from(bookings)
          .where(
            and(
              eq(bookings.eventDate, input.eventDate),
              eq(bookings.bookingStatus, 'confirmed')
            )
          )
          .limit(1);

        if (existingBooking.length > 0) {
          const err = new Error(
            `Double booking prevented: ${input.eventDate} already has a confirmed booking.`
          );
          (err as Error & { statusCode?: number }).statusCode = 409;
          throw err;
        }
      }

      const remaining = Math.max(0, Number(input.amount) - Number(input.advanceAmount));
      const [created] = await tx
        .insert(bookings)
        .values({
          enquiryId: input.enquiryId ?? null,
          customerName: input.customerName,
          mobile: input.mobile,
          eventType: input.eventType,
          eventDate: input.eventDate,
          guestCount: input.guestCount,
          amount: input.amount.toFixed(2),
          advanceAmount: input.advanceAmount.toFixed(2),
          remainingAmount: remaining.toFixed(2),
          paymentStatus: input.paymentStatus,
          bookingStatus: input.bookingStatus,
          notes: input.notes,
          updatedAt: new Date(),
        })
        .returning();

      if (input.enquiryId) {
        const nextStatus = input.bookingStatus === 'cancelled' ? 'cancelled' : 'confirmed';
        await tx
          .update(enquiries)
          .set({ status: nextStatus, updatedAt: new Date() })
          .where(eq(enquiries.id, input.enquiryId));
      }

      return created;
    });
  });
}

export async function updateBookingTransactional(
  id: number,
  updates: Partial<{
    customerName: string;
    mobile: string;
    eventType: string;
    eventDate: string;
    guestCount: number;
    amount: number;
    advanceAmount: number;
    paymentStatus: 'pending' | 'partial' | 'paid' | 'refunded';
    bookingStatus: 'confirmed' | 'cancelled' | 'completed';
    notes: string;
  }>
) {
  return dbWrap('updateBookingTransactional', async () => {
    return db.transaction(async (tx) => {
      const existingRows = await tx
        .select()
        .from(bookings)
        .where(eq(bookings.id, id))
        .limit(1);

      const existing = existingRows[0];
      if (!existing) {
        const err = new Error('Booking not found.');
        (err as Error & { statusCode?: number }).statusCode = 404;
        throw err;
      }

      const nextDate = updates.eventDate ?? existing.eventDate;
      const nextStatus = updates.bookingStatus ?? existing.bookingStatus;
      const nextAmount = updates.amount !== undefined ? updates.amount : Number(existing.amount);
      const nextAdvance =
        updates.advanceAmount !== undefined
          ? updates.advanceAmount
          : Number(existing.advanceAmount);
      const nextRemaining = Math.max(0, nextAmount - nextAdvance);

      if (nextStatus === 'confirmed') {
        const blocked = await tx
          .select()
          .from(blockedDates)
          .where(eq(blockedDates.blockedDate, nextDate))
          .limit(1);
        if (blocked.length > 0) {
          const err = new Error(
            `Cannot confirm booking: ${nextDate} is currently blocked (${blocked[0].reason}).`
          );
          (err as Error & { statusCode?: number }).statusCode = 409;
          throw err;
        }

        const conflict = await tx
          .select({ id: bookings.id })
          .from(bookings)
          .where(
            and(
              eq(bookings.eventDate, nextDate),
              eq(bookings.bookingStatus, 'confirmed'),
              sql`${bookings.id} != ${id}`
            )
          )
          .limit(1);

        if (conflict.length > 0) {
          const err = new Error(
            `Double booking prevented: ${nextDate} is already confirmed for another event.`
          );
          (err as Error & { statusCode?: number }).statusCode = 409;
          throw err;
        }
      }

      const [updated] = await tx
        .update(bookings)
        .set({
          customerName: updates.customerName ?? existing.customerName,
          mobile: updates.mobile ?? existing.mobile,
          eventType: updates.eventType ?? existing.eventType,
          eventDate: nextDate,
          guestCount: updates.guestCount ?? existing.guestCount,
          amount: nextAmount.toFixed(2),
          advanceAmount: nextAdvance.toFixed(2),
          remainingAmount: nextRemaining.toFixed(2),
          paymentStatus: updates.paymentStatus ?? existing.paymentStatus,
          bookingStatus: nextStatus,
          notes: updates.notes !== undefined ? updates.notes : existing.notes,
          updatedAt: new Date(),
        })
        .where(eq(bookings.id, id))
        .returning();

      return updated;
    });
  });
}

export async function blockDateTransactional(blockedDate: string, reason: string) {
  return dbWrap('blockDateTransactional', async () => {
    return db.transaction(async (tx) => {
      const confirmed = await tx
        .select({ id: bookings.id, customerName: bookings.customerName })
        .from(bookings)
        .where(
          and(eq(bookings.eventDate, blockedDate), eq(bookings.bookingStatus, 'confirmed'))
        )
        .limit(1);

      if (confirmed.length > 0) {
        const err = new Error(
          `Cannot block ${blockedDate}: there is already a confirmed booking for ${confirmed[0].customerName}.`
        );
        (err as Error & { statusCode?: number }).statusCode = 409;
        throw err;
      }

      const [created] = await tx
        .insert(blockedDates)
        .values({ blockedDate, reason })
        .onConflictDoUpdate({
          target: blockedDates.blockedDate,
          set: { reason },
        })
        .returning();

      return created;
    });
  });
}
