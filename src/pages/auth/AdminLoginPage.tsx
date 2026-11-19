import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, Lock, Mail, ArrowRight, ArrowLeft, ShieldCheck, KeyRound } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AdminLoginPage: React.FC = () => {
  const { loginAs, currentUser } = useApp();
  const navigate = useNavigate();

  const [adminEmail, setAdminEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  // If already logged in as admin, redirect directly to admin portal
  if (currentUser?.role === 'admin') {
    navigate('/admin');
    return null;
  }

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const result = loginAs('admin', 'Admin', adminEmail.trim(), undefined, password);
      setLoading(false);
      if (result === true) {
        navigate('/admin');
      }
    }, 350);
  };

  const handleFillDemo = () => {
    setAdminEmail('shopadmin@gmail.com');
    setPassword('shop@123');
  };

  return (
    <div className="min-h-screen bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center text-slate-100">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Back navigation */}
        <div className="mb-4">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium text-xs rounded-xl border border-slate-700 transition-all shadow-2xs cursor-pointer group"
            title="Go back"
          >
            <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-amber-400 transition-transform group-hover:-translate-x-0.5" />
            <span>Back</span>
          </button>
        </div>

        {/* Header */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-1.5 mb-2">
            <span className="text-2xl font-extrabold tracking-tight text-white font-heading">
              EnteShop
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-marigold-500 shadow-sm" />
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-bold mb-3">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            <span>Platform Operations & Moderation Console</span>
          </div>
          <h1 className="text-2xl font-bold text-white font-heading">
            Admin System Login
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-sm mx-auto">
            Restricted to authorized EnteShop verification officers, regional platform operators, and support personnel.
          </p>
        </div>

        {/* Login Box */}
        <div className="bg-slate-800/90 backdrop-blur-md py-8 px-6 sm:px-10 shadow-2xl rounded-3xl border border-slate-700/80">
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Administrator Staff Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="shopadmin@gmail.com"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-600 bg-slate-900/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-marigold-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Security Access Key
                </label>
                <span className="text-[11px] text-amber-400 hover:underline cursor-pointer">
                  Request 2FA Reset
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-600 bg-slate-900/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-marigold-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-marigold-500 hover:bg-marigold-600 text-slate-950 font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <KeyRound className="w-4 h-4" />
              <span>{loading ? 'Authenticating Staff...' : 'Authenticate & Enter Console'}</span>
            </button>
          </form>

          {/* Quick Demo Helper */}
          <div className="mt-5 pt-4 border-t border-slate-700/60 bg-slate-900/50 rounded-xl p-3 text-center">
            <p className="text-[11px] text-slate-400 mb-2">
              Evaluating platform administration?
            </p>
            <button
              type="button"
              onClick={handleFillDemo}
              className="text-xs font-bold text-amber-400 bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Fill Demo Admin Credentials
            </button>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-700/60 text-center">
            <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Encrypted Session • IP Address Logged</span>
            </p>
          </div>
        </div>

        {/* Back link */}
        <div className="text-center mt-6">
          <Link to="/" className="text-xs text-slate-400 hover:text-slate-200 transition-colors">
            ← Return to Public Marketplace
          </Link>
        </div>
      </div>
    </div>
  );
};
