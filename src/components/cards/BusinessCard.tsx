import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, MessageCircle, Sparkles, Clock } from 'lucide-react';
import { Business } from '../../types';
import { useApp } from '../../context/AppContext';
import { RatingStars } from '../common/RatingStars';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { buildWhatsAppLink } from '../../utils/filterLogic';

interface BusinessCardProps {
  business: Business;
  compact?: boolean;
}

export const BusinessCard: React.FC<BusinessCardProps> = ({ business, compact = false }) => {
  const {
    isBusinessSaved,
    toggleSaveBusiness,
    openEnquiryModal,
    currentUser,
    openAuthModal,
    addToast,
  } = useApp();
  const saved = isBusinessSaved(business.id);

  const handleHeartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser) {
      addToast('Sign In Required', 'Please sign in or create an account to save businesses to your favorites.', 'info');
      openAuthModal();
      return;
    }
    toggleSaveBusiness(business.id);
  };

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser) {
      addToast('Sign In Required', 'Please sign in or create an account to contact this seller on WhatsApp.', 'info');
      openAuthModal();
      return;
    }
    const url = buildWhatsAppLink(business.whatsapp, business.name);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleQuickEnquiry = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser) {
      addToast('Sign In Required', 'Please sign in or create an account to submit an enquiry.', 'info');
      openAuthModal();
      return;
    }
    openEnquiryModal(business);
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 hover:border-plum-200 overflow-hidden shadow-soft hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
      {/* 4:3 Image Container with Overlays */}
      <Link to={`/business/${business.id}`} className="block relative aspect-4/3 overflow-hidden bg-slate-100">
        <ImageWithFallback
          src={business.coverImage}
          alt={business.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105."
          fallbackText={business.name}
        />

        {/* Top Badges */}
        <div className="Absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-1.5 flex-wrap">
            {business.isFeatured && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-[10px] font-extrabold shadow-sm uppercase tracking-wider pointer-events-auto">
                <Sparkles className="w-3 h-3 fill-current" />
                Featured
              </span>
            )}
          </div>

          {/* Heart Save Button */}
          <button
            onClick={handleHeartClick}
            aria-label={saved ? `Remove ${business.name} from saved` : `Save ${business.name}`}
            className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-red-500 backdrop-blur-sm flex items-center justify-center transition-transform active:scale-90 shadow-sm pointer-events-auto cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${saved ? 'fill-red-500 text-red-500' : 'text-slate-700'
                }`}
            />
          </button>
        </div>

        {/* Bottom Status & Rating Bar inside photo scrim */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-3 pt-7 flex items-end justify-between text-white">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-md ${business.isOpenNow
                  ? 'bg-emerald-600/90 text-white'
                  : 'bg-slate-700/80 text-slate-200'
                }`}
            >
              <Clock className="w-3 h-3" />
              {business.isOpenNow ? 'Open Now' : business.closesAt ? `Closes ${business.closesAt}` : 'Closed'}
            </span>
          </div>

          <div className="bg-white/95 backdrop-blur-md rounded-lg px-2 py-0.5 text-slate-900 shadow-sm border border-white/60">
            <RatingStars rating={business.rating} reviewCount={business.reviewCount} size="sm" />
          </div>
        </div>
      </Link>

      {/* Card Content Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Locality badge row */}
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-plum-50 text-plum-700 text-[11px] font-semibold border border-plum-100/80 shrink min-w-0 truncate">
              {business.subcategory}
            </span>
            <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium shrink-0 ml-auto">
              <MapPin className="w-3.5 h-3.5 text-plum-500 shrink-0" />
              <span className="text-slate-600 font-medium">{business.locality}</span>
              <span className="text-slate-300">·</span>
              <span className="font-semibold text-slate-800">{business.distanceKm} km</span>
            </div>
          </div>

          {/* Business Name */}
          <Link
            to={`/business/${business.id}`}
            className="block text-base font-bold text-slate-900 font-heading hover:text-plum-700 transition-colors line-clamp-1 mb-1.5 group-hover:text-plum-700"
            title={business.name}
          >
            {business.name}
          </Link>

          {/* Short Tagline / Description */}
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3 min-h-[2.5rem]">
            {business.tagline}
          </p>

          {/* Product tags / Highlights */}
          {business.tags && business.tags.length > 0 && !compact && (
            <div className="flex items-center gap-1.5 flex-wrap mb-4 min-h-[1.75rem]">
              {business.tags.slice(0, 3).map((tag, i) => (
                <span
                  key={i}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-slate-50 text-slate-600 border border-slate-200/80 font-medium transition-colors hover:bg-slate-100 hover:text-slate-800"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons Row */}
        <div className="pt-3 border-t border-surface-border flex items-center gap-2 mt-auto">
          <button
            onClick={handleWhatsAppClick}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-semibold shadow-sm hover:shadow transition-all cursor-pointer"
            aria-label={`Chat on WhatsApp with ${business.name}`}
          >
            <MessageCircle className="w-3.5 h-3.5 fill-current" />
            <span>WhatsApp</span>
          </button>

          <button
            onClick={handleQuickEnquiry}
            className="py-2 px-3 rounded-xl bg-plum-50 hover:bg-plum-100 active:scale-[0.98] text-plum-800 text-xs font-semibold transition-all border border-plum-200/70 hover:border-plum-300 cursor-pointer"
            aria-label={`Quick enquiry for ${business.name}`}
          >
            Enquire
          </button>

          <Link
            to={`/business/${business.id}`}
            className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-slate-700 hover:text-slate-900 text-xs font-medium transition-all text-center"
          >
            Details
          </Link>
        </div>
      </div>
    </div>
  );
};
