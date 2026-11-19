import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Lock,
  Mail,
  Phone,
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  Store,
  ShieldAlert,
  Sparkles,
  KeyRound,
  CheckCircle2,
  Eye,
  EyeOff,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const LoginPage: React.FC = () => {
  const { loginAs, currentUser, addToast } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultRole = (searchParams.get('role') as 'customer' | 'owner' | 'admin') || 'customer';

  const [selectedRole, setSelectedRole] = useState<'customer' | 'owner' | 'admin'>(defaultRole);
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  // If already logged in, redirect to appropriate role dashboard
  React.useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'admin') navigate('/admin');
      else if (currentUser.role === 'owner') navigate('/dashboard');
      else navigate('/');
    }
  }, [currentUser, navigate]);

  // Role quick setup on tab switch
  const handleRoleTabChange = (role: 'customer' | 'owner' | 'admin') => {
    setSelectedRole(role);
    setEmailOrPhone('');
    setPassword('');
  };

  const handleAuthenticate = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      // Perform Authentication & Role Check
      if (selectedRole === 'admin') {
        const result = loginAs('admin', 'Admin', emailOrPhone.trim(), undefined, password);
        if (result === true) {
          navigate('/admin');
        }
      } else if (selectedRole === 'owner') {
        const result = loginAs('owner', undefined, emailOrPhone, undefined, password);
        if (result === true) {
          navigate('/dashboard');
        } else if (result === 'pending') {
          navigate('/');
        }
      } else {
        loginAs('customer', emailOrPhone.trim(), emailOrPhone.trim(), undefined, password);
        navigate('/');
      }
    }, 350);
  };

  // Instant 1-Click Role Direct Logins
  const handleQuickLogin = (role: 'customer' | 'owner' | 'admin') => {
    if (role === 'customer') {
      loginAs('customer', 'Customer', '+91 98471 20990');
      addToast('Customer Login Verified', 'Logged in as Customer', 'success');
      navigate('/');
    } else if (role === 'owner') {
      loginAs('owner', 'Amina Rahim', '+91 94471 28910', 'b-2');
      addToast('Owner Login Verified', 'Logged in as Amina (Sugar Bloom Cakes)', 'success');
      navigate('/dashboard');
    } else {
      loginAs('admin', 'Admin', '+91 98460 00000');
      addToast('Admin Login Verified', 'Logged in as Platform Admin', 'info');
      navigate('/admin');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg">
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

        {/* Logo & Flow Title */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-1.5 mb-2">
            <span className="text-2xl font-black tracking-tight text-slate-900 font-heading">
              EnteShop
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-marigold-500 shadow-sm" />
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-plum-100 text-plum-900 text-xs font-bold mb-3">
            <span>Existing User Authentication</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
            Sign In to Your Account
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            Enter your credentials. Our identity system will verify your role and open your tailored dashboard.
          </p>
        </div>

        {/* Login Box */}
        <div className="bg-white py-8 px-6 sm:px-10 shadow-soft-lg rounded-3xl border border-surface-border">
          {/* Step 1: Role Selector Tabs */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Select Your Account Role:
            </label>
            <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-2xl">
              <button
                type="button"
                onClick={() => handleRoleTabChange('customer')}
                className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedRole === 'customer'
                    ? 'bg-white text-plum-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-plum-700" />
                  <span>Customer</span>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-0.5">Buyer / Foodie</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleTabChange('owner')}
                className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedRole === 'owner'
                    ? 'bg-white text-plum-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-plum-700" />
                  <span>Owner</span>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-0.5">Home Business</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleTabChange('admin')}
                className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedRole === 'admin'
                    ? 'bg-slate-900 text-amber-400 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                  <span>Admin</span>
                </div>
                <span className="text-[10px] text-slate-400 font-normal mt-0.5">Platform Staff</span>
              </button>
            </div>
          </div>

          {/* Quick 1-Click Fast Verification Button */}
          <div className="mb-6 p-3.5 rounded-2xl bg-plum-50/70 border border-plum-100 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-plum-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-marigold-500" />
                <span>Instant Demo Role Verification</span>
              </span>
              <span className="text-[10px] uppercase font-bold text-plum-600 bg-white px-2 py-0.5 rounded-full border border-plum-200">
                1-Click
              </span>
            </div>
            {selectedRole === 'customer' && (
              <button
                type="button"
                onClick={() => handleQuickLogin('customer')}
                className="w-full py-2 px-3 rounded-xl bg-plum-700 hover:bg-plum-800 text-white text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-soft"
              >
                <span>Sign in as Customer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {selectedRole === 'owner' && (
              <button
                type="button"
                onClick={() => handleQuickLogin('owner')}
                className="w-full py-2 px-3 rounded-xl bg-plum-700 hover:bg-plum-800 text-white text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-soft"
              >
                <span>Sign in as Amina (Owner Dashboard - Sugar Bloom Cakes)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {selectedRole === 'admin' && (
              <button
                type="button"
                onClick={() => handleQuickLogin('admin')}
                className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-soft"
              >
                <span>Sign in as Admin (Admin Dashboard)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="relative flex items-center justify-center mb-5">
            <div className="border-t border-slate-200 w-full" />
            <span className="bg-white px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              or enter email and password
            </span>
          </div>

          {/* Form */}
          <form onSubmit={handleAuthenticate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {selectedRole === 'admin'
                  ? 'Administrator Staff Email'
                  : selectedRole === 'owner'
                  ? 'Registered Business Email'
                  : 'Customer Username, Mobile or Email'}
              </label>
              <div className="relative">
                {selectedRole === 'customer' && !emailOrPhone.includes('@') ? (
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                ) : (
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                )}
                <input
                  type={selectedRole === 'owner' || selectedRole === 'admin' ? 'email' : 'text'}
                  required
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  placeholder={
                    selectedRole === 'admin'
                      ? 'shopadmin@gmail.com'
                      : selectedRole === 'owner'
                      ? 'amina.bakes@gmail.com'
                      : 'e.g. your_username, mobile or email'
                  }
                  className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700 text-slate-900 bg-white"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Password / Security Key
                </label>
                <span className="text-[11px] text-plum-700 hover:underline cursor-pointer">
                  Forgot?
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-9 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700 text-slate-900 bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 shadow-soft cursor-pointer"
            >
              {loading ? (
                <span>Authenticating Identity...</span>
              ) : (
                <>
                  <span>
                    Authenticate & Open{' '}
                    {selectedRole === 'admin'
                      ? 'Admin Dashboard'
                      : selectedRole === 'owner'
                      ? 'Owner Dashboard'
                      : 'Customer Dashboard'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* New User Register Link */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>New user without an account?</span>
            <Link
              to="/register"
              className="text-plum-700 hover:text-plum-900 font-bold hover:underline"
            >
              Create Account →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
