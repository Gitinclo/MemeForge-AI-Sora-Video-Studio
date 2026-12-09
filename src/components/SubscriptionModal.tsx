import React, { useState } from 'react';
import {
  X,
  Coins,
  ShieldCheck,
  RefreshCw,
  LogIn,
  Lock,
  Check,
  Info,
} from 'lucide-react';
import { UserSubscription } from '../types/subscription';
import type { ServerCreditBalance } from '../lib/studioApiClient';
import { useFirebase } from '../contexts/FirebaseContext';

export const IndiaFlag: React.FC<{ className?: string }> = ({ className = 'w-4 h-3' }) => (
  <span className={`inline-flex flex-col rounded-xs overflow-hidden border border-white/20 shrink-0 ${className}`}>
    <span className="h-1/3 bg-[#FF9933] w-full" />
    <span className="h-1/3 bg-white w-full flex items-center justify-center">
      <span className="w-1 h-1 rounded-full bg-[#000080]" />
    </span>
    <span className="h-1/3 bg-[#138808] w-full" />
  </span>
);

export const RupeeSign: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5 inline-block shrink-0' }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 3h12" />
    <path d="M6 8h12" />
    <path d="M6 13l8.5 8" />
    <path d="M6 13h3a4 4 0 0 0 0-8H6" />
  </svg>
);

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: UserSubscription;
  onUpdateSubscription: (updated: UserSubscription) => void;
  creditBalance?: ServerCreditBalance | null;
  onRefreshCredits?: () => Promise<void>;
  initialPlanCategory?: 'individual' | 'company';
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  creditBalance,
  onRefreshCredits,
}) => {
  const { user, signInWithGoogle } = useFirebase();
  const [refreshing, setRefreshing] = useState(false);

  if (!isOpen) return null;

  const handleRefresh = async () => {
    if (!onRefreshCredits) return;
    setRefreshing(true);
    try {
      await onRefreshCredits();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="credits-billing-title"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#0d1320] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h2 id="credits-billing-title" className="text-base font-bold text-white">
                Server Credits &amp; Plan Status
              </h2>
              <p className="text-xs text-slate-400">
                Balances and entitlements are enforced exclusively on the server
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close credits dialog"
            className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Server-Authoritative Account Summary */}
          <div className="p-4 rounded-xl bg-[#111827] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-300">Active Server Plan:</span>
                <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-xs font-semibold capitalize">
                  {creditBalance?.plan || 'free'}
                </span>
                <span className="text-xs text-slate-400">
                  ({creditBalance?.mode === 'verified' ? 'Signed-in Account' : 'Guest Preview'})
                </span>
              </div>
              <div className="text-2xl font-bold text-white tabular-figures">
                {creditBalance ? creditBalance.creditsRemaining : '—'}{' '}
                <span className="text-xs font-normal text-slate-400">
                  AI generation credits remaining ({creditBalance?.creditsUsed ?? 0} used this session)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!user && (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="min-h-[38px] px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign in for 60 credits</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="min-h-[38px] px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Transparent Credit Model Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
              <div className="text-xs font-semibold text-slate-300">Free / Guest Trial</div>
              <div className="text-xl font-bold text-white">$0</div>
              <ul className="space-y-1.5 text-xs text-slate-400">
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>15 guest / 60 signed-in starter credits</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Full local 2D canvas &amp; WebM export</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Firestore cloud project sync</span>
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-cyan-300">Starter Pack</span>
                <span className="text-[10px] font-medium text-amber-300">Webhook Required</span>
              </div>
              <div className="text-xl font-bold text-white">
                $12 <span className="text-xs font-normal text-slate-400">/ 100 cr</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-400">
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>100 Gemini vision &amp; storyboard credits</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>Credited via signed payment webhook</span>
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-300">Creator Pro</span>
                <span className="text-[10px] font-medium text-amber-300">Webhook Required</span>
              </div>
              <div className="text-xl font-bold text-white">
                $29 <span className="text-xs font-normal text-slate-400">/ 350 cr</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-400">
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>350 credits for TTS, art &amp; captions</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Higher per-user server API rate quota</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Honest Billing Configuration Notice */}
          <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-950/20 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
              {creditBalance?.billingConfigured ? (
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <Info className="w-4 h-4 text-amber-400 shrink-0" />
              )}
              <span>
                {creditBalance?.billingConfigured
                  ? 'Signed Billing Webhook Active'
                  : 'Live Payment Gateway Not Yet Connected'}
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Browser-side plan overrides have been removed for security. To accept real payments, connect Stripe, Razorpay, or Lemon Squeezy to{' '}
              <code className="px-1 py-0.5 rounded bg-slate-900 text-cyan-300 font-mono">
                POST /api/billing/webhook
              </code>{' '}
              with <code className="px-1 py-0.5 rounded bg-slate-900 text-cyan-300 font-mono">BILLING_WEBHOOK_SECRET</code> configured on the server.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
              <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Firestore user profiles lock activePlan against client edits.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
