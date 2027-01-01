export interface WebsiteSettings {
  id: number;
  mandapamName: string;
  tagline: string;
  heroHeading: string;
  heroTagline: string;
  heroCaption: string;
  description: string;
  storyText: string;
  visionText: string;
  hospitalityText: string;
  hallCapacity: string;
  diningCapacity: string;
  parkingInfo: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  mapUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  logoUrl: string;
  heroImageUrl: string;
  aboutImageUrl: string;
  footerCredit: string;
  footerTagline: string;
  isDemoData: boolean;
  updatedAt: string;
}

export interface Facility {
  id: number;
  title: string;
  description: string;
  icon: string;
  imageUrl: string;
  isActive: boolean;
  displayOrder: number;
}

export interface EventCategory {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
  displayOrder: number;
}

export interface GalleryImage {
  id: number;
  title: string;
  imageUrl: string;
  category: string;
  isPublished: boolean;
  createdAt: string;
}

export interface Testimonial {
  id: number;
  customerName: string;
  eventType: string;
  review: string;
  rating: number;
  isSample: boolean;
  isPublished: boolean;
  createdAt: string;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  displayOrder: number;
  isPublished: boolean;
  createdAt: string;
}

export interface WhyChooseItem {
  id: number;
  title: string;
  description: string;
  icon: string;
  displayOrder: number;
  isActive: boolean;
}

export interface PublicSiteData {
  settings: WebsiteSettings | null;
  facilities: Facility[];
  eventCategories: EventCategory[];
  galleryImages: GalleryImage[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  whyChooseUs: WhyChooseItem[];
  unavailableDates: string[];
}

export type EnquiryStatus = 'new' | 'contacted' | 'confirmed' | 'cancelled';
export type BookingStatus = 'confirmed' | 'cancelled' | 'completed';
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'refunded';

export interface Enquiry {
  id: number;
  fullName: string;
  mobile: string;
  whatsapp: string;
  eventType: string;
  eventDate: string;
  guestCount: number;
  requirements: string;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: number;
  enquiryId: number | null;
  customerName: string;
  mobile: string;
  eventType: string;
  eventDate: string;
  guestCount: number;
  amount: string;
  advanceAmount: string;
  remainingAmount: string;
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlockedDate {
  id: number;
  blockedDate: string;
  reason: string;
  createdAt: string;
}

export interface OwnerProfile {
  id: number;
  email: string;
  displayName: string;
  role: string;
  createdAt: string;
}

export interface DashboardSummary {
  metrics: {
    totalEnquiries: number;
    newEnquiries: number;
    contactedEnquiries: number;
    confirmedBookings: number;
    cancelledBookings: number;
    upcomingEvents: number;
    totalContractValue: number;
    totalAdvanceReceived: number;
    totalRemainingBalance: number;
  };
  monthlyTrends: {
    month: string;
    enquiries: number;
    bookings: number;
  }[];
  eventTypeBreakdown: {
    eventType: string;
    count: number;
  }[];
  recentEnquiries: Enquiry[];
  upcomingBookings: Booking[];
}

export interface CalendarData {
  month: string;
  bookings: Booking[];
  enquiries: Enquiry[];
  blockedDates: BlockedDate[];
}
