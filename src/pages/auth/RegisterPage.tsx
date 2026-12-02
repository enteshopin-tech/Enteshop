import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Store,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  User,
  MapPin,
  Lock,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { sanitizeMobileInput, validateIndianMobile } from '../../utils/filterLogic';

export const RegisterPage: React.FC = () => {
  const { registerCustomerAccount, addToast, currentUser } = useApp();
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const [registerType, setRegisterType] = useState<'customer' | 'business'>('customer');

  // Customer registration state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPassword, setCustomerPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [customerCity, setCustomerCity] = useState('Kozhikode');

  // If already logged in, redirect
  React.useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'admin') navigate('/admin');
      else if (currentUser.role === 'owner') navigate('/dashboard');
      else navigate('/');
    }
  }, [currentUser, navigate]);

  const handleCustomerRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      addToast('Information Needed', 'Please enter your name and phone number.', 'warning');
      return;
    }

    const cleanEmail = customerEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      addToast('Valid Email Needed', 'Please enter a valid email address so you can sign in and reset passwords anytime.', 'warning');
      return;
    }
    if (customerPassword.length < 6) {
      addToast('Password Too Short', 'Please create a password with at least 6 characters.', 'warning');
      return;
    }

    const phoneCheck = validateIndianMobile(customerPhone);
    if (!phoneCheck.isValid) {
      setPhoneError(phoneCheck.error || 'Enter a valid 10-digit Indian mobile number.');
      addToast('Invalid Mobile Number', phoneCheck.error || 'Please enter a valid 10-digit Indian mobile number.', 'warning');
      return;
    }
    setPhoneError('');

    setSubmitting(true);
    const ok = await registerCustomerAccount({
      name: customerName.trim(),
      email: cleanEmail,
      phone: phoneCheck.formattedPhone,
      locality: customerCity.trim() || 'Kozhikode',
      password: customerPassword,
    });
    setSubmitting(false);

    if (ok) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl">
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

        {/* Logo & Header */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-1.5 mb-2">
            <span className="text-2xl font-black tracking-tight text-slate-900 font-heading">
              EnteShop
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-marigold-500 shadow-sm" />
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-plum-100 text-plum-900 text-xs font-bold mb-3">
            <span>New User Registration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
            Choose Your Registration Type
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Are you joining EnteShop as a Customer to discover homemade specialties, or as a Kerala Woman Entrepreneur to register your business?
          </p>
        </div>

        {/* 2-Option Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {/* Option A: Customer */}
          <button
            type="button"
            onClick={() => setRegisterType('customer')}
            className={`p-5 rounded-3xl border text-left transition-all cursor-pointer relative ${
              registerType === 'customer'
                ? 'bg-white border-plum-600 ring-2 ring-plum-100 shadow-soft'
                : 'bg-white/70 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="w-10 h-10 rounded-2xl bg-plum-100 text-plum-800 flex items-center justify-center mb-3">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-base font-bold text-slate-900 font-heading">
                Customer Account
              </h3>
              {registerType === 'customer' && (
                <span className="w-2.5 h-2.5 rounded-full bg-plum-600" />
              )}
            </div>
            <p className="text-xs text-slate-500 leading-relaxed mb-3">
              Discover verified Kerala home bakers, caterers, mehendi artists, and artisans. Save shops and track custom orders.
            </p>
            <span className="text-[11px] font-bold text-plum-700 inline-flex items-center gap-1">
              <span>Instant Customer Dashboard</span>
              <ArrowRight className="w-3 h-3" />
            </span>
          </button>

          {/* Option B: Business */}
          <button
            type="button"
            onClick={() => setRegisterType('business')}
            className={`p-5 rounded-3xl border text-left transition-all cursor-pointer relative ${
              registerType === 'business'
                ? 'bg-white border-plum-600 ring-2 ring-plum-100 shadow-soft'
                : 'bg-white/70 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center mb-3">
              <Store className="w-5 h-5" />
            </div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-base font-bold text-slate-900 font-heading">
                Business Register
              </h3>
              {registerType === 'business' && (
                <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
              )}
            </div>
            <p className="text-xs text-slate-500 leading-relaxed mb-3">
              For Kerala women running a home kitchen, bakery, or craft studio. 0% platform commission on orders.
            </p>
            <span className="text-[11px] font-bold text-amber-800 inline-flex items-center gap-1">
              <span>Admin Review & Approval</span>
              <ArrowRight className="w-3 h-3" />
            </span>
          </button>
        </div>

        {/* Dynamic Form / Action Box */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-surface-border shadow-soft-lg">
          {registerType === 'customer' ? (
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-5">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Customer Account Registration
                  </h2>
                  <p className="text-xs text-slate-500">
                    Takes 30 seconds · No credit card needed
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  Instant Access
                </span>
              </div>

              <form onSubmit={handleCustomerRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Anjali Nair"
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Indian Mobile Number *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        maxLength={16}
                        value={customerPhone}
                        onChange={(e) => {
                          setCustomerPhone(sanitizeMobileInput(e.target.value));
                          if (phoneError) setPhoneError('');
                        }}
                        onBlur={() => {
                          if (customerPhone.trim()) {
                            const check = validateIndianMobile(customerPhone);
                            setPhoneError(check.isValid ? '' : (check.error || ''));
                          }
                        }}
                        placeholder="98471 20990"
                        className={`w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border focus:outline-none focus:ring-2 ${
                          phoneError
                            ? 'border-red-400 focus:ring-red-400'
                            : 'border-slate-200 focus:ring-plum-700'
                        }`}
                      />
                    </div>
                    {phoneError && (
                      <p className="text-[11px] text-red-600 mt-1">{phoneError}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kerala Town / City
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={customerCity}
                        onChange={(e) => setCustomerCity(e.target.value)}
                        placeholder="Kozhikode, Manjeri, Kochi..."
                        className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="yourname@gmail.com"
                        className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Create Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={customerPassword}
                        onChange={(e) => setCustomerPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full pl-9 pr-9 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-xl bg-plum-700 hover:bg-plum-800 disabled:opacity-60 text-white font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 shadow-soft cursor-pointer mt-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{submitting ? 'Creating Account...' : 'Create Customer Account & Go to Customer Dashboard'}</span>
                </button>
              </form>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-5">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Business Registration Workflow
                  </h2>
                  <p className="text-xs text-slate-500">
                    Submit store profile · Verified by Kerala Admin Desk
                  </p>
                </div>
                <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                  Admin Verification
                </span>
              </div>

              {/* Workflow Stepper Diagram Display */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-5 space-y-3">
                <div className="flex items-center gap-3 text-xs text-slate-700 font-semibold">
                  <div className="w-6 h-6 rounded-full bg-plum-700 text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                    1
                  </div>
                  <span>Fill Business Profile & Upload Sample Product</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-700 font-semibold">
                  <div className="w-6 h-6 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[11px] font-bold shrink-0">
                    2
                  </div>
                  <span>Submitted to Admin Desk for Verification (KYC check)</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-700 font-semibold">
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                    3
                  </div>
                  <span>Approved by Admin → Your Store Goes Live to Kerala Buyers!</span>
                </div>
              </div>

              <Link
                to="/register-business"
                className="w-full py-3 px-4 rounded-xl bg-plum-700 hover:bg-plum-800 text-white font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 shadow-soft cursor-pointer"
              >
                <span>Proceed to Business Registration Form</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {/* Already have an account */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Already have an existing account?</span>
            <Link
              to="/login"
              className="text-plum-700 hover:text-plum-900 font-bold hover:underline"
            >
              Sign In to Existing Account →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
