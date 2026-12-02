import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  Phone,
  MessageCircle,
  Share2,
  MapPin,
  Clock,
  ShieldCheck,
  Send,
  Star,
  Sparkles,
  Camera,
  ChevronRight,
  X,
  Store,
  Calendar,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RatingStars } from '../components/common/RatingStars';
import { ProductCard } from '../components/cards/ProductCard';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { buildWhatsAppLink, sanitizeMobileInput, validateIndianMobile } from '../utils/filterLogic';

export const BusinessProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    businesses,
    products,
    reviews,
    isBusinessSaved,
    toggleSaveBusiness,
    openEnquiryModal,
    openReviewModal,
    addToast,
    addLead,
    currentUser,
    openAuthModal,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'products' | 'about' | 'reviews' | 'location'>('products');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeLightboxIndex, setActiveLightboxIndex] = useState(0);

  // Quick sidebar enquiry form state
  const [sidebarName, setSidebarName] = useState(currentUser?.name || '');
  const [sidebarPhone, setSidebarPhone] = useState(currentUser?.phone || '');
  const [sidebarPhoneError, setSidebarPhoneError] = useState('');
  const [sidebarReq, setSidebarReq] = useState('');
  const [sidebarQty, setSidebarQty] = useState('');
  const [sidebarDate, setSidebarDate] = useState('');
  const [sidebarSubmitting, setSidebarSubmitting] = useState(false);

  const business = businesses.find((b) => b.id === id) || businesses[0];
  const saved = isBusinessSaved(business.id);

  const businessProducts = products.filter((p) => p.businessId === business.id);
  const businessReviews = reviews.filter((r) => r.businessId === business.id);
  const similarBusinesses = businesses
    .filter((b) => b.category === business.category && b.id !== business.id)
    .slice(0, 3);

  // Showcase category fallback sets to ensure the 4-photo right-side grid is ALWAYS filled with 4 distinct images
  const CATEGORY_SHOWCASE_FALLBACKS: Record<string, string[]> = {
    'digital-services': [
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
    ],
    'bakery-cakes': [
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=800&q=80',
    ],
    'food-catering': [
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
    ],
    'clothing-tailoring': [
      'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=800&q=80',
    ],
    'beauty-cosmetics': [
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=800&q=80',
    ],
    'jewellery': [
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80',
    ],
  };

  const genericFallbacks = [
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
  ];

  const mainCover = business.coverImage || genericFallbacks[0];

  // User-provided gallery images (excluding cover if identical)
  const userGallery = (business.galleryImages || []).filter(
    (img) => Boolean(img) && img !== mainCover
  );

  const prodPhotos = businessProducts
    .map((p) => p.image)
    .filter((img) => Boolean(img) && img !== mainCover && !userGallery.includes(img));

  const catFallbacks = CATEGORY_SHOWCASE_FALLBACKS[business.category] || genericFallbacks;
  const filteredFallbacks = catFallbacks.filter(
    (img) => img !== mainCover && !userGallery.includes(img) && !prodPhotos.includes(img)
  );

  // Combine into guaranteed 4 distinct showcase photos for the right-side 2x2 grid
  // Prioritize user's uploaded gallery photos first, then curated category showcase photos
  const showcasePool = Array.from(new Set([...userGallery, ...filteredFallbacks, ...prodPhotos]));
  const rightSidePhotos = [
    showcasePool[0] || genericFallbacks[0],
    showcasePool[1] || genericFallbacks[1],
    showcasePool[2] || genericFallbacks[2],
    showcasePool[3] || genericFallbacks[3],
  ];

  // Complete array for lightbox (always 5: 1 main + 4 showcase)
  const allPhotos = [mainCover, ...rightSidePhotos];

  const handleSidebarEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      addToast('Sign In Required', 'Please sign in or create an account to send an inquiry to this seller.', 'info');
      openAuthModal();
      return;
    }
    if (!sidebarName || !sidebarPhone || !sidebarReq) return;

    const phoneCheck = validateIndianMobile(sidebarPhone);
    if (!phoneCheck.isValid) {
      setSidebarPhoneError(phoneCheck.error || 'Enter a valid 10-digit Indian mobile number.');
      addToast('Invalid Mobile Number', phoneCheck.error || 'Please enter a valid 10-digit Indian mobile number.', 'warning');
      return;
    }
    setSidebarPhoneError('');

    setSidebarSubmitting(true);
    setTimeout(() => {
      addLead({
        businessId: business.id,
        businessName: business.name,
        customerName: sidebarName,
        customerMobile: phoneCheck.formattedPhone,
        requirement: sidebarReq,
        quantity: sidebarQty || undefined,
        preferredDate: sidebarDate || undefined,
      });
      setSidebarSubmitting(false);
      setSidebarReq('');
      setSidebarQty('');
    }, 400);
  };

  const handleCall = () => {
    if (!currentUser) {
      addToast('Sign In Required', 'Please sign in or create an account to call this seller.', 'info');
      openAuthModal();
      return;
    }
    window.location.href = `tel:${business.phone.replace(/\s+/g, '')}`;
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${business.name} on EnteShop`,
        text: business.tagline,
        url: window.location.href,
      }).catch(() => { });
    } else {
      navigator.clipboard?.writeText(window.location.href);
      addToast('Profile Link Copied', 'Link has been copied to your clipboard.', 'info');
    }
  };

  // Review star breakdown
  const ratingDistribution = [5, 4, 3, 2, 1].map((stars) => {
    const count = businessReviews.filter((r) => Math.round(r.rating) === stars).length;
    const percentage = businessReviews.length > 0 ? (count / businessReviews.length) * 100 : 0;
    return { stars, count, percentage };
  });

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else if (currentUser?.role === 'admin') {
      navigate('/admin?tab=businesses');
    } else {
      navigate('/explore');
    }
  };

  return (
    <div className="min-h-screen bg-white pb-24 md:pb-12">
      {/* Breadcrumb & Navigation Bar */}
      <div className="bg-surface-soft border-b border-surface-border py-2.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-3 text-xs text-slate-500 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-800 hover:text-plum-700 font-semibold text-xs rounded-xl border border-slate-300 transition-all shadow-2xs cursor-pointer shrink-0"
            title="Go back"
          >
            <ArrowLeft className="w-4 h-4 text-slate-700" />
            <span>Back</span>
          </button>

          <div className="h-4 w-px bg-slate-300 shrink-0 hidden sm:block" />

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <Link to="/" className="hover:text-plum-700">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <Link to="/explore" className="hover:text-plum-700">Explore</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <Link to={`/explore?category=${business.category}`} className="hover:text-plum-700">
              {business.subcategory}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-slate-900 font-semibold truncate max-w-[200px]">
              {business.name}
            </span>
          </div>
        </div>
      </div>

      {/* Pending Approval Notice Banner */}
      {business.approvalStatus === 'Pending' && (
        <div className="bg-amber-50 border-b border-amber-200 py-3 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <span className="p-1 rounded-md bg-amber-200 text-amber-900 font-bold text-[10px] uppercase">
                Under Admin Review
              </span>
              <span>
                <strong>Store Pending Approval:</strong> This home business has been submitted and is currently in the EnteShop Kerala verification queue.
              </span>
            </div>
            <Link
              to="/admin?tab=approvals"
              className="inline-flex items-center gap-1 font-bold text-amber-950 underline hover:text-amber-800"
            >
              Admin Console: Review Application →
            </Link>
          </div>
        </div>
      )}

      {/* Hero Gallery Grid (1 Large + 4 Small with Lightbox trigger) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="relative rounded-3xl overflow-hidden border border-surface-border bg-slate-100 shadow-soft">
          {/* Floating Back Button on Mobile */}
          <button
            type="button"
            onClick={handleBack}
            className="md:hidden absolute top-3 left-3 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md backdrop-blur-sm flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
            title="Go back"
          >
            <ArrowLeft className="w-4 h-4 text-slate-800" />
          </button>

          {/* Hero Gallery: 1 Large Photo Left + 4 Showcase Photos in 2x2 Grid on Right */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-1.5 h-[320px] md:h-[420px]">
            {/* 1 Large Photo on Left */}
            <div
              onClick={() => {
                setActiveLightboxIndex(0);
                setLightboxOpen(true);
              }}
              className="md:col-span-2 h-full min-h-0 overflow-hidden relative group cursor-pointer bg-slate-100"
            >
              <ImageWithFallback
                src={mainCover}
                alt={business.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-slate-950/10 group-hover:bg-transparent transition-colors z-10 pointer-events-none" />
            </div>

            {/* 4 Showcase Photos in 2x2 Grid on Right */}
            <div className="hidden md:grid md:col-span-2 grid-cols-2 grid-rows-2 gap-1.5 h-full min-h-0">
              {rightSidePhotos.map((img, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setActiveLightboxIndex(idx + 1);
                    setLightboxOpen(true);
                  }}
                  className="relative w-full h-full min-h-0 overflow-hidden group cursor-pointer bg-slate-200"
                >
                  <ImageWithFallback
                    src={img}
                    alt={`${business.name} showcase photo ${idx + 1}`}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-slate-950/10 group-hover:bg-transparent transition-colors z-10 pointer-events-none" />
                </div>
              ))}
            </div>
          </div>

          {/* "View all photos" button */}
          <button
            onClick={() => {
              setActiveLightboxIndex(0);
              setLightboxOpen(true);
            }}
            className="absolute bottom-4 right-4 bg-white/95 hover:bg-white text-slate-800 text-xs font-semibold px-3.5 py-2 rounded-xl backdrop-blur-md shadow-md flex items-center gap-2 transition-all cursor-pointer"
          >
            <Camera className="w-4 h-4 text-plum-700" />
            <span>View all {allPhotos.length} photos</span>
          </button>
        </div>
      </section>

      {/* Header Info & Overlapping Logo */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-surface-border">
          {/* Logo & Text info */}
          <div className="flex items-start gap-4 sm:gap-6">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-white border-2 border-white shadow-soft-lg -mt-10 md:-mt-12 shrink-0 relative z-20">
              <ImageWithFallback
                src={business.logo || business.coverImage}
                alt={business.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                <span className="text-xs font-bold text-plum-700 bg-plum-50 px-2.5 py-0.5 rounded-full border border-plum-200">
                  {business.subcategory}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Verified Woman-Led
                </span>
                {business.isFeatured && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    <Sparkles className="w-3 h-3 text-marigold-500 fill-marigold-500" />
                    Featured
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading tracking-tight mb-1">
                {business.name}
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed mb-3">
                {business.tagline}
              </p>

              <div className="flex items-center gap-4 flex-wrap text-xs text-slate-500">
                <div className="flex items-center gap-1 text-marigold-500 font-bold">
                  <RatingStars rating={business.rating} reviewCount={business.reviewCount} size="md" />
                </div>
                <span className="text-slate-300">·</span>
                <div className="flex items-center gap-1 font-medium text-slate-700">
                  <MapPin className="w-3.5 h-3.5 text-plum-700" />
                  <span>{business.locality}, Kerala ({business.distanceKm} km away)</span>
                </div>
                <span className="text-slate-300">·</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{business.workingHours}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action CTAs in profile header */}
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              onClick={() => {
                if (!currentUser) {
                  addToast('Sign In Required', 'Please sign in or create an account to contact this seller on WhatsApp.', 'info');
                  openAuthModal();
                  return;
                }
                const url = buildWhatsAppLink(business.whatsapp, business.name);
                window.open(url, '_blank', 'noopener,noreferrer');
              }}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm transition-colors flex items-center gap-2 shadow-soft cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>Continue with WhatsApp</span>
            </button>

            <button
              onClick={handleCall}
              className="p-2.5 rounded-xl border border-surface-border text-slate-700 hover:bg-surface-soft hover:text-slate-900 transition-colors cursor-pointer"
              aria-label="Call business"
            >
              <Phone className="w-4 h-4 text-plum-700" />
            </button>

            <button
              onClick={() => {
                if (!currentUser) {
                  addToast('Sign In Required', 'Please sign in or create an account to submit an enquiry.', 'info');
                  openAuthModal();
                  return;
                }
                openEnquiryModal(business);
              }}
              className="px-4 py-2.5 rounded-xl bg-plum-50 hover:bg-plum-100 border border-plum-200 text-plum-900 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              Send Enquiry
            </button>

            <button
              onClick={() => {
                if (!currentUser) {
                  addToast('Sign In Required', 'Please sign in or create an account to save businesses to your favorites.', 'info');
                  openAuthModal();
                  return;
                }
                toggleSaveBusiness(business.id);
              }}
              aria-label={saved ? 'Remove from saved' : 'Save business'}
              className="p-2.5 rounded-xl border border-surface-border text-slate-700 hover:bg-surface-soft transition-colors cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 transition-colors ${saved ? 'fill-red-500 text-red-500' : 'text-slate-700'
                  }`}
              />
            </button>

            <button
              onClick={handleShare}
              aria-label="Share business"
              className="p-2.5 rounded-xl border border-surface-border text-slate-700 hover:bg-surface-soft transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Layout: Left Tabs & Right Sticky Sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Navigation Tabs & Tab Content */}
          <div className="lg:col-span-8">
            {/* Segmented Tabs Navigation */}
            <div className="flex border-b border-surface-border gap-6 text-sm font-semibold mb-6 overflow-x-auto no-scrollbar">
              {[
                { id: 'products', label: `Products & Services (${businessProducts.length})` },
                { id: 'about', label: 'About the Business' },
                { id: 'reviews', label: `Reviews (${businessReviews.length})` },
                { id: 'location', label: 'Location & Service Area' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`pb-3 border-b-2 font-heading transition-colors cursor-pointer whitespace-nowrap ${activeTab === tab.id
                    ? 'border-plum-700 text-plum-800 font-bold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB 1: Products & Services */}
            {activeTab === 'products' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 font-heading">
                      Offerings & Creations
                    </h3>
                    <p className="text-xs text-slate-500">
                      Tap any product to inspect details or enquire directly on WhatsApp
                    </p>
                  </div>
                </div>

                {businessProducts.length === 0 ? (
                  <div className="p-8 bg-surface-soft rounded-2xl text-center border border-surface-border">
                    <p className="text-sm text-slate-600">
                      This business accepts custom orders directly. Tap "Continue with WhatsApp" to share your requirement!
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {businessProducts.map((p) => (
                      <ProductCard key={p.id} product={p} business={business} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: About */}
            {activeTab === 'about' && (
              <div className="space-y-6">
                <div className="bg-surface-soft p-6 rounded-2xl border border-surface-border">
                  <h3 className="text-lg font-bold text-slate-900 font-heading mb-3">
                    Our Story
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line mb-6">
                    {business.description}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-surface-border text-xs">
                    <div>
                      <p className="text-slate-400 font-medium">Founder & Head Maker</p>
                      <p className="font-bold text-slate-900 text-sm mt-0.5">{business.ownerName}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-medium">Established</p>
                      <p className="font-bold text-slate-900 text-sm mt-0.5">{business.establishedYear}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-medium">Average Response</p>
                      <p className="font-bold text-emerald-700 text-sm mt-0.5">{business.avgResponseTime}</p>
                    </div>
                  </div>
                </div>

                {/* Trust and Quality Commitments */}
                <div className="border border-surface-border rounded-2xl p-6">
                  <h4 className="text-sm font-bold text-slate-900 font-heading mb-4">
                    Why Customers Love {business.name}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-slate-800">100% Homemade Authenticity</p>
                        <p className="text-slate-500 mt-0.5">Prepared in hygienic home setups using fresh local ingredients.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-slate-800">Direct Consultation</p>
                        <p className="text-slate-500 mt-0.5">Customise flavors, colors, sizes, and pickup timing with the maker.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-slate-800">Support Women Financial Independence</p>
                        <p className="text-slate-500 mt-0.5">Every rupee spent supports a family-run micro-enterprise in Kerala.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-slate-800">Secure Handoff & Care</p>
                        <p className="text-slate-500 mt-0.5">Safe packaging in food-grade or protective craft boxes.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Reviews */}
            {activeTab === 'reviews' && (
              <div className="space-y-6">
                {/* Summary & Breakdown Box */}
                <div className="p-6 bg-surface-soft rounded-2xl border border-surface-border flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="text-center md:text-left shrink-0">
                    <p className="text-4xl font-extrabold text-slate-900 font-heading tabular-nums">
                      {business.rating.toFixed(1)}
                    </p>
                    <div className="my-1.5 flex justify-center md:justify-start">
                      <RatingStars rating={business.rating} showCountText={false} size="lg" />
                    </div>
                    <p className="text-xs text-slate-500">
                      Based on {business.reviewCount} customer ratings
                    </p>
                  </div>

                  {/* Rating Bars */}
                  <div className="flex-1 max-w-xs w-full space-y-1.5">
                    {ratingDistribution.map(({ stars, percentage }) => (
                      <div key={stars} className="flex items-center gap-2 text-xs">
                        <span className="w-6 text-slate-600 font-medium tabular-nums">{stars}★</span>
                        <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-marigold-500 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="w-8 text-right text-slate-400 tabular-nums">
                          {Math.round(percentage)}%
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="shrink-0">
                    <button
                      onClick={() => {
                        if (!currentUser) {
                          addToast('Sign In Required', 'Please sign in or create an account to write a review.', 'info');
                          openAuthModal();
                          return;
                        }
                        openReviewModal(business);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-plum-700 hover:bg-plum-800 text-white font-semibold text-xs transition-colors shadow-soft cursor-pointer"
                    >
                      Write a Review
                    </button>
                  </div>
                </div>

                {/* Review Cards */}
                <div className="space-y-4">
                  {businessReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-5 rounded-2xl border border-surface-border bg-white shadow-soft"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-plum-100 text-plum-800 flex items-center justify-center font-bold text-xs font-heading">
                            {rev.userName.charAt(0)}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900">
                              {rev.userName}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {rev.date}
                            </p>
                          </div>
                        </div>

                        <div className="bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 text-marigold-600 text-xs font-bold flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>{rev.rating}</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed mb-3">
                        {rev.comment}
                      </p>

                      {rev.photos && rev.photos.length > 0 && (
                        <div className="flex gap-2 mb-3">
                          {rev.photos.map((p, idx) => (
                            <img
                              key={idx}
                              src={p}
                              alt="Review attachment"
                              className="w-16 h-16 rounded-xl object-cover border border-surface-border cursor-pointer hover:opacity-90"
                              onClick={() => {
                                setActiveLightboxIndex(0);
                                setLightboxOpen(true);
                              }}
                            />
                          ))}
                        </div>
                      )}

                      {/* Owner Reply */}
                      {rev.ownerReply && (
                        <div className="mt-3 p-3 bg-plum-50/70 rounded-xl border border-plum-100 text-xs">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold text-plum-900">
                              Response from {business.name}
                            </span>
                            <span className="text-[10px] text-plum-600">
                              {rev.ownerReply.date}
                            </span>
                          </div>
                          <p className="text-slate-600 leading-relaxed">
                            {rev.ownerReply.comment}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: Location & Service Area */}
            {activeTab === 'location' && (
              <div className="space-y-6">
                <div className="p-6 bg-surface-soft rounded-2xl border border-surface-border">
                  <h3 className="text-lg font-bold text-slate-900 font-heading mb-2">
                    Address & Pickup Point
                  </h3>
                  <p className="text-xs text-slate-700 leading-relaxed mb-4">
                    📍 {business.address}
                  </p>

                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Areas Covered for Delivery:
                  </h4>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {business.serviceArea.map((area, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-3 py-1 bg-white border border-surface-border rounded-xl font-medium text-slate-700"
                      >
                        ✓ {area}
                      </span>
                    ))}
                  </div>

                  <div className="p-4 bg-white rounded-xl border border-surface-border text-xs text-slate-600 leading-relaxed">
                    💬 <strong>Need delivery outside listed areas?</strong> Discuss with {business.ownerName} on WhatsApp. Parcel/courier service across Kerala is supported for non-perishable goods!
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Desktop Sticky Quick Enquiry & Info Sidebar */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              {/* Quick Direct Lead Form */}
              <div className="p-5 bg-white rounded-2xl border border-surface-border shadow-soft">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-plum-100 text-plum-800 flex items-center justify-center">
                    <Send className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 font-heading">
                      Enquire with {business.ownerName.split(' ')[0]}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Typically responds in {business.avgResponseTime}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSidebarEnquiry} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={sidebarName}
                      onChange={(e) => setSidebarName(e.target.value)}
                      placeholder="e.g. Anjali Nair"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={16}
                      value={sidebarPhone}
                      onChange={(e) => {
                        setSidebarPhone(sanitizeMobileInput(e.target.value));
                        if (sidebarPhoneError) setSidebarPhoneError('');
                      }}
                      onBlur={() => {
                        if (sidebarPhone.trim()) {
                          const check = validateIndianMobile(sidebarPhone);
                          setSidebarPhoneError(check.isValid ? '' : (check.error || ''));
                        }
                      }}
                      placeholder="+91 94470 XXXXX"
                      className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none focus:ring-2 ${
                        sidebarPhoneError
                          ? 'border-red-400 focus:ring-red-400'
                          : 'border-surface-border focus:ring-plum-700'
                      }`}
                    />
                    {sidebarPhoneError && (
                      <p className="text-[11px] text-red-600 mt-1">{sidebarPhoneError}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Your Requirement
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={sidebarReq}
                      onChange={(e) => setSidebarReq(e.target.value)}
                      placeholder="e.g. Need 2kg chocolate cake for 20th Oct..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Quantity
                      </label>
                      <input
                        type="text"
                        value={sidebarQty}
                        onChange={(e) => setSidebarQty(e.target.value)}
                        placeholder={
                          business.category === 'bakery-cakes'
                            ? 'e.g. 1 kg, 2 kg'
                            : business.category === 'catering-meals'
                            ? 'e.g. 15 pax, 5kg pot'
                            : 'e.g. 1 unit / custom'
                        }
                        className="w-full px-3 py-1.5 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Date
                      </label>
                      <input
                        type="date"
                        value={sidebarDate}
                        onChange={(e) => setSidebarDate(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={sidebarSubmitting}
                    className="w-full py-2.5 px-4 rounded-xl bg-plum-700 hover:bg-plum-800 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-soft cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{sidebarSubmitting ? 'Sending...' : 'Send Direct Lead'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!currentUser) {
                        addToast('Sign In Required', 'Please sign in or create an account to contact this seller on WhatsApp.', 'info');
                        openAuthModal();
                        return;
                      }
                      const url = buildWhatsAppLink(business.whatsapp, business.name);
                      window.open(url, '_blank', 'noopener,noreferrer');
                    }}
                    className="w-full py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-soft cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-current" />
                    <span>Chat on WhatsApp</span>
                  </button>
                </form>
              </div>

              {/* Similar Businesses */}
              {similarBusinesses.length > 0 && (
                <div className="p-5 bg-surface-soft rounded-2xl border border-surface-border">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-heading mb-3">
                    Similar in {business.subcategory}
                  </h4>
                  <div className="space-y-3">
                    {similarBusinesses.map((sb) => (
                      <Link
                        key={sb.id}
                        to={`/business/${sb.id}`}
                        className="flex items-center gap-3 p-2 bg-white rounded-xl border border-surface-border hover:border-plum-300 transition-colors group"
                      >
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                          <img
                            src={sb.coverImage}
                            alt={sb.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-900 truncate group-hover:text-plum-700">
                            {sb.name}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {sb.locality} · {sb.distanceKm} km
                          </p>
                          <div className="flex items-center gap-1 text-marigold-500 text-[10px] font-bold mt-0.5">
                            <Star className="w-3 h-3 fill-current" />
                            <span>{sb.rating.toFixed(1)}</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8 animate-in fade-in">
          <div className="flex items-center justify-between text-white">
            <span className="text-sm font-semibold">
              {business.name} · Photo {activeLightboxIndex + 1} of {allPhotos.length}
            </span>
            <button
              onClick={() => setLightboxOpen(false)}
              className="p-2 text-white hover:bg-white/20 rounded-full transition-colors cursor-pointer"
              aria-label="Close lightbox"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center p-4">
            <img
              src={allPhotos[activeLightboxIndex]}
              alt={`Full view ${activeLightboxIndex + 1}`}
              className="max-h-[75vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
          </div>

          <div className="flex gap-2 justify-center overflow-x-auto no-scrollbar py-2">
            {allPhotos.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveLightboxIndex(idx)}
                className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${activeLightboxIndex === idx ? 'border-marigold-500 scale-105' : 'border-transparent opacity-60'
                  }`}
              >
                <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
