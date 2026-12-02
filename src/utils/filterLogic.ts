import type { Business, FilterState, Lead, LeadStatus, Product } from '../types/index.ts';

export function filterBusinesses(
  businesses: Business[],
  filters: Partial<FilterState>,
  products?: Product[]
): Business[] {
  return businesses.filter((b) => {
    // Only approved businesses appear in public explore & search
    if (b.approvalStatus && b.approvalStatus !== 'Approved') return false;

    // Search Query filter
    if (filters.searchQuery && filters.searchQuery.trim() !== '') {
      const q = filters.searchQuery.toLowerCase().trim();
      const matchDirect =
        b.name.toLowerCase().includes(q) ||
        b.ownerName.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.subcategory.toLowerCase().includes(q) ||
        b.locality.toLowerCase().includes(q) ||
        (b.district && b.district.toLowerCase().includes(q)) ||
        b.tags.some((t) => t.toLowerCase().includes(q));

      const matchProduct = products
        ? products.some(
            (p) =>
              p.businessId === b.id &&
              (p.title.toLowerCase().includes(q) ||
                p.description.toLowerCase().includes(q) ||
                (p.badge && p.badge.toLowerCase().includes(q)) ||
                (p.availabilityTag && p.availabilityTag.toLowerCase().includes(q)))
          )
        : false;

      if (!matchDirect && !matchProduct) return false;
    }

    // Category filter
    if (filters.category && filters.category !== 'all' && filters.category !== '') {
      if (b.category !== filters.category) return false;
    }

    // Subcategory filter
    if (filters.subcategory && filters.subcategory !== 'all' && filters.subcategory !== '') {
      if (b.subcategory.toLowerCase() !== filters.subcategory.toLowerCase()) return false;
    }

    // Locality / District filter
    if (filters.locality && filters.locality !== 'all' && filters.locality !== '') {
      const loc = filters.locality.toLowerCase();
      const matchesLocality = b.locality.toLowerCase() === loc;
      const matchesDistrict = b.district && b.district.toLowerCase() === loc;
      const matchesServiceArea = b.serviceArea && b.serviceArea.some((sa) => sa.toLowerCase().includes(loc));
      if (!matchesLocality && !matchesDistrict && !matchesServiceArea) return false;
    }

    // Distance filter (km)
    if (filters.maxDistance !== undefined && filters.maxDistance > 0) {
      if (b.distanceKm > filters.maxDistance) return false;
    }

    // Rating filter
    if (filters.minRating !== undefined && filters.minRating > 0) {
      if (b.rating < filters.minRating) return false;
    }

    // Open now filter
    if (filters.openNowOnly) {
      if (!b.isOpenNow) return false;
    }

    // Featured only filter
    if (filters.featuredOnly) {
      if (!b.isFeatured) return false;
    }

    // Price range filter
    if (filters.priceRange && filters.priceRange !== 'all') {
      if (b.priceRange !== filters.priceRange) return false;
    }

    // Availability filter
    if (filters.availability && filters.availability !== 'all' && products) {
      const bizProds = products.filter((p) => p.businessId === b.id);
      const matchesAvail = bizProds.some(
        (p) => p.isAvailable && p.availabilityTag.toLowerCase().includes(filters.availability!.toLowerCase())
      );
      if (bizProds.length > 0 && !matchesAvail) return false;
    }

    return true;
  }).sort((a, b) => {
    if (filters.sortBy === 'nearest') {
      return a.distanceKm - b.distanceKm;
    }
    if (filters.sortBy === 'rating') {
      return b.rating - a.rating;
    }
    if (filters.sortBy === 'newest') {
      return new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime();
    }
    // Default 'relevance': featured first, then highest rating
    if (a.isFeatured !== b.isFeatured) {
      return a.isFeatured ? -1 : 1;
    }
    return b.rating - a.rating;
  });
}

export function formatIndianRupees(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateLeadStats(leads: Lead[]) {
  const total = leads.length;
  const statusCounts: Record<LeadStatus, number> = {
    New: 0,
    Contacted: 0,
    'In Discussion': 0,
    Confirmed: 0,
    Completed: 0,
    Lost: 0,
  };

  leads.forEach((l) => {
    if (statusCounts[l.status] !== undefined) {
      statusCounts[l.status]++;
    }
  });

  const converted = statusCounts.Confirmed + statusCounts.Completed;
  const conversionRate = total > 0 ? Math.round((converted / total) * 100) : 0;

  return {
    total,
    statusCounts,
    newLeads: statusCounts.New,
    converted,
    conversionRate,
  };
}

export interface MobileValidationResult {
  isValid: boolean;
  digits10: string;
  formattedPhone: string;
  whatsappDigits: string;
  error?: string;
}

/**
 * Strips characters other than digits, +, spaces, hyphens, and parentheses.
 */
export function sanitizeMobileInput(value: string): string {
  return value.replace(/[^\d+\-\s()]/g, '');
}

/**
 * Validates Indian mobile numbers in 10-digit (e.g. 9847120990),
 * +91/91-prefixed (e.g. +91 98471 20990, 919847120990),
 * or leading-0 (e.g. 09847120990) formats.
 */
export function validateIndianMobile(rawValue: string): MobileValidationResult {
  const trimmed = (rawValue || '').trim();
  if (!trimmed) {
    return {
      isValid: false,
      digits10: '',
      formattedPhone: '',
      whatsappDigits: '',
      error: 'Mobile number is required.',
    };
  }

  if (/[^\d+\-\s()]/.test(trimmed)) {
    return {
      isValid: false,
      digits10: '',
      formattedPhone: '',
      whatsappDigits: '',
      error: 'Mobile number can only contain digits, +, spaces, or hyphens.',
    };
  }

  const digits = trimmed.replace(/\D/g, '');
  let digits10 = '';

  if (digits.length === 10) {
    digits10 = digits;
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits10 = digits.slice(1);
  } else if (digits.length === 12 && digits.startsWith('91')) {
    digits10 = digits.slice(2);
  } else if (digits.length < 10) {
    return {
      isValid: false,
      digits10: '',
      formattedPhone: '',
      whatsappDigits: '',
      error: 'Enter a valid 10-digit Indian mobile number.',
    };
  } else {
    return {
      isValid: false,
      digits10: '',
      formattedPhone: '',
      whatsappDigits: '',
      error: 'Mobile number must be 10 digits (or +91 followed by 10 digits).',
    };
  }

  if (!/^[6-9]\d{9}$/.test(digits10)) {
    return {
      isValid: false,
      digits10: '',
      formattedPhone: '',
      whatsappDigits: '',
      error: 'Indian mobile numbers must start with 6, 7, 8, or 9.',
    };
  }

  return {
    isValid: true,
    digits10,
    formattedPhone: `+91 ${digits10.slice(0, 5)} ${digits10.slice(5)}`,
    whatsappDigits: `91${digits10}`,
  };
}

export function buildWhatsAppLink(whatsappNumber: string, businessName: string, productTitle?: string): string {
  const cleanNumber = whatsappNumber.replace(/\D/g, '');
  let message = `Hello ${businessName}, I found your business on EnteShop platform.`;
  if (productTitle) {
    message += ` I'd like to enquire about: "${productTitle}". Could you please share more details and availability?`;
  } else {
    message += ` I'd like to enquire about your services and available dates.`;
  }
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
