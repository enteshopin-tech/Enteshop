import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, KeyRound, Mail, Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface PasswordResetCardProps {
  initialIdentifier?: string;
  roleLabel?: string;
  onBack: () => void;
}

/**
 * Shared inline password-reset panel used across AuthModal, LoginPage, and OwnerLoginPage.
 */
export const PasswordResetCard: React.FC<PasswordResetCardProps> = ({
  initialIdentifier = '',
  roleLabel = 'Account',
  onBack,
}) => {
  const { requestPasswordReset, addToast } = useApp();
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [submitting, setSubmitting] = useState(false);
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    const res = await requestPasswordReset(identifier);
    setSubmitting(false);

    if (res.success) {
      const target = res.resolvedEmail || identifier.trim();
      setSentEmail(target);
      addToast(
        'Reset Email Sent',
        `Password reset link sent to ${target}. Check Inbox & Spam folder.`,
        'success'
      );
    } else {
      setErrorMsg(res.error || 'Could not send reset email.');
    }
  };

  if (sentEmail) {
    return (
      <div className="space-y-4 py-2 text-center animate-in fade-in duration-200">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900 font-heading">
            Check Your Email Inbox
          </h3>
          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
            If an account exists for{' '}
            <span className="font-bold text-slate-900">{sentEmail}</span>, we sent an official password reset link.
          </p>
          <p className="text-[11px] text-slate-500 mt-1.5">
            Tip: Check your <span className="font-semibold">Spam</span> or{' '}
            <span className="font-semibold">Promotions</span> folder if you don&apos;t see it within 1 minute.
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="w-full py-2.5 px-4 rounded-xl bg-plum-700 hover:bg-plum-800 text-white font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {roleLabel} Sign In</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-plum-50/70 border border-plum-100">
        <div className="w-9 h-9 rounded-xl bg-white border border-plum-200 text-plum-700 flex items-center justify-center shrink-0">
          <KeyRound className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-xs sm:text-sm font-bold text-slate-900 font-heading">
            Reset {roleLabel} Password
          </h3>
          <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
            Enter your registered email address and Firebase will send you a secure one-time link to set a new password.
          </p>
        </div>
      </div>

      <form onSubmit={handleResetSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Registered Email Address *
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="e.g. yourname@gmail.com"
              className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-plum-700/20 focus:border-plum-700 bg-white text-slate-900 transition-all shadow-xs"
            />
          </div>
          {errorMsg && (
            <p className="text-[11px] text-red-600 font-medium mt-1.5">{errorMsg}</p>
          )}
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-plum-700 to-plum-900 hover:from-plum-800 hover:to-plum-950 disabled:opacity-60 text-white font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submitting ? 'Sending Reset Link...' : 'Send Password Reset Link'}</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="w-full py-2 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </button>
        </div>
      </form>
    </div>
  );
};
