'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { 
  Coins, 
  ArrowUpRight, 
  Clock, 
  ShieldCheck, 
  ArrowDownLeft, 
  CheckCircle2, 
  AlertCircle,
  Building,
  CreditCard,
  Lock
} from 'lucide-react';

interface Transaction {
  id: string;
  type: 'COMMISSION_CREDIT' | 'PAYOUT' | 'ESCROW_HOLD';
  title: string;
  amount: number;
  status: 'COMPLETED' | 'PENDING';
  date: string;
}

export default function WalletPage() {
  const { user, openAuthModal } = useAuth();
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawMethod, setWithdrawMethod] = useState<'esewa' | 'khalti' | 'bank'>('esewa');
  const [withdrawAccount, setWithdrawAccount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('2500');
  const [withdrawSuccess, setWithdrawSuccess] = useState(false);

  // Available and Pending Balances
  const availableBalance = user?.wallet?.balance || 5800;
  const pendingEscrowBalance = user?.wallet?.pendingBalance || 2400;

  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: 'tx_1',
      type: 'COMMISSION_CREDIT',
      title: 'Service Charge: 2BHK Flat in Baneshwor',
      amount: 2400,
      status: 'COMPLETED',
      date: 'Yesterday, 4:15 PM',
    },
    {
      id: 'tx_2',
      type: 'ESCROW_HOLD',
      title: 'Pending Deal: Barista Job in Pulchowk (Awaiting Onboarding)',
      amount: 1800,
      status: 'PENDING',
      date: 'Today, 11:30 AM',
    },
    {
      id: 'tx_3',
      type: 'COMMISSION_CREDIT',
      title: 'Service Charge: Single Room in Kirtipur',
      amount: 1125,
      status: 'COMPLETED',
      date: '20 Nov 2026',
    },
  ]);

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(withdrawAmount);
    if (num < 500) {
      alert('Minimum payout withdrawal amount is NPR 500.');
      return;
    }
    if (num > availableBalance) {
      alert('Withdrawal amount exceeds your available balance.');
      return;
    }

    setWithdrawSuccess(true);
    setTimeout(() => {
      setWithdrawSuccess(false);
      setIsWithdrawModalOpen(false);
      // Add transaction
      const newTx: Transaction = {
        id: `tx_${Date.now()}`,
        type: 'PAYOUT',
        title: `Payout Withdrawal to ${withdrawMethod.toUpperCase()} (${withdrawAccount})`,
        amount: -num,
        status: 'PENDING',
        date: 'Just now',
      };
      setTransactions([newTx, ...transactions]);
    }, 1200);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F2F5F9]">
        <Navbar currentCountry="Nepal" onSelectCountry={() => {}} activeTab="all" onSelectTab={() => {}} />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-3xl bg-[#073B70] text-white flex items-center justify-center mb-4">
            <Coins className="w-8 h-8 text-[#FF8500]" />
          </div>
          <h2 className="text-xl font-black text-[#073B70]">Login to Access Your Earnings Hub</h2>
          <p className="text-xs text-gray-500 mt-1 max-w-sm">
            Track service charges earned from confirmed room and job bookings, manage your client deals, and upgrade to Pro.
          </p>
          <button
            onClick={() => openAuthModal()}
            className="mt-5 px-6 py-2.5 rounded-xl bg-[#073B70] text-white text-xs font-bold hover:bg-[#052A50] transition"
          >
            Log In with Phone OTP
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F5F9]">
      <Navbar currentCountry="Nepal" onSelectCountry={() => {}} activeTab="all" onSelectTab={() => {}} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-8 pb-24 md:pb-8 space-y-4 sm:space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#FF8500]">
              Earnings &amp; Payouts
            </span>
            <h1 className="text-2xl font-black text-[#073B70]">
              In-App Wallet
            </h1>
          </div>

          <button
            onClick={() => setIsWithdrawModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-[#FF8500] hover:bg-[#e67700] text-[#073B70] font-black text-xs shadow-xs transition flex items-center gap-1.5"
          >
            <ArrowUpRight className="w-4 h-4 text-[#073B70]" />
            <span>Withdraw Payout</span>
          </button>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          {/* Card 1: Available Balance */}
          <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-3xl p-6 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400">Total Service Charges Collected</span>
              <span className="w-8 h-8 rounded-full bg-emerald-50 text-[#1E9E5A] flex items-center justify-center">
                <Coins className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-black text-[#073B70]">
              NPR {availableBalance.toLocaleString()}
            </div>
            <span className="text-[11px] text-gray-500 block">
              Directly received from confirmed bookings
            </span>
          </div>

          {/* Card 2: Pending Confirmations */}
          <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-3xl p-6 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400">Pending Deal Inquiries</span>
              <span className="w-8 h-8 rounded-full bg-amber-50 text-[#D96A00] flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-black text-[#D96A00]">
              NPR {pendingEscrowBalance.toLocaleString()}
            </div>
            <span className="text-[11px] text-gray-500 block">
              Estimated fee awaiting tenant contract signing
            </span>
          </div>

          {/* Card 3: Completed Deals */}
          <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-3xl p-6 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400">Completed Deals</span>
              <span className="w-8 h-8 rounded-full bg-blue-50 text-[#073B70] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-black text-[#073B70]">
              {user.dealsCompleted || 3} Deals
            </div>
            <span className="text-[11px] text-gray-500 block">
              Direct confirmed agreements
            </span>
          </div>

        </div>

        {/* Direct Service Charge Rule Banner */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-center gap-3 text-xs text-[#073B70]">
          <ShieldCheck className="w-5 h-5 text-[#1E9E5A] flex-shrink-0" />
          <span>
            <strong>Direct Service Charge Model:</strong> RoomAndJob is an intermediary platform and holds no user money. You collect your agreed service charge directly from seekers upon physical inspection and confirmed agreement.
          </span>
        </div>

        {/* Transactions Table */}
        <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-3xl p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-[#263445]">
            Confirmed Booking Service Charge Records
          </h2>

          <div className="space-y-3">
            {transactions.map((tx) => (
              <div 
                key={tx.id}
                className="p-4 rounded-2xl bg-[#F2F5F9] border border-[#DDE3EA] flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                    tx.type === 'COMMISSION_CREDIT'
                      ? 'bg-emerald-100 text-[#1E9E5A]'
                      : tx.type === 'ESCROW_HOLD'
                      ? 'bg-amber-100 text-[#D96A00]'
                      : 'bg-blue-100 text-[#073B70]'
                  }`}>
                    {tx.type === 'PAYOUT' ? (
                      <ArrowUpRight className="w-5 h-5" />
                    ) : (
                      <ArrowDownLeft className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <span className="font-bold text-xs text-[#263445] block">
                      {tx.title}
                    </span>
                    <span className="text-[10px] text-gray-400">{tx.date}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`font-black text-sm block ${
                    tx.amount > 0 ? 'text-[#1E9E5A]' : 'text-[#263445]'
                  }`}>
                    {tx.amount > 0 ? `+NPR ${tx.amount.toLocaleString()}` : `-NPR ${Math.abs(tx.amount).toLocaleString()}`}
                  </span>
                  <span className={`text-[10px] font-bold ${
                    tx.status === 'COMPLETED' ? 'text-[#1E9E5A]' : 'text-[#D96A00]'
                  }`}>
                    {tx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>

      {/* WITHDRAWAL PAYOUT MODAL */}
      {isWithdrawModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-md bg-white rounded-3xl border border-[#DDE3EA] shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95">
            <h3 className="text-lg font-black text-[#073B70]">
              Request Commission Payout
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Available for withdrawal: <strong>NPR {availableBalance.toLocaleString()}</strong> (Min: NPR 500)
            </p>

            {withdrawSuccess ? (
              <div className="my-6 p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-[#1E9E5A] mx-auto" />
                <h4 className="text-sm font-bold text-[#073B70]">Payout Request Submitted!</h4>
                <p className="text-xs text-gray-600">
                  NPR {withdrawAmount} is being transferred to your {withdrawMethod.toUpperCase()} account.
                </p>
              </div>
            ) : (
              <form onSubmit={handleWithdrawSubmit} className="space-y-4 my-5">
                {/* Method selector */}
                <div>
                  <label className="block text-xs font-bold text-[#263445] mb-1.5">
                    Select Payout Channel
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'esewa', name: 'eSewa 🇳🇵' },
                      { id: 'khalti', name: 'Khalti' },
                      { id: 'bank', name: 'Bank QR' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setWithdrawMethod(m.id as any)}
                        className={`p-2.5 rounded-xl text-xs font-bold border transition ${
                          withdrawMethod === m.id
                            ? 'bg-[#073B70] text-white border-[#073B70]'
                            : 'bg-[#F2F5F9] text-[#263445] border-[#DDE3EA]'
                        }`}
                      >
                        {m.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Account / ID */}
                <div>
                  <label className="block text-xs font-bold text-[#263445] mb-1.5">
                    {withdrawMethod === 'bank' ? 'Account Number & Bank Name' : `${withdrawMethod.toUpperCase()} Mobile Number`}
                  </label>
                  <input
                    type="text"
                    value={withdrawAccount}
                    onChange={(e) => setWithdrawAccount(e.target.value)}
                    placeholder={withdrawMethod === 'bank' ? 'Global IME Bank, 010XXXXXXX' : '98XXXXXXXX'}
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs font-semibold outline-none focus:border-[#073B70]"
                  />
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-xs font-bold text-[#263445] mb-1.5">
                    Withdrawal Amount (NPR)
                  </label>
                  <input
                    type="number"
                    min="500"
                    max={availableBalance}
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-sm font-bold text-[#073B70] outline-none"
                  />
                  <span className="text-[11px] text-gray-400 mt-1 block">
                    No platform payout deduction. Minimum withdrawal NPR 500.
                  </span>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsWithdrawModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl border border-[#DDE3EA] text-xs font-bold text-gray-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white font-black text-xs shadow-xs cursor-pointer"
                  >
                    Confirm Payout
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Structured Multi-Column Footer */}
      <Footer />
    </div>
  );
}
