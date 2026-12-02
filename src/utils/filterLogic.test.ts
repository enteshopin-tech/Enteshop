import test from 'node:test';
import assert from 'node:assert/strict';
import { filterBusinesses, formatIndianRupees, calculateLeadStats, buildWhatsAppLink, validateIndianMobile, sanitizeMobileInput } from './filterLogic.ts';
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

test('validateIndianMobile accepts valid 10-digit, +91, 91, and 0-prefixed numbers', () => {
  const res10 = validateIndianMobile('9447128910');
  assert.equal(res10.isValid, true);
  assert.equal(res10.digits10, '9447128910');
  assert.equal(res10.formattedPhone, '+91 94471 28910');
  assert.equal(res10.whatsappDigits, '919447128910');

  const res91 = validateIndianMobile('+91 98471 20990');
  assert.equal(res91.isValid, true);
  assert.equal(res91.whatsappDigits, '919847120990');

  const res0 = validateIndianMobile('07567346738');
  assert.equal(res0.isValid, true);
  assert.equal(res0.digits10, '7567346738');
});

test('validateIndianMobile rejects invalid lengths, prefixes, and non-numeric characters', () => {
  assert.equal(validateIndianMobile('').isValid, false);
  assert.equal(validateIndianMobile('98471').isValid, false);
  assert.equal(validateIndianMobile('+91 67564875637656').isValid, false);
  assert.equal(validateIndianMobile('7567346738658763').isValid, false);
  assert.equal(validateIndianMobile('5447128910').isValid, false);
  assert.equal(validateIndianMobile('94471abc10').isValid, false);
  assert.equal(sanitizeMobileInput('+91 944abc71-28910'), '+91 94471-28910');
});
