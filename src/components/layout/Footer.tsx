import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Mail, MapPin, Instagram, Facebook, Youtube } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Footer: React.FC = () => {
  const { categories, setActiveLocation } = useApp();

  return (
    <footer className="bg-surface-soft border-t border-surface-border pt-12 pb-24 md:pb-12 text-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand & Purpose */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-1.5 mb-3">
              <span className="text-2xl font-extrabold tracking-tight text-slate-900 font-heading">
                EnteShop
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-marigold-500 shadow-sm" />
            </Link>
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm mb-4">
              Kerala's dedicated discovery and lead platform celebrating home-based women entrepreneurs. We connect discerning families with authentic homemade catering, artisan cakes, bespoke tailoring, and local handcrafted treasures.
            </p>
            <div className="flex items-center gap-3 text-slate-400">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="p-2 rounded-xl bg-white border border-surface-border text-slate-600 hover:text-plum-700 hover:border-plum-300 transition-colors" aria-label="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="p-2 rounded-xl bg-white border border-surface-border text-slate-600 hover:text-plum-700 hover:border-plum-300 transition-colors" aria-label="Facebook">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="p-2 rounded-xl bg-white border border-surface-border text-slate-600 hover:text-plum-700 hover:border-plum-300 transition-colors" aria-label="YouTube">
                <Youtube className="w-4 h-4" />
              </a>
              <a href="https://wa.me/919447128910" target="_blank" rel="noreferrer" className="p-2 rounded-xl bg-white border border-surface-border text-slate-600 hover:text-emerald-600 hover:border-emerald-300 transition-colors" aria-label="WhatsApp Support">
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Popular Categories */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-heading mb-4">
              Explore Categories
            </h4>
            <ul className="space-y-2 text-xs">
              {categories.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <Link
                    to={`/explore?category=${c.id}`}
                    className="text-slate-600 hover:text-plum-700 hover:underline transition-colors"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/explore" className="text-plum-700 font-semibold hover:underline">
                  View all 14 categories →
                </Link>
              </li>
            </ul>
          </div>

          {/* For Business Owners */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-heading mb-4">
              For Women Entrepreneurs
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  to="/register-business"
                  className="text-slate-800 font-semibold hover:text-plum-700 transition-colors"
                >
                  List your home business
                </Link>
              </li>
              <li>
                <Link
                  to="/owner/login"
                  className="text-plum-700 font-semibold hover:underline transition-colors"
                >
                  Business Owner Login →
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="text-slate-600 hover:text-plum-700 transition-colors"
                >
                  Owner Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="text-slate-500 hover:text-slate-800 transition-colors"
                >
                  Admin Portal Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Localities */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-heading mb-4">
              Kerala Hubs
            </h4>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {['Manjeri', 'Malappuram', 'Perinthalmanna', 'Kozhikode', 'Kochi', 'Tirur'].map((hub) => (
                <button
                  key={hub}
                  onClick={() => setActiveLocation(hub as any)}
                  className="text-[11px] px-2 py-1 rounded-md bg-white border border-surface-border text-slate-600 hover:text-plum-700 hover:border-plum-300 transition-colors cursor-pointer"
                >
                  {hub}
                </button>
              ))}
            </div>
            <div className="space-y-1.5 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-plum-700 shrink-0" />
                <span>Malappuram & Across Kerala</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-plum-700 shrink-0" />
                <span>hello@enteshopkerala.in</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="border-t border-surface-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> for women entrepreneurs in Kerala
          </p>
          <p className="font-medium text-slate-700">
            Built by Ash Creative Studio
          </p>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>© 2026 EnteShop</span>
            <span aria-hidden="true">·</span>
            <span>Zero Commission Platform</span>
            <span aria-hidden="true">·</span>
            <span>Direct WhatsApp Leads</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
