import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  MessageCircle,
  ExternalLink,
  Store,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Heart,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { buildWhatsAppLink } from '../../utils/filterLogic';
import { StatusBadge } from '../../components/common/StatusBadge';

export const CustomerOrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, leads, businesses, savedBusinessIds, openAuthModal } = useApp();
  const [activeTab, setActiveTab] = useState<'inquiries' | 'saved' | 'savings'>('inquiries');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  // Real inquiries from AppContext leads matching currentUser
  const myRealLeads = useMemo(() => {
    if (!currentUser) return [];
    const cleanDigits = (p?: string) => (p ? p.replace(/\D/g, '').slice(-10) : '');
    const userPhoneDigits = cleanDigits(currentUser.phone);
    const userNameClean = (currentUser.name || '').toLowerCase().trim();
    const userEmailClean = (currentUser.email || '').toLowerCase().trim();

    return leads.filter((l) => {
      const leadPhoneDigits = cleanDigits(l.customerMobile);
      const phoneMatch = Boolean(userPhoneDigits && leadPhoneDigits && userPhoneDigits === leadPhoneDigits);
      const nameMatch = Boolean(userNameClean && l.customerName.toLowerCase().trim() === userNameClean);
      const emailMatch = Boolean(userEmailClean && l.customerEmail && l.customerEmail.toLowerCase().trim() === userEmailClean);
      return phoneMatch || nameMatch || emailMatch;
    });
  }, [leads, currentUser]);

  // Map real leads to customer inquiry view items, falling back to sample inquiries if no real ones exist
  const customerInquiries = useMemo(() => {
    if (myRealLeads.length > 0) {
      return myRealLeads.map((l) => {
        const biz = businesses.find((b) => b.id === l.businessId);
        const normalizedStatus = (l.status === 'New'
          ? 'new'
          : l.status === 'Contacted' || l.status === 'In Discussion'
          ? 'contacted'
          : l.status === 'Confirmed'
          ? 'confirmed'
          : l.status === 'Completed'
          ? 'completed'
          : 'lost') as any;

        const dateStr = l.createdAt
          ? new Date(l.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })
          : 'Recently';

        return {
          id: l.id,
          businessId: l.businessId,
          businessName: l.businessName || biz?.name || 'Local Store',
          ownerName: biz?.ownerName || 'Business Owner',
          phone: biz?.phone || l.customerMobile,
          whatsapp: biz?.whatsapp || biz?.phone || '919447128910',
          locality: biz?.locality ? `${biz.locality}${biz.district ? `, ${biz.district}` : ''}` : 'Kerala',
          requirement: l.productTitle ? `${l.productTitle}: ${l.requirement}` : l.requirement,
          qty: l.quantity || '1 unit / custom',
          status: normalizedStatus,
          date: dateStr,
          quote: l.productTitle ? 'Direct Quote' : 'Discussion',
        };
      });
    }

    return [
      {
        id: 'cinq-1',
        businessId: 'b-2',
        businessName: 'Sugar Bloom Custom Cakes',
        ownerName: 'Amina Rahim',
        phone: '+91 94471 28910',
        whatsapp: '919447128910',
        locality: 'Manjeri, Malappuram',
        requirement: '2 kg Red Velvet custom floral cake with "Happy 25th Anniversary" message. Delivery to Manjeri town on Saturday evening.',
        qty: '2 kg',
        status: 'confirmed' as const,
        date: 'Yesterday, 4:30 PM',
        quote: '₹1,900',
      },
      {
        id: 'cinq-2',
        businessId: 'b-5',
        businessName: 'Thanal Handmade Crafts',
        ownerName: 'Bindu Suresh',
        phone: '+91 94460 33441',
        whatsapp: '919446033441',
        locality: 'Aluva, Ernakulam',
        requirement: 'Custom hand-woven jute gift baskets (Set of 5) for family housewarming favor gifts.',
        qty: '5 baskets',
        status: 'contacted' as const,
        date: '2 days ago',
        quote: '₹2,400',
      },
      {
        id: 'cinq-3',
        businessId: 'b-1',
        businessName: 'Malabar Bites Home Catering',
        ownerName: 'Zainaba Beevi',
        phone: '+91 98471 20990',
        whatsapp: '919847120990',
        locality: 'Kozhikode Beach, Kozhikode',
        requirement: 'Thalassery Chicken Dum Biryani party tub for 15 guests with date pickle and mint raita.',
        qty: '15 pax',
        status: 'completed' as const,
        date: 'Last week',
        quote: '₹3,750',
      },
    ];
  }, [myRealLeads, businesses]);

  const filteredInquiries = customerInquiries.filter((inq) => {
    if (statusFilter === 'all') return true;
    return inq.status === statusFilter;
  });

  if (!currentUser) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-surface-soft">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-surface-border text-center shadow-soft">
          <div className="flex justify-start mb-4">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-plum-900 font-medium text-xs rounded-xl border border-slate-200 transition-all shadow-2xs cursor-pointer group"
              title="Go back"
            >
              <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:text-plum-700 transition-transform group-hover:-translate-x-0.5" />
              <span>Back</span>
            </button>
          </div>
          <div className="w-16 h-16 rounded-2xl bg-plum-50 text-plum-700 flex items-center justify-center mx-auto mb-4 border border-plum-100">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 font-heading mb-2">
            Sign In to View Orders
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            Track your custom cake requests, catering inquiries, and directly connect with Kerala women entrepreneurs.
          </p>
          <button
            onClick={openAuthModal}
            className="w-full py-3 rounded-xl bg-plum-700 hover:bg-plum-800 text-white font-bold text-sm shadow-soft transition-colors cursor-pointer"
          >
            Sign In with Mobile / Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-soft pb-20">
      {/* Customer Header Banner */}
      <div className="bg-white border-b border-surface-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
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

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-plum-600 to-plum-800 text-white flex items-center justify-center font-bold text-xl shadow-soft">
                {currentUser.name ? currentUser.name[0].toUpperCase() : 'C'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading">
                    {currentUser.name}
                  </h1>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-plum-100 text-plum-900 border border-plum-200">
                    Customer Account
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {currentUser.phone} · Kerala Discovery Member
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to="/explore"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-plum-700 hover:bg-plum-800 text-white text-xs font-bold shadow-soft transition-colors"
              >
                <Store className="w-3.5 h-3.5" />
                <span>Explore Home Shops</span>
              </Link>
              <Link
                to="/register-business"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold shadow-xs transition-colors"
              >
                <span>Become a Seller</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-6 border-t border-slate-100 pt-3">
            <button
              onClick={() => setActiveTab('inquiries')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'inquiries'
                  ? 'bg-plum-700 text-white shadow-soft'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>My Inquiries & Orders ({customerInquiries.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('savings')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'savings'
                  ? 'bg-plum-700 text-white shadow-soft'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Sparkles className="w-4 h-4 text-marigold-500" />
              <span>Direct Savings (0% Fee)</span>
            </button>
            <Link
              to="/saved"
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <Heart className="w-4 h-4 text-rose-500" />
              <span>Saved Shops ({savedBusinessIds.length})</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* TAB 1: INQUIRIES & ORDERS */}
        {activeTab === 'inquiries' && (
          <div className="space-y-6">
            {/* Filter Pills */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-semibold text-slate-500 mr-1">Status:</span>
                {[
                  { id: 'all', label: 'All Orders' },
                  { id: 'contacted', label: 'In Discussion' },
                  { id: 'confirmed', label: 'Confirmed / Booked' },
                  { id: 'completed', label: 'Delivered' },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setStatusFilter(s.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      statusFilter === s.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="text-xs text-slate-500">
                Direct WhatsApp contact with Kerala home entrepreneurs
              </div>
            </div>

            {/* Inquiries List */}
            <div className="space-y-4">
              {filteredInquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="bg-white rounded-2xl border border-surface-border p-5 shadow-soft hover:shadow-soft-hover transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-plum-900 bg-plum-50 px-2.5 py-1 rounded-lg border border-plum-100">
                          {inq.businessName}
                        </span>
                        <StatusBadge status={inq.status} />
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{inq.date}</span>
                        </span>
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-slate-800">
                          Requirement: {inq.qty}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                          "{inq.requirement}"
                        </p>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                        <span>Owner: <strong className="text-slate-700">{inq.ownerName}</strong></span>
                        <span>•</span>
                        <span>Location: <strong className="text-slate-700">{inq.locality}</strong></span>
                        <span>•</span>
                        <span>Estimated: <strong className="text-emerald-700">{inq.quote}</strong></span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                      <a
                        href={buildWhatsAppLink(
                          inq.whatsapp,
                          inq.businessName,
                          inq.requirement
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-soft transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Chat on WhatsApp</span>
                      </a>
                      <Link
                        to={`/business/${inq.businessId}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                      >
                        <span>View Shop Profile</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: SAVINGS & 0% PLATFORM COMMISSION */}
        {activeTab === 'savings' && (
          <div className="bg-white rounded-3xl border border-surface-border p-6 sm:p-8 shadow-soft space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 font-heading">
                  100% Direct to Kerala Women Entrepreneurs
                </h2>
                <p className="text-xs text-slate-500">
                  EnteShop charges 0% commission on orders. Every rupee you pay goes directly to the home baker or maker.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-xs text-slate-500 block mb-1">Commercial Apps Markup</span>
                <span className="text-2xl font-black text-rose-600 font-heading">25% - 30%</span>
                <p className="text-[11px] text-slate-400 mt-1">Aggregators charge huge commissions to home sellers.</p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
                <span className="text-xs text-emerald-800 block mb-1">EnteShop Direct Model</span>
                <span className="text-2xl font-black text-emerald-700 font-heading">0% Commission</span>
                <p className="text-[11px] text-emerald-600 mt-1">Direct WhatsApp / GPay to the entrepreneur.</p>
              </div>
              <div className="p-4 rounded-2xl bg-plum-50 border border-plum-100">
                <span className="text-xs text-plum-900 block mb-1">Your Direct Savings</span>
                <span className="text-2xl font-black text-plum-700 font-heading">₹1,850+</span>
                <p className="text-[11px] text-plum-600 mt-1">Saved across 3 orders with zero middleman fee.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
