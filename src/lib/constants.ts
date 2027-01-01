// Central generated image asset paths (12 unique photorealistic assets)
export const VENUE_ASSETS = {
  heroHall: '/src/assets/images/hero_mandapam_hall_1798695335899.jpg',
  architecture: '/src/assets/images/about_architecture_1798695336247.jpg',
  floralStage: '/src/assets/images/floral_wedding_stage_1798695337436.jpg',
  diningHall: '/src/assets/images/luxury_dining_hall_1798695337254.jpg',
  receptionHall: '/src/assets/images/grand_reception_hall_1798695339230.jpg',
  brassLamps: '/src/assets/images/brass_lamps_flowers_1798695338488.jpg',
  bridalSuite: '/src/assets/images/bridal_suite_room_1798695939059.jpg',
  groomSuite: '/src/assets/images/groom_suite_room_1798695940550.jpg',
  parkingExterior: '/src/assets/images/venue_parking_exterior_1798695942173.jpg',
  modernKitchen: '/src/assets/images/modern_commercial_kitchen_1798695941696.jpg',
  engagementLounge: '/src/assets/images/engagement_floral_lounge_1798695943029.jpg',
  corporateGala: '/src/assets/images/corporate_birthday_hall_1798695941881.jpg',
} as const;

export const ADMIN_ROUTE_PATH: string = (() => {
  const configured =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADMIN_PATH
      ? String(import.meta.env.VITE_ADMIN_PATH).trim()
      : '/owner-vault';
  if (!configured.startsWith('/')) return `/${configured}`;
  return configured.replace(/\/+$/, '') || '/owner-vault';
})();

export const GALLERY_CATEGORIES = [
  'All',
  'Wedding Stage',
  'Hall Interior',
  'Dining Hall',
  'Traditional Decor',
  'Reception Setup',
  'Architecture',
] as const;

export const ENQUIRY_STATUSES = ['new', 'contacted', 'confirmed', 'cancelled'] as const;
export const BOOKING_STATUSES = ['confirmed', 'cancelled', 'completed'] as const;
export const PAYMENT_STATUSES = ['pending', 'partial', 'paid', 'refunded'] as const;
