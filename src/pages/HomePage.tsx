import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Store,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CategoryTile } from '../components/common/CategoryTile';
import { CategoryMarquee } from '../components/common/CategoryMarquee';
import { Carousel } from '../components/common/Carousel';
import { BusinessCard } from '../components/cards/BusinessCard';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { LocationDropdown } from '../components/common/LocationDropdown';

export const HomePage: React.FC = () => {
  const {
    activeLocation,
    setActiveLocation,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    categories,
    businesses,
  } = useApp();

  const navigate = useNavigate();

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/explore');
    }
  };

  const handleQuickSearchTag = (tag: string) => {
    setSearchQuery(tag);
    navigate(`/explore?search=${encodeURIComponent(tag)}`);
  };

  const approvedBusinesses = businesses.filter((b) => b.approvalStatus === 'Approved');

  const topRatedBusinesses = [...approvedBusinesses]
    .filter((b) => b.locality === activeLocation || b.distanceKm <= 20)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 8);
  const newBusinesses = [...approvedBusinesses]
    .filter((b) => b.locality === activeLocation || b.distanceKm <= 25)
    .reverse()
    .slice(0, 8);
  const bakeryBusinesses = approvedBusinesses.filter((b) => b.category === 'bakery-cakes');

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-plum-50/70 via-white to-white pt-8 pb-14 sm:pt-12 sm:pb-20 border-b border-surface-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Headlines & High-Intent Search Bar */}
            <div className="lg:col-span-7">
              {/* Clean, balanced 2-line headline with seamless SVG wave accent */}
              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] xl:text-5xl font-extrabold text-slate-900 font-heading tracking-tight leading-[1.18] mb-4">
                <span className="block">When passion meets purpose</span>
                <span className="block mt-1 sm:mt-2 text-plum-700 relative inline-block">
                  <span className="relative z-10">Every creation tells a story</span>
                  <svg
                    className="absolute -bottom-2.5 left-0 w-full h-3.5 text-marigold-400 -z-0"
                    viewBox="0 0 280 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M 2 8 Q 12 1, 22 8 T 42 8 T 62 8 T 82 8 T 102 8 T 122 8 T 142 8 T 162 8 T 182 8 T 202 8 T 222 8 T 242 8 T 262 8 T 278 8"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 mb-7 leading-relaxed max-w-xl">
                Discover exceptional home bakers, authentic Malabar caterers, bridal tailors, and handloom artisans. Connect directly on WhatsApp with zero middleman markup.
              </p>

              {/* Prominent Search Card */}
              <form
                onSubmit={handleHeroSearch}
                className="bg-white p-2 sm:p-2.5 rounded-2xl border border-plum-200/80 shadow-soft-lg flex flex-col sm:flex-row gap-2 max-w-2xl focus-within:ring-2 focus-within:ring-plum-700/20 focus-within:border-plum-500 transition-all"
              >
                {/* Search Input */}
                <div className="flex-1 flex items-center px-3.5 py-2.5 bg-surface-soft rounded-xl border border-surface-border/80">
                  <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search cakes, biryani, bridal tailoring, jewellery..."
                    className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
                  />
                </div>

                {/* Location Select */}
                <LocationDropdown variant="hero" />

                <button
                  type="submit"
                  className="py-3 px-6 rounded-xl bg-plum-700 hover:bg-plum-800 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-soft hover:shadow-md cursor-pointer shrink-0 active:scale-[0.98]"
                >
                  <span>Search</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Popular Search Tags */}
              <div className="flex items-center gap-2 mt-3.5 flex-wrap max-w-2xl">
                <span className="text-xs font-semibold text-slate-400">Popular:</span>
                {['Custom Cakes', 'Malabar Dum Biryani', 'Bridal Mehendi', 'Kerala Sadhya', 'Home Daycare'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleQuickSearchTag(tag)}
                    className="text-xs font-medium text-slate-600 bg-plum-50/70 hover:bg-plum-100 hover:text-plum-900 px-2.5 py-1 rounded-lg border border-plum-100 transition-colors cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              {/* Trust Row */}
              <div className="grid grid-cols-3 gap-4 sm:gap-6 mt-8 pt-6 border-t border-surface-border/80 max-w-2xl">
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading tabular-nums">
                    100+
                  </p>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Verified Home Businesses</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading tabular-nums">
                    14
                  </p>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Curated Categories</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-emerald-700 font-heading tabular-nums flex items-center gap-1.5">
                    <MessageCircle className="w-5 h-5 fill-emerald-600 text-emerald-600" />
                    <span>100%</span>
                  </p>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Direct WhatsApp · Zero Fee</p>
                </div>
              </div>
            </div>

            {/* Right Column: 4-Photo Collage */}
            <div className="lg:col-span-5 relative lg:pl-2">
              {/* 2-Column Staggered Grid */}
              <div className="grid grid-cols-2 gap-3.5 sm:gap-4 max-w-md mx-auto pt-2 pb-2">
                <div className="space-y-3.5 sm:space-y-4">
                  {/* Photo 1: Custom Cake */}
                  <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-soft aspect-3/4 group border border-slate-100">
                    <ImageWithFallback
                      src="/images/artisan-custom-cake.jpg"
                      alt="Artisan cake"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      fallbackText="Artisan Cake"
                    />
                  </div>

                  {/* Photo 2: Handloom & Stitching */}
                  <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-soft aspect-4/3 group border border-slate-100">
                    <ImageWithFallback
                      src="/images/aari-blouse-embroidery.jpg"
                      alt="Bridal blouse embroidery"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      fallbackText="Aari & Blouse Design"
                    />
                  </div>
                </div>

                <div className="space-y-3.5 sm:space-y-4 pt-6">
                  {/* Photo 3: Authentic Malabar Dum Biryani */}
                  <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-soft aspect-4/3 group border border-slate-100">
                    <ImageWithFallback
                      src="/images/malabar-dum-biryani.jpg"
                      alt="Malabar Biryani"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      fallbackText="Malabar Dum Biryani"
                    />
                  </div>

                  {/* Photo 4: Handcrafted Jewellery */}
                  <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-soft aspect-3/4 group border border-slate-100">
                    <ImageWithFallback
                      src="/images/handcrafted-jewellery.jpg"
                      alt="Handcrafted Jewellery"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      fallbackText="Handcrafted Jewellery"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Strip (Animated Marquee) */}
      <section className="py-9 bg-surface-soft/60 border-b border-surface-border overflow-hidden">
        <CategoryMarquee
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={(categoryId) => {
            setSelectedCategory(categoryId);
            navigate(`/explore?category=${categoryId}`);
          }}
          onViewAll={() => {
            setSelectedCategory('all');
            navigate('/explore');
          }}
          direction="right"
        />
      </section>

      {/* Carousels Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Rated This Week Carousel */}
        <Carousel
          title="Top Rated This Week"
          subtitle="Loved by local families with 4.8+ verified review ratings"
          viewAllLink="/explore?sort=rating"
        >
          {topRatedBusinesses.map((b) => (
            <div key={b.id} className="w-[300px] sm:w-[340px] shrink-0 snap-start">
              <BusinessCard business={b} />
            </div>
          ))}
        </Carousel>

        {/* Popular in Bakery & Cakes Carousel */}
        <Carousel
          title="Popular in Bakery & Cakes"
          subtitle="Celebration cakes, sweet bento boxes, and rich brownies"
          viewAllLink="/explore?category=bakery-cakes"
        >
          {bakeryBusinesses.map((b) => (
            <div key={b.id} className="w-[300px] sm:w-[340px] shrink-0 snap-start">
              <BusinessCard business={b} />
            </div>
          ))}
        </Carousel>

        {/* New on EnteShop Carousel */}
        <Carousel
          title="New on EnteShop"
          subtitle="Fresh talents recently registered across Kerala"
          viewAllLink="/explore?sort=newest"
        >
          {newBusinesses.map((b) => (
            <div key={b.id} className="w-[300px] sm:w-[340px] shrink-0 snap-start">
              <BusinessCard business={b} />
            </div>
          ))}
        </Carousel>
      </div>

      {/* How It Works Section */}
      <section className="py-16 bg-surface-soft border-y border-surface-border my-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-plum-700 font-heading">
              Zero Hassle · Zero Commission
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading mt-2">
              How EnteShop Works
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Three simple steps to discover, connect, and support passionate women creators in Kerala.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-soft text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-2xl bg-plum-100 text-plum-700 flex items-center justify-center mb-4 text-xl font-bold font-heading">
                1
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-heading mb-2">
                Search Local Talents
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Filter by your town in Kerala, view real portfolios, transparent prices, customer photos, and verified reviews.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-soft text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-2xl bg-marigold-100 text-marigold-600 flex items-center justify-center mb-4 text-xl font-bold font-heading">
                2
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-heading mb-2">
                Connect on WhatsApp
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Skip impersonal online carts. One tap opens WhatsApp with your pre-filled inquiry to discuss custom designs and timing.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-soft text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4 text-xl font-bold font-heading">
                3
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-heading mb-2">
                Get It Done Locally
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Receive fresh homemade orders delivered directly to your doorstep. Rate and help your favorite neighbor flourish!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Banner for Business Owners */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#290E33] bg-gradient-to-r from-plum-900 via-plum-800 to-plum-950 rounded-3xl p-8 sm:p-12 text-white shadow-soft-lg flex flex-col lg:flex-row items-center justify-between gap-8 relative overflow-hidden">
            {/* Background design elements */}
            <div className="absolute -top-12 -right-12 w-96 h-96 bg-marigold-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-xl z-10 text-center lg:text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-marigold-400 text-xs font-semibold mb-4 border border-white/10">
                <Store className="w-3.5 h-3.5" />
                <span>Join 500+ Kerala Women Entrepreneurs</span>
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold font-heading tracking-tight mb-3 text-white">
                Run a business from home? List it on EnteShop.
              </h2>
              <p className="text-sm sm:text-base text-plum-100 leading-relaxed mb-6">
                Get direct WhatsApp inquiries from genuine buyers in your locality. Keep 100% of your earnings with zero sales commissions.
              </p>
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-plum-200">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-marigold-400" />
                  Direct WhatsApp Leads
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-marigold-400" />
                  Zero Commission
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-marigold-400" />
                  Free 30-Day Pro Trial
                </span>
              </div>
            </div>

            <div className="z-10 flex flex-col sm:flex-row gap-3 shrink-0">
              <button
                onClick={() => navigate('/register-business')}
                className="px-6 py-3.5 bg-marigold-500 hover:bg-marigold-400 text-slate-950 font-bold text-sm rounded-xl transition-all shadow-soft flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Register Your Business</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-sm rounded-xl transition-all border border-white/25 backdrop-blur-xs flex items-center justify-center cursor-pointer"
              >
                <span>Explore Owner Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
