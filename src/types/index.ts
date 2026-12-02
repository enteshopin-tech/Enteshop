export type KeralaLocality =
  | 'Manjeri'
  | 'Malappuram'
  | 'Perinthalmanna'
  | 'Kozhikode'
  | 'Tirur'
  | 'Kochi'
  | 'Kottakkal'
  | 'Thrissur'
  | (string & {});

export type CategoryId =
  | 'food-catering'
  | 'bakery-cakes'
  | 'clothing-tailoring'
  | 'beauty-cosmetics'
  | 'jewellery'
  | 'handicrafts'
  | 'gifts-custom'
  | 'home-decor'
  | 'tuition-education'
  | 'digital-services'
  | 'event-services'
  | 'childcare'
  | 'health-wellness'
  | 'online-reselling'
  | (string & {});

export interface Category {
  id: CategoryId;
  name: string;
  shortName: string;
  iconName: string;
  image: string;
  subcategories: string[];
  businessCount: number;
}

export interface ProductVariant {
  name: string;
  price: number;
}

export interface Product {
  id: string;
  businessId: string;
  title: string;
  description: string;
  price: number;
  priceDisplay?: string; // e.g. "₹950" or "From ₹300"
  unit?: string; // "per kg", "per piece", "per session"
  isAvailable: boolean;
  availabilityTag: 'In Stock' | 'Pre-order 24h' | 'Made to order' | 'By Appointment';
  badge?: string;
  deliveryTime?: string;
  image: string;
  additionalImages?: string[];
  variants?: ProductVariant[];
  category: CategoryId;
  featured?: boolean;
}

export interface Review {
  id: string;
  businessId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  date: string;
  comment: string;
  photos?: string[];
  ownerReply?: {
    date: string;
    comment: string;
  };
}

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'In Discussion'
  | 'Confirmed'
  | 'Completed'
  | 'Lost';

export interface Lead {
  id: string;
  businessId: string;
  businessName: string;
  customerName: string;
  customerMobile: string;
  customerEmail?: string;
  requirement: string;
  productId?: string;
  productTitle?: string;
  quantity?: string;
  preferredDate?: string;
  notes?: string;
  status: LeadStatus;
  createdAt: string;
  lastContactedAt?: string;
}

export interface Business {
  id: string;
  ownerUid?: string;
  name: string;
  ownerName: string;
  email?: string;
  password?: string;
  tagline: string;
  description: string;
  category: CategoryId;
  subcategory: string;
  rating: number;
  reviewCount: number;
  locality: KeralaLocality;
  district: string;
  address: string;
  distanceKm: number; // relative to active user location
  phone: string;
  whatsapp: string;
  workingHours: string;
  isOpenNow: boolean;
  closesAt?: string;
  isVerified: boolean;
  isFeatured: boolean;
  isSponsored?: boolean;
  logo: string;
  coverImage: string;
  galleryImages: string[];
  serviceArea: string[];
  establishedYear: number;
  priceRange: '₹' | '₹₹' | '₹₹₹';
  avgResponseTime: string;
  tags: string[];
  subscriptionStatus: 'Active' | 'Pending Payment' | 'Expired' | 'Suspended';
  subscriptionRenewalDate: string;
  approvalStatus: 'Approved' | 'Pending' | 'Rejected';
  registeredAt: string;
}

export interface FilterState {
  searchQuery: string;
  category: string;
  subcategory: string;
  locality: string;
  maxDistance: number;
  minRating: number;
  openNowOnly: boolean;
  featuredOnly: boolean;
  availability: string;
  priceRange: string;
  sortBy: 'relevance' | 'nearest' | 'rating' | 'newest';
}

export interface UserAccount {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'customer' | 'owner' | 'admin';
  businessId?: string;
  businessName?: string;
  locality: string;
  registeredAt: string;
  lastLoginAt: string;
  inquiriesCount?: number;
  status: 'Active' | 'Suspended';
}
