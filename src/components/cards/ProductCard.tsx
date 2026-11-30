import React from 'react';
import { Heart, MessageSquareText, Sparkles } from 'lucide-react';
import { Business, Product } from '../../types';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../common/StatusBadge';
import { ImageWithFallback } from '../common/ImageWithFallback';

interface ProductCardProps {
  product: Product;
  business?: Business;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, business }) => {
  const {
    isProductSaved,
    toggleSaveProduct,
    openEnquiryModal,
    setSelectedProductDetail,
    businesses,
    currentUser,
    openAuthModal,
    addToast,
  } = useApp();

  const saved = isProductSaved(product.id);
  const parentBusiness = business || businesses.find((b) => b.id === product.businessId);

  const handleHeartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      addToast('Sign In Required', 'Please sign in or create an account to save products.', 'info');
      openAuthModal();
      return;
    }
    toggleSaveProduct(product.id);
  };

  const handleEnquire = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      addToast('Sign In Required', 'Please sign in or create an account to enquire about this product.', 'info');
      openAuthModal();
      return;
    }
    if (parentBusiness) {
      openEnquiryModal(parentBusiness, product);
    }
  };

  const handleOpenDetail = () => {
    setSelectedProductDetail(product);
  };

  return (
    <div
      onClick={handleOpenDetail}
      className="group bg-white rounded-2xl border border-surface-border overflow-hidden shadow-soft shadow-soft-hover transition-all duration-300 flex flex-col h-full cursor-pointer"
    >
      {/* 4:3 Aspect Ratio Product Photo */}
      <div className="relative aspect-4/3 overflow-hidden bg-slate-100">
        <ImageWithFallback
          src={product.image}
          alt={product.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          fallbackText={product.title}
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
          <StatusBadge status={product.availabilityTag} size="sm" />

          <button
            onClick={handleHeartClick}
            aria-label={saved ? `Remove ${product.title} from saved` : `Save ${product.title}`}
            className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-red-600 backdrop-blur-sm flex items-center justify-center transition-transform active:scale-90 shadow-sm pointer-events-auto cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                saved ? 'fill-red-500 text-red-500' : 'text-slate-700'
              }`}
            />
          </button>
        </div>

        {product.featured && (
          <div className="absolute bottom-2 left-2 pointer-events-none">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-marigold-500 text-slate-900 text-[10px] font-bold shadow-sm">
              <Sparkles className="w-2.5 h-2.5 fill-current" />
              Specialty
            </span>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {parentBusiness && (
            <p className="text-[11px] font-medium text-plum-700 truncate mb-1">
              {parentBusiness.name}
            </p>
          )}

          <h4 className="text-sm font-bold text-slate-900 font-heading line-clamp-1 group-hover:text-plum-700 transition-colors mb-1.5">
            {product.title}
          </h4>

          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3">
            {product.description}
          </p>
        </div>

        <div className="pt-2.5 border-t border-surface-border flex items-center justify-between mt-auto">
          <div>
            <span className="text-base font-extrabold text-slate-900 font-heading tabular-nums">
              {product.priceDisplay || `₹${product.price}`}
            </span>
            {product.unit && (
              <span className="text-[11px] text-slate-500 ml-1">
                /{product.unit}
              </span>
            )}
          </div>

          <button
            onClick={handleEnquire}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-plum-700 hover:bg-plum-800 text-white text-xs font-semibold transition-colors shadow-sm cursor-pointer"
            aria-label={`Enquire about ${product.title}`}
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            <span>Enquire</span>
          </button>
        </div>
      </div>
    </div>
  );
};
