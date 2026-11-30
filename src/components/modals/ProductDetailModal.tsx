import React, { useState, useEffect } from 'react';
import { X, MessageCircle, Heart, ShieldCheck, Clock, Share2, Sparkles, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { ImageWithFallback } from '../common/ImageWithFallback';
import { buildWhatsAppLink } from '../../utils/filterLogic';

export const ProductDetailModal: React.FC = () => {
  const {
    selectedProductDetail,
    setSelectedProductDetail,
    businesses,
    openEnquiryModal,
    isProductSaved,
    toggleSaveProduct,
    addToast,
    currentUser,
    openAuthModal,
  } = useApp();

  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);

  useEffect(() => {
    if (!selectedProductDetail) return;
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    };
  }, [selectedProductDetail]);

  if (!selectedProductDetail) return null;

  const product = selectedProductDetail;
  const parentBusiness = businesses.find((b) => b.id === product.businessId);
  const saved = isProductSaved(product.id);

  const activePrice = product.variants && product.variants.length > 0
    ? product.variants[selectedVariantIndex].price
    : product.price;

  const activePriceDisplay = product.variants && product.variants.length > 0
    ? `₹${product.variants[selectedVariantIndex].price}`
    : product.priceDisplay || `₹${product.price}`;

  const handleWhatsApp = () => {
    if (!parentBusiness) return;
    if (!currentUser) {
      addToast('Sign In Required', 'Please sign in or create an account to contact this seller on WhatsApp.', 'info');
      openAuthModal();
      return;
    }
    const variantName = product.variants ? product.variants[selectedVariantIndex].name : '';
    const itemDesc = variantName ? `${product.title} (${variantName})` : product.title;
    const url = buildWhatsAppLink(parentBusiness.whatsapp, parentBusiness.name, itemDesc);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleRequestQuote = () => {
    if (!parentBusiness) return;
    if (!currentUser) {
      addToast('Sign In Required', 'Please sign in or create an account to request a quote.', 'info');
      openAuthModal();
      return;
    }
    setSelectedProductDetail(null);
    openEnquiryModal(parentBusiness, product);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.title,
        text: `Check out ${product.title} from ${parentBusiness?.name || 'EnteShop'}!`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
      addToast('Link Copied', 'Product link copied to clipboard.', 'info');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-soft-lg border border-surface-border flex flex-col md:flex-row overflow-hidden">
        {/* Left: Product Image */}
        <div className="relative md:w-1/2 bg-slate-100 min-h-[260px] md:min-h-full">
          <ImageWithFallback
            src={product.image}
            alt={product.title}
            className="w-full h-full object-cover"
            fallbackText={product.title}
          />
          <button
            onClick={() => setSelectedProductDetail(null)}
            className="absolute top-3 left-3 md:hidden p-2 bg-white/90 backdrop-blur-sm rounded-full text-slate-700 shadow-sm"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute top-3 right-3 flex items-center gap-2">
            <button
              onClick={() => {
                if (!currentUser) {
                  addToast('Sign In Required', 'Please sign in or create an account to save products.', 'info');
                  openAuthModal();
                  return;
                }
                toggleSaveProduct(product.id);
              }}
              aria-label={saved ? 'Remove from saved' : 'Save product'}
              className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-700 backdrop-blur-sm flex items-center justify-center transition-transform active:scale-90 shadow-sm cursor-pointer"
            >
              <Heart
                className={`w-5 h-5 transition-colors ${
                  saved ? 'fill-red-500 text-red-500' : 'text-slate-700'
                }`}
              />
            </button>
            <button
              onClick={handleShare}
              aria-label="Share product"
              className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-700 backdrop-blur-sm flex items-center justify-center transition-transform active:scale-90 shadow-sm cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Info & Enquiries */}
        <div className="p-6 md:w-1/2 flex flex-col justify-between">
          <div>
            <div className="hidden md:flex justify-end mb-2">
              <button
                onClick={() => setSelectedProductDetail(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {parentBusiness && (
              <p className="text-xs font-semibold text-plum-700 mb-1">
                {parentBusiness.name} · {parentBusiness.locality}
              </p>
            )}

            <div className="flex items-center gap-2 mb-2">
              <StatusBadge status={product.availabilityTag} />
              {product.featured && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                  <Sparkles className="w-3 h-3 fill-current" />
                  Featured Creation
                </span>
              )}
            </div>

            <h3 className="text-xl font-bold text-slate-900 font-heading mb-2">
              {product.title}
            </h3>

            {/* Price block */}
            <div className="mb-4">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-slate-900 font-heading tabular-nums">
                  {activePriceDisplay}
                </span>
                {product.unit && (
                  <span className="text-xs text-slate-500">
                    /{product.unit}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Transparent local pricing · No platform commissions
              </p>
            </div>

            {/* Variants if any */}
            {product.variants && product.variants.length > 0 && (
              <div className="mb-4">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Choose Variant / Size:
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedVariantIndex(idx)}
                      className={`text-xs px-3 py-1.5 rounded-xl border font-medium transition-all cursor-pointer ${
                        selectedVariantIndex === idx
                          ? 'border-plum-700 bg-plum-50 text-plum-900 font-semibold ring-1 ring-plum-700'
                          : 'border-surface-border bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {v.name} - ₹{v.price}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div className="text-xs text-slate-600 leading-relaxed mb-6 space-y-2">
              <p>{product.description}</p>
            </div>

            <div className="space-y-1.5 py-3 border-y border-surface-border text-xs text-slate-500 mb-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>100% Homemade by verified woman entrepreneur</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Direct communication on WhatsApp · Safe handoff</span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="space-y-2 pt-2">
            <button
              onClick={handleWhatsApp}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-soft cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>Enquire on WhatsApp</span>
            </button>

            <button
              onClick={handleRequestQuote}
              className="w-full py-2.5 px-4 rounded-xl bg-plum-50 hover:bg-plum-100 text-plum-900 border border-plum-200 font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Request Quote or Callback</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
