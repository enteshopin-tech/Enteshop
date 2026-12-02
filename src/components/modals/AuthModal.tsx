import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  X,
  Lock,
  ArrowRight,
  ShoppingBag,
  Store,
  ShieldCheck,
  Mail,
  Eye,
  EyeOff,
  Phone,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { sanitizeMobileInput, validateIndianMobile } from '../../utils/filterLogic';
import { PasswordResetCard } from '../auth/PasswordResetCard';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    closeAuthModal,
    authenticateWithPassword,
    registerCustomerAccount,
    loginWithGoogle,
    addToast,
  } = useApp();
  const navigate = useNavigate();

  const [activeRole, setActiveRole] = useState<'customer' | 'owner'>('customer');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Customer form state (Username, Email & Password)
  const [customerUsername, setCustomerUsername] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPassword, setCustomerPassword] = useState('');
  const [showCustomerPassword, setShowCustomerPassword] = useState(false);
  const [isCustomerSignUp, setIsCustomerSignUp] = useState(false);
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerPhoneError, setCustomerPhoneError] = useState('');

  // Seller form state
  const [sellerEmail, setSellerEmail] = useState('');
  const [sellerPassword, setSellerPassword] = useState('');
  const [showSellerPassword, setShowSellerPassword] = useState(false);

  const resetCustomerFields = () => {
    setCustomerUsername('');
    setCustomerEmail('');
    setCustomerPhone('');
    setCustomerPhoneError('');
    setCustomerPassword('');
    setShowCustomerPassword(false);
  };

  const resetSellerFields = () => {
    setSellerEmail('');
    setSellerPassword('');
    setShowSellerPassword(false);
  };

  const switchCustomerMode = (signUp: boolean) => {
    setIsCustomerSignUp(signUp);
    setShowForgotPassword(false);
    resetCustomerFields();
  };

  // Reset form fields cleanly on close + lock body scroll while open
  useEffect(() => {
    if (!isAuthModalOpen) {
      resetCustomerFields();
      resetSellerFields();
      setIsCustomerSignUp(false);
      setActiveRole('customer');
      setShowForgotPassword(false);
      setAuthSubmitting(false);
      return;
    }

    // Lock background scroll on body and document element
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  // -------------------------
  // CUSTOMER FLOWS (Username & Password)
  // -------------------------
  const handleCustomerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUsername = customerUsername.trim();
    if (!cleanUsername) {
      addToast('Username Required', 'Please enter your username to sign in.', 'warning');
      return;
    }
    if (!customerPassword) {
      addToast('Password Required', 'Please enter your password.', 'warning');
      return;
    }

    if (isCustomerSignUp) {
      const cleanEmail = customerEmail.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        addToast('Email Required', 'Please enter a valid email address so you can recover your account if needed.', 'warning');
        return;
      }
      if (customerPassword.length < 6) {
        addToast('Password Too Short', 'Please use at least 6 characters for your password.', 'warning');
        return;
      }
      let phoneFormatted: string | undefined;
      if (customerPhone.trim()) {
        const phoneCheck = validateIndianMobile(customerPhone);
        if (!phoneCheck.isValid) {
          setCustomerPhoneError(phoneCheck.error || 'Enter a valid 10-digit Indian mobile number.');
          addToast('Invalid Mobile Number', phoneCheck.error || 'Please enter a valid 10-digit Indian mobile number.', 'warning');
          return;
        }
        phoneFormatted = phoneCheck.formattedPhone;
      }
      setCustomerPhoneError('');
      setAuthSubmitting(true);
      const ok = await registerCustomerAccount({
        name: cleanUsername,
        email: cleanEmail,
        phone: phoneFormatted,
        password: customerPassword,
      });
      setAuthSubmitting(false);
      if (ok) {
        navigate('/');
      }
    } else {
      setAuthSubmitting(true);
      const result = await authenticateWithPassword('customer', cleanUsername, customerPassword);
      setAuthSubmitting(false);
      if (result === true) {
        navigate('/');
      }
    }
  };

  const handleGoogleLogin = async () => {
    setAuthSubmitting(true);
    const roleResult = await loginWithGoogle();
    setAuthSubmitting(false);
    if (roleResult === 'admin') {
      navigate('/admin');
    } else if (roleResult === 'owner') {
      navigate('/dashboard');
    } else if (roleResult === 'customer') {
      navigate('/');
    }
  };

  // -------------------------
  // SELLER FLOWS
  // -------------------------
  const handleSellerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    const result = await authenticateWithPassword('owner', sellerEmail, sellerPassword);
    setAuthSubmitting(false);
    if (result === true) {
      closeAuthModal();
      navigate('/dashboard');
    } else if (result === 'pending') {
      closeAuthModal();
      navigate('/');
    }
  };



  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/70 backdrop-blur-md overflow-y-auto overscroll-contain transition-all duration-300 animate-in fade-in"
      role="dialog"
      aria-modal="true"
    >
      {/* Modal Card */}
      <div className="relative w-full max-w-[450px] my-auto bg-white rounded-[28px] shadow-[0_25px_70px_-15px_rgba(41,14,51,0.25)] border border-slate-100 overflow-hidden transform transition-all animate-in zoom-in-95 duration-200">

        {/* Top Gradient Accent Line */}
        <div className="h-1.5 w-full bg-gradient-to-r from-plum-600 via-marigold-500 to-plum-700" />

        {/* Ambient Top Glow for visual richness */}
        <div className="absolute top-0 -right-10 w-44 h-44 bg-plum-100/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-10 -left-10 w-40 h-40 bg-marigold-100/30 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="relative px-6 pt-5 pb-4 border-b border-slate-100/90">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-black tracking-tight text-slate-900 font-heading">
                EnteShop
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-marigold-500 ring-4 ring-marigold-100 shadow-xs" />
            </div>

            {/* Close Button */}
            <button
              onClick={closeAuthModal}
              className="w-8 h-8 rounded-full bg-slate-100/80 hover:bg-slate-200 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-all duration-200 cursor-pointer hover:rotate-90"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-slate-900 font-heading tracking-tight">
              {activeRole === 'customer' ? 'Welcome to EnteShop' : 'Partner Seller Portal'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              {activeRole === 'customer'
                ? 'Explore verified Kerala home kitchens, bakers & custom artisans.'
                : 'Manage your homemade menu, WhatsApp customer inquiries & orders.'}
            </p>
          </div>
        </div>

        {/* 2-Role Segmented Selector (Customer & Business Seller) */}
        <div className="px-6 py-3 bg-slate-50/80 border-b border-slate-100">
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-200/70 rounded-2xl border border-slate-200/50">
            {/* Tab 1: Customer */}
            <button
              type="button"
              onClick={() => {
                setActiveRole('customer');
                setShowForgotPassword(false);
                resetSellerFields();
              }}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeRole === 'customer'
                  ? 'bg-white text-plum-950 shadow-sm border border-slate-200/70'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <ShoppingBag
                  className={`w-3.5 h-3.5 ${
                    activeRole === 'customer' ? 'text-plum-700' : 'text-slate-400'
                  }`}
                />
                <span>Customer</span>
              </div>
              <span className="text-[10px] font-medium text-slate-400 mt-0.5">Shopper</span>
            </button>

            {/* Tab 2: Business Owner */}
            <button
              type="button"
              onClick={() => {
                setActiveRole('owner');
                setShowForgotPassword(false);
                resetCustomerFields();
              }}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeRole === 'owner'
                  ? 'bg-white text-plum-950 shadow-sm border border-slate-200/70'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Store
                  className={`w-3.5 h-3.5 ${
                    activeRole === 'owner' ? 'text-amber-600' : 'text-slate-400'
                  }`}
                />
                <span>Business</span>
              </div>
              <span className="text-[10px] font-medium text-slate-400 mt-0.5">Home Seller</span>
            </button>
          </div>
        </div>

        {/* Tab Body */}
        <div className="p-6">
          {/* ========================================================
              TAB 1: CUSTOMER (Username & Password)
              ======================================================== */}
          {activeRole === 'customer' && (
            <div className="space-y-4">
              {showForgotPassword ? (
                <PasswordResetCard
                  initialIdentifier={customerUsername}
                  roleLabel="Customer"
                  onBack={() => setShowForgotPassword(false)}
                />
              ) : (
                <>
                  {/* Sign In vs Create Account Toggle Tabs */}
                  <div className="flex items-center justify-center p-1 bg-slate-100 rounded-2xl border border-slate-200/60">
                    <button
                      type="button"
                      onClick={() => switchCustomerMode(false)}
                      className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        !isCustomerSignUp
                          ? 'bg-white text-plum-950 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Sign In with Password
                    </button>
                    <button
                      type="button"
                      onClick={() => switchCustomerMode(true)}
                      className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isCustomerSignUp
                          ? 'bg-white text-plum-950 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Create New Account
                    </button>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleCustomerSubmit} className="space-y-3.5">
                    {/* Username Input */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          {isCustomerSignUp ? 'Choose Username / Full Name *' : 'Username, Mobile or Email *'}
                        </label>
                        <span className="text-[10px] text-plum-700 font-semibold bg-plum-50 px-1.5 py-0.5 rounded">
                          Displays on profile
                        </span>
                      </div>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          value={customerUsername}
                          onChange={(e) => setCustomerUsername(e.target.value)}
                          placeholder={isCustomerSignUp ? 'e.g. Ashik or Priya Nair' : 'e.g. your_username, mobile or email'}
                          className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700/20 focus:border-plum-700 bg-white transition-all shadow-xs"
                        />
                      </div>
                    </div>

                    {/* Email Address if Signing Up */}
                    {isCustomerSignUp && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Email Address *
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="email"
                            required
                            value={customerEmail}
                            onChange={(e) => setCustomerEmail(e.target.value)}
                            placeholder="e.g. yourname@gmail.com"
                            className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700/20 focus:border-plum-700 bg-white transition-all shadow-xs"
                          />
                        </div>
                      </div>
                    )}

                    {/* Optional Mobile Phone if Signing Up */}
                    {isCustomerSignUp && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Mobile Number (Optional)
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="tel"
                            maxLength={16}
                            value={customerPhone}
                            onChange={(e) => {
                              setCustomerPhone(sanitizeMobileInput(e.target.value));
                              if (customerPhoneError) setCustomerPhoneError('');
                            }}
                            onBlur={() => {
                              if (customerPhone.trim()) {
                                const check = validateIndianMobile(customerPhone);
                                setCustomerPhoneError(check.isValid ? '' : (check.error || ''));
                              }
                            }}
                            placeholder="e.g. 98471 20990"
                            className={`w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm rounded-xl border focus:outline-none focus:ring-2 bg-white transition-all shadow-xs ${
                              customerPhoneError
                                ? 'border-red-400 focus:ring-red-400/30 focus:border-red-500'
                                : 'border-slate-200 focus:ring-plum-700/20 focus:border-plum-700'
                            }`}
                          />
                        </div>
                        {customerPhoneError && (
                          <p className="text-[11px] text-red-600 mt-1">{customerPhoneError}</p>
                        )}
                      </div>
                    )}

                    {/* Password Input */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          {isCustomerSignUp ? 'Create Password *' : 'Password *'}
                        </label>
                        {!isCustomerSignUp && (
                          <button
                            type="button"
                            onClick={() => setShowForgotPassword(true)}
                            className="text-[10px] text-plum-700 font-semibold cursor-pointer hover:underline"
                          >
                            Forgot?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type={showCustomerPassword ? 'text' : 'password'}
                          required
                          minLength={isCustomerSignUp ? 6 : undefined}
                          value={customerPassword}
                          onChange={(e) => setCustomerPassword(e.target.value)}
                          placeholder={isCustomerSignUp ? 'Create a password (min 6 chars)' : 'Enter your password'}
                          className="w-full pl-9 pr-9 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700/20 focus:border-plum-700 bg-white transition-all shadow-xs"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCustomerPassword(!showCustomerPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                          aria-label={showCustomerPassword ? 'Hide password' : 'Show password'}
                        >
                          {showCustomerPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-center pt-1">
                      <button
                        type="submit"
                        disabled={authSubmitting}
                        className="w-full py-2.5 px-5 rounded-xl bg-gradient-to-r from-plum-700 to-plum-900 hover:from-plum-800 hover:to-plum-950 disabled:opacity-60 text-white font-semibold text-xs sm:text-[13px] transition-all flex items-center justify-center gap-2 shadow-xs hover:shadow-sm cursor-pointer active:scale-[0.99]"
                      >
                        <span>
                          {authSubmitting
                            ? 'Authenticating...'
                            : isCustomerSignUp
                            ? 'Create Account & Sign In'
                            : 'Sign In with Password'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </form>

                  {/* Quick toggle at bottom */}
                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => switchCustomerMode(!isCustomerSignUp)}
                      className="text-xs text-plum-700 font-bold hover:underline cursor-pointer"
                    >
                      {isCustomerSignUp ? 'Already have an account? Sign In →' : 'New to EnteShop? Create Free Account →'}
                    </button>
                  </div>

                  {/* Divider for Google */}
                  <div className="relative flex items-center justify-center my-1.5">
                    <div className="border-t border-slate-200/80 w-full" />
                    <span className="bg-white px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      or
                    </span>
                  </div>

                  {/* Google Fast Sign In */}
                  <button
                    onClick={handleGoogleLogin}
                    disabled={authSubmitting}
                    type="button"
                    className="w-full py-2 px-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50/90 disabled:opacity-60 bg-white text-slate-700 font-semibold text-xs transition-all flex items-center justify-center gap-2.5 shadow-xs cursor-pointer group"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    <span>{authSubmitting ? 'Connecting to Google...' : 'Continue with Google'}</span>
                  </button>
                </>
              )}
            </div>
          )}

          {/* ========================================================
              TAB 2: BUSINESS OWNER (SELLER)
              ======================================================== */}
          {activeRole === 'owner' && (
            <div className="space-y-4">
              {showForgotPassword ? (
                <PasswordResetCard
                  initialIdentifier={sellerEmail}
                  roleLabel="Seller"
                  onBack={() => setShowForgotPassword(false)}
                />
              ) : (
                <>
                  <form onSubmit={handleSellerSubmit} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Registered Business Email
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          required
                          value={sellerEmail}
                          onChange={(e) => setSellerEmail(e.target.value)}
                          placeholder="e.g. yourname@gmail.com"
                          className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700/20 focus:border-plum-700 bg-white transition-all shadow-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          Seller Password
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowForgotPassword(true)}
                          className="text-[10px] text-plum-700 font-semibold cursor-pointer hover:underline"
                        >
                          Forgot?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type={showSellerPassword ? 'text' : 'password'}
                          required
                          value={sellerPassword}
                          onChange={(e) => setSellerPassword(e.target.value)}
                          placeholder="Enter password"
                          className="w-full pl-9 pr-9 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700/20 focus:border-plum-700 bg-white transition-all shadow-xs"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSellerPassword(!showSellerPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                        >
                          {showSellerPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-center pt-1">
                      <button
                        type="submit"
                        disabled={authSubmitting}
                        className="w-full max-w-[320px] py-2.5 px-5 rounded-xl bg-gradient-to-r from-plum-700 to-plum-900 hover:from-plum-800 hover:to-plum-950 disabled:opacity-60 text-white font-semibold text-xs sm:text-[13px] transition-all flex items-center justify-center gap-2 shadow-xs hover:shadow-sm cursor-pointer active:scale-[0.99]"
                      >
                        <Store className="w-4 h-4" />
                        <span>{authSubmitting ? 'Verifying...' : 'Sign In to Seller Dashboard'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </form>

                  {/* Registration Link */}
                  <div className="text-center pt-2">
                    <p className="text-xs text-slate-500">
                      New home business in Kerala?{' '}
                      <Link
                        to="/register-business"
                        onClick={closeAuthModal}
                        className="text-plum-700 font-bold hover:underline"
                      >
                        List Your Home Business →
                      </Link>
                    </p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Modal Bottom Security Footnote */}
        <div className="px-6 py-2.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>256-Bit SSL Encrypted · Direct Kerala Artisanal Network</span>
        </div>
      </div>
    </div>
  );
};
