import React, { useState, useMemo } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  CheckCircle2,
  Building,
  Tags,
  Users,
  Eye,
  CreditCard,
  MessageSquare,
  TrendingUp,
  Search,
  Check,
  Store,
  ExternalLink,
  ShieldCheck,
  LogOut,
  Trash2,
  Package,
  Image as ImageIcon,
  X,
  AlertTriangle,
  ZoomIn,
  Pencil,
  Utensils,
  Cake,
  Scissors,
  Sparkles,
  Gem,
  Palette,
  Gift,
  Home,
  GraduationCap,
  Laptop,
  PartyPopper,
  HeartHandshake,
  Activity,
  ShoppingBag,
  Plus,
  ArrowUpRight,
  ArrowRight,
  Filter,
  Layers,
  UserCheck,
  UserCog,
  User,
  MapPin,
  PhoneCall,
  MessageCircle,
  Calendar,
  FileText,
  Mail,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Business, Lead, LeadStatus, Product, UserAccount } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { KERALA_LOCALITIES } from '../../data/mockData';

const CATEGORY_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Utensils,
  Cake,
  Scissors,
  Sparkles,
  Gem,
  Palette,
  Gift,
  Home,
  GraduationCap,
  Laptop,
  PartyPopper,
  HeartHandshake,
  Activity,
  ShoppingBag,
};

