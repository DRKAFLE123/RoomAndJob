'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { UPGRADE_PACKAGES, ANNUAL_VERIFICATION_PACKAGE } from '@/data/packages';
import { UpgradePackage, PackageTier } from '@/types';
import { 
  Check, 
  X, 
  ShieldCheck, 
  Zap, 
  Crown, 
  Building2, 
  ArrowRight, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  CreditCard,
  PhoneCall,
  FileText
} from 'lucide-react';

interface UpgradePackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgradeRequested?: (pkg: PackageTier) => void;
  initialPackageId?: PackageTier;
}

export const UpgradePackageModal: React.FC<UpgradePackageModalProps> = ({
  isOpen,
  onClose,
  onUpgradeRequested,
  initialPackageId,
}) => {
  const { user, openAuthModal } = useAuth();

  const [selectedPackage, setSelectedPackage] = useState<UpgradePackage | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [paymentMethod, setPaymentMethod] = useState<'eSewa' | 'Khalti' | 'Bank Transfer' | 'Direct / Cash'>('eSewa');
  const [paymentReference, setPaymentReference] = useState('');
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const getEffectivePrice = (pkg: UpgradePackage) => {
    if (pkg.id === 'FREE') return 0;
    if (pkg.id === 'VERIFIED_YEARLY') return pkg.price;
    return billingCycle === 'annual' ? (pkg.annualPrice ?? pkg.price * 10) : pkg.price;
  };

  const getEffectivePeriod = (pkg: UpgradePackage) => {
    if (pkg.id === 'FREE') return 'free';
    if (pkg.id === 'VERIFIED_YEARLY' || billingCycle === 'annual') return 'year';
    return 'month';
  };

  // Sync initialPackageId if passed
  useEffect(() => {
    if (isOpen && initialPackageId) {
      const match = UPGRADE_PACKAGES.find((p) => p.id === initialPackageId);
      if (match) {
        setSelectedPackage(match);
      }
    } else if (!isOpen) {
      setSelectedPackage(null);
      setFeedbackMsg(null);
    }
  }, [isOpen, initialPackageId]);

  if (!isOpen) return null;

  const currentPlan = (user?.plan as PackageTier) || 'FREE';

  const handleSelectPackageToRequest = (pkg: UpgradePackage) => {
    if (!user) {
      onClose();
      openAuthModal('/dashboard');
      return;
    }
    if (pkg.id === currentPlan) {
      return; // Already on this plan
    }
    setSelectedPackage(pkg);
    setFeedbackMsg(null);
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPackage || !user) return;

    setIsSubmitting(true);
    setFeedbackMsg(null);

    try {
      const effectiveCycle = selectedPackage.id === 'VERIFIED_YEARLY' ? 'annual' : billingCycle;
      const effectiveAmount = getEffectivePrice(selectedPackage);
      const res = await fetch('/api/upgrades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          userName: user.name || 'Valued User',
          userPhone: user.phone,
          userRole: user.posterRole || 'person',
          currentPlan,
          requestedPackage: selectedPackage.id,
          billingCycle: effectiveCycle,
          paymentMethod,
          paymentReference,
          remarks,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit upgrade request');
      }

      setFeedbackMsg({
        type: 'success',
        text: `Upgrade request to ${selectedPackage.name} (NPR ${effectiveAmount.toLocaleString()}/${effectiveCycle === 'annual' ? 'year' : 'month'}) submitted successfully! Our Admin will review your payment & details promptly.`,
      });

      // Save locally to show pending badge
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          `roomandjob_pending_upgrade_${user.id}`,
          JSON.stringify({
            packageId: selectedPackage.id,
            packageName: selectedPackage.name,
            amount: effectiveAmount,
            billingCycle: effectiveCycle,
            requestedAt: new Date().toISOString(),
          })
        );
      }

      if (onUpgradeRequested) {
        onUpgradeRequested(selectedPackage.id);
      }

      setTimeout(() => {
        setSelectedPackage(null);
        setFeedbackMsg(null);
        onClose();
      }, 2500);
    } catch (err: any) {
      setFeedbackMsg({
        type: 'error',
        text: err.message || 'Something went wrong. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
      <div className="bg-[#FFFFFF] rounded-3xl max-w-4xl w-full p-4 sm:p-7 shadow-2xl border border-[#DDE3EA] space-y-5 animate-in zoom-in-95 max-h-[94vh] overflow-y-auto my-auto">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#F2F5F9] pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#073B70] text-xs font-black uppercase tracking-wider mb-1.5">
              <Crown className="w-3.5 h-3.5 text-[#FF8500]" />
              <span>RoomAndJob Upgrade Packages</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-[#263445]">
              Scale Your Listings &amp; Unlock Verified Status
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Choose the package tailored to your needs. The Admin will review and activate your benefits immediately upon request.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback message banner */}
        {feedbackMsg && (
          <div
            className={`p-4 rounded-2xl flex items-start gap-2.5 text-xs font-semibold ${
              feedbackMsg.type === 'success'
                ? 'bg-emerald-50 text-[#1E9E5A] border border-emerald-200'
                : 'bg-red-50 text-red-600 border border-red-200'
            }`}
          >
            {feedbackMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <div>{feedbackMsg.text}</div>
          </div>
        )}

        {/* Step 1: Packages Comparison Grid */}
        {!selectedPackage ? (
          <div className="space-y-4">
            {/* Monthly vs Annual Billing Toggle */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div className="inline-flex items-center p-1 rounded-2xl bg-[#F2F5F9] border border-[#DDE3EA]">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-4 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${
                    billingCycle === 'monthly'
                      ? 'bg-[#073B70] text-white shadow-2xs'
                      : 'text-gray-600 hover:text-[#073B70]'
                  }`}
                >
                  Monthly (Rs. 100 / Rs. 200)
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`px-4 py-1.5 rounded-xl text-xs font-black transition flex items-center gap-1.5 cursor-pointer ${
                    billingCycle === 'annual'
                      ? 'bg-[#FF8500] text-white shadow-2xs'
                      : 'text-gray-600 hover:text-[#073B70]'
                  }`}
                >
                  <span>Annual (Rs. 1,000 / Rs. 2,000)</span>
                  <span className={`text-[9px] px-1.5 py-0.2 rounded-full ${
                    billingCycle === 'annual' ? 'bg-white/25 text-white' : 'bg-emerald-100 text-[#1E9E5A]'
                  }`}>
                    Save 2 Months
                  </span>
                </button>
              </div>
            </div>

            {/* 3 Subscription Packages */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {UPGRADE_PACKAGES.filter((p) => p.id !== 'VERIFIED_YEARLY').map((pkg) => {
                const isCurrent = currentPlan === pkg.id;
                const isPremium = pkg.id === 'BUSINESS';
                const isPro = pkg.id === 'PRO';

                return (
                  <div
                    key={pkg.id}
                    className={`relative rounded-3xl p-5 border-2 transition-all flex flex-col justify-between ${
                      isPremium
                        ? 'border-[#FF8500] bg-gradient-to-b from-[#FFF9F2] via-white to-white shadow-md'
                        : isPro
                        ? 'border-[#073B70] bg-white shadow-xs'
                        : 'border-[#DDE3EA] bg-[#F8FAFC]'
                    }`}
                  >
                    {/* Top Badge */}
                    {pkg.badgeLabel && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <span
                          className={`text-[10px] font-black uppercase tracking-wider px-3 py-0.5 rounded-full shadow-xs whitespace-nowrap ${
                            isPremium
                              ? 'bg-gradient-to-r from-[#FF7A00] to-[#FF5500] text-white'
                              : 'bg-[#073B70] text-white'
                          }`}
                        >
                          {pkg.badgeLabel}
                        </span>
                      </div>
                    )}

                    <div className="space-y-3">
                      {/* Package Name & Icon */}
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-9 h-9 rounded-2xl flex items-center justify-center font-bold ${
                              isPremium
                                ? 'bg-amber-100 text-[#073B70]'
                                : isPro
                                ? 'bg-blue-100 text-[#073B70]'
                                : 'bg-gray-200 text-gray-700'
                            }`}
                          >
                            {isPremium ? (
                              <Crown className="w-5 h-5 text-[#FF8500]" />
                            ) : isPro ? (
                              <Zap className="w-5 h-5 text-[#073B70]" />
                            ) : (
                              <Building2 className="w-5 h-5 text-gray-600" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-extrabold text-base text-[#263445]">
                              {pkg.name}
                            </h3>
                            <span className="text-[11px] text-gray-400 block font-medium">
                              {pkg.searchBoost}
                            </span>
                          </div>
                        </div>

                        {isCurrent && (
                          <span className="text-[10px] font-black bg-emerald-100 text-[#1E9E5A] px-2 py-0.5 rounded-full border border-emerald-300">
                            Current
                          </span>
                        )}
                      </div>

                      {/* Pricing Tag */}
                      <div className="pt-2 border-t border-gray-100">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-2xl font-black text-[#073B70]">
                            {pkg.price === 0 ? 'Free' : `NPR ${getEffectivePrice(pkg).toLocaleString()}`}
                          </span>
                          {pkg.price > 0 ? (
                            <span className="text-xs text-gray-500 font-semibold">
                              /{getEffectivePeriod(pkg)}
                            </span>
                          ) : (
                            <span className="text-xs text-emerald-700 font-bold">
                              • 3 posts/month
                            </span>
                          )}
                        </div>
                        {pkg.price > 0 && pkg.annualPrice && (
                          <span className="text-[10px] font-bold text-[#FF8500] block mt-0.5">
                            {billingCycle === 'annual'
                              ? `Or NPR ${pkg.price.toLocaleString()}/month`
                              : `Annual plan: NPR ${pkg.annualPrice.toLocaleString()}/year (Save 2 months)`}
                          </span>
                        )}
                        <p className="text-[11px] text-gray-500 mt-1 leading-snug">
                          {pkg.tagline}
                        </p>
                      </div>

                      {/* Verification Badge Highlight for Premium (Way 1) */}
                      {pkg.hasVerificationBadge && (
                        <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-[#1E9E5A] shrink-0" />
                          <span className="font-bold text-[11px]">
                            Way 1: Includes Official Verified Badge (✓)
                          </span>
                        </div>
                      )}

                      {/* Feature Bullet Points */}
                      <ul className="space-y-2 pt-2 text-xs text-[#263445]">
                        {pkg.features.map((feat, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#1E9E5A] shrink-0 mt-0.5" />
                            <span className="leading-tight">{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Bottom CTA Button */}
                    <div className="pt-5 mt-4 border-t border-gray-100">
                      {isCurrent ? (
                        <button
                          type="button"
                          disabled
                          className="w-full py-2.5 rounded-xl bg-gray-100 text-gray-400 font-bold text-xs cursor-not-allowed text-center"
                        >
                          Active Package
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSelectPackageToRequest(pkg)}
                          className={`w-full py-2.5 rounded-xl font-black text-xs transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer ${
                            isPremium
                              ? 'bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white'
                              : isPro
                              ? 'bg-[#073B70] hover:bg-[#062f59] text-white'
                              : 'bg-white border border-[#DDE3EA] hover:bg-gray-50 text-[#263445]'
                          }`}
                        >
                          <span>{pkg.buttonLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* WAY 2: STANDALONE ANNUAL VERIFIED BADGE (RS. 999 / YEAR) */}
            <div className="relative rounded-3xl p-4 sm:p-5 border-2 border-emerald-400 bg-gradient-to-r from-emerald-50/70 via-white to-blue-50/50 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#073B70] text-[#1E9E5A] flex items-center justify-center shrink-0 shadow-xs border border-white">
                  <ShieldCheck className="w-7 h-7 text-[#1E9E5A]" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-extrabold text-base text-[#263445]">
                      Way 2: Standalone Annual Verified Badge
                    </h4>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#1E9E5A] border border-emerald-300">
                      Rs. 999 / Year
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 max-w-xl leading-relaxed">
                    Don&apos;t need 100-slot monthly agency subscriptions? Get the official <strong>Verified Shield Badge (✓)</strong> on your profile and all listings for <strong>1 full year (Rs. 999/yr)</strong> with Government ID verification (Citizenship / License for [P] or Business Reg for [A]).
                  </p>
                </div>
              </div>

              <div className="shrink-0 w-full md:w-auto">
                {user?.isBadgeVerified ? (
                  <span className="inline-flex items-center justify-center w-full md:w-auto gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-100 text-[#1E9E5A] font-extrabold text-xs">
                    <Check className="w-4 h-4" />
                    <span>Verified Badge Active</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSelectPackageToRequest(ANNUAL_VERIFICATION_PACKAGE)}
                    className="w-full md:w-auto px-5 py-2.5 rounded-xl font-black text-xs bg-[#1E9E5A] hover:bg-emerald-700 text-white shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>Get Verified (Rs. 999/yr)</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Admin Acceptance Mediator Note */}
            <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 flex items-start gap-2.5 text-xs text-[#073B70]">
              <Clock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <strong>Two Ways to Get the Official Verified Badge (✓):</strong>
                <ul className="list-disc list-inside mt-1 space-y-0.5 text-gray-700 font-medium">
                  <li><strong>Way 1:</strong> Activate the <strong>Premium</strong> package (Rs. 200/mo or Rs. 2,000/yr) which includes the Verified Badge + 100 slots + top ranking.</li>
                  <li><strong>Way 2:</strong> Purchase the standalone <strong>Annual Verified Badge (Rs. 999/yr)</strong> with Government ID verification.</li>
                </ul>
              </div>
            </div>
          </div>
        ) : (
          /* Step 2: Request Submission Form */
          <form onSubmit={handleSubmitRequest} className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#F2F5F9] border border-[#DDE3EA] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 uppercase font-bold block">
                    Selected Package:
                  </span>
                  <span className="text-base font-black text-[#073B70]">
                    {selectedPackage.name}
                  </span>
                  <span className="text-xs text-gray-500 block">
                    {selectedPackage.activeListingsLimit} {selectedPackage.id === 'FREE' ? 'posts/month' : 'active posts'} • {selectedPackage.searchBoost}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-[#FF8500]">
                    NPR {getEffectivePrice(selectedPackage).toLocaleString()}
                  </span>
                  <span className="text-xs text-gray-400 block">
                    /{getEffectivePeriod(selectedPackage)}
                  </span>
                </div>
              </div>

              {(selectedPackage.id === 'PRO' || selectedPackage.id === 'BUSINESS') && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#DDE3EA]">
                  <button
                    type="button"
                    onClick={() => setBillingCycle('monthly')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      billingCycle === 'monthly'
                        ? 'bg-[#073B70] text-white border-[#073B70]'
                        : 'bg-white text-gray-700 border-[#DDE3EA] hover:border-[#073B70]'
                    }`}
                  >
                    Monthly: NPR {selectedPackage.price.toLocaleString()}/mo
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingCycle('annual')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      billingCycle === 'annual'
                        ? 'bg-[#FF8500] text-white border-[#FF8500]'
                        : 'bg-white text-gray-700 border-[#DDE3EA] hover:border-[#FF8500]'
                    }`}
                  >
                    Annual: NPR {(selectedPackage.annualPrice ?? selectedPackage.price * 10).toLocaleString()}/yr
                  </button>
                </div>
              )}
            </div>

            {selectedPackage.hasVerificationBadge && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#1E9E5A] shrink-0 mt-0.5" />
                <div>
                  <strong>Official Verified Shield Badge (✓):</strong>{' '}
                  {selectedPackage.id === 'VERIFIED_YEARLY'
                    ? 'Annual verification fee is Rs. 999 / year. Please enter your Citizenship number, Driving License, or Business Registration in the remarks below for prompt verification.'
                    : 'As part of this VIP Premium upgrade, our admin will verify your identity (Citizenship / Passport for Person [P] or Registration / PAN for Agency [A]) and award the official verified checkmark on all your listings.'}
                </div>
              </div>
            )}

            {/* Payment Method Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#263445] block">
                Select Payment Method:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['eSewa', 'Khalti', 'Bank Transfer', 'Direct / Cash'] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      paymentMethod === method
                        ? 'bg-[#073B70] text-white border-[#073B70]'
                        : 'bg-white border-[#DDE3EA] text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>{method}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Account Details helper */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1 text-slate-700">
              <span className="font-bold text-[#073B70] block">
                Payment Destination ({paymentMethod}):
              </span>
              {paymentMethod === 'eSewa' && (
                <div className="text-[11px] flex items-center justify-between">
                  <span>Send to eSewa ID: <strong className="text-[#073B70] font-black text-xs">9806460030</strong></span>
                  <span className="text-[10px] bg-emerald-50 text-[#1E9E5A] px-2 py-0.5 rounded-md font-bold">eSewa Direct</span>
                </div>
              )}
              {paymentMethod === 'Khalti' && (
                <div className="text-[11px] flex items-center justify-between">
                  <span>Send to Khalti ID: <strong className="text-[#073B70] font-black text-xs">9865575108</strong></span>
                  <span className="text-[10px] bg-purple-50 text-purple-700 px-2 py-0.5 rounded-md font-bold">Khalti Wallet</span>
                </div>
              )}
              {paymentMethod === 'Bank Transfer' && (
                <div className="text-[11px] space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span>Bank: <strong className="text-[#073B70] font-bold">Global IME Bank</strong></span>
                    <span className="text-[10px] bg-blue-50 text-[#073B70] px-2 py-0.5 rounded-md font-bold">Bank Transfer</span>
                  </div>
                  <div>Account / Mobile: <strong className="text-[#073B70] font-black text-xs">9865575108</strong></div>
                </div>
              )}
              {paymentMethod === 'Direct / Cash' && (
                <div className="text-[11px]">
                  Direct handshake / office counter payment. Admin will verify via phone confirmation.
                </div>
              )}
            </div>

            {/* Transaction Reference / Slip ID */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#263445] flex items-center justify-between">
                <span>Transaction Ref / Slip No.</span>
                <span className="text-[10px] text-gray-400 font-normal">
                  (e.g., eSewa TXN ID or Bank Ref)
                </span>
              </label>
              <input
                type="text"
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
                placeholder="e.g. ESW-849102-KTM, Khalti TXN, or Global IME Ref"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DDE3EA] focus:outline-none focus:border-[#073B70] text-xs sm:text-sm font-semibold text-[#263445]"
              />
            </div>

            {/* Remarks / Document notes */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#263445] flex items-center justify-between">
                <span>Remarks &amp; Verification Notes</span>
                <span className="text-[10px] text-gray-400 font-normal">
                  Optional details for admin
                </span>
              </label>
              <textarea
                rows={2}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="e.g. Paid from 9806460030 / 9865575108. Verified agency account."
                className="w-full px-3.5 py-2 rounded-xl border border-[#DDE3EA] focus:outline-none focus:border-[#073B70] text-xs sm:text-sm font-medium text-[#263445] resize-none"
              />
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-[#F2F5F9]">
              <button
                type="button"
                onClick={() => setSelectedPackage(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition cursor-pointer"
              >
                &larr; Back to Packages
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-[#073B70] hover:bg-[#062f59] text-white font-black text-xs shadow-xs transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Submitting Request...</span>
                ) : (
                  <>
                    <span>Submit Request to Admin</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
