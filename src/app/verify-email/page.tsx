'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, AlertCircle, Loader2, Mail, ArrowRight } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { useAuth } from '@/context/AuthContext';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const { updateUser, user } = useAuth();

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    token ? 'loading' : 'error'
  );
  const [message, setMessage] = useState<string>(
    token
      ? 'Verifying your Gmail address...'
      : 'Missing verification token. Please click the full verification link sent to your Gmail inbox.'
  );
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let active = true;

    async function verify() {
      try {
        const res = await fetch(`/api/auth/verify-email?token=${encodeURIComponent(token)}`, {
          cache: 'no-store',
        });
        const raw = await res.text().catch(() => '');
        const data = raw ? JSON.parse(raw) : {};
        if (!active) return;

        if (!res.ok || !data.success) {
          setStatus('error');
          setMessage(
            data.error ||
              'This verification link has expired or is invalid. Please request a fresh verification link from your Dashboard.'
          );
          return;
        }

        setStatus('success');
        setVerifiedEmail(data.email || null);
        setMessage(data.message || 'Your Gmail address is now verified!');
        if (user) {
          updateUser({ isEmailVerified: true });
        }
      } catch {
        if (!active) return;
        setStatus('error');
        setMessage('Could not verify your Gmail right now. Please try again shortly.');
      }
    }

    verify();
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="min-h-screen bg-[#F2F5F9] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#DDE3EA] shadow-lg p-6 sm:p-8 text-center space-y-5">
        <div className="flex justify-center">
          <Logo size="md" />
        </div>

        <div className="flex justify-center">
          {status === 'loading' ? (
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#073B70] flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : status === 'success' ? (
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-[#1E9E5A] flex items-center justify-center border border-emerald-200">
              <CheckCircle2 className="w-9 h-9" />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-[#FF8500] flex items-center justify-center border border-amber-200">
              <AlertCircle className="w-9 h-9" />
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <h1 className="text-xl font-black text-[#073B70]">
            {status === 'loading'
              ? 'Verifying Gmail...'
              : status === 'success'
              ? 'Gmail Verified!'
              : 'Verification Issue'}
          </h1>
          {verifiedEmail && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#1E9E5A]">
              <Mail className="w-3.5 h-3.5" />
              <span>{verifiedEmail}</span>
            </div>
          )}
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed pt-1">{message}</p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
          <Link
            href="/"
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-xs font-black transition flex items-center justify-center gap-1.5"
          >
            <span>Go to Live Feed</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/dashboard"
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#F2F5F9] hover:bg-[#DDE3EA] text-[#073B70] border border-[#DDE3EA] text-xs font-bold transition flex items-center justify-center"
          >
            Open Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F2F5F9] flex items-center justify-center p-4">
          <div className="w-8 h-8 border-2 border-[#073B70] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
