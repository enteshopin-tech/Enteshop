import test from 'node:test';
import assert from 'node:assert/strict';
import { filterBusinesses, formatIndianRupees, calculateLeadStats, buildWhatsAppLink } from './filterLogic.ts';
import type { Business, Lead } from '../types/index.ts';

const sampleBusinesses: Business[] = [
  {
    id: 'b-1',
    name: "Zahra's Malabar Dum Biryani",
    ownerName: 'Zahra Ummer',
    tagline: 'Authentic Thalassery biryani',
    description: 'Cooked on woodfire',
    category: 'food-catering',
    subcategory: 'Dum Biryani',
    rating: 4.9,
    reviewCount: 140,
    locality: 'Manjeri',
    district: 'Malappuram',
    address: 'Court Road',
    distanceKm: 1.2,
    phone: '+91 94471 28910',
    whatsapp: '919447128910',
    workingHours: '9:00 AM - 8:30 PM',
    isOpenNow: true,
    isVerified: true,
    isFeatured: true,
    logo: '',
    coverImage: '',
    galleryImages: [],
    serviceArea: ['Manjeri'],
    establishedYear: 2021,
    priceRange: '₹₹',
    avgResponseTime: '15 mins',
    tags: ['Khaima Rice', 'Woodfire'],
    subscriptionStatus: 'Active',
    subscriptionRenewalDate: '2026-11-12',
    approvalStatus: 'Approved',
    registeredAt: '2024-03-15',
  },
  {
    id: 'b-2',
    name: 'Sugar Bloom Cakes',
    ownerName: 'Amina Nihal',
    tagline: 'Artisanal celebration cakes',
    description: 'Belgian chocolate bakes',
    category: 'bakery-cakes',
    subcategory: 'Custom Celebration Cakes',
    rating: 4.7,
    reviewCount: 80,
    locality: 'Manjeri',
    district: 'Malappuram',
    address: 'Pandikkad Road',
    distanceKm: 2.5,
    phone: '+91 98460 34120',
    whatsapp: '919846034120',
    workingHours: '10:00 AM - 9:00 PM',
    isOpenNow: false,
    isVerified: true,
    isFeatured: false,
    logo: '',
    coverImage: '',
    galleryImages: [],
    serviceArea: ['Manjeri'],
    establishedYear: 2020,
    priceRange: '₹₹',
    avgResponseTime: '10 mins',
    tags: ['Custom Fondant'],
    subscriptionStatus: 'Active',
    subscriptionRenewalDate: '2026-11-20',
    approvalStatus: 'Approved',
    registeredAt: '2024-01-10',
  },
  {
    id: 'b-3',
    name: 'Devaki Bridal Blouse Studio',
    ownerName: 'Devaki Ramachandran',
    tagline: 'Exquisite bridal stitching',
    description: 'Aari embroidery blouses',
    category: 'clothing-tailoring',
    subcategory: 'Aari & Maggam Work',
    rating: 4.95,
    reviewCount: 95,
    locality: 'Perinthalmanna',
    district: 'Malappuram',
    address: 'Bypass Road',
    distanceKm: 14.5,
    phone: '+91 97455 67812',
    whatsapp: '919745567812',
    workingHours: '9:30 AM - 7:00 PM',
    isOpenNow: true,
    isVerified: true,
    isFeatured: true,
    logo: '',
    coverImage: '',
    galleryImages: [],
    serviceArea: ['Perinthalmanna'],
    establishedYear: 2018,
    priceRange: '₹₹₹',
    avgResponseTime: '30 mins',
    tags: ['Aari', 'Bridal'],
    subscriptionStatus: 'Active',
    subscriptionRenewalDate: '2026-12-05',
    approvalStatus: 'Approved',
    registeredAt: '2024-02-18',
  },
];

test('filterBusinesses filters by search query', () => {
  const result = filterBusinesses(sampleBusinesses, { searchQuery: 'biryani' });
  assert.equal(result.length, 1);
  assert.equal(result[0].id, 'b-1');
});

test('filterBusinesses searches by product title', () => {
  const sampleProducts = [
    {
      id: 'p-1',
      businessId: 'b-2',
      title: 'Belgian Chocolate Truffle Bento Cake',
      description: 'Rich dark ganache',
      price: 450,
      isAvailable: true,
      availabilityTag: 'In Stock' as const,
      image: '',
      category: 'bakery-cakes',
    },
  ];
  const result = filterBusinesses(sampleBusinesses, { searchQuery: 'bento' }, sampleProducts as any);
  assert.equal(result.length, 1);
  assert.equal(result[0].id, 'b-2');
});

test('filterBusinesses filters by category and openNow', () => {
  const bakeryOpen = filterBusinesses(sampleBusinesses, { category: 'bakery-cakes', openNowOnly: true });
  assert.equal(bakeryOpen.length, 0);

  const bakeryAll = filterBusinesses(sampleBusinesses, { category: 'bakery-cakes' });
  assert.equal(bakeryAll.length, 1);
});

test('filterBusinesses filters by max distance', () => {
  const close = filterBusinesses(sampleBusinesses, { maxDistance: 5 });
  assert.equal(close.length, 2);
});

test('filterBusinesses filters by min rating', () => {
  const highRated = filterBusinesses(sampleBusinesses, { minRating: 4.8 });
  assert.equal(highRated.length, 2);
});

test('calculateLeadStats computes status counts and conversion rate', () => {
  const sampleLeads: Lead[] = [
    {
      id: 'l-1',
      businessId: 'b-1',
      businessName: 'Test',
      customerName: 'A',
      customerMobile: '123',
      requirement: 'Req 1',
      status: 'New',
      createdAt: '2026-10-01',
    },
    {
      id: 'l-2',
      businessId: 'b-1',
      businessName: 'Test',
      customerName: 'B',
      customerMobile: '456',
      requirement: 'Req 2',
      status: 'Confirmed',
      createdAt: '2026-10-02',
    },
    {
      id: 'l-3',
      businessId: 'b-1',
      businessName: 'Test',
      customerName: 'C',
      customerMobile: '789',
      requirement: 'Req 3',
      status: 'Completed',
      createdAt: '2026-10-03',
    },
    {
      id: 'l-4',
      businessId: 'b-1',
      businessName: 'Test',
      customerName: 'D',
      customerMobile: '101',
      requirement: 'Req 4',
      status: 'Lost',
      createdAt: '2026-10-04',
    },
  ];

  const stats = calculateLeadStats(sampleLeads);
  assert.equal(stats.total, 4);
  assert.equal(stats.newLeads, 1);
  assert.equal(stats.converted, 2);
  assert.equal(stats.conversionRate, 50);
});

test('buildWhatsAppLink generates encoded WhatsApp URL', () => {
  const url = buildWhatsAppLink('+91 94471 28910', "Zahra's Kitchen", 'Mutton Dum Biryani');
  assert.ok(url.startsWith('https://wa.me/919447128910?text='));
  assert.ok(url.includes('Mutton%20Dum%20Biryani'));
});
