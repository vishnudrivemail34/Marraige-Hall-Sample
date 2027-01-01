import { z } from 'zod';

export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const PHONE_REGEX = /^[+]?[\d\s\-()]{7,18}$/;

export function isValidSafeUrl(value: string): boolean {
  if (!value || value.trim() === '') return true;
  const trimmed = value.trim();
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/api/assets/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const safeUrlSchema = z
  .string()
  .max(1000)
  .refine(isValidSafeUrl, { message: 'Must be a valid http(s) URL or venue asset path.' });

export const sanitizePhoneDigits = (raw: string): string => raw.replace(/\D/g, '');

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const trimmed = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${trimmed.replace(/"/g, '""')}"`;
}

export function detectImageMime(buffer: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export const publicEnquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  mobile: z
    .string()
    .trim()
    .regex(PHONE_REGEX, 'Please enter a valid mobile number.')
    .refine((v) => sanitizePhoneDigits(v).length >= 10, {
      message: 'Mobile number must contain at least 10 digits.',
    }),
  whatsapp: z
    .string()
    .trim()
    .regex(PHONE_REGEX, 'Please enter a valid WhatsApp number.')
    .refine((v) => sanitizePhoneDigits(v).length >= 10, {
      message: 'WhatsApp number must contain at least 10 digits.',
    }),
  eventType: z.string().trim().min(2, 'Please select an event type.').max(80),
  eventDate: z
    .string()
    .trim()
    .regex(DATE_REGEX, 'Please select a valid event date (YYYY-MM-DD).'),
  guestCount: z.coerce
    .number()
    .int()
    .min(10, 'Minimum expected guest count is 10.')
    .max(5000, 'Please enter a realistic guest count (up to 5,000).'),
  requirements: z.string().trim().max(1500).optional().default(''),
});

export const adminEnquiryUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  mobile: z.string().trim().regex(PHONE_REGEX).optional(),
  whatsapp: z.string().trim().regex(PHONE_REGEX).optional(),
  eventType: z.string().trim().min(2).max(80).optional(),
  eventDate: z.string().trim().regex(DATE_REGEX).optional(),
  guestCount: z.coerce.number().int().min(1).max(10000).optional(),
  requirements: z.string().trim().max(1500).optional(),
  status: z.enum(['new', 'contacted', 'confirmed', 'cancelled']).optional(),
});

export const bookingCreateSchema = z.object({
  enquiryId: z.coerce.number().int().positive().nullable().optional(),
  customerName: z.string().trim().min(2).max(120),
  mobile: z.string().trim().regex(PHONE_REGEX),
  eventType: z.string().trim().min(2).max(80),
  eventDate: z.string().trim().regex(DATE_REGEX),
  guestCount: z.coerce.number().int().min(1).max(10000),
  amount: z.coerce.number().min(0).max(99999999),
  advanceAmount: z.coerce.number().min(0).max(99999999).default(0),
  paymentStatus: z.enum(['pending', 'partial', 'paid', 'refunded']).default('pending'),
  bookingStatus: z.enum(['confirmed', 'cancelled', 'completed']).default('confirmed'),
  notes: z.string().trim().max(2000).optional().default(''),
});

export const bookingUpdateSchema = bookingCreateSchema.partial();

export const blockedDateSchema = z.object({
  blockedDate: z.string().trim().regex(DATE_REGEX),
  reason: z.string().trim().min(1).max(200).default('Reserved for maintenance'),
});

export const settingsUpdateSchema = z.object({
  mandapamName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(200),
  heroHeading: z.string().trim().min(2).max(160),
  heroTagline: z.string().trim().min(2).max(200),
  heroCaption: z.string().trim().min(2).max(600),
  description: z.string().trim().min(2).max(2000),
  storyText: z.string().trim().min(2).max(2000),
  visionText: z.string().trim().min(2).max(1500),
  hospitalityText: z.string().trim().min(2).max(1500),
  hallCapacity: z.string().trim().min(1).max(120),
  diningCapacity: z.string().trim().min(1).max(120),
  parkingInfo: z.string().trim().min(1).max(160),
  phone: z.string().trim().min(5).max(40),
  whatsapp: z.string().trim().min(5).max(30),
  email: z.string().trim().email().max(160),
  address: z.string().trim().min(5).max(400),
  mapUrl: safeUrlSchema,
  instagramUrl: safeUrlSchema,
  facebookUrl: safeUrlSchema,
  youtubeUrl: safeUrlSchema,
  logoUrl: safeUrlSchema,
  heroImageUrl: safeUrlSchema,
  aboutImageUrl: safeUrlSchema,
  footerCredit: z.string().trim().min(2).max(160),
  footerTagline: z.string().trim().min(2).max(160),
});

export const facilitySchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(2).max(500),
  icon: z.string().trim().min(1).max(40).default('building'),
  imageUrl: safeUrlSchema.default(''),
  isActive: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const eventCategorySchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(2).max(500),
  imageUrl: safeUrlSchema.default(''),
  isActive: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const galleryImageSchema = z.object({
  title: z.string().trim().min(2).max(140),
  imageUrl: safeUrlSchema.refine((v) => v.trim().length > 0, {
    message: 'Image URL is required.',
  }),
  category: z.string().trim().min(2).max(60),
  isPublished: z.boolean().default(true),
});

export const testimonialSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  eventType: z.string().trim().min(2).max(80),
  review: z.string().trim().min(10).max(1200),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  isSample: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export const faqSchema = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(1500),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(true),
});

export const whyChooseSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(2).max(500),
  icon: z.string().trim().min(1).max(40).default('award'),
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});
