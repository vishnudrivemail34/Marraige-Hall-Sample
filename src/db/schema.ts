import { sql } from 'drizzle-orm';
import {
  boolean,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const ownerProfiles = pgTable('owner_profiles', {
  id: serial('id').primaryKey(),
  authUserId: text('auth_user_id').notNull().unique(),
  email: text('email').notNull().unique(),
  displayName: text('display_name').notNull().default('Owner'),
  role: text('role').notNull().default('owner'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const websiteSettings = pgTable('website_settings', {
  id: serial('id').primaryKey(),
  mandapamName: text('mandapam_name').notNull().default('Sri Lakshmi Mahal'),
  tagline: text('tagline')
    .notNull()
    .default('Your Special Moments Deserve a Grand Celebration.'),
  heroHeading: text('hero_heading').notNull().default('Where Dreams Meet Traditions'),
  heroTagline: text('hero_tagline').notNull().default('A Grand Beginning to Your Forever.'),
  heroCaption: text('hero_caption')
    .notNull()
    .default(
      'Every celebration deserves a beautiful beginning. Experience elegance, tradition and unforgettable moments at Sri Lakshmi Mahal.'
    ),
  description: text('description').notNull(),
  storyText: text('story_text').notNull(),
  visionText: text('vision_text').notNull(),
  hospitalityText: text('hospitality_text').notNull(),
  hallCapacity: text('hall_capacity').notNull().default('Up to 1,200 guests (Demo estimate)'),
  diningCapacity: text('dining_capacity').notNull().default('400 guests per seating (Demo estimate)'),
  parkingInfo: text('parking_info').notNull().default('Dedicated guest parking (Demo estimate)'),
  phone: text('phone').notNull(),
  whatsapp: text('whatsapp').notNull(),
  email: text('email').notNull(),
  address: text('address').notNull(),
  mapUrl: text('map_url').notNull(),
  instagramUrl: text('instagram_url').notNull().default(''),
  facebookUrl: text('facebook_url').notNull().default(''),
  youtubeUrl: text('youtube_url').notNull().default(''),
  logoUrl: text('logo_url').notNull().default(''),
  heroImageUrl: text('hero_image_url').notNull(),
  aboutImageUrl: text('about_image_url').notNull(),
  footerCredit: text('footer_credit')
    .notNull()
    .default('Website Designed & Developed by NextGen Creative'),
  footerTagline: text('footer_tagline').notNull().default('Turning Ideas Into Reality.'),
  isDemoData: boolean('is_demo_data').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const enquiries = pgTable('enquiries', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  mobile: text('mobile').notNull(),
  whatsapp: text('whatsapp').notNull(),
  eventType: text('event_type').notNull(),
  eventDate: text('event_date').notNull(), // YYYY-MM-DD
  guestCount: integer('guest_count').notNull(),
  requirements: text('requirements').notNull().default(''),
  status: text('status').notNull().default('new'), // new | contacted | confirmed | cancelled
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const bookings = pgTable(
  'bookings',
  {
    id: serial('id').primaryKey(),
    enquiryId: integer('enquiry_id').references(() => enquiries.id, {
      onDelete: 'set null',
    }),
    customerName: text('customer_name').notNull(),
    mobile: text('mobile').notNull(),
    eventType: text('event_type').notNull(),
    eventDate: text('event_date').notNull(), // YYYY-MM-DD
    guestCount: integer('guest_count').notNull(),
    amount: numeric('amount', { precision: 12, scale: 2 }).notNull().default('0'),
    advanceAmount: numeric('advance_amount', { precision: 12, scale: 2 })
      .notNull()
      .default('0'),
    remainingAmount: numeric('remaining_amount', { precision: 12, scale: 2 })
      .notNull()
      .default('0'),
    paymentStatus: text('payment_status').notNull().default('pending'), // pending | partial | paid | refunded
    bookingStatus: text('booking_status').notNull().default('confirmed'), // confirmed | cancelled | completed
    notes: text('notes').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('bookings_confirmed_event_date_uidx')
      .on(table.eventDate)
      .where(sql`${table.bookingStatus} = 'confirmed'`),
  ]
);

export const blockedDates = pgTable('blocked_dates', {
  id: serial('id').primaryKey(),
  blockedDate: text('blocked_date').notNull().unique(), // YYYY-MM-DD
  reason: text('reason').notNull().default('Unavailable'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const facilities = pgTable('facilities', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  icon: text('icon').notNull().default('building'),
  imageUrl: text('image_url').notNull().default(''),
  isActive: boolean('is_active').notNull().default(true),
  displayOrder: integer('display_order').notNull().default(0),
});

export const eventCategories = pgTable('event_categories', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  imageUrl: text('image_url').notNull().default(''),
  isActive: boolean('is_active').notNull().default(true),
  displayOrder: integer('display_order').notNull().default(0),
});

export const galleryImages = pgTable('gallery_images', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  imageUrl: text('image_url').notNull(),
  category: text('category').notNull().default('Hall Interior'),
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const uploadedAssets = pgTable('uploaded_assets', {
  id: serial('id').primaryKey(),
  originalName: text('original_name').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  dataBase64: text('data_base64').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  customerName: text('customer_name').notNull(),
  eventType: text('event_type').notNull(),
  review: text('review').notNull(),
  rating: integer('rating').notNull().default(5),
  isSample: boolean('is_sample').notNull().default(true),
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const faqs = pgTable('faqs', {
  id: serial('id').primaryKey(),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  displayOrder: integer('display_order').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const whyChooseUs = pgTable('why_choose_us', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  icon: text('icon').notNull().default('award'),
  displayOrder: integer('display_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
});
