import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Store, Lock, Mail, ArrowRight, ArrowLeft, ShieldCheck, Sparkles, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PasswordResetCard } from '../../components/auth/PasswordResetCard';

export const OwnerLoginPage: React.FC = () => {
  const { authenticateWithPassword, currentUser } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  // If already logged in as owner, redirect directly to dashboard
  if (currentUser?.role === 'owner') {
    navigate('/dashboard');
    return null;
  }

  const handleOwnerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const result = await authenticateWithPassword('owner', email, password);
    setLoading(false);
    if (result === true) {
      navigate('/dashboard');
    } else if (result === 'pending') {
      navigate('/');
    }
  };

  const handleFillDemo = () => {
    setEmail('amina.bakes@gmail.com');
    setPassword('demoSellerPass2026');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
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
            <span className="text-2xl font-extrabold tracking-tight text-slate-900 font-heading">
              EnteShop
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-marigold-500 shadow-sm" />
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-plum-100 text-plum-900 text-xs font-bold mb-3">
            <Store className="w-3.5 h-3.5 text-plum-700" />
            <span>Business Owner / Seller Central</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 font-heading">
            Entrepreneur Sign In
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            Manage your homemade menu, update pricing, view direct customer leads, and track your store growth.
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white py-8 px-6 sm:px-10 shadow-soft-lg rounded-3xl border border-surface-border">
          {showForgotPassword ? (
            <PasswordResetCard
              initialIdentifier={email}
              roleLabel="Seller"
              onBack={() => setShowForgotPassword(false)}
            />
          ) : (
            <>
              <form onSubmit={handleOwnerLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Registered Business Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="amina.bakes@gmail.com"
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 text-slate-900 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(true)}
                      className="text-[11px] text-plum-700 hover:underline cursor-pointer font-semibold"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-9 py-2.5 text-sm rounded-xl border border-surface-border focus:outline-none focus:ring-2 focus:ring-plum-700 text-slate-900 bg-white"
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
                  className="w-full py-3 px-4 rounded-xl bg-plum-700 hover:bg-plum-800 disabled:opacity-60 text-white font-semibold text-sm transition-all shadow-soft flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                >
                  <span>{loading ? 'Accessing Store...' : 'Sign In to Store Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Quick Demo Helper */}
              <div className="mt-5 pt-4 border-t border-slate-100 bg-plum-50/50 rounded-xl p-3 text-center">
                <p className="text-[11px] text-slate-600 mb-2">
                  Evaluating as a seller?
                </p>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="text-xs font-bold text-plum-800 bg-white border border-plum-200 px-3 py-1.5 rounded-lg hover:bg-plum-100 transition-colors cursor-pointer"
                >
                  Fill Demo Seller Credentials
                </button>
              </div>
            </>
          )}

          {/* Registration Promotion */}
          <div className="mt-6 pt-5 border-t border-surface-border text-center">
            <p className="text-xs text-slate-600 mb-2">
              New woman entrepreneur in Kerala?
            </p>
            <Link
              to="/register-business"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-plum-700 hover:text-plum-900 hover:underline"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Register your business on EnteShop →</span>
            </Link>
          </div>
        </div>

        {/* Back link */}
        <div className="text-center mt-6">
          <Link to="/" className="text-xs text-slate-500 hover:text-slate-800 transition-colors">
            ← Back to EnteShop Marketplace
          </Link>
        </div>
      </div>
    </div>
  );
};