export const AdminDashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'overview';
  const navigate = useNavigate();

  const {
    businesses,
    products,
    categories,
    users,
    leads,
    reviews,
    updateApprovalStatus,
    toggleFeatureBusiness,
    deleteBusiness,
    deleteProduct,
    updateBusiness,
    updateLeadStatus,
    addCategoryTag,
    removeCategoryTag,
    updateUserStatus,
    deleteUser,
    addToast,
    currentUser,
    loginAs,
    logout,
  } = useApp();

  const [categorySearch, setCategorySearch] = useState('');
  const [selectedSector, setSelectedSector] = useState<'all' | 'food' | 'lifestyle' | 'crafts' | 'services'>('all');
  const [inlineNewTagCatId, setInlineNewTagCatId] = useState<string | null>(null);
  const [inlineTagValue, setInlineTagValue] = useState('');
  const [isAddTagModalOpen, setIsAddTagModalOpen] = useState(false);
  const [modalSelectedCatId, setModalSelectedCatId] = useState('');
  const [modalTagValue, setModalTagValue] = useState('');

  // User Accounts Filter & Management State
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'customer' | 'owner' | 'admin'>('all');
  const [userStatusFilter, setUserStatusFilter] = useState<'all' | 'Active' | 'Suspended'>('all');
  const [userToDelete, setUserToDelete] = useState<UserAccount | null>(null);
  const [inspectUser, setInspectUser] = useState<UserAccount | null>(null);

  const handleAdminLogout = () => {
    logout();
    addToast('Signed Out', 'You have been logged out of the Admin Console.', 'info');
    navigate('/');
  };

  const [bizSearch, setBizSearch] = useState('');
  const [rejectModalBiz, setRejectModalBiz] = useState<Business | null>(null);
  const [rejectReason, setRejectReason] = useState('Incomplete address verification');
  const [bizToDelete, setBizToDelete] = useState<Business | null>(null);
  const [editingBiz, setEditingBiz] = useState<Business | null>(null);
  const [editForm, setEditForm] = useState<Partial<Business>>({});

  const handleOpenEdit = (biz: Business) => {
    setEditingBiz(biz);
    setEditForm({
      name: biz.name,
      ownerName: biz.ownerName,
      tagline: biz.tagline || '',
      description: biz.description || '',
      category: biz.category,
      subcategory: biz.subcategory,
      locality: biz.locality,
      district: biz.district,
      address: biz.address,
      phone: biz.phone,
      whatsapp: biz.whatsapp,
      email: biz.email || '',
      workingHours: biz.workingHours,
      priceRange: biz.priceRange,
      isVerified: biz.isVerified,
      isFeatured: biz.isFeatured,
      isOpenNow: biz.isOpenNow,
      approvalStatus: biz.approvalStatus,
      subscriptionStatus: biz.subscriptionStatus,
      logo: biz.logo,
      coverImage: biz.coverImage,
    });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBiz) return;

    updateBusiness(editingBiz.id, editForm);
    addToast(
      'Business Updated',
      `"${editForm.name || editingBiz.name}" records updated successfully.`,
      'success'
    );
    setEditingBiz(null);
  };
  const [selectedBizForProducts, setSelectedBizForProducts] = useState<Business | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [reviewStatus, setReviewStatus] = useState<Record<string, 'Published' | 'Flagged' | 'Hidden'>>({});
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState<'all' | LeadStatus>('all');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [openLeadStatusId, setOpenLeadStatusId] = useState<string | null>(null);

  const getUserLeads = (u: UserAccount): Lead[] => {
    const cleanEmail = (u.email || '').trim().toLowerCase();
    const cleanName = (u.name || '').trim().toLowerCase();
    const rawDigits = (u.phone || '').replace(/\D/g, '').slice(-10);
    const userPhoneDigits = rawDigits.length >= 10 && rawDigits !== '9847120990' ? rawDigits : '';

    return leads.filter((l) => {
      const leadEmail = (l.customerEmail || '').trim().toLowerCase();
      const leadName = (l.customerName || '').trim().toLowerCase();
      const leadDigits = (l.customerMobile || '').replace(/\D/g, '').slice(-10);

      if (cleanEmail && leadEmail && leadEmail === cleanEmail) return true;
      if (cleanEmail && leadName && leadName === cleanEmail) return true;
      if (cleanName && leadName && leadName === cleanName) return true;
      if (userPhoneDigits && leadDigits && leadDigits === userPhoneDigits) return true;
      return false;
    });
  };

  const LEAD_STATUS_META: Record<LeadStatus, { dot: string; badge: string }> = {
    New: { dot: 'bg-plum-600', badge: 'bg-plum-50/80 text-plum-900 border-plum-200 hover:bg-plum-100/70' },
    Contacted: { dot: 'bg-sky-500', badge: 'bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100/70' },
    'In Discussion': { dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100/70' },
    Confirmed: { dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100/70' },
    Completed: { dot: 'bg-teal-600', badge: 'bg-teal-50 text-teal-900 border-teal-200 hover:bg-teal-100/70' },
    Lost: { dot: 'bg-rose-500', badge: 'bg-rose-50 text-rose-900 border-rose-200 hover:bg-rose-100/70' },
  };

  // Route protection for non-admin users
  if (currentUser?.role !== 'admin') {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-6 bg-slate-50">
        <div className="max-w-md w-full bg-white rounded-3xl border border-surface-border p-8 text-center shadow-soft-lg">
          <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4 border border-amber-200 shadow-sm">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 font-heading mb-2">
            Admin Access Restricted
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
            This verification and moderation portal is reserved for EnteShop Platform Administrators. You are currently signed in as a <span className="font-semibold text-slate-900 capitalize">{currentUser?.role || 'Guest'}</span> ({currentUser?.name || 'Guest'}).
          </p>
          <div className="flex flex-col gap-2.5">
            <Link
              to="/admin/login"
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all shadow-sm text-center"
            >
              Sign In to Admin Portal
            </Link>
            <Link
              to="/"
              className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all text-center"
            >
              Return to Marketplace Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingApprovals = businesses.filter((b) => b.approvalStatus === 'Pending');

  const handleApprove = (id: string) => {
    updateApprovalStatus(id, 'Approved');
  };

  const handleRejectConfirm = () => {
    if (rejectModalBiz) {
      updateApprovalStatus(rejectModalBiz.id, 'Rejected');
      addToast('Business Rejected', `Reason sent to owner: ${rejectReason}`, 'warning');
      setRejectModalBiz(null);
    }
  };

  const filteredBusinesses = businesses.filter((b) => {
    if (!bizSearch) return true;
    const q = bizSearch.toLowerCase();
    return (
      b.name.toLowerCase().includes(q) ||
      b.ownerName.toLowerCase().includes(q) ||
      b.locality.toLowerCase().includes(q) ||
      b.category.includes(q)
    );
  });

  // Dynamic Live Computations for Overview & KPIs
  const uniqueHubsCount = useMemo(() => {
    return new Set(businesses.map((b) => b.locality).filter(Boolean)).size;
  }, [businesses]);

  const activeSubscriptions = useMemo(() => {
    return businesses.filter((b) => b.subscriptionStatus === 'Active');
  }, [businesses]);

  const liveCategoryStats = useMemo(() => {
    const bizCatMap = new Map<string, string>();
    businesses.forEach((b) => bizCatMap.set(b.id, b.category));

    const leadsByCat: Record<string, number> = {};
    leads.forEach((l) => {
      const catId = bizCatMap.get(l.businessId);
      if (catId) {
        leadsByCat[catId] = (leadsByCat[catId] || 0) + 1;
      }
    });

    const bizByCat: Record<string, number> = {};
    businesses.forEach((b) => {
      bizByCat[b.category] = (bizByCat[b.category] || 0) + 1;
    });

    const totalLeads = leads.length;

    return categories
      .map((cat) => {
        const catLeads = leadsByCat[cat.id] || 0;
        const catBiz = bizByCat[cat.id] || 0;
        const shareNum = totalLeads > 0 ? Math.round((catLeads / totalLeads) * 100) : 0;
        return {
          id: cat.id,
          name: cat.name,
          leads: catLeads,
          businesses: catBiz,
          share: `${shareNum}%`,
          rawShare: shareNum,
        };
      })
      .sort((a, b) => {
        if (b.leads !== a.leads) return b.leads - a.leads;
        return b.businesses - a.businesses;
      })
      .slice(0, 5);
  }, [categories, businesses, leads]);

  const liveRegionalHubStats = useMemo(() => {
    const hubMap: Record<string, { total: number; active: number }> = {};
    businesses.forEach((b) => {
      const loc = b.locality || 'Other';
      if (!hubMap[loc]) {
        hubMap[loc] = { total: 0, active: 0 };
      }
      hubMap[loc].total += 1;
      if (b.subscriptionStatus === 'Active') {
        hubMap[loc].active += 1;
      }
    });

    return Object.entries(hubMap)
      .map(([city, data]) => {
        const activeRate = data.total > 0 ? Math.round((data.active / data.total) * 100) : 0;
        return {
          city,
          count: data.total,
          activeCount: data.active,
          activeRate: `${activeRate}%`,
          rawRate: activeRate,
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [businesses]);

  return (
    <div className="min-h-screen bg-surface-soft text-slate-800 pb-16">
      {/* Official Dedicated Admin Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-surface-border">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/admin" className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight text-slate-900 font-heading">
                EnteShop
              </span>
              <span className="w-2 h-2 rounded-full bg-marigold-500 shadow-sm" />
            </Link>
            <div className="h-5 w-px bg-slate-200 hidden sm:block" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-plum-900 text-marigold-400 flex items-center justify-center shadow-xs shrink-0">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900 hidden sm:inline">
                    Admin Console
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 shadow-2xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Production · Live
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-semibold border border-slate-200 transition-colors shadow-2xs"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
              <span>Public Marketplace</span>
            </Link>

            {/* Admin User Profile Pill */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-plum-100 text-plum-900 font-bold text-xs flex items-center justify-center border border-plum-200">
                A
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-xs font-bold text-slate-900 leading-tight">
                  {currentUser?.name || 'Admin'}
                </p>
                <p className="text-[10px] text-slate-500">Platform Admin</p>
              </div>
            </div>

            {/* Primary Log Out Button */}
            <button
              onClick={handleAdminLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200 transition-all cursor-pointer shadow-xs ml-1"
              title="Sign out from Admin Console"
            >
              <LogOut className="w-3.5 h-3.5 text-red-600" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar Navigation */}
          <aside className="lg:col-span-3 xl:col-span-2">
            <div className="bg-white rounded-2xl border border-surface-border p-3 shadow-soft sticky top-24 space-y-1">
              <div className="px-3 py-2 mb-1 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Platform Administration
                </span>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Live
                </span>
              </div>

              {[
                { id: 'overview', label: 'Overview & KPIs', icon: TrendingUp, count: null },
                {
                  id: 'approvals',
                  label: 'Approval Queue',
                  icon: CheckCircle2,
                  count: pendingApprovals.length,
                  isAlert: pendingApprovals.length > 0,
                },
                { id: 'businesses', label: 'All Businesses', icon: Building, count: businesses.length },
                { id: 'categories', label: 'Categories & Tags', icon: Tags, count: categories.length },
                { id: 'users', label: 'User Accounts', icon: UserCheck, count: users.length },
                { id: 'leads', label: 'Customer Leads', icon: Users, count: leads.length },
                { id: 'reviews', label: 'Review Moderation', icon: MessageSquare, count: reviews.length },
                { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard, count: '₹500/mo' },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setSearchParams({ tab: item.id })}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer text-left ${isSelected
                        ? 'bg-plum-900 text-white shadow-soft'
                        : 'text-slate-600 hover:bg-surface-soft hover:text-slate-900'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${isSelected ? 'text-marigold-400' : 'text-slate-400'}`}
                      />
                      <span>{item.label}</span>
                    </div>
                    {item.count !== null && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold tabular-nums ${item.isAlert
                            ? 'bg-amber-500 text-white animate-pulse'
                            : isSelected
                              ? 'bg-plum-800 text-plum-100'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Sidebar Footer Info */}
              <div className="pt-3 mt-3 border-t border-slate-100 space-y-2">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-plum-100 text-plum-900 flex items-center justify-center font-bold text-xs shrink-0">
                    A
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {currentUser?.name || 'Admin'}
                    </p>
                    <p className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-600 inline" />
                      Platform Admin
                    </p>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-[11px] text-amber-900">
                  <div className="flex items-center justify-between font-bold mb-0.5">
                    <span>Approval Status</span>
                    <span className="tabular-nums px-1.5 py-0.2 rounded-full bg-amber-200 text-amber-900 text-[10px] font-extrabold">
                      {pendingApprovals.length} Pending
                    </span>
                  </div>
                  <p className="text-[10px] text-amber-700 leading-tight">
                    {pendingApprovals.length === 0
                      ? 'All applications approved.'
                      : `${pendingApprovals.length} sellers awaiting review.`}
                  </p>
                </div>

                <button
                  onClick={handleAdminLogout}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200 transition-all cursor-pointer shadow-xs"
                >
                  <LogOut className="w-3.5 h-3.5 text-red-600" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Right Main Panel */}
          <main className="lg:col-span-9 xl:col-span-10 space-y-6">
            {/* Active Tab Header */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-surface-border shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-plum-700 bg-plum-50 px-2 py-0.5 rounded">
                  Admin Console · {currentTab.toUpperCase()}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-heading mt-1">
                  {currentTab === 'overview' && 'Platform Overview & Regional KPIs'}
                  {currentTab === 'approvals' && `Seller Approval Queue (${pendingApprovals.length})`}
                  {currentTab === 'businesses' && `Merchant Directory (${businesses.length} Businesses)`}
                  {currentTab === 'categories' && `Service & Product Categories (${categories.length})`}
                  {currentTab === 'users' && `Registered User Accounts & Customers (${users.length})`}
                  {currentTab === 'leads' && `Customer Enquiries & Direct Leads (${leads.length})`}
                  {currentTab === 'reviews' && `Community Review Moderation (${reviews.length})`}
                  {currentTab === 'subscriptions' && 'Seller Subscriptions & Billing (₹500/mo)'}
                </h2>
              </div>
              <div className="text-xs text-slate-500">
                {currentTab === 'overview' && 'Updated in real-time across Kerala'}
                {currentTab === 'approvals' && (
                  <span className="font-semibold text-amber-700">
                    {pendingApprovals.length} pending review
                  </span>
                )}
                {currentTab === 'businesses' && `${businesses.filter((b) => b.isFeatured).length} featured sellers`}
                {currentTab === 'users' && `${users.filter((u) => u.role === 'customer').length} customers · ${users.filter((u) => u.role === 'owner').length} business owners`}
                {currentTab === 'leads' && '₹0 Commission Taken'}
              </div>
            </div>
            {/* TAB 1: OVERVIEW & KPIS */}
            {currentTab === 'overview' && (
              <div className="space-y-6">
                {/* 4 Primary Platform KPIs */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-4.5 rounded-2xl border border-slate-200/90 shadow-soft">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Total Registered
                    </span>
                    <p className="text-3xl font-extrabold text-slate-900 mt-1 font-heading tabular-nums">
                      {businesses.length}
                    </p>
                    <span className="text-xs text-emerald-700 font-semibold mt-1 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Across {uniqueHubsCount} Kerala Hubs
                    </span>
                  </div>

                  <div className="bg-white p-4.5 rounded-2xl border border-slate-200/90 shadow-soft">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Pending Approvals
                    </span>
                    <p className="text-3xl font-extrabold text-amber-600 mt-1 font-heading tabular-nums">
                      {pendingApprovals.length}
                    </p>
                    <span className="text-xs font-semibold mt-1 block text-slate-500">
                      {pendingApprovals.length === 0 ? 'Queue clear · All verified' : 'Requires identity check'}
                    </span>
                  </div>

                  <div className="bg-white p-4.5 rounded-2xl border border-slate-200/90 shadow-soft">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Customer Leads Generated
                    </span>
                    <p className="text-3xl font-extrabold text-plum-800 mt-1 font-heading tabular-nums">
                      {leads.length}
                    </p>
                    <span className="text-xs text-emerald-700 font-semibold mt-1 block">
                      ₹0 Commission Taken
                    </span>
                  </div>

                  <div className="bg-white p-4.5 rounded-2xl border border-slate-200/90 shadow-soft">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Active Subscriptions
                    </span>
                    <p className="text-3xl font-extrabold text-slate-900 mt-1 font-heading tabular-nums">
                      {activeSubscriptions.length}
                    </p>
                    <span className="text-xs text-slate-500 mt-1 block">
                      MRR: ₹{activeSubscriptions.length * 500}
                    </span>
                  </div>
                </div>

                {/* Dynamic Breakdown Cards: Top Categories & Regional Hubs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Category Lead Breakdown */}
                  <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-soft space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 font-heading uppercase tracking-wider">
                          Top Categories by Lead Volume
                        </h3>
                        <p className="text-[11px] text-slate-500">Dynamic distribution calculated from real customer inquiries</p>
                      </div>
                      <span className="text-[10px] font-bold bg-plum-50 text-plum-800 px-2 py-0.5 rounded-full border border-plum-200">
                        Live Metrics
                      </span>
                    </div>

                    <div className="space-y-3">
                      {liveCategoryStats.map((item) => (
                        <div key={item.id} className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-slate-900">{item.name}</span>
                              <span className="text-[10px] text-slate-400 font-medium">({item.businesses} sellers)</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <span className="text-xs text-slate-600 font-semibold tabular-nums">
                                {item.leads} {item.leads === 1 ? 'lead' : 'leads'}
                              </span>
                              <span className="text-xs font-black text-plum-800 tabular-nums w-10 text-right">
                                {item.share}
                              </span>
                            </div>
                          </div>
                          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-plum-800 rounded-full transition-all duration-500"
                              style={{ width: `${Math.max(item.rawShare, item.leads > 0 ? 10 : 0)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Regional Hub Breakdown */}
                  <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-soft space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 font-heading uppercase tracking-wider">
                          Top Kerala Regional Hubs
                        </h3>
                        <p className="text-[11px] text-slate-500">Active merchant density and subscription compliance</p>
                      </div>
                      <span className="text-[10px] font-bold bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                        Live Registry
                      </span>
                    </div>

                    <div className="space-y-3">
                      {liveRegionalHubStats.map((item) => (
                        <div key={item.city} className="p-3 rounded-xl bg-slate-50/80 border border-slate-100 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              <span className="font-bold text-xs text-slate-900">{item.city}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <span className="text-xs text-slate-600 font-semibold tabular-nums">
                                {item.count} registered
                              </span>
                              <span className="text-xs font-black text-emerald-700 tabular-nums w-12 text-right">
                                {item.activeRate}
                              </span>
                            </div>
                          </div>
                          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                              style={{ width: `${item.rawRate}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Live Operations & Activity Stream */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Recent Real-Time Customer Leads */}
                  <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-soft space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-plum-800" />
                        <h3 className="text-sm font-bold text-slate-900 font-heading">
                          Recent Live Customer Enquiries ({leads.length})
                        </h3>
                      </div>
                      <button
                        onClick={() => setSearchParams({ tab: 'leads' })}
                        className="text-xs font-bold text-plum-800 hover:text-plum-900 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>View All Leads</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {leads.length === 0 ? (
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-500 py-6">
                          <p className="font-semibold text-slate-700">No customer enquiries received yet</p>
                          <p className="text-[11px] text-slate-400 mt-1">
                            Direct leads from public marketplace visitors will stream here in real time.
                          </p>
                        </div>
                      ) : (
                        leads.slice(0, 3).map((lead) => (
                          <div
                            key={lead.id}
                            className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="font-bold text-slate-900">{lead.customerName}</span>
                                <span className="text-slate-400">→</span>
                                <span className="font-semibold text-plum-900 truncate">{lead.businessName}</span>
                              </div>
                              <p className="text-slate-600 line-clamp-1 text-[11px]">{lead.requirement}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full font-bold text-[10px] ${lead.status === 'New'
                                    ? 'bg-amber-100 text-amber-800'
                                    : lead.status === 'Confirmed' || lead.status === 'Completed'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-purple-100 text-purple-800'
                                  }`}
                              >
                                {lead.status}
                              </span>
                              <p className="text-[10px] text-slate-400 mt-1 tabular-nums">{lead.createdAt.slice(0, 10)}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Real-time System Verification & Administrative Actions */}
                  <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-soft space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <h3 className="text-sm font-bold text-slate-900 font-heading">
                          Platform Status & Operations
                        </h3>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        Live Engine
                      </span>
                    </div>

                    {pendingApprovals.length > 0 ? (
                      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold text-amber-900">
                            {pendingApprovals.length} Seller Awaiting Verification
                          </p>
                          <p className="text-[11px] text-amber-700 mt-0.5">
                            New home-based entrepreneur applications ready for your review.
                          </p>
                        </div>
                        <button
                          onClick={() => setSearchParams({ tab: 'approvals' })}
                          className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-colors shrink-0 shadow-2xs cursor-pointer"
                        >
                          Verify Queue
                        </button>
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                          <Check className="w-4 h-4 stroke-[3]" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-emerald-900">Merchant Directory Healthy</p>
                          <p className="text-[11px] text-emerald-700">
                            All {businesses.length} registered merchant listings are approved and live.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Quick Administrative Shortcuts */}
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                        Live Management Modules
                      </span>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <button
                          onClick={() => setSearchParams({ tab: 'businesses' })}
                          className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors cursor-pointer"
                        >
                          <p className="font-bold text-slate-800">Merchants</p>
                          <p className="text-[10px] text-slate-500">{businesses.length} Total Listings</p>
                        </button>
                        <button
                          onClick={() => setSearchParams({ tab: 'categories' })}
                          className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors cursor-pointer"
                        >
                          <p className="font-bold text-slate-800">Categories</p>
                          <p className="text-[10px] text-slate-500">{categories.length} Business Sectors</p>
                        </button>
                        <button
                          onClick={() => setSearchParams({ tab: 'users' })}
                          className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors cursor-pointer"
                        >
                          <p className="font-bold text-slate-800">User Accounts</p>
                          <p className="text-[10px] text-slate-500">{users.length} Active Profiles</p>
                        </button>
                        <button
                          onClick={() => setSearchParams({ tab: 'reviews' })}
                          className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors cursor-pointer"
                        >
                          <p className="font-bold text-slate-800">Reviews</p>
                          <p className="text-[10px] text-slate-500">{reviews.length} Client Testimonials</p>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: APPROVAL QUEUE */}
            {currentTab === 'approvals' && (
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 font-heading">
                      Merchant Verification & Approval Queue
                    </h2>
                    <p className="text-xs text-slate-500">
                      Review new home-based women entrepreneur submissions before making them public
                    </p>
                  </div>
                  <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                    {pendingApprovals.length} Awaiting Verification
                  </span>
                </div>

                {pendingApprovals.length === 0 ? (
                  <div className="py-12 text-center text-slate-500 text-xs">
                    ✅ Approval queue is completely clear! All registrations have been reviewed.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pendingApprovals.map((biz) => {
                      const bizProds = products.filter((p) => p.businessId === biz.id);
                      const mainCategoryLabel =
                        categories.find((c) => c.id === biz.category)?.name ||
                        categories.find((c) => c.id === biz.category)?.shortName ||
                        biz.category;
                      return (
                        <div
                          key={biz.id}
                          className="p-5 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col justify-between shadow-2xs hover:border-slate-300 transition-colors"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <span className="text-[11px] font-bold uppercase text-plum-700 bg-plum-50 px-2 py-0.5 rounded border border-plum-200 truncate">
                                {mainCategoryLabel}
                              </span>
                              <span className="text-[11px] text-slate-400 shrink-0 whitespace-nowrap">
                                Applied: {biz.registeredAt}
                              </span>
                            </div>

                            {/* Visual Media Strip: Cover & Products on Left, Round Logo on Right */}
                            <div className="flex items-center justify-between gap-3 mb-3">
                              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar min-w-0">
                                {biz.coverImage && (
                                  <div
                                    onClick={() => setImagePreviewUrl(biz.coverImage)}
                                    className="relative w-24 h-16 rounded-xl overflow-hidden border border-slate-200 shrink-0 cursor-pointer group"
                                    title="Click to view full cover banner"
                                  >
                                    <img src={biz.coverImage} alt="Cover" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                    <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] px-1 rounded font-semibold">Cover</span>
                                  </div>
                                )}

                                {bizProds.map((prod) => (
                                  <div
                                    key={prod.id}
                                    onClick={() => setSelectedBizForProducts(biz)}
                                    className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200 shrink-0 cursor-pointer group bg-slate-100"
                                    title={`Product: ${prod.title} (₹${prod.price}) - Click to inspect`}
                                  >
                                    {prod.image ? (
                                      <img src={prod.image} alt={prod.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                                        <Package className="w-5 h-5" />
                                      </div>
                                    )}
                                    <span className="absolute bottom-1 right-1 bg-plum-900/80 text-white text-[9px] px-1 rounded font-bold">₹{prod.price}</span>
                                  </div>
                                ))}
                              </div>

                              {biz.logo && biz.logo !== biz.coverImage && (
                                <div
                                  onClick={() => setImagePreviewUrl(biz.logo)}
                                  className="flex flex-col items-center shrink-0 cursor-pointer group"
                                  title="Click to view store logo"
                                >
                                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-sm ring-1 ring-slate-200 bg-white">
                                    <img src={biz.logo} alt="Logo" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                  </div>
                                  <span className="text-[9px] text-slate-500 font-semibold mt-1">Logo</span>
                                </div>
                              )}
                            </div>

                            <h3 className="text-sm font-bold text-slate-900 mb-1">
                              {biz.name}
                            </h3>
                            <p className="text-xs text-slate-600 mb-1.5">
                              Founder: <strong>{biz.ownerName}</strong> · Locality: <strong>{biz.locality}</strong>
                            </p>
                            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">
                              {biz.description}
                            </p>

                            <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-[11px] text-slate-600 mb-4 space-y-1">
                              <p>📍 Address: {biz.address}</p>
                              <p>📞 Phone: {biz.phone} · WhatsApp: {biz.whatsapp}{biz.email ? ` · ✉️ ${biz.email}` : ''}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-3 border-t border-slate-200">
                            <Link
                              to={`/business/${biz.id}?from=approvals`}
                              className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 font-semibold text-xs rounded-lg hover:bg-slate-100 flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5 text-slate-500" />
                              <span>Inspect</span>
                            </Link>

                            <button
                              onClick={() => handleApprove(biz.id)}
                              className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve Listing</span>
                            </button>

                            <button
                              onClick={() => setRejectModalBiz(biz)}
                              className="py-1.5 px-3 bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                            >
                              Reject
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenEdit(biz)}
                              className="inline-flex items-center gap-1 py-1.5 px-3 text-plum-700 hover:text-plum-900 bg-plum-50 hover:bg-plum-100 rounded-lg transition-colors cursor-pointer text-xs font-semibold"
                              title="Edit Application"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>

                            <button
                              onClick={() => setBizToDelete(biz)}
                              className="inline-flex items-center gap-1 py-1.5 px-3 text-red-600 hover:text-red-700 bg-red-50/70 hover:bg-red-100 rounded-lg transition-colors cursor-pointer text-xs font-semibold"
                              title="Delete Application"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: BUSINESSES SEARCHABLE TABLE */}
            {currentTab === 'businesses' && (
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 font-heading">
                      All Registered Businesses ({businesses.length})
                    </h2>
                    <p className="text-xs text-slate-500">
                      Search, feature, activate, or update merchant directory records
                    </p>
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={bizSearch}
                      onChange={(e) => setBizSearch(e.target.value)}
                      placeholder="Filter name, owner, city..."
                      className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-300 w-64 focus:outline-none focus:ring-2 focus:ring-plum-700"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1050px] text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3 min-w-[200px]">Business / Founder</th>
                        <th className="py-2.5 px-3 min-w-[120px]">Products & Media</th>
                        <th className="py-2.5 px-3 min-w-[120px]">Category</th>
                        <th className="py-2.5 px-3 min-w-[90px]">Locality</th>
                        <th className="py-2.5 px-3 min-w-[80px]">Rating</th>
                        <th className="py-2.5 px-3 min-w-[110px]">Status</th>
                        <th className="py-2.5 px-3 min-w-[160px]">Featured</th>
                        <th className="py-2.5 px-3 text-right min-w-[140px]">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredBusinesses.map((b) => {
                        const bizProducts = products.filter((p) => p.businessId === b.id);
                        return (
                          <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2.5">
                                <div
                                  onClick={() => setImagePreviewUrl(b.coverImage || b.logo || '')}
                                  className="relative w-10 h-10 rounded-xl overflow-hidden border border-slate-200 shrink-0 cursor-pointer group shadow-2xs"
                                  title="Click to view full cover banner"
                                >
                                  <img
                                    src={b.logo || b.coverImage}
                                    alt={b.name}
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src =
                                        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=150&auto=format&fit=crop&q=80';
                                    }}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                  />
                                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                                    <ZoomIn className="w-3.5 h-3.5" />
                                  </div>
                                </div>
                                <div>
                                  <p className="font-bold text-slate-900 leading-snug">{b.name}</p>
                                  <p className="text-slate-500 text-[11px]">{b.ownerName}</p>
                                  <div className="flex items-center gap-1.5 mt-1">
                                    <button
                                      type="button"
                                      onClick={() => handleOpenEdit(b)}
                                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-plum-700 hover:text-plum-900 bg-plum-50 hover:bg-plum-100 px-2 py-0.5 rounded cursor-pointer transition-colors"
                                      title={`Edit ${b.name}`}
                                    >
                                      <Pencil className="w-3 h-3 text-plum-700" />
                                      <span>Edit</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setBizToDelete(b)}
                                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-2 py-0.5 rounded cursor-pointer transition-colors"
                                      title={`Delete ${b.name}`}
                                    >
                                      <Trash2 className="w-3 h-3 text-red-600" />
                                      <span>Delete</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Products & Media Column */}
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2 whitespace-nowrap">
                                {bizProducts.length === 0 ? (
                                  <span className="text-slate-400 text-[11px] italic">No items listed</span>
                                ) : (
                                  <>
                                    <div className="flex items-center gap-1.5">
                                      {bizProducts.slice(0, 3).map((p) => (
                                        <div
                                          key={p.id}
                                          onClick={() => setSelectedBizForProducts(b)}
                                          className="relative w-9 h-9 rounded-lg overflow-hidden border border-slate-200 group cursor-pointer hover:border-plum-500 shadow-2xs shrink-0 bg-slate-100"
                                          title={`${p.title} - ₹${p.price} (Click to inspect / delete)`}
                                        >
                                          <img
                                            src={p.image}
                                            alt={p.title}
                                            onError={(e) => {
                                              (e.target as HTMLImageElement).src =
                                                'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=150&auto=format&fit=crop&q=80';
                                            }}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                          />
                                        </div>
                                      ))}
                                    </div>
                                    {bizProducts.length > 3 && (
                                      <button
                                        type="button"
                                        onClick={() => setSelectedBizForProducts(b)}
                                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-plum-50 text-slate-700 hover:text-plum-900 text-[10px] font-bold flex items-center justify-center border border-slate-200 cursor-pointer shrink-0 transition-colors"
                                        title="View all product images"
                                      >
                                        +{bizProducts.length - 3}
                                      </button>
                                    )}
                                  </>
                                )}
                              </div>
                            </td>

                            <td className="py-3 px-3 text-slate-700 font-medium whitespace-nowrap">
                              {categories.find((c) => c.id === b.category)?.shortName || b.subcategory}
                            </td>
                            <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                              {b.locality}
                            </td>
                            <td className="py-3 px-3 font-bold text-slate-900 tabular-nums whitespace-nowrap">
                              ★ {b.rating.toFixed(1)} ({b.reviewCount})
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap min-w-[125px]">
                              <StatusBadge status={b.approvalStatus} size="md" />
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <button
                                  onClick={() => toggleFeatureBusiness(b.id)}
                                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-md cursor-pointer transition-colors ${b.isFeatured
                                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                    }`}
                                >
                                  {b.isFeatured ? '★ Featured' : 'Feature'}
                                </button>
                                <button
                                  onClick={() => {
                                    const newVerified = !b.isVerified;
                                    updateBusiness(b.id, { isVerified: newVerified });
                                    addToast(
                                      newVerified ? 'Verified Badge Granted' : 'Verification Removed',
                                      `${b.name} verification status updated.`,
                                      newVerified ? 'success' : 'info'
                                    );
                                  }}
                                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-md cursor-pointer transition-colors ${b.isVerified
                                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                    }`}
                                >
                                  {b.isVerified ? '✓ Verified' : 'Verify'}
                                </button>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                <Link
                                  to={`/business/${b.id}`}
                                  target="_blank"
                                  className="px-2.5 py-1 text-plum-700 hover:text-plum-900 font-semibold hover:bg-plum-50 rounded-lg transition-colors border border-transparent hover:border-plum-200 text-xs"
                                  title="Inspect public profile"
                                >
                                  Inspect
                                </Link>

                                {b.approvalStatus === 'Approved' ? (
                                  <button
                                    onClick={() => {
                                      updateApprovalStatus(b.id, 'Rejected');
                                      addToast('Listing Suspended', `${b.name} suspended from public view.`, 'warning');
                                    }}
                                    className="px-2.5 py-1 text-amber-700 text-xs font-semibold hover:bg-amber-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-amber-200"
                                  >
                                    Suspend
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => {
                                      updateApprovalStatus(b.id, 'Approved');
                                      addToast('Listing Activated', `${b.name} is now approved and active.`, 'success');
                                    }}
                                    className="px-2.5 py-1 text-emerald-700 text-xs font-semibold hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-emerald-200"
                                  >
                                    Activate
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 4: CATEGORIES */}
            {currentTab === 'categories' && (() => {
              const totalTagsCount = categories.reduce((sum, c) => sum + c.subcategories.length, 0);

              const filteredCategories = categories.filter((cat) => {
                if (selectedSector === 'food' && !['food-catering', 'bakery-cakes'].includes(cat.id)) {
                  return false;
                }
                if (selectedSector === 'lifestyle' && !['clothing-tailoring', 'beauty-cosmetics', 'jewellery'].includes(cat.id)) {
                  return false;
                }
                if (selectedSector === 'crafts' && !['handicrafts', 'gifts-custom', 'home-decor'].includes(cat.id)) {
                  return false;
                }
                if (
                  selectedSector === 'services' &&
                  ['food-catering', 'bakery-cakes', 'clothing-tailoring', 'beauty-cosmetics', 'jewellery', 'handicrafts', 'gifts-custom', 'home-decor'].includes(cat.id)
                ) {
                  return false;
                }

                if (categorySearch.trim()) {
                  const q = categorySearch.toLowerCase().trim();
                  const nameMatch = cat.name.toLowerCase().includes(q) || cat.shortName.toLowerCase().includes(q);
                  const tagMatch = cat.subcategories.some((s) => s.toLowerCase().includes(q));
                  return nameMatch || tagMatch;
                }

                return true;
              });

              const handleInlineTagSubmit = (catId: string, e: React.FormEvent) => {
                e.preventDefault();
                if (!inlineTagValue.trim()) return;
                addCategoryTag(catId, inlineTagValue.trim());
                setInlineTagValue('');
                setInlineNewTagCatId(null);
              };

              return (
                <div className="space-y-6">
                  {/* Category & Taxonomy Top Header Card */}
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-soft p-5 sm:p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-plum-800 bg-plum-50 px-2.5 py-0.5 rounded-full border border-plum-200">
                            <Tags className="w-3 h-3 text-plum-700" />
                            Directory Taxonomy
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="text-[11px] text-slate-500 font-semibold">14 Core Kerala Sectors</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-heading">
                          Platform Categories & Sub-Categories
                        </h2>
                        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
                          Manage micro-entrepreneur sector classifications, search discoverability tags, and merchant taxonomy across Kerala home businesses.
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            setModalSelectedCatId(categories[0]?.id || '');
                            setModalTagValue('');
                            setIsAddTagModalOpen(true);
                          }}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-plum-800 hover:bg-plum-900 text-white font-bold text-xs shadow-soft transition-all cursor-pointer active:scale-95"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add Sub-Category Tag</span>
                        </button>
                      </div>
                    </div>

                    {/* KPI Ribbon */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-5">
                      <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            Categories
                          </span>
                          <div className="w-7 h-7 rounded-lg bg-plum-100 text-plum-800 flex items-center justify-center">
                            <Layers className="w-3.5 h-3.5" />
                          </div>
                        </div>
                        <p className="text-2xl font-black text-slate-900 mt-1 font-heading tabular-nums">
                          {categories.length}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">Active business sectors</p>
                      </div>

                      <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            Discovery Tags
                          </span>
                          <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                            <Tags className="w-3.5 h-3.5" />
                          </div>
                        </div>
                        <p className="text-2xl font-black text-slate-900 mt-1 font-heading tabular-nums">
                          {totalTagsCount}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">Sub-categories & specialties</p>
                      </div>

                      <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            Active Merchants
                          </span>
                          <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                            <Store className="w-3.5 h-3.5" />
                          </div>
                        </div>
                        <p className="text-2xl font-black text-slate-900 mt-1 font-heading tabular-nums">
                          {businesses.length}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">Enrolled home businesses</p>
                      </div>

                      <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            Listed Products
                          </span>
                          <div className="w-7 h-7 rounded-lg bg-sky-100 text-sky-800 flex items-center justify-center">
                            <Package className="w-3.5 h-3.5" />
                          </div>
                        </div>
                        <p className="text-2xl font-black text-slate-900 mt-1 font-heading tabular-nums">
                          {products.length}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">Catalog items mapped</p>
                      </div>
                    </div>

                    {/* Search & Sector Filters Bar */}
                    <div className="mt-5 pt-5 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3.5">
                      {/* Search Bar */}
                      <div className="relative flex-1 max-w-md">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={categorySearch}
                          onChange={(e) => setCategorySearch(e.target.value)}
                          placeholder="Search category, subcategory tag (e.g. biryani, mehendi, candles)..."
                          className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-plum-700 bg-white placeholder-slate-400 shadow-2xs"
                        />
                        {categorySearch && (
                          <button
                            type="button"
                            onClick={() => setCategorySearch('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Sector Pills */}
                      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0">
                        {[
                          { id: 'all', label: `All (${categories.length})` },
                          { id: 'food', label: 'Food & Baking' },
                          { id: 'lifestyle', label: 'Fashion & Beauty' },
                          { id: 'crafts', label: 'Crafts & Decor' },
                          { id: 'services', label: 'Services & Education' },
                        ].map((pill) => (
                          <button
                            key={pill.id}
                            type="button"
                            onClick={() => setSelectedSector(pill.id as any)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${selectedSector === pill.id
                                ? 'bg-plum-900 text-white shadow-2xs'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                              }`}
                          >
                            {pill.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Categories Grid */}
                  {filteredCategories.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-soft">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                        <Search className="w-6 h-6" />
                      </div>
                      <h3 className="text-base font-bold text-slate-800 font-heading">
                        No Matching Categories Found
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                        No categories or sub-category tags matched "{categorySearch}". Try a different term or clear your search filter.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setCategorySearch('');
                          setSelectedSector('all');
                        }}
                        className="mt-4 px-4 py-2 text-xs font-bold text-plum-800 bg-plum-50 hover:bg-plum-100 rounded-xl transition-colors cursor-pointer"
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                      {filteredCategories.map((cat) => {
                        const bizCount = businesses.filter((b) => b.category === cat.id).length;
                        const catProductsCount = products.filter((p) => p.category === cat.id).length;
                        const IconComponent = CATEGORY_ICON_MAP[cat.iconName] || Tags;

                        return (
                          <div
                            key={cat.id}
                            className="group bg-white rounded-2xl border border-slate-200/90 hover:border-plum-300 overflow-hidden shadow-soft hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                          >
                            {/* High-definition Cover Header with Scrim */}
                            <div className="relative h-28 sm:h-32 overflow-hidden bg-slate-900 shrink-0">
                              <img
                                src={cat.image}
                                alt={cat.name}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80';
                                }}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-80"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />

                              {/* Floating Category Icon & Title on Banner */}
                              <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-10 h-10 rounded-xl bg-white/95 backdrop-blur-md shadow-md text-plum-900 flex items-center justify-center border border-white/60 shrink-0">
                                    <IconComponent className="w-5 h-5 text-plum-800" />
                                  </div>
                                  <div className="min-w-0">
                                    <h3 className="text-sm font-bold text-white font-heading leading-tight truncate drop-shadow-sm">
                                      {cat.name}
                                    </h3>
                                    <p className="text-[11px] text-slate-200 font-medium">
                                      {cat.businessCount}+ Kerala makers in sector
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {/* Live Businesses Badge on Top-Right */}
                              <div className="absolute top-2.5 right-2.5">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/75 backdrop-blur-md text-white text-[10px] font-bold border border-white/20 shadow-sm">
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${bizCount > 0 ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'
                                      }`}
                                  />
                                  <span>
                                    {bizCount} {bizCount === 1 ? 'Registered Shop' : 'Registered Shops'}
                                  </span>
                                </span>
                              </div>
                            </div>

                            {/* Card Body */}
                            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                              {/* Metrics Sub-Bar */}
                              <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-100">
                                <div className="flex items-center gap-1.5 text-slate-600">
                                  <Package className="w-3.5 h-3.5 text-slate-400" />
                                  <span>
                                    <strong className="text-slate-900 font-bold tabular-nums">
                                      {catProductsCount}
                                    </strong>{' '}
                                    Listed Items
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 text-slate-600">
                                  <Tags className="w-3.5 h-3.5 text-slate-400" />
                                  <span>
                                    <strong className="text-slate-900 font-bold tabular-nums">
                                      {cat.subcategories.length}
                                    </strong>{' '}
                                    Sub-Tags
                                  </span>
                                </div>
                              </div>

                              {/* Sub-Categories & Tags Section */}
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                    Sub-Categories & Tags ({cat.subcategories.length})
                                  </span>
                                  {inlineNewTagCatId !== cat.id && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setInlineNewTagCatId(cat.id);
                                        setInlineTagValue('');
                                      }}
                                      className="inline-flex items-center gap-1 text-[11px] font-bold text-plum-700 hover:text-plum-900 cursor-pointer transition-colors"
                                      title="Add new tag"
                                    >
                                      <Plus className="w-3 h-3" />
                                      <span>Add Tag</span>
                                    </button>
                                  )}
                                </div>

                                <div className="flex flex-wrap gap-1.5 min-h-[48px]">
                                  {cat.subcategories.map((sub, i) => {
                                    const isSearched =
                                      categorySearch.trim() &&
                                      sub.toLowerCase().includes(categorySearch.toLowerCase().trim());

                                    return (
                                      <span
                                        key={i}
                                        className={`group/tag inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg border transition-all ${isSearched
                                            ? 'bg-amber-100 border-amber-300 text-amber-950 font-bold ring-2 ring-amber-300/60'
                                            : 'bg-slate-50 hover:bg-plum-50 hover:text-plum-900 hover:border-plum-200 text-slate-700 border-slate-200/90 shadow-2xs'
                                          }`}
                                      >
                                        <span>{sub}</span>
                                        <button
                                          type="button"
                                          onClick={() => removeCategoryTag(cat.id, sub)}
                                          className="opacity-30 group-hover/tag:opacity-100 hover:text-red-600 transition-opacity p-0.5 rounded cursor-pointer ml-0.5"
                                          title={`Remove "${sub}" tag`}
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      </span>
                                    );
                                  })}

                                  {/* Inline Tag Form */}
                                  {inlineNewTagCatId === cat.id ? (
                                    <form
                                      onSubmit={(e) => handleInlineTagSubmit(cat.id, e)}
                                      className="inline-flex items-center gap-1 bg-white p-0.5 rounded-lg border-2 border-plum-500 shadow-xs"
                                    >
                                      <input
                                        type="text"
                                        autoFocus
                                        value={inlineTagValue}
                                        onChange={(e) => setInlineTagValue(e.target.value)}
                                        placeholder="New tag..."
                                        className="text-xs px-2 py-0.5 text-slate-900 focus:outline-none w-28 bg-transparent"
                                      />
                                      <button
                                        type="submit"
                                        className="p-1 rounded bg-plum-700 text-white hover:bg-plum-800 transition-colors cursor-pointer"
                                        title="Save Tag"
                                      >
                                        <Check className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setInlineNewTagCatId(null);
                                          setInlineTagValue('');
                                        }}
                                        className="p-1 rounded bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors cursor-pointer"
                                        title="Cancel"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </form>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setInlineNewTagCatId(cat.id);
                                        setInlineTagValue('');
                                      }}
                                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-plum-700 hover:text-plum-900 bg-plum-50/70 hover:bg-plum-100 px-2 py-1 rounded-lg border border-dashed border-plum-300 hover:border-plum-400 transition-colors cursor-pointer"
                                    >
                                      <Plus className="w-3 h-3" />
                                      <span>Tag</span>
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Card Footer Actions */}
                              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSearchParams({ tab: 'businesses' });
                                    setBizSearch(cat.name);
                                  }}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-plum-900 hover:bg-plum-50 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-plum-200 transition-all cursor-pointer shadow-2xs"
                                  title={`View registered businesses in ${cat.name}`}
                                >
                                  <Store className="w-3.5 h-3.5 text-slate-400" />
                                  <span>View {bizCount} {bizCount === 1 ? 'Shop' : 'Shops'}</span>
                                </button>

                                <Link
                                  to={`/explore?category=${cat.id}`}
                                  target="_blank"
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-plum-700 hover:text-plum-900 hover:underline transition-colors"
                                  title="Inspect public category page"
                                >
                                  <span>Public View</span>
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </Link>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* TAB: USER ACCOUNTS (CUSTOMERS & MERCHANTS) */}
            {currentTab === 'users' && (() => {
              const customers = users.filter((u) => u.role === 'customer');
              const owners = users.filter((u) => u.role === 'owner');
              const admins = users.filter((u) => u.role === 'admin');

              const filteredUsers = users.filter((u) => {
                if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
                if (userStatusFilter !== 'all' && u.status !== userStatusFilter) return false;
                if (userSearch.trim()) {
                  const q = userSearch.toLowerCase().trim();
                  return (
                    u.name.toLowerCase().includes(q) ||
                    u.phone.toLowerCase().includes(q) ||
                    u.email.toLowerCase().includes(q) ||
                    u.locality.toLowerCase().includes(q) ||
                    (u.businessName && u.businessName.toLowerCase().includes(q))
                  );
                }
                return true;
              });

              return (
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-soft p-5 sm:p-6 space-y-6">
                  {/* Header & Description */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-plum-800 bg-plum-50 px-2.5 py-0.5 rounded-full border border-plum-200">
                          <UserCheck className="w-3 h-3 text-plum-700" />
                          Platform Directory
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-[11px] text-slate-500 font-semibold">Customers, Sellers & Admins</span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-heading">
                        Registered User Accounts & Customer Directory ({users.length})
                      </h2>
                      <p className="text-xs text-slate-500 mt-1 max-w-2xl">
                        Full details of all users who have signed in, registered customer accounts, registered home-based business owners, and system administrators.
                      </p>
                    </div>
                  </div>

                  {/* KPI Ribbon */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                          Total Accounts
                        </span>
                        <div className="w-7 h-7 rounded-lg bg-plum-100 text-plum-800 flex items-center justify-center">
                          <Users className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <p className="text-2xl font-black text-slate-900 mt-1 font-heading tabular-nums">
                        {users.length}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Total registered profiles</p>
                    </div>

                    <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                          Customers
                        </span>
                        <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                          <User className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <p className="text-2xl font-black text-slate-900 mt-1 font-heading tabular-nums">
                        {customers.length}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Enquiry & order buyers</p>
                    </div>

                    <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                          Business Owners
                        </span>
                        <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                          <Store className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <p className="text-2xl font-black text-slate-900 mt-1 font-heading tabular-nums">
                        {owners.length}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Kerala women entrepreneurs</p>
                    </div>

                    <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                          Active Users
                        </span>
                        <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <p className="text-2xl font-black text-slate-900 mt-1 font-heading tabular-nums">
                        {users.filter((u) => u.status === 'Active').length}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Good standing status</p>
                    </div>
                  </div>

                  {/* Search & Filter Bar */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Search by name, mobile (+91), email, or town..."
                        className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-plum-700 bg-white placeholder-slate-400 shadow-2xs"
                      />
                      {userSearch && (
                        <button
                          type="button"
                          onClick={() => setUserSearch('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Role Tabs */}
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0">
                      {[
                        { id: 'all', label: `All (${users.length})` },
                        { id: 'customer', label: `Customers (${customers.length})` },
                        { id: 'owner', label: `Business Owners (${owners.length})` },
                        { id: 'admin', label: `Admins (${admins.length})` },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setUserRoleFilter(tab.id as any)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${userRoleFilter === tab.id
                              ? 'bg-plum-900 text-white shadow-2xs'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                            }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Users Data Table */}
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full min-w-[1050px] text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-bold border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-3.5">User / Profile</th>
                          <th className="py-3 px-3">Role & Entity</th>
                          <th className="py-3 px-3">Contact Details</th>
                          <th className="py-3 px-3">Kerala Locality</th>
                          <th className="py-3 px-3">Registered / Last Active</th>
                          <th className="py-3 px-3">Activity</th>
                          <th className="py-3 px-3">Status</th>
                          <th className="py-3 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {filteredUsers.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="py-12 text-center text-slate-500">
                              <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                              <p className="font-semibold text-slate-700">No users match your search criteria</p>
                              <p className="text-[11px] text-slate-400 mt-0.5">Try clearing your filters or search keywords</p>
                            </td>
                          </tr>
                        ) : (
                          filteredUsers.map((u) => {
                            const isCurrent =
                              (currentUser?.email && currentUser.email === u.email) ||
                              (currentUser?.phone && u.phone && currentUser.phone === u.phone);
                            const cleanPhone = (u.phone || '').replace(/\D/g, '');
                            const userLeads = getUserLeads(u);
                            const liveInquiriesCount = userLeads.length;

                            return (
                              <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                                {/* Profile Info */}
                                <td className="py-3 px-3.5">
                                  <div className="flex items-center gap-3">
                                    <div
                                      className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs ${u.role === 'customer'
                                          ? 'bg-plum-100 text-plum-900 border border-plum-200'
                                          : u.role === 'owner'
                                            ? 'bg-amber-100 text-amber-900 border border-amber-200'
                                            : 'bg-purple-100 text-purple-900 border border-purple-200'
                                        }`}
                                    >
                                      {u.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-1.5">
                                        <p className="font-bold text-slate-900 leading-snug">{u.name}</p>
                                        {isCurrent && (
                                          <span className="text-[9px] font-extrabold bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-full border border-emerald-300">
                                            You
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-[11px] text-slate-400 font-mono">{u.id}</p>
                                    </div>
                                  </div>
                                </td>

                                {/* Role */}
                                <td className="py-3 px-3">
                                  {u.role === 'customer' && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-plum-50 text-plum-800 border border-plum-200 text-[11px] font-bold">
                                      <User className="w-3 h-3 text-plum-700" />
                                      Customer
                                    </span>
                                  )}
                                  {u.role === 'owner' && (
                                    <div className="space-y-0.5">
                                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-bold">
                                        <Store className="w-3 h-3 text-amber-700" />
                                        Seller / Owner
                                      </span>
                                      {u.businessName && (
                                        <p className="text-[11px] text-slate-600 font-medium truncate max-w-[140px]" title={u.businessName}>
                                          {u.businessName}
                                        </p>
                                      )}
                                    </div>
                                  )}
                                  {u.role === 'admin' && (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 text-purple-900 border border-purple-200 text-[11px] font-bold">
                                      <ShieldCheck className="w-3 h-3 text-purple-700" />
                                      Administrator
                                    </span>
                                  )}
                                </td>

                                {/* Contact Details */}
                                <td className="py-3 px-3">
                                  <div className="space-y-1">
                                    {u.phone ? (
                                      <div className="flex items-center gap-1.5">
                                        <a
                                          href={`tel:${u.phone}`}
                                          className="font-medium text-slate-800 hover:text-plum-900 font-mono text-[11px]"
                                        >
                                          {u.phone}
                                        </a>
                                        {cleanPhone && (
                                          <a
                                            href={`https://wa.me/${cleanPhone}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="p-1 rounded-md text-emerald-600 hover:bg-emerald-50 transition-colors"
                                            title="Open WhatsApp chat"
                                          >
                                            <MessageCircle className="w-3.5 h-3.5 fill-current" />
                                          </a>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-[11px] text-slate-400 italic block">
                                        No phone added
                                      </span>
                                    )}
                                    <p className="text-[11px] text-slate-500 truncate max-w-[170px]" title={u.email}>
                                      {u.email}
                                    </p>
                                  </div>
                                </td>

                                {/* Locality */}
                                <td className="py-3 px-3">
                                  <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                                    <MapPin className="w-3 h-3 text-slate-500" />
                                    <span>{u.locality || 'Kerala'}</span>
                                  </div>
                                </td>

                                {/* Registered / Last Login */}
                                <td className="py-3 px-3">
                                  <div className="space-y-0.5">
                                    <p className="text-slate-800 font-medium text-[11px]">
                                      {new Date(u.registeredAt).toLocaleDateString('en-IN', {
                                        day: 'numeric',
                                        month: 'short',
                                        year: 'numeric',
                                      })}
                                    </p>
                                    <p className="text-[10px] text-slate-400">
                                      Active {new Date(u.lastLoginAt).toLocaleTimeString('en-IN', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                      })}
                                    </p>
                                  </div>
                                </td>

                                {/* Activity */}
                                <td className="py-3 px-3">
                                  {u.role === 'customer' ? (
                                    <button
                                      type="button"
                                      onClick={() => setInspectUser(u)}
                                      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                                        liveInquiriesCount > 0
                                          ? 'bg-plum-50 text-plum-900 border-plum-200 hover:bg-plum-100'
                                          : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                                      }`}
                                      title="Click to inspect enquiries sent by this customer"
                                    >
                                      <span>
                                        {liveInquiriesCount}{' '}
                                        {liveInquiriesCount === 1 ? 'Inquiry' : 'Inquiries'} Sent
                                      </span>
                                    </button>
                                  ) : u.role === 'owner' && u.businessId ? (
                                    <Link
                                      to={`/business/${u.businessId}`}
                                      target="_blank"
                                      className="inline-flex items-center gap-1 text-[11px] text-plum-700 hover:text-plum-900 font-semibold hover:underline"
                                    >
                                      <span>View Shop</span>
                                      <ArrowUpRight className="w-3 h-3" />
                                    </Link>
                                  ) : (
                                    <span className="text-[11px] text-slate-400 italic">Console Admin</span>
                                  )}
                                </td>

                                {/* Status */}
                                <td className="py-3 px-3">
                                  <span
                                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${u.status === 'Active'
                                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                                      }`}
                                  >
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ${u.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'
                                        }`}
                                    />
                                    {u.status}
                                  </span>
                                </td>

                                {/* Actions */}
                                <td className="py-3 px-3 text-right whitespace-nowrap">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setInspectUser(u)}
                                      className="px-2.5 py-1 text-plum-700 hover:text-plum-900 font-semibold hover:bg-plum-50 rounded-lg transition-colors border border-transparent hover:border-plum-200 text-xs cursor-pointer"
                                      title="View full user profile"
                                    >
                                      Inspect
                                    </button>

                                    {u.role !== 'admin' && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const newStatus = u.status === 'Active' ? 'Suspended' : 'Active';
                                            updateUserStatus(u.id, newStatus);
                                          }}
                                          className="px-2 py-1 text-slate-600 hover:text-slate-900 text-xs font-semibold hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                                          title={u.status === 'Active' ? 'Suspend Account' : 'Activate Account'}
                                        >
                                          {u.status === 'Active' ? 'Suspend' : 'Activate'}
                                        </button>

                                        <button
                                          type="button"
                                          onClick={() => setUserToDelete(u)}
                                          className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                          title="Delete user"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}

            {/* TAB 5: LEADS MONITOR */}
            {currentTab === 'leads' && (() => {
              const filteredAdminLeads = leads.filter((l) => {
                if (leadStatusFilter !== 'all' && l.status !== leadStatusFilter) return false;
                if (leadSearch.trim()) {
                  const q = leadSearch.toLowerCase();
                  return (
                    l.businessName.toLowerCase().includes(q) ||
                    l.customerName.toLowerCase().includes(q) ||
                    l.customerMobile.toLowerCase().includes(q) ||
                    (l.customerEmail || '').toLowerCase().includes(q) ||
                    (l.productTitle || '').toLowerCase().includes(q) ||
                    l.requirement.toLowerCase().includes(q)
                  );
                }
                return true;
              });

              return (
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 font-heading">
                        Real-Time Lead Stream Across Kerala
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Full enquiry details, product requests, preferred dates, and customer contact records
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={leadSearch}
                          onChange={(e) => setLeadSearch(e.target.value)}
                          placeholder="Search customer, store, item..."
                          className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700 w-52"
                        />
                      </div>

                      <select
                        value={leadStatusFilter}
                        onChange={(e) => setLeadStatusFilter(e.target.value as 'all' | LeadStatus)}
                        className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 font-medium cursor-pointer focus:outline-none"
                      >
                        <option value="all">All Statuses ({leads.length})</option>
                        <option value="New">New ({leads.filter((l) => l.status === 'New').length})</option>
                        <option value="Contacted">Contacted</option>
                        <option value="In Discussion">In Discussion</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Lost">Lost</option>
                      </select>
                    </div>
                  </div>

                  <div className={`overflow-x-auto ${filteredAdminLeads.length > 0 ? 'pb-24' : ''}`}>
                    <table className="w-full min-w-[960px] text-left text-xs">
                      <thead className="bg-slate-50/90 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-3">Product & Business</th>
                          <th className="py-3 px-3">Customer</th>
                          <th className="py-3 px-3">Requirement</th>
                          <th className="py-3 px-3">Status</th>
                          <th className="py-3 px-3">Date</th>
                          <th className="py-3 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredAdminLeads.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-12 text-center text-slate-500">
                              <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                              <p className="font-semibold text-slate-700">
                                {leads.length === 0 ? 'No customer leads yet' : 'No matching leads found'}
                              </p>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                {leads.length === 0
                                  ? 'Inbound enquiries from public marketplace buyers will appear here in real time.'
                                  : 'Try clearing the search box or switching status filter.'}
                              </p>
                            </td>
                          </tr>
                        ) : (
                          filteredAdminLeads.map((l) => {
                            const targetBiz = businesses.find((b) => b.id === l.businessId);
                            const targetProduct = l.productId
                              ? products.find((p) => p.id === l.productId)
                              : products.find(
                                  (p) =>
                                    p.businessId === l.businessId &&
                                    l.productTitle &&
                                    p.title.toLowerCase() === l.productTitle.toLowerCase()
                                );
                            const leadThumb =
                              targetProduct?.image || targetBiz?.coverImage || targetBiz?.logo || '';
                            const whatsappClean = l.customerMobile.replace(/\D/g, '');
                            const statusMeta = LEAD_STATUS_META[l.status] || LEAD_STATUS_META.New;
                            const isStatusOpen = openLeadStatusId === l.id;

                            return (
                              <tr key={l.id} className="hover:bg-slate-50/70 transition-colors align-middle">
                                {/* Product Image + Store Info */}
                                <td className="py-3.5 px-3">
                                  <div className="flex items-center gap-3">
                                    <div
                                      onClick={() => leadThumb && setImagePreviewUrl(leadThumb)}
                                      className={`w-11 h-11 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 flex items-center justify-center ${
                                        leadThumb ? 'cursor-pointer hover:ring-2 hover:ring-plum-300 transition-all' : ''
                                      }`}
                                      title={leadThumb ? 'Click to preview product photo' : l.businessName}
                                    >
                                      {leadThumb ? (
                                        <img
                                          src={leadThumb}
                                          alt={l.productTitle || l.businessName}
                                          className="w-full h-full object-cover"
                                        />
                                      ) : (
                                        <Package className="w-4 h-4 text-slate-400" />
                                      )}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="font-bold text-slate-900 truncate max-w-[210px]">
                                        {l.productTitle || l.businessName}
                                      </p>
                                      <p className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[210px]">
                                        {l.productTitle ? l.businessName : targetBiz?.ownerName || 'Verified Seller'}
                                        {targetBiz?.locality ? ` · ${targetBiz.locality}` : ''}
                                      </p>
                                    </div>
                                  </div>
                                </td>

                                {/* Customer Info */}
                                <td className="py-3.5 px-3">
                                  <p className="font-semibold text-slate-900">{l.customerName}</p>
                                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">{l.customerMobile}</p>
                                  {l.customerEmail && (
                                    <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[180px]">
                                      {l.customerEmail}
                                    </p>
                                  )}
                                </td>

                                {/* Requirement + Clean Minimalist Metadata */}
                                <td className="py-3.5 px-3 max-w-xs">
                                  <p className="text-slate-800 font-medium leading-snug line-clamp-2">
                                    {l.requirement}
                                  </p>
                                  {(l.quantity || l.preferredDate) && (
                                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1 flex-wrap">
                                      {l.quantity && (
                                        <span>
                                          Qty: <strong className="font-semibold text-slate-700">{l.quantity}</strong>
                                        </span>
                                      )}
                                      {l.quantity && l.preferredDate && (
                                        <span className="text-slate-300">•</span>
                                      )}
                                      {l.preferredDate && (
                                        <span className="tabular-nums">
                                          Target: <strong className="font-semibold text-slate-700">{l.preferredDate}</strong>
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </td>

                                {/* Sleek Custom Status Selector */}
                                <td className="py-3.5 px-3 relative">
                                  <div className="relative inline-block">
                                    <button
                                      type="button"
                                      onClick={() => setOpenLeadStatusId(isStatusOpen ? null : l.id)}
                                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${statusMeta.badge}`}
                                    >
                                      <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                                      <span>{l.status}</span>
                                      <ChevronDown className={`w-3 h-3 opacity-70 transition-transform ${isStatusOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    {isStatusOpen && (
                                      <>
                                        <div
                                          className="fixed inset-0 z-20"
                                          onClick={() => setOpenLeadStatusId(null)}
                                        />
                                        <div className="absolute left-0 mt-1.5 w-36 bg-white rounded-xl border border-slate-200 shadow-lg py-1 z-30 animate-in fade-in zoom-in-95 duration-100">
                                          {(['New', 'Contacted', 'In Discussion', 'Confirmed', 'Completed', 'Lost'] as LeadStatus[]).map((st) => {
                                            const meta = LEAD_STATUS_META[st];
                                            return (
                                              <button
                                                key={st}
                                                type="button"
                                                onClick={() => {
                                                  updateLeadStatus(l.id, st);
                                                  setOpenLeadStatusId(null);
                                                }}
                                                className={`w-full px-3 py-1.5 text-left text-[11px] font-medium flex items-center justify-between hover:bg-slate-50 cursor-pointer ${
                                                  l.status === st ? 'text-slate-900 font-bold bg-slate-50/70' : 'text-slate-600'
                                                }`}
                                              >
                                                <span className="flex items-center gap-2">
                                                  <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                                                  <span>{st}</span>
                                                </span>
                                                {l.status === st && <Check className="w-3 h-3 text-plum-700" />}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </>
                                    )}
                                  </div>
                                </td>

                                {/* Date */}
                                <td className="py-3.5 px-3 text-slate-500 text-[11px] tabular-nums whitespace-nowrap">
                                  {l.createdAt.slice(0, 10)}
                                </td>

                                {/* Actions */}
                                <td className="py-3.5 px-3 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setSelectedLead(l)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 font-semibold text-[11px] rounded-lg border border-slate-200 cursor-pointer transition-colors"
                                      title="View full enquiry details"
                                    >
                                      <Eye className="w-3.5 h-3.5 text-plum-700" />
                                      <span>Details</span>
                                    </button>
                                    {whatsappClean && (
                                      <a
                                        href={`https://wa.me/${whatsappClean}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                                        title="Message Customer on WhatsApp"
                                      >
                                        <MessageCircle className="w-3.5 h-3.5 fill-current" />
                                      </a>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}

            {/* TAB 6: REVIEW MODERATION */}
            {currentTab === 'reviews' && (
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
                <h2 className="text-base font-bold text-slate-900 font-heading">
                  Review Moderation
                </h2>
                <div className="space-y-3">
                  {reviews.map((r) => {
                    const status = reviewStatus[r.id] || 'Published';
                    return (
                      <div key={r.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-xs text-slate-900">{r.userName}</span>
                            <span className="text-xs font-bold text-marigold-600">★ {r.rating}</span>
                            <span className="text-[10px] text-slate-400">· {r.date}</span>
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed">{r.comment}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-[11px] px-2 py-0.5 rounded-full border shrink-0 font-medium ${status === 'Published'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : status === 'Flagged'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-red-50 text-red-800 border-red-200'
                            }`}>
                            {status}
                          </span>
                          <select
                            value={status}
                            onChange={(e) => {
                              const next = e.target.value as 'Published' | 'Flagged' | 'Hidden';
                              setReviewStatus((prev) => ({ ...prev, [r.id]: next }));
                              addToast(
                                'Review Moderated',
                                `Review by ${r.userName} marked as ${next}.`,
                                next === 'Hidden' ? 'warning' : 'info'
                              );
                            }}
                            className="text-[10px] font-semibold px-1.5 py-0.5 rounded border border-slate-300 bg-white cursor-pointer"
                          >
                            <option value="Published">Published</option>
                            <option value="Flagged">Flagged</option>
                            <option value="Hidden">Hidden</option>
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 7: SUBSCRIPTIONS */}
            {currentTab === 'subscriptions' && (
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
                <h2 className="text-base font-bold text-slate-900 font-heading">
                  Subscription Billing Registry (₹500/Month)
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Business</th>
                        <th className="py-2.5 px-3">Plan</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Renewal Date</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {businesses.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-2.5 px-3 font-bold text-slate-900">{b.name}</td>
                          <td className="py-2.5 px-3 text-slate-600">Standard Merchant (₹500/mo)</td>
                          <td className="py-2.5 px-3">
                            <StatusBadge status={b.subscriptionStatus} size="sm" />
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 tabular-nums">{b.subscriptionRenewalDate}</td>
                          <td className="py-2.5 px-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => {
                                  const nextMonth = new Date();
                                  nextMonth.setDate(nextMonth.getDate() + 30);
                                  const formattedDate = nextMonth.toISOString().slice(0, 10);
                                  updateBusiness(b.id, {
                                    subscriptionStatus: 'Active',
                                    subscriptionRenewalDate: formattedDate,
                                  });
                                  addToast(
                                    'Marked as Paid',
                                    `${b.name} renewed for 30 days (valid until ${formattedDate}).`,
                                    'success'
                                  );
                                }}
                                className="text-plum-700 font-semibold hover:underline cursor-pointer"
                              >
                                Mark Paid
                              </button>
                              {b.subscriptionStatus === 'Active' ? (
                                <button
                                  onClick={() => {
                                    updateBusiness(b.id, { subscriptionStatus: 'Suspended' });
                                    addToast('Subscription Suspended', `${b.name} subscription suspended.`, 'warning');
                                  }}
                                  className="text-red-600 text-[11px] font-semibold hover:underline cursor-pointer"
                                >
                                  Suspend
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    updateBusiness(b.id, { subscriptionStatus: 'Active' });
                                    addToast('Subscription Activated', `${b.name} subscription reactivated.`, 'success');
                                  }}
                                  className="text-emerald-700 text-[11px] font-semibold hover:underline cursor-pointer"
                                >
                                  Reactivate
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Reject Reason Modal */}
      {rejectModalBiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 font-heading mb-2">
              Reject Registration: {rejectModalBiz.name}
            </h3>
            <p className="text-xs text-slate-600 mb-4">
              Please enter the reason so the entrepreneur can correct their application details:
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 mb-4 focus:outline-none focus:ring-2 focus:ring-red-600"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setRejectModalBiz(null)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectConfirm}
                className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-lg cursor-pointer shadow-xs"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Products & Media Inspection Modal */}
      {selectedBizForProducts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-plum-100 text-plum-800 flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-heading">
                    {selectedBizForProducts.name} · Product Showcase
                  </h3>
                  <p className="text-xs text-slate-500">
                    Founder: <span className="font-semibold text-slate-700">{selectedBizForProducts.ownerName}</span> · Locality: <span className="font-semibold text-slate-700">{selectedBizForProducts.locality}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedBizForProducts(null)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Business Banner & Branding preview */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center gap-4">
                <div
                  onClick={() => setImagePreviewUrl(selectedBizForProducts.coverImage)}
                  className="relative w-full sm:w-48 h-28 rounded-xl overflow-hidden border border-slate-300 shrink-0 cursor-pointer group"
                  title="Click to view full cover banner"
                >
                  <img
                    src={selectedBizForProducts.coverImage}
                    alt="Cover"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <span className="absolute bottom-1.5 left-1.5 bg-black/70 text-white text-[10px] px-2 py-0.5 rounded font-semibold flex items-center gap-1">
                    <ZoomIn className="w-3 h-3" /> Cover Banner
                  </span>
                </div>

                {selectedBizForProducts.logo && selectedBizForProducts.logo !== selectedBizForProducts.coverImage && (
                  <div
                    onClick={() => setImagePreviewUrl(selectedBizForProducts.logo)}
                    className="relative w-24 h-24 rounded-xl overflow-hidden border border-slate-300 shrink-0 cursor-pointer group"
                    title="Click to view logo"
                  >
                    <img
                      src={selectedBizForProducts.logo}
                      alt="Logo"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <span className="absolute bottom-1.5 left-1.5 bg-black/70 text-white text-[10px] px-2 py-0.5 rounded font-semibold flex items-center gap-1">
                      <ZoomIn className="w-3 h-3" /> Logo
                    </span>
                  </div>
                )}

                <div className="flex-1 text-xs text-slate-600 space-y-1">
                  <p className="font-bold text-slate-900 text-sm">{selectedBizForProducts.subcategory} · {selectedBizForProducts.locality}</p>
                  <p className="line-clamp-2 text-slate-500">{selectedBizForProducts.description}</p>
                  <div className="pt-2 flex items-center gap-2">
                    <Link
                      to={`/business/${selectedBizForProducts.id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-plum-700 hover:bg-plum-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View Public Storefront</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Products Section */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold text-slate-900 font-heading">
                    Listed Products / Menu Items ({products.filter((p) => p.businessId === selectedBizForProducts.id).length})
                  </h4>
                  <span className="text-xs text-slate-400">Click any image to enlarge</span>
                </div>

                {products.filter((p) => p.businessId === selectedBizForProducts.id).length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                    <Package className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-700">No products uploaded yet</p>
                    <p className="text-xs text-slate-500">The merchant hasn't listed any items under this business profile.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {products
                      .filter((p) => p.businessId === selectedBizForProducts.id)
                      .map((prod) => (
                        <div
                          key={prod.id}
                          className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                        >
                          <div>
                            {/* Product Image */}
                            <div
                              onClick={() => setImagePreviewUrl(prod.image)}
                              className="relative h-44 w-full overflow-hidden bg-slate-100 cursor-pointer group"
                              title="Click to view full image"
                            >
                              <img
                                src={prod.image}
                                alt={prod.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                                <span className="px-3 py-1 bg-black/60 backdrop-blur-sm rounded-lg text-xs font-semibold flex items-center gap-1.5">
                                  <ZoomIn className="w-3.5 h-3.5" /> Enlarge
                                </span>
                              </div>
                              <span className="absolute bottom-2 left-2 bg-plum-900/90 backdrop-blur-xs text-white text-xs font-bold px-2.5 py-1 rounded-lg shadow-sm">
                                ₹{prod.price}
                              </span>
                              {prod.badge && (
                                <span className="absolute top-2 right-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                                  {prod.badge}
                                </span>
                              )}
                            </div>

                            {/* Details */}
                            <div className="p-3.5 space-y-1.5">
                              <h5 className="font-bold text-slate-900 text-sm leading-snug line-clamp-1" title={prod.title}>
                                {prod.title}
                              </h5>
                              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                                {prod.description}
                              </p>
                              {prod.deliveryTime && (
                                <p className="text-[11px] text-slate-400">
                                  ⏱ Prep / Lead: {prod.deliveryTime}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Product Actions */}
                          <div className="p-3 pt-0 border-t border-slate-100 mt-2 flex items-center justify-between gap-1.5">
                            <button
                              type="button"
                              onClick={() => setImagePreviewUrl(prod.image)}
                              className="text-xs text-slate-500 hover:text-slate-800 font-semibold cursor-pointer py-1"
                            >
                              Zoom
                            </button>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteProduct(prod.id);
                                  addToast('Product Deleted', `"${prod.title}" was removed.`, 'warning');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                title="Delete this product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                EnteShop Catalog Moderation
              </span>
              <button
                onClick={() => setSelectedBizForProducts(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Close Showcase
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Business Confirmation Modal */}
      {bizToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 font-heading">
                Delete Business Listing?
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Are you sure you want to delete <strong className="text-slate-900">{bizToDelete.name}</strong> founded by <strong className="text-slate-900">{bizToDelete.ownerName}</strong>?
              </p>
            </div>

            <div className="p-3 bg-red-50 rounded-2xl border border-red-200 text-xs text-red-800 space-y-1">
              <p className="font-semibold">⚠️ This action will permanently remove:</p>
              <ul className="list-disc list-inside text-[11px] space-y-0.5 text-red-700">
                <li>Business profile and public storefront</li>
                <li>All {products.filter((p) => p.businessId === bizToDelete.id).length} listed products and media photos</li>
                <li>Customer inquiries, reviews, and lead records</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBizToDelete(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteBusiness(bizToDelete.id);
                  addToast(
                    'Business Deleted',
                    `${bizToDelete.name} and its associated catalog have been permanently removed.`,
                    'info'
                  );
                  if (selectedBizForProducts?.id === bizToDelete.id) {
                    setSelectedBizForProducts(null);
                  }
                  setBizToDelete(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Business</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Business Modal */}
      {editingBiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-plum-100 text-plum-700 flex items-center justify-center font-bold">
                  <Pencil className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-heading">
                    Edit Business Listing
                  </h3>
                  <p className="text-xs text-slate-500">
                    Modifying {editingBiz.name} (Founder: {editingBiz.ownerName})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingBiz(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form body */}
            <form onSubmit={handleSaveEdit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Core Information */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Core Business Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Business Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={editForm.name || ''}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Founder / Owner Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={editForm.ownerName || ''}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, ownerName: e.target.value }))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tagline / One-Liner
                  </label>
                  <input
                    type="text"
                    value={editForm.tagline || ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, tagline: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                  />
                </div>

                <div className="mt-3">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={editForm.description || ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                  />
                </div>
              </div>

              {/* Category & Locality */}
              <div className="pt-4 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Category & Location
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Primary Category
                    </label>
                    <select
                      value={editForm.category || ''}
                      onChange={(e) => {
                        const catId = e.target.value;
                        const catObj = categories.find((c) => c.id === catId);
                        setEditForm((prev) => ({
                          ...prev,
                          category: catId as any,
                          subcategory: catObj?.subcategories[0] || prev.subcategory,
                        }));
                      }}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Subcategory / Niche
                    </label>
                    <input
                      type="text"
                      value={editForm.subcategory || ''}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, subcategory: e.target.value }))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kerala Locality / Town
                    </label>
                    <select
                      value={editForm.locality || ''}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, locality: e.target.value }))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                    >
                      {KERALA_LOCALITIES.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      District
                    </label>
                    <input
                      type="text"
                      value={editForm.district || ''}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, district: e.target.value }))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={editForm.address || ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, address: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                  />
                </div>
              </div>

              {/* Contact & Hours */}
              <div className="pt-4 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Contact & Operations
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={editForm.phone || ''}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      WhatsApp Number
                    </label>
                    <input
                      type="text"
                      value={editForm.whatsapp || ''}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, whatsapp: e.target.value }))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={editForm.email || ''}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Working Hours
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 9:00 AM - 7:00 PM"
                      value={editForm.workingHours || ''}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, workingHours: e.target.value }))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Price Range
                    </label>
                    <select
                      value={editForm.priceRange || '₹'}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, priceRange: e.target.value as any }))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                    >
                      <option value="₹">₹ - Budget / Home Pocket Friendly</option>
                      <option value="₹₹">₹₹ - Moderate / Standard Artisan</option>
                      <option value="₹₹₹">₹₹₹ - Premium / Luxury Handcrafted</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Status & Badges */}
              <div className="pt-4 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Admin Status & Verification Badges
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Approval Status
                    </label>
                    <select
                      value={editForm.approvalStatus || 'Approved'}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, approvalStatus: e.target.value as any }))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                    >
                      <option value="Approved">Approved (Live)</option>
                      <option value="Pending">Pending Review</option>
                      <option value="Rejected">Rejected / Suspended</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Subscription Plan
                    </label>
                    <select
                      value={editForm.subscriptionStatus || 'Active'}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, subscriptionStatus: e.target.value as any }))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-plum-500/20 focus:border-plum-500"
                    >
                      <option value="Active">Active (₹500/mo Plan)</option>
                      <option value="Pending Payment">Pending Payment</option>
                      <option value="Expired">Expired</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 mt-4 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!editForm.isVerified}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, isVerified: e.target.checked }))}
                      className="w-4 h-4 rounded text-plum-700 focus:ring-plum-500 cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-800">✓ Verified Badge</span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!editForm.isFeatured}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, isFeatured: e.target.checked }))}
                      className="w-4 h-4 rounded text-plum-700 focus:ring-plum-500 cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-800">★ Featured Listing</span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!editForm.isOpenNow}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, isOpenNow: e.target.checked }))}
                      className="w-4 h-4 rounded text-plum-700 focus:ring-plum-500 cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-800">🟢 Open Now</span>
                  </label>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingBiz(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-plum-700 hover:bg-plum-800 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Sub-Category Tag Modal */}
      {isAddTagModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-soft-lg border border-surface-border overflow-hidden p-6 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-plum-100 text-plum-800 flex items-center justify-center shadow-2xs">
                  <Tags className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    Add Sub-Category Tag
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Expand discoverability for Kerala home businesses
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddTagModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!modalSelectedCatId || !modalTagValue.trim()) return;
                addCategoryTag(modalSelectedCatId, modalTagValue.trim());
                setModalTagValue('');
                setIsAddTagModalOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Target Category *
                </label>
                <select
                  value={modalSelectedCatId}
                  onChange={(e) => setModalSelectedCatId(e.target.value)}
                  required
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-plum-700 bg-white"
                >
                  <option value="">-- Choose Category --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.subcategories.length} tags)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  New Tag / Specialization Name *
                </label>
                <input
                  type="text"
                  value={modalTagValue}
                  onChange={(e) => setModalTagValue(e.target.value)}
                  placeholder="e.g. Gluten-Free Pastries, Handloom Dhotis"
                  required
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-plum-700"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  This tag will appear as a selectable specialty in merchant registration and customer search.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddTagModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-plum-800 hover:bg-plum-900 rounded-xl shadow-soft cursor-pointer transition-colors"
                >
                  Add Tag to Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Details Inspection Modal */}
      {inspectUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-soft-lg border border-surface-border overflow-hidden p-6 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-base shadow-sm ${inspectUser.role === 'customer'
                      ? 'bg-plum-100 text-plum-900'
                      : inspectUser.role === 'owner'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-purple-100 text-purple-900'
                    }`}
                >
                  {inspectUser.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-heading">
                    {inspectUser.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">{inspectUser.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectUser(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Account Role</span>
                  <p className="font-bold text-slate-900 capitalize mt-0.5">{inspectUser.role}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Account Status</span>
                  <p className="font-bold text-emerald-700 mt-0.5">{inspectUser.status}</p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Mobile Phone</span>
                  {inspectUser.phone ? (
                    <div className="flex items-center justify-between mt-0.5">
                      <p className="font-bold text-slate-900 font-mono">{inspectUser.phone}</p>
                      <a
                        href={`https://wa.me/${inspectUser.phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200"
                      >
                        <MessageCircle className="w-3 h-3 fill-current" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  ) : (
                    <p className="text-slate-400 italic mt-0.5">Not provided</p>
                  )}
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Email Address</span>
                  <p className="font-bold text-slate-900 mt-0.5">{inspectUser.email}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Kerala Locality</span>
                  <p className="font-bold text-slate-900 mt-0.5">{inspectUser.locality || 'Kerala'}</p>
                </div>
              </div>

              {/* Live Enquiries Sent by This User */}
              {(() => {
                const userLeads = getUserLeads(inspectUser);
                return (
                  <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold text-slate-500">
                        Live Enquiries Sent ({userLeads.length})
                      </span>
                      {userLeads.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setInspectUser(null);
                            setLeadSearch(inspectUser.email || inspectUser.name);
                            setSearchParams({ tab: 'leads' });
                          }}
                          className="text-[11px] font-semibold text-plum-700 hover:underline cursor-pointer"
                        >
                          View in Leads →
                        </button>
                      )}
                    </div>
                    {userLeads.length === 0 ? (
                      <p className="text-[11px] text-slate-400 italic">No enquiries submitted yet.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                        {userLeads.map((ul) => (
                          <div key={ul.id} className="p-2 rounded-lg bg-slate-50 border border-slate-100 flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">
                                {ul.productTitle || ul.businessName}
                              </p>
                              <p className="text-[11px] text-slate-600 line-clamp-1">{ul.requirement}</p>
                            </div>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-plum-50 text-plum-800 border border-plum-200 shrink-0">
                              {ul.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {inspectUser.businessName && (
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                  <span className="text-[10px] uppercase font-bold text-amber-800">Linked Business Store</span>
                  <p className="font-bold text-amber-950 mt-0.5">{inspectUser.businessName}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-[11px] text-slate-500 pt-1">
                <div>
                  <span className="block text-[10px] font-bold uppercase text-slate-400">Registered On</span>
                  <span>{new Date(inspectUser.registeredAt).toLocaleString('en-IN')}</span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase text-slate-400">Last Active</span>
                  <span>{new Date(inspectUser.lastLoginAt).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setInspectUser(null)}
                className="px-5 py-2 text-xs font-bold text-white bg-plum-800 hover:bg-plum-900 rounded-xl shadow-soft cursor-pointer transition-colors"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-soft-lg border border-surface-border p-6 space-y-4 animate-in zoom-in-95 text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 font-heading">
                Delete User Account?
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to delete <strong className="text-slate-800">{userToDelete.name}</strong> ({userToDelete.phone})? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteUser(userToDelete.id);
                  setUserToDelete(null);
                }}
                className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-soft cursor-pointer transition-colors"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lead Full Details Inspection Modal */}
      {selectedLead && (() => {
        const targetBiz = businesses.find((b) => b.id === selectedLead.businessId);
        const targetProduct = selectedLead.productId
          ? products.find((p) => p.id === selectedLead.productId)
          : products.find(
              (p) =>
                p.businessId === selectedLead.businessId &&
                selectedLead.productTitle &&
                p.title.toLowerCase() === selectedLead.productTitle.toLowerCase()
            );
        const leadImg = targetProduct?.image || targetBiz?.coverImage || targetBiz?.logo || '';
        const custWaDigits = selectedLead.customerMobile.replace(/\D/g, '');
        return (
          <div
            onClick={() => setSelectedLead(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200"
            >
              <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-3 min-w-0">
                  {leadImg && (
                    <img
                      src={leadImg}
                      alt={selectedLead.productTitle || selectedLead.businessName}
                      className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-plum-700">
                      Customer Enquiry Record
                    </span>
                    <h3 className="text-base font-bold text-slate-900 font-heading truncate">
                      {selectedLead.productTitle || selectedLead.businessName}
                    </h3>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedLead(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-4 text-xs">
                {/* Customer & Target Store Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                      Customer Contact
                    </span>
                    <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-plum-700" />
                      <span>{selectedLead.customerName}</span>
                    </p>
                    <p className="font-mono text-slate-700 flex items-center gap-1.5">
                      <PhoneCall className="w-3.5 h-3.5 text-slate-400" />
                      <span>{selectedLead.customerMobile}</span>
                    </p>
                    {selectedLead.customerEmail && (
                      <p className="text-slate-600 flex items-center gap-1.5 break-all">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{selectedLead.customerEmail}</span>
                      </p>
                    )}
                    {custWaDigits && (
                      <div className="pt-1.5 flex items-center gap-2">
                        <a
                          href={`https://wa.me/${custWaDigits}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px]"
                        >
                          <MessageCircle className="w-3 h-3 fill-current" />
                          <span>WhatsApp</span>
                        </a>
                        <a
                          href={`tel:${custWaDigits}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-700 font-semibold text-[11px] border border-slate-200"
                        >
                          <PhoneCall className="w-3 h-3" />
                          <span>Call</span>
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 rounded-2xl bg-plum-50/50 border border-plum-100 space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-plum-800 block">
                      Target Home Business
                    </span>
                    <p className="text-sm font-bold text-slate-900">{selectedLead.businessName}</p>
                    {targetBiz ? (
                      <>
                        <p className="text-slate-700">Owner: <strong>{targetBiz.ownerName}</strong></p>
                        <p className="text-slate-600 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-plum-700" />
                          <span>{targetBiz.locality}, {targetBiz.district}</span>
                        </p>
                        <p className="font-mono text-slate-600">{targetBiz.phone}</p>
                      </>
                    ) : (
                      <p className="text-slate-500">Business ID: {selectedLead.businessId}</p>
                    )}
                  </div>
                </div>

                {/* Full Requirement Information */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-plum-700" />
                      <span>Full Requirement & Order Info</span>
                    </span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      Submitted: {selectedLead.createdAt.slice(0, 10)}
                    </span>
                  </div>

                  {selectedLead.productTitle && (
                    <div className="p-2.5 rounded-xl bg-plum-50 border border-plum-100 text-plum-950 font-semibold">
                      Selected Product: {selectedLead.productTitle}
                    </div>
                  )}

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 whitespace-pre-wrap leading-relaxed">
                    {selectedLead.requirement}
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-[10px] text-slate-500 block">Estimated Quantity</span>
                      <span className="font-bold text-slate-900">
                        {selectedLead.quantity || 'Not specified'}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-[10px] text-slate-500 block">Preferred Date</span>
                      <span className="font-bold text-slate-900">
                        {selectedLead.preferredDate || 'Flexible / Not set'}
                      </span>
                    </div>
                  </div>

                  {selectedLead.notes && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950">
                      <span className="text-[10px] font-bold uppercase block">Additional Notes</span>
                      <p className="mt-0.5">{selectedLead.notes}</p>
                    </div>
                  )}
                </div>

                {/* Live Status Update */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-700">Pipeline Status:</span>
                    <select
                      value={selectedLead.status}
                      onChange={(e) => {
                        const nextStatus = e.target.value as LeadStatus;
                        updateLeadStatus(selectedLead.id, nextStatus);
                        setSelectedLead({ ...selectedLead, status: nextStatus });
                      }}
                      className="text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-300 bg-white cursor-pointer"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="In Discussion">In Discussion</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Completed">Completed</option>
                      <option value="Lost">Lost</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedLead(null)}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Lightbox / Full-screen Image Preview Modal */}
      {imagePreviewUrl && (
        <div
          onClick={() => setImagePreviewUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in cursor-zoom-out"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[90vh] flex flex-col items-center cursor-default"
          >
            <button
              onClick={() => setImagePreviewUrl(null)}
              className="absolute -top-12 right-0 p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors cursor-pointer"
              title="Close Preview"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={imagePreviewUrl}
              alt="Enlarged Preview"
              className="max-h-[80vh] max-w-full rounded-2xl shadow-2xl object-contain border border-white/20"
            />
            <div className="mt-3 flex items-center gap-3">
              <a
                href={imagePreviewUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-medium rounded-xl backdrop-blur-xs transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open in New Tab</span>
              </a>
              <button
                onClick={() => setImagePreviewUrl(null)}
                className="px-3 py-1.5 bg-white text-slate-900 text-xs font-bold rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
