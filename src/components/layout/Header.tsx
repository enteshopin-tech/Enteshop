import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Heart,
  User,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  ShieldAlert,
  PlusCircle,
  Store,
  Compass,
  ShoppingBag,
  Wallet,
  Users,
  Building,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LocationDropdown } from '../common/LocationDropdown';
import { CategoryDropdown } from '../common/CategoryDropdown';

export const Header: React.FC = () => {
  const {
    savedBusinessIds,
    savedProductIds,
    searchQuery,
    setSearchQuery,
    currentUser,
    logout,
    openAuthModal,
    loginAs,
    businesses,
  } = useApp();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const totalSaved = savedBusinessIds.length + savedProductIds.length;

  // Helper normalizers for phone and text comparison
  const normalizeDigits = (p?: string) => (p ? p.replace(/\D/g, '').slice(-10) : '');
  const normalizeText = (t?: string) => (t ? t.trim().toLowerCase() : '');

  // Check if current user has a registered business and verify its approval status
  const userBusiness = currentUser?.businessId
    ? businesses.find((b) => b.id === currentUser.businessId)
    : businesses.find((b) => {
        const uPhone = normalizeDigits(currentUser?.phone);
        const bPhone = normalizeDigits(b.phone);
        const uName = normalizeText(currentUser?.name);
        const bName = normalizeText(b.ownerName);
        const phoneMatch = Boolean(uPhone && bPhone && uPhone.length >= 10 && uPhone === bPhone);
        const nameMatch = Boolean(uName && bName && (uName === bName || bName.includes(uName) || uName.includes(bName)));
        return phoneMatch || nameMatch;
      });

  const isStorePending = Boolean(userBusiness && userBusiness.approvalStatus === 'Pending');
  const isApprovedOwner = Boolean(
    currentUser?.role === 'owner' &&
    !isStorePending &&
    (!userBusiness || userBusiness.approvalStatus === 'Approved')
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery.trim())}`);
    } else if (location.pathname !== '/explore') {
      navigate('/explore');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-surface-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-3 sm:gap-6">
          {/* Logo & Location Lockup */}
          <div className="flex items-center gap-3 sm:gap-6 shrink-0">
            <Link to="/" className="flex items-center gap-1.5 group select-none">
              <span className="text-2xl sm:text-3xl font-extrabold tracking-tight font-heading flex items-center transition-transform group-hover:scale-[1.02]">
                <span className="text-plum-800">Ente</span>
                <span className="text-marigold-600">Shop</span>
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-marigold-500 shadow-sm" />
            </Link>

            {/* Location Selector Dropdown */}
            <LocationDropdown variant="header" />
          </div>

          {/* Desktop Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center flex-1 max-w-xl mx-2 bg-surface-soft border border-surface-border rounded-xl px-3 py-1.5 shadow-xs focus-within:ring-2 focus-within:ring-plum-700/30 focus-within:border-plum-700 transition-all"
          >
            <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cakes, biryani, mehendi, tailoring, tuition..."
              className="bg-transparent flex-1 text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
            />
            {/* Category quick filter inside search */}
            <div className="border-l border-surface-border pl-1.5 ml-1.5 shrink-0">
              <CategoryDropdown variant="search-bar" />
            </div>
          </form>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Saved Heart Link (Wishlist) */}
            <Link
              to="/saved"
              aria-label={`Saved items (${totalSaved})`}
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/80 text-slate-700 hover:text-plum-700 transition-all shadow-2xs cursor-pointer group shrink-0"
              title="Saved Items / Wishlist"
            >
              <Heart
                className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                  totalSaved > 0 ? 'text-rose-500 fill-rose-500' : 'text-slate-600'
                }`}
              />
              {totalSaved > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-marigold-500 text-slate-950 text-[10px] font-bold flex items-center justify-center tabular-nums shadow-xs ring-2 ring-white">
                  {totalSaved}
                </span>
              )}
            </Link>

            {/* Direct Role-Based Dashboard Navigation Button */}
            {currentUser?.role === 'admin' ? (
              <Link
                to="/admin"
                className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-amber-950 bg-amber-400 hover:bg-amber-500 transition-colors shadow-soft"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-slate-950" />
                <span>Admin Dashboard</span>
              </Link>
            ) : isStorePending ? (
              /* When Store application is waiting for admin verification */
              <div className="hidden lg:flex items-center gap-2">
                <Link
                  to="/customer/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:text-plum-900 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-plum-700" />
                  <span>My Orders</span>
                </Link>
                <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200/80 shadow-xs">
                  <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                  <span>Store Pending Admin Approval</span>
                </div>
              </div>
            ) : isApprovedOwner ? (
              <Link
                to="/dashboard"
                className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-plum-700 hover:bg-plum-800 transition-colors shadow-soft cursor-pointer"
              >
                <Store className="w-3.5 h-3.5" />
                <span>Owner Dashboard</span>
              </Link>
            ) : currentUser?.role === 'customer' ? (
              <div className="hidden lg:flex items-center gap-2">
                <Link
                  to="/customer/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:text-plum-900 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-plum-700" />
                  <span>My Orders</span>
                </Link>
                <Link
                  to="/register-business"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-plum-900 bg-plum-50 hover:bg-plum-100 border border-plum-200 transition-colors shadow-xs"
                >
                  <Store className="w-3.5 h-3.5 text-plum-700" />
                  <span>Sell on EnteShop</span>
                </Link>
              </div>
            ) : (
              <div className="hidden lg:flex items-center gap-2">
                <button
                  onClick={openAuthModal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-plum-900 bg-plum-50 hover:bg-plum-100 border border-plum-200 transition-colors cursor-pointer"
                >
                  <span>Sign In</span>
                </button>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-plum-700 hover:bg-plum-800 transition-colors shadow-soft"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Register</span>
                </Link>
              </div>
            )}

            {/* User Account / Profile Menu */}
            {currentUser ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl hover:bg-surface-soft border border-surface-border transition-colors cursor-pointer"
                  aria-label="User account menu"
                  aria-expanded={isUserMenuOpen}
                >
                  <div className="w-7 h-7 rounded-full bg-plum-700 text-white flex items-center justify-center text-xs font-bold font-heading">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-bold text-slate-900 leading-tight truncate max-w-[110px]">
                      {currentUser.name}
                    </p>
                    <p className={`text-[10px] capitalize font-medium ${
                      isStorePending ? 'text-amber-700 font-bold' : 'text-plum-700'
                    }`}>
                      {currentUser.role === 'admin'
                        ? 'Platform Admin'
                        : isStorePending
                        ? 'Store Pending Approval'
                        : isApprovedOwner
                        ? 'Business Owner'
                        : 'Customer (Buyer)'}
                    </p>
                  </div>
                  <ChevronDown className="w-3 h-3 text-slate-400 hidden sm:block" />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-soft-lg border border-surface-border p-2 z-50 animate-in fade-in slide-in-from-top-2">
                    {/* Role Header Badge */}
                    <div className="px-3 py-2 border-b border-surface-border mb-1.5">
                      <p className="text-xs font-bold text-slate-900">
                        {currentUser.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {currentUser.phone || currentUser.email || `@${currentUser.name.toLowerCase().replace(/\s+/g, '')}`}
                      </p>
                      <span className={`inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                        currentUser.role === 'admin'
                          ? 'bg-amber-100 text-amber-900'
                          : isStorePending
                          ? 'bg-amber-100 text-amber-900 border border-amber-300/80'
                          : isApprovedOwner
                          ? 'bg-plum-100 text-plum-900'
                          : 'bg-emerald-100 text-emerald-900'
                      }`}>
                        {currentUser.role === 'admin'
                          ? 'Platform Administrator'
                          : isStorePending
                          ? 'Store Pending Admin Approval'
                          : isApprovedOwner
                          ? 'Business Owner Account'
                          : 'Customer Account'}
                      </span>
                    </div>

                    {/* Pending Store Alert Notice Box */}
                    {isStorePending && userBusiness && (
                      <div className="mx-1 my-1.5 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-left">
                        <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs mb-1">
                          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0 animate-pulse" />
                          <span>Store: "{userBusiness.name}"</span>
                        </div>
                        <p className="text-[11px] text-amber-800 leading-relaxed mb-2">
                          Your business application is queued for admin verification. Once approved by the admin desk, your live store will be unlocked.
                        </p>
                        <Link
                          to="/admin?tab=businesses"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold text-[11px] transition-colors"
                        >
                          <ShieldAlert className="w-3 h-3 text-amber-900" />
                          <span>Admin Console: Review & Approve</span>
                        </Link>
                      </div>
                    )}

                    {/* ROLE 1: CUSTOMER MENU (Shown for buyers and pending applicants) */}
                    {(!isApprovedOwner && currentUser.role !== 'admin') && (
                      <div className="pb-1.5 mb-1.5 border-b border-surface-border space-y-0.5">
                        <Link
                          to="/customer/dashboard"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-plum-900 hover:bg-plum-50 rounded-xl transition-colors"
                        >
                          <ShoppingBag className="w-4 h-4 text-plum-700" />
                          <span>My Orders & Enquiries</span>
                        </Link>
                        <Link
                          to="/saved"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-surface-soft rounded-xl transition-colors"
                        >
                          <Heart className="w-4 h-4 text-rose-500" />
                          <span>Saved Kerala Shops ({totalSaved})</span>
                        </Link>
                        {!isStorePending && (
                          <Link
                            to="/register-business"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-surface-soft rounded-xl transition-colors"
                          >
                            <Store className="w-4 h-4 text-amber-600" />
                            <span>Register Business / Start Selling</span>
                          </Link>
                        )}
                      </div>
                    )}

                    {/* ROLE 2: OWNER MENU (Only shown when store is APPROVED) */}
                    {isApprovedOwner && (
                      <div className="pb-1.5 mb-1.5 border-b border-surface-border space-y-0.5">
                        <Link
                          to="/dashboard"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-plum-900 hover:bg-plum-50 rounded-xl transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-plum-700" />
                          <span>Owner Dashboard (Earnings & Orders)</span>
                        </Link>
                        <Link
                          to="/dashboard?tab=products"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-surface-soft rounded-xl transition-colors"
                        >
                          <Store className="w-4 h-4 text-slate-500" />
                          <span>Manage Catalog & Items</span>
                        </Link>
                        <Link
                          to="/dashboard?tab=leads"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-surface-soft rounded-xl transition-colors"
                        >
                          <Users className="w-4 h-4 text-slate-500" />
                          <span>Direct Customer Leads</span>
                        </Link>
                        <Link
                          to={userBusiness ? `/business/${userBusiness.id}` : '/explore'}
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-surface-soft rounded-xl transition-colors"
                        >
                          <Compass className="w-4 h-4 text-plum-700" />
                          <span>View Public Storefront</span>
                        </Link>
                      </div>
                    )}

                    {/* ROLE 3: ADMIN MENU */}
                    {currentUser.role === 'admin' && (
                      <div className="pb-1.5 mb-1.5 border-b border-surface-border space-y-0.5">
                        <Link
                          to="/admin"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-50 rounded-xl transition-colors"
                        >
                          <ShieldAlert className="w-4 h-4 text-amber-600" />
                          <span>Admin Dashboard</span>
                        </Link>
                        <Link
                          to="/admin?tab=approvals"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-surface-soft rounded-xl transition-colors"
                        >
                          <Building className="w-4 h-4 text-slate-500" />
                          <span>Pending Store Approvals</span>
                        </Link>
                        <Link
                          to="/explore"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-surface-soft rounded-xl transition-colors"
                        >
                          <Compass className="w-4 h-4 text-plum-700" />
                          <span>Explore Marketplace</span>
                        </Link>
                      </div>
                    )}

                    {/* General Sign Out */}
                    <div className="pt-1">
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          logout();
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors text-left cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex lg:hidden items-center gap-1.5 sm:gap-2">
                <button
                  onClick={openAuthModal}
                  className="px-3.5 py-2 rounded-xl bg-plum-700 hover:bg-plum-800 text-white font-bold text-xs transition-colors shadow-soft cursor-pointer"
                >
                  Sign In
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Search Bar below Header */}
        <div className="md:hidden pb-3 pt-1">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center bg-surface-soft border border-surface-border rounded-xl px-3 py-2 shadow-xs focus-within:ring-2 focus-within:ring-plum-700"
          >
            <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cakes, mehendi, catering..."
              className="bg-transparent flex-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
            />
          </form>
        </div>
      </div>
    </header>
  );
};
