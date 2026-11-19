import type { Business, FilterState, Lead, LeadStatus } from '../types/index.ts';

export function filterBusinesses(businesses: Business[], filters: Partial<FilterState>): Business[] {
  return businesses.filter((b) => {
    // Only approved businesses appear in public explore & search
    if (b.approvalStatus && b.approvalStatus !== 'Approved') return false;

    // Search Query filter
    if (filters.searchQuery && filters.searchQuery.trim() !== '') {
      const q = filters.searchQuery.toLowerCase().trim();
      const match =
        b.name.toLowerCase().includes(q) ||
        b.ownerName.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.subcategory.toLowerCase().includes(q) ||
        b.locality.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q));
      if (!match) return false;
    }

    // Category filter
    if (filters.category && filters.category !== 'all' && filters.category !== '') {
      if (b.category !== filters.category) return false;
    }

    // Subcategory filter
    if (filters.subcategory && filters.subcategory !== 'all' && filters.subcategory !== '') {
      if (b.subcategory.toLowerCase() !== filters.subcategory.toLowerCase()) return false;
    }

    // Locality filter
    if (filters.locality && filters.locality !== 'all' && filters.locality !== '') {
      if (b.locality.toLowerCase() !== filters.locality.toLowerCase()) return false;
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
