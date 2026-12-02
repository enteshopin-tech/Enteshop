import React, { useState, useRef, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Store,
  Package,
  Star,
  CreditCard,
  Plus,
  Phone,
  MessageCircle,
  ExternalLink,
  Save,
  Trash2,
  Edit3,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowUpRight,
  TrendingUp,
  Filter,
  Wallet,
  Coins,
  Receipt,
  ShoppingBag,
  ChevronDown,
  Check,
  Search,
  MapPin,
  Camera,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LeadStatus, Product, KeralaLocality } from '../../types';
import { KERALA_LOCALITIES } from '../../data/mockData';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ImageWithFallback } from '../../components/common/ImageWithFallback';
import { buildWhatsAppLink, sanitizeMobileInput, validateIndianMobile } from '../../utils/filterLogic';
import { compressImageFile } from '../../utils/imageCompression';

export const OwnerDashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';

  const {
    businesses,
    products,
    leads,
    reviews,
    updateBusiness,
    addProduct,
    updateProduct,
    deleteProduct,
    addLead,
    updateLeadStatus,
    addOwnerReply,
    addToast,
    currentUser,
    loginAs,
    updateApprovalStatus,
  } = useApp();

  // Active business managed by owner (default to user's shop, or "Sugar Bloom Custom Cakes" for bakers, or first business)
  const business =
    businesses.find((b) => b.id === (currentUser?.businessId || 'b-2')) ||
    businesses.find((b) => b.id === 'b-1') ||
    businesses[0];
  const myProducts = products.filter((p) => p.businessId === business?.id);
  const myLeads = leads.filter((l) => l.businessId === business?.id || (business?.name && l.businessName.includes(business.name.split(' ')[0])));
  const myReviews = reviews.filter((r) => r.businessId === business?.id);

  // Leads tab filter
  const [leadStatusFilter, setLeadStatusFilter] = useState<string>('all');
  const [leadSearch, setLeadSearch] = useState<string>('');

  // Product Add / Edit Drawer state
  const [isProductDrawerOpen, setIsProductDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodTitle, setProdTitle] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState<number>(500);
  const [prodUnit, setProdUnit] = useState('per kg');
  const [prodTag, setProdTag] = useState<'In Stock' | 'Pre-order 24h' | 'Made to order' | 'By Appointment'>('In Stock');
  const [prodImage, setProdImage] = useState('');

  // My Business Profile Editor state
  const [editName, setEditName] = useState(business?.name || '');
  const [editTagline, setEditTagline] = useState(business?.tagline || '');
  const [editDesc, setEditDesc] = useState(business?.description || '');
  const [editPhone, setEditPhone] = useState(business?.phone || '');
  const [editWhatsApp, setEditWhatsApp] = useState(business?.whatsapp || '');
  const [editHours, setEditHours] = useState(business?.workingHours || '');
  const [editLocality, setEditLocality] = useState<KeralaLocality>(business?.locality || 'Manjeri');
  const [editAddress, setEditAddress] = useState(business?.address || '');

  // Media editor state (Cover + 4 Showcase Photos)
  const [editCoverImage, setEditCoverImage] = useState(business?.coverImage || '');
  const [editGallery1, setEditGallery1] = useState(business?.galleryImages?.[0] || '');
  const [editGallery2, setEditGallery2] = useState(business?.galleryImages?.[1] || '');
  const [editGallery3, setEditGallery3] = useState(business?.galleryImages?.[2] || '');
  const [editGallery4, setEditGallery4] = useState(business?.galleryImages?.[3] || '');

  const coverFileInputRef = useRef<HTMLInputElement>(null);
  const gal1FileInputRef = useRef<HTMLInputElement>(null);
  const gal2FileInputRef = useRef<HTMLInputElement>(null);
  const gal3FileInputRef = useRef<HTMLInputElement>(null);
  const gal4FileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (file: File, onSuccess: (url: string) => void) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, WEBP).');
      return;
    }
    compressImageFile(file)
      .then((compressedUrl) => onSuccess(compressedUrl))
      .catch(() => addToast('Upload Failed', 'Could not process this image file. Please try another photo.', 'warning'));
  };

  // Review reply state
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});

  // Auto-sync edit state when business updates
  React.useEffect(() => {
    if (business) {
      setEditName(business.name);
      setEditTagline(business.tagline);
      setEditDesc(business.description);
      setEditPhone(business.phone);
      setEditWhatsApp(business.whatsapp);
      setEditHours(business.workingHours);
      setEditLocality(business.locality);
      setEditAddress(business.address);
      setEditCoverImage(business.coverImage || '');
      setEditGallery1(business.galleryImages?.[0] || '');
      setEditGallery2(business.galleryImages?.[1] || '');
      setEditGallery3(business.galleryImages?.[2] || '');
      setEditGallery4(business.galleryImages?.[3] || '');
    }
  }, [business]);

  const setTab = (tab: string) => {
    setSearchParams({ tab });
  };

  // Pending Approval Check: If the business has not been approved by the Admin yet
  if (business?.approvalStatus === 'Pending') {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-6 bg-slate-50">
        <div className="max-w-md w-full bg-white rounded-3xl border border-surface-border p-8 text-center shadow-soft-lg animate-in fade-in">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto mb-4 border border-amber-200">
            <Clock className="w-8 h-8 text-amber-600 animate-pulse" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider mb-2">
            Application Under Review
          </span>
          <h2 className="text-xl font-bold text-slate-900 font-heading mb-1">
            Store Pending Admin Approval
          </h2>
          <p className="text-xs text-slate-600 mb-6 leading-relaxed">
            Your business <strong className="text-slate-900">"{business.name}"</strong> has been registered and is waiting for approval by the EnteShop Kerala Admin Desk.
          </p>

          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-left space-y-1.5 mb-6">
            <div className="flex justify-between">
              <span className="text-slate-500">Business Name:</span>
              <span className="font-semibold text-slate-900">{business.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Founder:</span>
              <span className="font-semibold text-slate-900">{business.ownerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Locality:</span>
              <span className="font-semibold text-slate-900">{business.locality}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Category:</span>
              <span className="font-semibold text-slate-900">{business.subcategory}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Verification Status:</span>
              <span className="font-bold text-amber-700">Pending Admin Approval</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <Link
              to="/"
              className="w-full py-2.5 px-4 bg-plum-700 hover:bg-plum-800 text-white font-bold text-xs rounded-xl transition-all shadow-soft block text-center"
            >
              Return to Marketplace Home
            </Link>
            <Link
              to="/admin?tab=businesses"
              className="w-full py-2.5 px-4 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-xs rounded-xl border border-amber-300 transition-all block text-center"
            >
              🔐 Open Admin Panel to Approve Store
            </Link>
            <button
              type="button"
              onClick={() => {
                updateApprovalStatus(business.id, 'Approved');
                loginAs('owner', business.ownerName, business.phone, business.id);
              }}
              className="w-full py-2 px-3 text-emerald-700 hover:text-emerald-900 font-bold text-xs text-center cursor-pointer"
            >
              ✓ Quick Demo: Simulate Admin Approval Now →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Strict Role Check: If a Customer visits the Owner Dashboard, guide them to their Customer Dashboard
  if (currentUser?.role === 'customer') {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-6 bg-slate-50">
        <div className="max-w-md w-full bg-white rounded-3xl border border-surface-border p-8 text-center shadow-soft-lg">
          <div className="w-16 h-16 rounded-2xl bg-plum-50 text-plum-700 flex items-center justify-center mx-auto mb-4 border border-plum-100">
            <Store className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 font-heading mb-1">
            Owner Dashboard Access
          </h2>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            You are currently signed in as a <strong className="text-slate-800">Customer ({currentUser.name})</strong>. The Owner Dashboard is reserved for registered Kerala home businesses.
          </p>
          <div className="space-y-2.5">
            <Link
              to="/customer/dashboard"
              className="w-full py-2.5 px-4 bg-plum-700 hover:bg-plum-800 text-white font-bold text-xs rounded-xl transition-all shadow-soft block text-center"
            >
              Go to Customer Dashboard
            </Link>
            <Link
              to="/register-business"
              className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl border border-slate-200 transition-all block text-center"
            >
              Register a New Home Business
            </Link>
            <button
              onClick={() => loginAs('owner', 'Amina Rahim', '+91 94471 28910', 'b-2')}
              className="w-full py-2 px-3 text-plum-700 hover:text-plum-900 font-bold text-xs text-center cursor-pointer"
            >
              Switch to Seller Mode (Demo Amina) →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // If not logged in, prompt to log in as Business Owner
  if (!currentUser) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-6 bg-slate-50">
        <div className="max-w-md w-full bg-white rounded-3xl border border-surface-border p-8 text-center shadow-soft-lg">
          <div className="w-16 h-16 rounded-2xl bg-plum-50 text-plum-700 flex items-center justify-center mx-auto mb-4 border border-plum-100">
            <Store className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 font-heading mb-1">
            Seller Login Required
          </h2>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            Please log in with your Business Owner credentials to access your store inventory, earnings, and customer leads.
          </p>
          <div className="space-y-2.5">
            <Link
              to="/login?role=owner"
              className="w-full py-2.5 px-4 bg-plum-700 hover:bg-plum-800 text-white font-bold text-xs rounded-xl transition-all shadow-soft block text-center"
            >
              Sign In as Business Owner
            </Link>
            <Link
              to="/register-business"
              className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl border border-slate-200 transition-all block text-center"
            >
              Register a New Home Business
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProdTitle('');
    setProdDesc('');
    setProdPrice(500);
    setProdUnit('per item');
    setProdTag('In Stock');
    setProdImage('https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80');
    setIsProductDrawerOpen(true);
  };

  const handleOpenEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProdTitle(p.title);
    setProdDesc(p.description);
    setProdPrice(p.price);
    setProdUnit(p.unit || 'per item');
    setProdTag(p.availabilityTag);
    setProdImage(p.image);
    setIsProductDrawerOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodTitle) return;

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        title: prodTitle,
        description: prodDesc,
        price: prodPrice,
        priceDisplay: `₹${prodPrice}`,
        unit: prodUnit,
        availabilityTag: prodTag,
        image: prodImage,
      });
    } else {
      addProduct({
        businessId: business.id,
        title: prodTitle,
        description: prodDesc,
        price: prodPrice,
        priceDisplay: `₹${prodPrice}`,
        unit: prodUnit,
        isAvailable: true,
        availabilityTag: prodTag,
        image: prodImage,
        category: business.category,
      });
    }
    setIsProductDrawerOpen(false);
  };

  const handleSaveBusinessProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const phoneCheck = validateIndianMobile(editPhone);
    if (!phoneCheck.isValid) {
      addToast('Invalid Phone Number', phoneCheck.error || 'Please enter a valid 10-digit Indian phone number.', 'warning');
      return;
    }
    const whatsappCheck = validateIndianMobile(editWhatsApp);
    if (!whatsappCheck.isValid) {
      addToast('Invalid WhatsApp Number', whatsappCheck.error || 'Please enter a valid 10-digit Indian WhatsApp number.', 'warning');
      return;
    }

    const finalGallery = [editGallery1, editGallery2, editGallery3, editGallery4].filter(Boolean);
    updateBusiness(business.id, {
      name: editName,
      tagline: editTagline,
      description: editDesc,
      phone: phoneCheck.formattedPhone,
      whatsapp: whatsappCheck.whatsappDigits,
      workingHours: editHours,
      locality: editLocality,
      address: editAddress,
      coverImage: editCoverImage,
      galleryImages: finalGallery,
    });
    addToast('Profile Updated', 'Your business profile and showcase photos have been saved successfully.', 'success');
  };

  const filteredLeads = myLeads.filter((l) => {
    if (leadStatusFilter !== 'all' && l.status !== leadStatusFilter) return false;
    if (leadSearch) {
      const q = leadSearch.toLowerCase();
      return (
        l.customerName.toLowerCase().includes(q) ||
        l.customerMobile.includes(q) ||
        l.requirement.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-surface-soft pb-16">
      {/* Top Banner with Business Context */}
      <div className="bg-white border-b border-surface-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-surface-border shrink-0">
              <ImageWithFallback
                src={business.logo || business.coverImage}
                alt={business.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-extrabold text-slate-900 font-heading">
                  {business.name}
                </h1>
                <span className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live Store
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Managed by {currentUser?.name || business.ownerName} · {business.locality}, Kerala
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">

            <button
              onClick={handleOpenAddProduct}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-plum-700 hover:bg-plum-800 text-xs font-bold text-white shadow-soft transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Item</span>
            </button>

            <Link
              to={`/business/${business.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 border border-slate-200 transition-colors shadow-xs"
            >
              <ExternalLink className="w-3.5 h-3.5 text-plum-700" />
              <span>View Shop</span>
            </Link>

            {/* Live Lead Simulator Button */}
            <button
              onClick={() => {
                const sampleInquiries = [
                  {
                    name: 'Fathima Rahim',
                    phone: '+91 98460 11223',
                    req: `Hi! I would like to place an order from ${business.name}. Is delivery available to ${business.locality} tomorrow?`,
                    qty: '1 order / custom',
                  },
                  {
                    name: 'Anjali Menon',
                    phone: '+91 97455 33441',
                    req: `Namaskaram! What are your customization options and pricing for an upcoming family celebration?`,
                    qty: '2 items',
                  },
                ];
                const sample = sampleInquiries[Math.floor(Math.random() * sampleInquiries.length)];
                addLead({
                  businessId: business.id,
                  businessName: business.name,
                  customerName: sample.name,
                  customerMobile: sample.phone,
                  requirement: sample.req,
                  quantity: sample.qty,
                  preferredDate: 'Tomorrow, 5:00 PM',
                });
                addToast('⚡ Live Customer Lead Received!', `New enquiry from ${sample.name} just arrived!`, 'success');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-all cursor-pointer shadow-xs"
              title="Test real-time lead arrival in your dashboard"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Simulate Lead</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar Navigation */}
          <aside className="lg:col-span-3">
            <div className="bg-white rounded-2xl border border-surface-border p-3 shadow-soft sticky top-24 space-y-1">
              {[
                { id: 'overview', label: 'Overview', icon: LayoutDashboard },
                { id: 'earnings', label: 'Seller Earnings (₹48.5k)', icon: Wallet },
                { id: 'leads', label: `Direct Leads (${myLeads.length})`, icon: Users },
                { id: 'products', label: `Products & Offerings (${myProducts.length})`, icon: Package },
                { id: 'my-business', label: 'My Business Profile', icon: Store },
                { id: 'reviews', label: `Customer Reviews (${myReviews.length})`, icon: Star },
                { id: 'subscription', label: 'Subscription & Billing', icon: CreditCard },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer text-left ${isSelected
                      ? 'bg-plum-700 text-white shadow-soft'
                      : 'text-slate-600 hover:bg-surface-soft hover:text-slate-900'
                      }`}
                  >
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Main Panel */}
          <main className="lg:col-span-9 space-y-6">
            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Greeting & Subscription status bar */}
                <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 font-heading">
                      Namaskaram, {currentUser?.name ? currentUser.name.split(' ')[0] : business.ownerName.split(' ')[0]}!
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Here is the activity and earnings report for your business on EnteShop this month.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    {/* Live Open / Closed Store Switch */}
                    <button
                      type="button"
                      onClick={() => {
                        const newStatus = !business.isOpenNow;
                        updateBusiness(business.id, { isOpenNow: newStatus });
                        addToast(
                          newStatus ? 'Store Marked OPEN' : 'Store Marked CLOSED',
                          newStatus ? 'Customers can now see your business as currently open!' : 'Store shows as currently closed to customers.',
                          newStatus ? 'success' : 'info'
                        );
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs ${business.isOpenNow
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                        : 'bg-slate-100 text-slate-700 border border-slate-300 hover:bg-slate-200'
                        }`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-full ${business.isOpenNow ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                      <span>{business.isOpenNow ? 'Store Status: OPEN NOW' : 'Store Status: CLOSED'}</span>
                    </button>

                    <div className="flex items-center gap-2.5 px-3 py-1.5 bg-plum-50 rounded-xl border border-plum-100 text-xs">
                      <div>
                        <p className="font-semibold text-plum-900">Plan: {business.subscriptionStatus || 'Active'}</p>
                        <p className="text-[10px] text-plum-700">Renews 12 Nov 2026</p>
                      </div>
                      <button
                        onClick={() => setTab('subscription')}
                        className="px-2.5 py-1 bg-white text-plum-800 font-bold rounded-lg border border-plum-200 text-xs hover:bg-plum-100 cursor-pointer shadow-xs"
                      >
                        Manage
                      </button>
                    </div>
                  </div>
                </div>

                {/* 4 Unified Executive KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {/* Earnings KPI */}
                  <div className="bg-white p-4 rounded-2xl border border-surface-border shadow-soft flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-slate-500 mb-1">
                        <span className="text-xs font-semibold">Total Earnings</span>
                        <Wallet className="w-4 h-4 text-plum-700" />
                      </div>
                      <p className="text-2xl font-extrabold text-slate-900 font-heading tabular-nums">
                        ₹48,500
                      </p>
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="text-emerald-700 font-bold">100% Kept</span>
                      <button onClick={() => setTab('earnings')} className="text-plum-700 hover:underline font-bold cursor-pointer">
                        Details →
                      </button>
                    </div>
                  </div>

                  {/* Customer Inquiries KPI */}
                  <div className="bg-white p-4 rounded-2xl border border-surface-border shadow-soft flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-slate-500 mb-1">
                        <span className="text-xs font-semibold">Customer Leads</span>
                        <Users className="w-4 h-4 text-plum-700" />
                      </div>
                      <p className="text-2xl font-extrabold text-slate-900 font-heading tabular-nums">
                        {myLeads.length}
                      </p>
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="text-plum-700 font-bold">
                        {myLeads.filter((l) => l.status === 'New').length} New
                      </span>
                      <button onClick={() => setTab('leads')} className="text-plum-700 hover:underline font-bold cursor-pointer">
                        View All →
                      </button>
                    </div>
                  </div>

                  {/* Active Offerings KPI */}
                  <div className="bg-white p-4 rounded-2xl border border-surface-border shadow-soft flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-slate-500 mb-1">
                        <span className="text-xs font-semibold">Catalog Items</span>
                        <Package className="w-4 h-4 text-plum-700" />
                      </div>
                      <p className="text-2xl font-extrabold text-slate-900 font-heading tabular-nums">
                        {myProducts.length}
                      </p>
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 font-medium">In Live Shop</span>
                      <button onClick={handleOpenAddProduct} className="text-plum-700 hover:underline font-bold cursor-pointer">
                        + Add Item
                      </button>
                    </div>
                  </div>

                  {/* Customer Rating KPI */}
                  <div className="bg-white p-4 rounded-2xl border border-surface-border shadow-soft flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-slate-500 mb-1">
                        <span className="text-xs font-semibold">Store Rating</span>
                        <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                      </div>
                      <p className="text-2xl font-extrabold text-amber-500 font-heading tabular-nums flex items-center gap-1">
                        {business.rating.toFixed(1)}
                        <span className="text-xs text-slate-400 font-normal">/ 5.0</span>
                      </p>
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 font-medium">{myReviews.length} Reviews</span>
                      <button onClick={() => setTab('reviews')} className="text-plum-700 hover:underline font-bold cursor-pointer">
                        Reviews →
                      </button>
                    </div>
                  </div>
                </div>

                {/* Real-time Order & Lead Pipeline Tracker */}
                <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-soft space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 font-heading">
                        Customer Lead & Order Pipeline
                      </h3>
                      <p className="text-xs text-slate-500">
                        Track progress from first customer inquiry to completed order
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-plum-800 bg-plum-50 px-2.5 py-1 rounded-full border border-plum-200">
                      {myLeads.length} Total Leads
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl bg-plum-50/70 border border-plum-100 flex items-center justify-between shadow-xs">
                      <div>
                        <span className="text-[10px] font-bold text-plum-900 uppercase tracking-wider block">1. New Inquiries</span>
                        <span className="text-xl font-extrabold text-plum-950 font-heading tabular-nums">
                          {myLeads.filter(l => l.status === 'New').length}
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-plum-700 text-white font-bold">
                        Pending
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-100 flex items-center justify-between shadow-xs">
                      <div>
                        <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider block">2. In Discussion</span>
                        <span className="text-xl font-extrabold text-amber-950 font-heading tabular-nums">
                          {myLeads.filter(l => l.status === 'Contacted' || l.status === 'In Discussion').length}
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 font-bold">
                        Talking
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100 flex items-center justify-between shadow-xs">
                      <div>
                        <span className="text-[10px] font-bold text-emerald-900 uppercase tracking-wider block">3. Confirmed</span>
                        <span className="text-xl font-extrabold text-emerald-950 font-heading tabular-nums">
                          {myLeads.filter(l => l.status === 'Confirmed').length}
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900 font-bold">
                        Booked
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between shadow-xs">
                      <div>
                        <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider block">4. Completed</span>
                        <span className="text-xl font-extrabold text-slate-900 font-heading tabular-nums">
                          {myLeads.filter(l => l.status === 'Completed').length}
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 text-slate-800 font-bold">
                        Delivered
                      </span>
                    </div>
                  </div>
                </div>

                {/* Simulated 30-Day Leads Activity Chart */}
                <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-soft">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 font-heading">
                        Customer Lead Volume (Last 30 Days)
                      </h3>
                      <p className="text-xs text-slate-500">
                        Inquiries received via direct WhatsApp clicks and web forms
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      Peak on Weekends
                    </span>
                  </div>

                  {/* SVG line chart */}
                  <div className="h-44 w-full">
                    <svg className="w-full h-full" viewBox="0 0 600 150" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="leadGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6B2D7B" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#6B2D7B" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0,130 Q50,110 100,120 T200,90 T300,50 T400,60 T500,20 T600,30 L600,150 L0,150 Z"
                        fill="url(#leadGrad)"
                      />
                      <path
                        d="M0,130 Q50,110 100,120 T200,90 T300,50 T400,60 T500,20 T600,30"
                        fill="none"
                        stroke="#6B2D7B"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      {/* Points */}
                      <circle cx="100" cy="120" r="4" fill="#6B2D7B" />
                      <circle cx="200" cy="90" r="4" fill="#6B2D7B" />
                      <circle cx="300" cy="50" r="4" fill="#6B2D7B" />
                      <circle cx="400" cy="60" r="4" fill="#6B2D7B" />
                      <circle cx="500" cy="20" r="4" fill="#F5A623" />
                      <circle cx="600" cy="30" r="4" fill="#6B2D7B" />
                    </svg>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400 pt-2 border-t border-surface-border">
                    <span>16 Sep</span>
                    <span>23 Sep</span>
                    <span>30 Sep</span>
                    <span>07 Oct</span>
                    <span>15 Oct (Today)</span>
                  </div>
                </div>

                {/* Recent Leads Preview */}
                <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-soft">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-900 font-heading">
                      Recent Inquiries
                    </h3>
                    <button
                      onClick={() => setTab('leads')}
                      className="text-xs font-semibold text-plum-700 hover:underline"
                    >
                      View all ({myLeads.length}) →
                    </button>
                  </div>

                  <div className="divide-y divide-surface-border">
                    {myLeads.slice(0, 3).map((lead) => (
                      <div key={lead.id} className="py-3 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            {lead.customerName}
                          </p>
                          <p className="text-xs text-slate-600 line-clamp-1">
                            {lead.requirement}
                          </p>
                          <span className="text-[10px] text-slate-400">
                            Preferred date: {lead.preferredDate || 'Flexible'} · {lead.customerMobile}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <StatusBadge status={lead.status} />
                          <a
                            href={`https://wa.me/${lead.customerMobile.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            aria-label="WhatsApp lead"
                          >
                            <MessageCircle className="w-4 h-4 fill-current" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: SELLER EARNINGS & SALES ANALYTICS */}
            {activeTab === 'earnings' && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-soft space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-surface-border">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
                        <Wallet className="w-5 h-5 text-plum-700" />
                        <span>Seller Earnings & Sales Analytics</span>
                      </h2>
                      <p className="text-xs text-slate-500">
                        Direct customer payouts via WhatsApp, PhonePe, and Google Pay
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>0% Platform Commission</span>
                      </span>
                    </div>
                  </div>

                  {/* 4 Financial Metric Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl bg-plum-50/70 border border-plum-100">
                      <span className="text-[11px] font-bold text-plum-900 uppercase tracking-wider block">Gross Sales</span>
                      <p className="text-2xl font-extrabold text-plum-950 font-heading mt-1 tabular-nums">₹48,500</p>
                      <span className="text-[11px] text-emerald-700 font-medium mt-1 flex items-center gap-0.5">
                        <TrendingUp className="w-3 h-3" /> +24% this month
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-100">
                      <span className="text-[11px] font-bold text-emerald-900 uppercase tracking-wider block">Confirmed Payments</span>
                      <p className="text-2xl font-extrabold text-emerald-950 font-heading mt-1 tabular-nums">₹32,600</p>
                      <span className="text-[11px] text-emerald-700 font-medium mt-1 block">Deposited to UPI</span>
                    </div>

                    <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-100">
                      <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block">Pending / COD</span>
                      <p className="text-2xl font-extrabold text-amber-950 font-heading mt-1 tabular-nums">₹15,900</p>
                      <span className="text-[11px] text-amber-700 font-medium mt-1 block">Due on delivery</span>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">Average Order Value</span>
                      <p className="text-2xl font-extrabold text-slate-900 font-heading mt-1 tabular-nums">₹1,275</p>
                      <span className="text-[11px] text-slate-500 mt-1 block">Across 38 orders</span>
                    </div>
                  </div>

                  {/* Commission Comparison Graphic: Commercial Apps vs EnteShop */}
                  <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-900 to-slate-900 text-white flex flex-col md:flex-row items-center justify-between gap-5">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-emerald-300 tracking-wider">
                        EnteShop Micro-Entrepreneur Advantage
                      </span>
                      <h3 className="text-base font-bold font-heading mt-0.5">
                        You Saved ₹9,700 in Commission Fees This Month!
                      </h3>
                      <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                        Commercial food delivery aggregators deduct 20% to 30% on every order. EnteShop charges <strong>0% commission</strong>, allowing you to pocket every rupee your customers pay.
                      </p>
                    </div>

                    <div className="bg-white/10 p-3.5 rounded-xl border border-white/15 text-xs shrink-0 text-center space-y-1">
                      <p className="text-slate-300 text-[11px]">EnteShop Commission:</p>
                      <p className="text-2xl font-black text-marigold-400">₹0.00</p>
                      <p className="text-[10px] text-emerald-300 font-bold">100% Retained by You</p>
                    </div>
                  </div>
                </div>

                {/* Recent Completed Order Payments Table */}
                <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-soft space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 font-heading">
                    Recent Customer Payments & Order Settlements
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-surface-soft text-slate-500 uppercase tracking-wider font-semibold border-b border-surface-border">
                        <tr>
                          <th className="py-2.5 px-3">Customer</th>
                          <th className="py-2.5 px-3">Item / Service Ordered</th>
                          <th className="py-2.5 px-3">Amount</th>
                          <th className="py-2.5 px-3">Payment Method</th>
                          <th className="py-2.5 px-3 text-right">Settlement Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-border">
                        {[
                          { customer: 'Navas Khan', phone: '+91 98950 12847', item: '2.5kg Custom Engagement Cake', amount: '₹2,500', method: 'Google Pay UPI', status: 'Direct Received', date: 'Yesterday' },
                          { customer: 'Fathima Liyana', phone: '+91 97451 44021', item: '10 Plates Chicken Biryani', amount: '₹2,200', method: 'PhonePe', status: 'Direct Received', date: '18 Oct' },
                          { customer: 'Sneha Mohan', phone: '+91 99611 32890', item: 'Thalassery Mutton Dum Biryani (5 pax)', amount: '₹1,750', method: 'Cash on Delivery', status: 'Direct Received', date: '14 Oct' },
                          { customer: 'Ashiq Rahman', phone: '+91 98472 19934', item: 'Housewarming Mutton Biryani (25 pax)', amount: '₹7,500', method: 'Bank Transfer (NEFT)', status: 'Advance Received', date: '12 Oct' },
                          { customer: 'Roshni Unnikrishnan', phone: '+91 94474 88392', item: 'Bridal Temple Aari Blouse', amount: '₹4,500', method: 'Google Pay UPI', status: 'Advance Received', date: '15 Oct' },
                        ].map((tx, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3 px-3">
                              <p className="font-bold text-slate-900">{tx.customer}</p>
                              <p className="text-slate-400 text-[11px] font-mono">{tx.phone}</p>
                            </td>
                            <td className="py-3 px-3 text-slate-800 font-medium">
                              {tx.item}
                            </td>
                            <td className="py-3 px-3 text-slate-900 font-extrabold tabular-nums">
                              {tx.amount}
                            </td>
                            <td className="py-3 px-3 text-slate-600">
                              <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[11px] font-medium">
                                {tx.method}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
                                {tx.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Direct Payout Account Settings */}
                <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-soft space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 font-heading">
                        Direct Seller Payout & UPI Details
                      </h3>
                      <p className="text-xs text-slate-500">
                        Customers send payments directly to your personal UPI ID on WhatsApp
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="p-3.5 rounded-xl bg-surface-soft border border-surface-border">
                      <span className="text-slate-400 block text-[11px]">Primary UPI ID:</span>
                      <p className="font-bold text-slate-900 font-mono mt-0.5 select-all">{business.whatsapp.replace(/\D/g, '')}@okaxis</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-surface-soft border border-surface-border">
                      <span className="text-slate-400 block text-[11px]">Beneficiary Name:</span>
                      <p className="font-bold text-slate-900 mt-0.5">{business.ownerName}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-surface-soft border border-surface-border">
                      <span className="text-slate-400 block text-[11px]">Direct Settlement:</span>
                      <p className="font-bold text-emerald-700 mt-0.5 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Instant (0-Day Payout)
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: LEADS (Table / Kanban style with Status dropdown & quick actions) */}
            {activeTab === 'leads' && (
              <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-soft space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-surface-border">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 font-heading">
                      Customer Leads & Orders
                    </h2>
                    <p className="text-xs text-slate-500">
                      Manage inquiries through your pipeline from New to Completed
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        const sampleInquiries = [
                          {
                            name: 'Shafna Nishad',
                            phone: '+91 98471 22334',
                            req: `Hi ${business.name}, is home delivery available tomorrow evening for a family gathering?`,
                            qty: '1 order / custom',
                          },
                          {
                            name: 'Reshma Haris',
                            phone: '+91 94460 55667',
                            req: `Need custom quotation for an upcoming event. Please WhatsApp me sample photos and rates.`,
                            qty: 'Bulk order',
                          },
                        ];
                        const s = sampleInquiries[Math.floor(Math.random() * sampleInquiries.length)];
                        addLead({
                          businessId: business.id,
                          businessName: business.name,
                          customerName: s.name,
                          customerMobile: s.phone,
                          requirement: s.req,
                          quantity: s.qty,
                          preferredDate: 'Tomorrow',
                        });
                        addToast('⚡ Live Customer Lead Received', `Inquiry from ${s.name} added to your pipeline!`, 'success');
                      }}
                      className="px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer flex items-center gap-1 shadow-xs"
                      title="Simulate incoming customer inquiry"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>+ Test Lead</span>
                    </button>

                    <input
                      type="text"
                      value={leadSearch}
                      onChange={(e) => setLeadSearch(e.target.value)}
                      placeholder="Search customer name..."
                      className="px-3 py-1.5 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                    />

                    <select
                      value={leadStatusFilter}
                      onChange={(e) => setLeadStatusFilter(e.target.value)}
                      className="px-3 py-1.5 text-xs rounded-xl border border-surface-border bg-white text-slate-700 focus:outline-none cursor-pointer"
                    >
                      <option value="all">All Statuses</option>
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="In Discussion">In Discussion</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Completed">Completed</option>
                      <option value="Lost">Lost</option>
                    </select>
                  </div>
                </div>

                {filteredLeads.length === 0 ? (
                  <div className="py-12 text-center text-slate-500 text-xs">
                    No leads matching your current filter.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-surface-soft text-slate-500 uppercase tracking-wider font-semibold border-b border-surface-border">
                        <tr>
                          <th className="py-2.5 px-3">Customer</th>
                          <th className="py-2.5 px-3">Requirement & Qty</th>
                          <th className="py-2.5 px-3">Preferred Date</th>
                          <th className="py-2.5 px-3">Status Pipeline</th>
                          <th className="py-2.5 px-3 text-right">Quick Contact</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-border">
                        {filteredLeads.map((lead) => (
                          <tr key={lead.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3 px-3">
                              <p className="font-bold text-slate-900">{lead.customerName}</p>
                              <p className="text-slate-500 text-[11px] font-mono">{lead.customerMobile}</p>
                            </td>
                            <td className="py-3 px-3 max-w-xs">
                              {lead.productTitle && (
                                <span className="inline-block mb-1 text-[10px] font-bold text-plum-800 bg-plum-50 border border-plum-200 px-2 py-0.5 rounded-full">
                                  Item: {lead.productTitle}
                                </span>
                              )}
                              <p className="text-slate-800 line-clamp-2">{lead.requirement}</p>
                              <div className="flex items-center gap-1.5 flex-wrap mt-1">
                                {lead.quantity && (
                                  <span className="inline-block text-[10px] text-plum-700 bg-plum-50 px-1.5 py-0.5 rounded font-medium">
                                    Qty: {lead.quantity}
                                  </span>
                                )}
                                {lead.notes && (
                                  <span className="inline-block text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                                    Note: {lead.notes}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-slate-600 tabular-nums">
                              {lead.preferredDate || 'Not specified'}
                            </td>
                            <td className="py-3 px-3">
                              <select
                                value={lead.status}
                                onChange={(e) => updateLeadStatus(lead.id, e.target.value as LeadStatus)}
                                className={`text-xs font-semibold px-2 py-1 rounded-lg border transition-colors cursor-pointer ${lead.status === 'New'
                                  ? 'bg-plum-50 text-plum-800 border-plum-200'
                                  : lead.status === 'Confirmed' || lead.status === 'Completed'
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                                  }`}
                              >
                                <option value="New">New</option>
                                <option value="Contacted">Contacted</option>
                                <option value="In Discussion">In Discussion</option>
                                <option value="Confirmed">Confirmed</option>
                                <option value="Completed">Completed</option>
                                <option value="Lost">Lost</option>
                              </select>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <a
                                  href={`https://wa.me/${lead.customerMobile.replace(/\D/g, '')}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                                  title="WhatsApp Customer"
                                >
                                  <MessageCircle className="w-3.5 h-3.5 fill-current" />
                                </a>
                                <a
                                  href={`tel:${lead.customerMobile.replace(/\D/g, '')}`}
                                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                                  title="Call Customer"
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: MY BUSINESS PROFILE EDITOR */}
            {activeTab === 'my-business' && (
              <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-soft">
                <h2 className="text-lg font-bold text-slate-900 font-heading mb-1">
                  Edit Business Profile
                </h2>
                <p className="text-xs text-slate-500 mb-6">
                  Update your contact details, service radius, and customer-facing story.
                </p>

                <form onSubmit={handleSaveBusinessProfile} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Business Name
                      </label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Locality (Kerala)
                      </label>
                      <select
                        value={editLocality}
                        onChange={(e) => setEditLocality(e.target.value as KeralaLocality)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 bg-white"
                      >
                        {KERALA_LOCALITIES.map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      One-Line Tagline
                    </label>
                    <input
                      type="text"
                      value={editTagline}
                      onChange={(e) => setEditTagline(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Story & Description
                    </label>
                    <textarea
                      rows={4}
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 resize-none leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Phone Call Number
                      </label>
                      <input
                        type="tel"
                        maxLength={16}
                        value={editPhone}
                        onChange={(e) => setEditPhone(sanitizeMobileInput(e.target.value))}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        WhatsApp Number
                      </label>
                      <input
                        type="tel"
                        maxLength={16}
                        value={editWhatsApp}
                        onChange={(e) => setEditWhatsApp(sanitizeMobileInput(e.target.value))}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Working Hours
                      </label>
                      <input
                        type="text"
                        value={editHours}
                        onChange={(e) => setEditHours(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Address / Pickup Location
                    </label>
                    <input
                      type="text"
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                    />
                  </div>

                  {/* Visual Media & Showcase Photos */}
                  <div className="pt-4 border-t border-slate-100 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xs font-bold text-slate-900 font-heading">
                          Store Cover Banner & Showcase Photos
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Upload 1 Cover Banner and 4 Showcase Photos to fill your profile header gallery grid
                        </p>
                      </div>
                      <span className="text-[10px] font-bold text-plum-800 bg-plum-50 px-2 py-0.5 rounded-full border border-plum-200">
                        {[editGallery1, editGallery2, editGallery3, editGallery4].filter(Boolean).length}/4 Showcase Photos
                      </span>
                    </div>

                    {/* 1. Cover Banner Upload */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                          <Camera className="w-3.5 h-3.5 text-plum-700" />
                          <span>Main Cover Banner Photo</span>
                        </label>
                        {editCoverImage && (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            ✓ Active
                          </span>
                        )}
                      </div>

                      <input
                        type="file"
                        ref={coverFileInputRef}
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) handleFileUpload(e.target.files[0], setEditCoverImage);
                        }}
                      />

                      {editCoverImage ? (
                        <div className="relative aspect-21/9 rounded-xl overflow-hidden border border-slate-200 bg-white group shadow-2xs">
                          <img
                            src={editCoverImage}
                            alt="Cover preview"
                            className="w-full h-full object-cover group-hover:scale-102 transition-transform"
                          />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-end p-3 gap-2">
                            <button
                              type="button"
                              onClick={() => coverFileInputRef.current?.click()}
                              className="px-3 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-bold hover:bg-slate-100 shadow-sm flex items-center gap-1.5 cursor-pointer"
                            >
                              <Upload className="w-3 h-3 text-plum-700" />
                              <span>Replace</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditCoverImage('')}
                              className="p-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 shadow-sm cursor-pointer"
                              title="Remove cover"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          onClick={() => coverFileInputRef.current?.click()}
                          className="border-2 border-dashed border-plum-300 hover:border-plum-600 bg-white hover:bg-plum-50/50 rounded-xl p-4 text-center cursor-pointer transition-all"
                        >
                          <Upload className="w-6 h-6 text-plum-700 mx-auto mb-1.5" />
                          <p className="text-xs font-bold text-slate-800">Upload Cover Banner Photo</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Click to browse from phone or computer</p>
                        </div>
                      )}
                    </div>

                    {/* 2. 4 Showcase Gallery Photos */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                          <Camera className="w-3.5 h-3.5 text-plum-700" />
                          <span>4 Profile Showcase Photos (2x2 Grid)</span>
                        </label>
                      </div>

                      {/* Hidden File Inputs */}
                      <input
                        type="file"
                        ref={gal1FileInputRef}
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) handleFileUpload(e.target.files[0], setEditGallery1);
                        }}
                      />
                      <input
                        type="file"
                        ref={gal2FileInputRef}
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) handleFileUpload(e.target.files[0], setEditGallery2);
                        }}
                      />
                      <input
                        type="file"
                        ref={gal3FileInputRef}
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) handleFileUpload(e.target.files[0], setEditGallery3);
                        }}
                      />
                      <input
                        type="file"
                        ref={gal4FileInputRef}
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) handleFileUpload(e.target.files[0], setEditGallery4);
                        }}
                      />

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {[
                          { num: 1, label: 'Photo 1 (Top-Left)', img: editGallery1, setImg: setEditGallery1, ref: gal1FileInputRef },
                          { num: 2, label: 'Photo 2 (Top-Right)', img: editGallery2, setImg: setEditGallery2, ref: gal2FileInputRef },
                          { num: 3, label: 'Photo 3 (Bottom-Left)', img: editGallery3, setImg: setEditGallery3, ref: gal3FileInputRef },
                          { num: 4, label: 'Photo 4 (Bottom-Right)', img: editGallery4, setImg: setEditGallery4, ref: gal4FileInputRef },
                        ].map((slot) => (
                          <div key={slot.num} className="space-y-1">
                            <span className="text-[10px] font-semibold text-slate-600 block truncate" title={slot.label}>
                              {slot.label}
                            </span>
                            {slot.img ? (
                              <div className="relative aspect-4/3 rounded-xl overflow-hidden border border-slate-200 bg-white group shadow-2xs">
                                <img
                                  src={slot.img}
                                  alt={slot.label}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-1.5">
                                  <button
                                    type="button"
                                    onClick={() => slot.ref.current?.click()}
                                    className="p-1.5 bg-white text-slate-800 rounded-lg text-xs font-bold hover:bg-slate-100 cursor-pointer"
                                    title="Change photo"
                                  >
                                    <Upload className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => slot.setImg('')}
                                    className="p-1.5 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 cursor-pointer"
                                    title="Remove photo"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                                <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[8px] px-1 py-0.5 rounded font-semibold">
                                  ✓ Added
                                </span>
                              </div>
                            ) : (
                              <div
                                onClick={() => slot.ref.current?.click()}
                                className="aspect-4/3 rounded-xl border-2 border-dashed border-slate-300 hover:border-plum-600 bg-white hover:bg-plum-50/50 flex flex-col items-center justify-center p-2 text-center cursor-pointer transition-all group"
                              >
                                <Plus className="w-4 h-4 text-plum-700 mb-0.5 group-hover:scale-110 transition-transform" />
                                <span className="text-[10px] font-bold text-slate-700">Upload</span>
                                <span className="text-[9px] text-slate-400">Photo {slot.num}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-plum-700 hover:bg-plum-800 text-white font-semibold text-xs transition-colors flex items-center gap-2 shadow-soft cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Profile Changes</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 4: PRODUCTS & SERVICES GRID */}
            {activeTab === 'products' && (
              <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-soft space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 font-heading">
                      Product & Service Catalog
                    </h2>
                    <p className="text-xs text-slate-500">
                      Manage items that customers can enquire about on WhatsApp
                    </p>
                  </div>

                  <button
                    onClick={handleOpenAddProduct}
                    className="px-4 py-2 rounded-xl bg-plum-700 hover:bg-plum-800 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-soft cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Item</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {myProducts.map((p) => (
                    <div
                      key={p.id}
                      className="bg-white rounded-2xl border border-surface-border overflow-hidden shadow-soft flex flex-col justify-between"
                    >
                      <div className="aspect-4/3 relative overflow-hidden bg-slate-100">
                        <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                        <div className="absolute top-2 left-2">
                          <StatusBadge status={p.availabilityTag} size="sm" />
                        </div>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 line-clamp-1 mb-1">
                            {p.title}
                          </h4>
                          <p className="text-xs text-slate-500 line-clamp-2 mb-2">
                            {p.description}
                          </p>
                          <p className="text-sm font-extrabold text-slate-900 tabular-nums">
                            {p.priceDisplay || `₹${p.price}`}
                            {p.unit && <span className="text-[11px] text-slate-400 font-normal ml-1">/{p.unit}</span>}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-surface-border mt-3 flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenEditProduct(p)}
                            className="p-1.5 rounded-lg border border-surface-border text-slate-700 hover:bg-slate-100 transition-colors"
                            title="Edit Product"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteProduct(p.id)}
                            className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: REVIEWS WITH OWNER REPLY */}
            {activeTab === 'reviews' && (
              <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-soft space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 font-heading">
                    Customer Reviews & Feedback
                  </h2>
                  <p className="text-xs text-slate-500">
                    Reply to your patrons and build trust with new families
                  </p>
                </div>

                <div className="space-y-4">
                  {myReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-5 rounded-2xl border border-surface-border bg-surface-soft space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-plum-200 text-plum-900 font-bold flex items-center justify-center text-xs">
                            {rev.userName.charAt(0)}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900">{rev.userName}</p>
                            <p className="text-[10px] text-slate-400">{rev.date}</p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-marigold-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 flex items-center gap-1">
                          <Star className="w-3 h-3 fill-current" />
                          {rev.rating} Stars
                        </span>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>

                      {rev.ownerReply ? (
                        <div className="p-3 bg-white rounded-xl border border-plum-100 text-xs text-slate-700">
                          <p className="font-semibold text-plum-900 mb-1">
                            Your Reply ({rev.ownerReply.date}):
                          </p>
                          <p>{rev.ownerReply.comment}</p>
                        </div>
                      ) : (
                        <div className="pt-2">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={replyTextMap[rev.id] || ''}
                              onChange={(e) =>
                                setReplyTextMap({ ...replyTextMap, [rev.id]: e.target.value })
                              }
                              placeholder="Type a polite thank you note..."
                              className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-surface-border bg-white focus:outline-none focus:ring-2 focus:ring-plum-700"
                            />
                            <button
                              onClick={() => {
                                if (replyTextMap[rev.id]?.trim()) {
                                  addOwnerReply(rev.id, replyTextMap[rev.id].trim());
                                  setReplyTextMap({ ...replyTextMap, [rev.id]: '' });
                                }
                              }}
                              className="px-4 py-1.5 bg-plum-700 hover:bg-plum-800 text-white font-semibold text-xs rounded-xl shadow-soft cursor-pointer"
                            >
                              Reply
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 6: SUBSCRIPTION & BILLING */}
            {activeTab === 'subscription' && (
              <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-soft space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 font-heading">
                    EnteShop Listing Subscription
                  </h2>
                  <p className="text-xs text-slate-500">
                    Transparent pricing for women micro-entrepreneurs. No commission on your sales.
                  </p>
                </div>

                {/* Plan Card */}
                <div className="p-6 bg-gradient-to-r from-plum-900 to-plum-800 rounded-2xl text-white shadow-soft flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-marigold-400">
                      Standard Merchant Plan
                    </span>
                    <h3 className="text-3xl font-extrabold font-heading mt-1">
                      ₹500 <span className="text-sm font-normal text-plum-200">/ month</span>
                    </h3>
                    <p className="text-xs text-plum-100 mt-2 max-w-md leading-relaxed">
                      Includes verified directory badge, unlimited direct WhatsApp inquiries, product catalog showcase, and search placement in {business.locality}.
                    </p>
                  </div>

                  <div className="bg-white/10 p-4 rounded-xl border border-white/20 text-xs space-y-1.5 shrink-0">
                    <p className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-marigold-400" />
                      Status: <strong>Active</strong>
                    </p>
                    <p className="flex items-center gap-1.5 text-plum-200">
                      <Clock className="w-4 h-4 text-plum-300" />
                      Renewal: 12 Nov 2026
                    </p>
                  </div>
                </div>

                {/* Offline External Payment Instructions */}
                <div className="p-5 bg-surface-soft rounded-2xl border border-surface-border">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-heading mb-3">
                    External Channel Payment Instructions
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    In compliance with local banking protocols, EnteShop does not charge cards automatically online. You can renew your subscription directly via UPI or Bank Transfer.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono bg-white p-4 rounded-xl border border-surface-border mb-4">
                    <div>
                      <p className="text-slate-400 font-sans text-[11px]">UPI ID for GPay / PhonePe:</p>
                      <p className="font-bold text-slate-900 mt-0.5 select-all">enteshop.kerala@okaxis</p>
                    </div>
                    <div>
                      <p className="text-slate-400 font-sans text-[11px]">Account Payee:</p>
                      <p className="font-bold text-slate-900 mt-0.5">Ash Creative Studio / EnteShop</p>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500">
                    After making payment, please send the transaction screenshot to our verification WhatsApp desk at <strong>+91 94471 28910</strong>. Your renewal receipt will be stamped within 2 hours.
                  </p>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Add / Edit Product Drawer Modal */}
      {isProductDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-surface-border mb-4">
                <h3 className="text-base font-bold text-slate-900 font-heading">
                  {editingProduct ? 'Edit Product' : 'Add New Product or Service'}
                </h3>
                <button
                  onClick={() => setIsProductDrawerOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveProduct} id="prod-drawer-form" className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={prodTitle}
                    onChange={(e) => setProdTitle(e.target.value)}
                    placeholder="e.g. Belgian Chocolate Bento Cake"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Key ingredients, customization options, or delivery details..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Price (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={prodPrice}
                      onChange={(e) => setProdPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 tabular-nums"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Unit
                    </label>
                    <input
                      type="text"
                      value={prodUnit}
                      onChange={(e) => setProdUnit(e.target.value)}
                      placeholder="e.g. 1 kg, per piece"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Availability Tag
                  </label>
                  <select
                    value={prodTag}
                    onChange={(e) => setProdTag(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border bg-white focus:outline-none focus:ring-2 focus:ring-plum-700"
                  >
                    <option value="In Stock">In Stock (Ready to dispatch)</option>
                    <option value="Pre-order 24h">Pre-order 24h Ahead</option>
                    <option value="Made to order">Made to Order (Bespoke)</option>
                    <option value="By Appointment">By Appointment</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Photo URL
                  </label>
                  <input
                    type="url"
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700"
                  />
                  {prodImage && (
                    <div className="mt-2 w-20 h-20 rounded-xl overflow-hidden border border-surface-border">
                      <img src={prodImage} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </form>
            </div>

            <div className="pt-4 border-t border-surface-border flex gap-2">
              <button
                type="button"
                onClick={() => setIsProductDrawerOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-surface-border text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="prod-drawer-form"
                className="flex-1 py-2.5 rounded-xl bg-plum-700 hover:bg-plum-800 text-white text-xs font-semibold shadow-soft cursor-pointer"
              >
                {editingProduct ? 'Save Updates' : 'Add to Catalog'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
