import React, { useState, useEffect } from 'react';
import { X, MessageCircle, Send, Calendar, User, Phone, Package, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { buildWhatsAppLink, sanitizeMobileInput, validateIndianMobile } from '../../utils/filterLogic';
import { ImageWithFallback } from '../common/ImageWithFallback';

export const EnquiryModal: React.FC = () => {
  const {
    enquiryModalBusiness,
    enquiryModalProduct,
    closeEnquiryModal,
    addLead,
    currentUser,
    addToast,
  } = useApp();

  const [customerName, setCustomerName] = useState(currentUser?.name || '');
  const [customerMobile, setCustomerMobile] = useState(currentUser?.phone || '');
  const [mobileError, setMobileError] = useState('');
  const [requirement, setRequirement] = useState(
    enquiryModalProduct
      ? `I would like to enquire about ${enquiryModalProduct.title} (${enquiryModalProduct.priceDisplay || `₹${enquiryModalProduct.price}`}). Please let me know the availability.`
      : ''
  );
  const [quantity, setQuantity] = useState('1 unit / custom');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Reset form fields cleanly whenever modal opens for a business/product
  useEffect(() => {
    if (!enquiryModalBusiness) return;

    setCustomerName(currentUser?.name || '');
    setCustomerMobile(currentUser?.phone || '');
    setMobileError('');
    setPreferredDate('');
    setNotes('');
    setRequirement(
      enquiryModalProduct
        ? `I would like to enquire about ${enquiryModalProduct.title} (${enquiryModalProduct.priceDisplay || `₹${enquiryModalProduct.price}`}). Please let me know the availability.`
        : ''
    );

    const cat = enquiryModalProduct?.category || enquiryModalBusiness.category;
    if (cat === 'bakery-cakes') {
      setQuantity('1 kg');
    } else if (cat === 'catering-meals') {
      setQuantity('15 pax / people');
    } else if (cat === 'tailoring-clothing') {
      setQuantity('1 piece');
    } else {
      setQuantity('1 unit / custom');
    }
  }, [enquiryModalBusiness, enquiryModalProduct, currentUser]);

  useEffect(() => {
    if (!enquiryModalBusiness) return;
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    };
  }, [enquiryModalBusiness]);

  if (!enquiryModalBusiness) return null;

  const activeCategory = enquiryModalProduct?.category || enquiryModalBusiness.category;
  const isBakery = activeCategory === 'bakery-cakes';
  const isCatering = activeCategory === 'catering-meals';
  const isTailoring = activeCategory === 'tailoring-clothing';

  const quantityPresets = isBakery
    ? ['1 kg', '1.5 kg', '2 kg', '3 kg', 'Bento (500g)']
    : isCatering
    ? ['10 pax', '25 pax', '50 pax', '100 pax']
    : isTailoring
    ? ['1 piece', '2 sets', '3 pieces']
    : ['1 unit', 'Full Setup', 'Custom'];

  const quantityPlaceholder = isBakery
    ? 'e.g. 1 kg, 1.5 kg, 2 kg'
    : isCatering
    ? 'e.g. 15 pax, 50 people'
    : isTailoring
    ? 'e.g. 1 blouse, 2 sets'
    : 'e.g. 1 unit / custom';

  const handleSendEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerMobile || !requirement) return;

    const phoneCheck = validateIndianMobile(customerMobile);
    if (!phoneCheck.isValid) {
      setMobileError(phoneCheck.error || 'Enter a valid 10-digit Indian mobile number.');
      addToast('Invalid Mobile Number', phoneCheck.error || 'Please enter a valid 10-digit Indian mobile number.', 'warning');
      return;
    }
    setMobileError('');

    setSubmitting(true);
    setTimeout(() => {
      addLead({
        businessId: enquiryModalBusiness.id,
        businessName: enquiryModalBusiness.name,
        customerName,
        customerMobile: phoneCheck.formattedPhone,
        customerEmail: currentUser?.email || undefined,
        requirement,
        productId: enquiryModalProduct?.id,
        productTitle: enquiryModalProduct?.title,
        quantity,
        preferredDate: preferredDate || undefined,
        notes: notes || undefined,
      });
      setSubmitting(false);
      closeEnquiryModal();
    }, 400);
  };

  const handleWhatsAppInstant = () => {
    let msg = `Hello ${enquiryModalBusiness.name},\n`;
    msg += `I am ${customerName || 'a customer'} contacting via EnteShop.\n`;
    if (enquiryModalProduct) {
      msg += `Regarding: ${enquiryModalProduct.title}\n`;
    }
    msg += `Requirement: ${requirement || 'Enquiry about your services'}\n`;
    if (quantity) msg += `Quantity: ${quantity}\n`;
    if (preferredDate) msg += `Preferred Date: ${preferredDate}\n`;
    const url = `https://wa.me/${enquiryModalBusiness.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-soft-lg border border-surface-border">
        {/* Header */}
        <div className="p-5 border-b border-surface-border flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-surface-border">
              <ImageWithFallback
                src={enquiryModalProduct?.image || enquiryModalBusiness.logo || enquiryModalBusiness.coverImage}
                alt={enquiryModalBusiness.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-plum-700 uppercase tracking-wider">
                Direct Lead Enquiry
              </span>
              <h3 className="text-base font-bold text-slate-900 font-heading">
                {enquiryModalBusiness.name}
              </h3>
              <p className="text-xs text-slate-500">
                {enquiryModalBusiness.locality}, Kerala
              </p>
            </div>
          </div>

          <button
            onClick={closeEnquiryModal}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close enquiry modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Product Context Banner */}
        {enquiryModalProduct && (
          <div className="bg-plum-50/70 border-b border-plum-100 px-5 py-2.5 flex items-center justify-between text-xs">
            <span className="text-plum-900 font-medium truncate max-w-[70%]">
              Item: <strong>{enquiryModalProduct.title}</strong>
            </span>
            <span className="font-bold text-plum-900 tabular-nums">
              {enquiryModalProduct.priceDisplay || `₹${enquiryModalProduct.price}`}
            </span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSendEnquiry} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Your Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter your name"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Mobile Number (WhatsApp preferred) *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                maxLength={16}
                value={customerMobile}
                onChange={(e) => {
                  setCustomerMobile(sanitizeMobileInput(e.target.value));
                  if (mobileError) setMobileError('');
                }}
                onBlur={() => {
                  if (customerMobile.trim()) {
                    const check = validateIndianMobile(customerMobile);
                    setMobileError(check.isValid ? '' : (check.error || ''));
                  }
                }}
                placeholder="+91 94470 XXXXX"
                className={`w-full pl-9 pr-3 py-2 text-sm rounded-xl border focus:outline-none focus:ring-2 focus:border-transparent ${
                  mobileError
                    ? 'border-red-400 focus:ring-red-400'
                    : 'border-surface-border focus:ring-plum-700'
                }`}
              />
            </div>
            {mobileError && (
              <p className="text-[11px] text-red-600 mt-1">{mobileError}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              What are you looking for? *
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <textarea
                required
                rows={3}
                value={requirement}
                onChange={(e) => setRequirement(e.target.value)}
                placeholder="Describe flavor, design, date, number of people or custom needs..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 focus:border-transparent resize-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  {isBakery ? 'Estimated Weight / Quantity' : 'Estimated Quantity'}
                </label>
                {isBakery && (
                  <span className="text-[10px] text-plum-700 font-medium">Std: 1 kg</span>
                )}
              </div>
              <div className="relative">
                <Package className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder={quantityPlaceholder}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 focus:border-transparent"
                />
              </div>

              {/* 1-tap quick preset pills */}
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                {quantityPresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setQuantity(preset)}
                    className={`text-[11px] px-2.5 py-0.5 rounded-lg font-medium transition-all cursor-pointer border ${
                      quantity === preset
                        ? 'bg-plum-100 text-plum-900 border-plum-300 font-bold shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200/80'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Preferred Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Quick Notice */}
          <div className="p-3 bg-surface-soft rounded-xl text-xs text-slate-600 border border-surface-border leading-relaxed">
            🌿 <strong>Direct Local Connection:</strong> EnteShop charges zero commission. You communicate directly with the entrepreneur.
          </div>

          {/* Actions */}
          <div className="pt-2 space-y-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl bg-plum-700 hover:bg-plum-800 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-soft cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Submitting...' : 'Send Direct Enquiry'}</span>
            </button>

            <button
              type="button"
              onClick={handleWhatsAppInstant}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-soft cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>Continue with WhatsApp Now</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
