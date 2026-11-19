import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Store, Package, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BusinessCard } from '../components/cards/BusinessCard';
import { ProductCard } from '../components/cards/ProductCard';
import { EmptyState } from '../components/common/EmptyState';

export const SavedPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    savedBusinessIds,
    savedProductIds,
    businesses,
    products,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'businesses' | 'products'>('businesses');

  const savedBusinesses = businesses.filter((b) => savedBusinessIds.includes(b.id));
  const savedProducts = products.filter((p) => savedProductIds.includes(p.id));

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back navigation */}
        <div className="mb-4">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 hover:text-plum-900 font-medium text-xs rounded-xl border border-slate-200 transition-all shadow-2xs cursor-pointer group"
            title="Go back"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:text-plum-700 transition-transform group-hover:-translate-x-0.5" />
            <span>Back</span>
          </button>
        </div>

        <div className="pb-6 border-b border-surface-border mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-plum-50 text-plum-800 text-xs font-semibold mb-2">
            <Heart className="w-3.5 h-3.5 fill-red-500 text-red-500" />
            <span>Your Curated Collection</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
            Saved Favourites
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Revisit your preferred home bakers, caterers, tailors, and handloom crafts
          </p>

          {/* Segmented Tabs */}
          <div className="flex items-center gap-2 mt-6 p-1 bg-surface-soft rounded-2xl border border-surface-border w-fit">
            <button
              onClick={() => setActiveTab('businesses')}
              className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer ${
                activeTab === 'businesses'
                  ? 'bg-white text-plum-900 shadow-sm ring-1 ring-plum-700/20'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Store className="w-4 h-4 text-plum-700" />
              <span>Businesses ({savedBusinesses.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer ${
                activeTab === 'products'
                  ? 'bg-white text-plum-900 shadow-sm ring-1 ring-plum-700/20'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Package className="w-4 h-4 text-plum-700" />
              <span>Products & Services ({savedProducts.length})</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Saved Businesses */}
        {activeTab === 'businesses' && (
          <div>
            {savedBusinesses.length === 0 ? (
              <EmptyState
                icon={<Heart className="w-8 h-8 text-plum-700" />}
                title="No saved businesses yet"
                description="Tap the heart icon on any home business card to keep track of your favorites in Kerala."
                actionLabel="Explore local businesses"
                onAction={() => navigate('/explore')}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedBusinesses.map((b) => (
                  <BusinessCard key={b.id} business={b} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Saved Products */}
        {activeTab === 'products' && (
          <div>
            {savedProducts.length === 0 ? (
              <EmptyState
                icon={<Package className="w-8 h-8 text-plum-700" />}
                title="No saved products yet"
                description="Save celebration cakes, biryani pots, bridal blouses, and resin art to compare or enquire anytime."
                actionLabel="Discover creations"
                onAction={() => navigate('/explore')}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {savedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
