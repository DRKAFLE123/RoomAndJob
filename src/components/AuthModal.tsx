'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { 
  X, 
  Phone, 
  KeyRound, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2,
  AlertCircle,
  User,
  Building2,
  Save,
  Loader2
} from 'lucide-react';
import { Logo } from './Logo';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, sendOtp, verifyOtp } = useAuth();
  
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [countryCode, setCountryCode] = useState('+977');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [fullName, setFullName] = useState('');
  const [posterRole, setPosterRole] = useState<'person' | 'agency'>('person');
  const [rememberNumber, setRememberNumber] = useState(true);

  const [isExistingUser, setIsExistingUser] = useState(false);
  const [existingUserName, setExistingUserName] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);

  // Firebase Phone Auth confirmation result
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [isFirebaseMode, setIsFirebaseMode] = useState(false);

  // Cleanup reCAPTCHA on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && (window as any).recaptchaVerifier) {
        try {
          (window as any).recaptchaVerifier.clear();
          (window as any).recaptchaVerifier = null;
        } catch (e) {}
      }
    };
  }, []);

  // Load remembered phone number on mount or when modal opens
  useEffect(() => {
    if (typeof window !== 'undefined' && isAuthModalOpen) {
      const savedPhone = localStorage.getItem('roomandjob_remembered_phone');
      const savedChoice = localStorage.getItem('roomandjob_remember_choice');
      if (savedChoice !== null) {
        setRememberNumber(savedChoice === 'true');
      }

      if (savedPhone) {
        if (savedPhone.startsWith('+977')) {
          setCountryCode('+977');
          setPhoneNumber(savedPhone.replace('+977', ''));
        } else if (savedPhone.startsWith('+82')) {
          setCountryCode('+82');
          setPhoneNumber(savedPhone.replace('+82', ''));
        } else if (savedPhone.startsWith('+81')) {
          setCountryCode('+81');
          setPhoneNumber(savedPhone.replace('+81', ''));
        } else {
          setPhoneNumber(savedPhone);
        }
      }
    }
  }, [isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const fullPhone = `${countryCode}${phoneNumber.trim()}`;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!phoneNumber || phoneNumber.length < 8) {
      setError('Please enter a valid phone number');
      return;
    }

    setIsLoading(true);

    // Save remember preference
    if (typeof window !== 'undefined') {
      if (rememberNumber) {
        localStorage.setItem('roomandjob_remembered_phone', fullPhone);
        localStorage.setItem('roomandjob_remember_choice', 'true');
      } else {
        localStorage.removeItem('roomandjob_remembered_phone');
        localStorage.setItem('roomandjob_remember_choice', 'false');
      }
    }

    // 1. Check account existence via backend
    const checkResult = await sendOtp(fullPhone);
    setIsExistingUser(Boolean(checkResult.isExistingUser));
    if (checkResult.userName) {
      setExistingUserName(checkResult.userName);
    }

    // 2. Try Firebase Free Phone Auth (10,000 real free SMS/mo)
    try {
      if (typeof window !== 'undefined' && auth) {
        // Initialize invisible reCAPTCHA verifier
        if ((window as any).recaptchaVerifier) {
          try {
            (window as any).recaptchaVerifier.clear();
          } catch (e) {}
        }

        const appVerifier = new RecaptchaVerifier(auth, 'firebase-recaptcha-container', {
          size: 'invisible',
          callback: () => {
            // reCAPTCHA solved automatically
          },
          'expired-callback': () => {
            setError('Verification expired. Please try sending OTP again.');
          },
        });

        (window as any).recaptchaVerifier = appVerifier;

        const confirmation = await signInWithPhoneNumber(auth, fullPhone, appVerifier);
        setConfirmationResult(confirmation);
        setIsFirebaseMode(true);
        setIsLoading(false);
        setStep('otp');
        return;
      }
    } catch (fbErr: any) {
      console.warn('Firebase Phone Auth notice, using platform SMS/dev fallback:', fbErr);
    }

    // 3. Fallback to platform SMS or dev mock code
    setIsLoading(false);
    if (checkResult.success) {
      if (checkResult.devCode) {
        setDevCodeHint(checkResult.devCode);
        setOtpCode(checkResult.devCode);
      }
      setStep('otp');
    } else {
      setError(checkResult.error || 'Could not send verification code');
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (otpCode.length < 6) {
      setError('Please enter the 6-digit verification code');
      return;
    }

    setIsLoading(true);

    // If Firebase Phone Auth was used, confirm code with Firebase first
    if (isFirebaseMode && confirmationResult) {
      try {
        await confirmationResult.confirm(otpCode);
        // Firebase verified code successfully! Now create/find session in Neon DB
        const result = await verifyOtp(
          fullPhone, 
          otpCode, 
          fullName || (isExistingUser ? existingUserName : undefined),
          posterRole,
          undefined,
          true // isFirebaseVerified: true
        );
        setIsLoading(false);

        if (!result.success) {
          setError(result.error || 'Login session creation failed');
        } else {
          closeAuthModal();
        }
        return;
      } catch (fbConfirmErr: any) {
        setIsLoading(false);
        setError('Invalid or expired 6-digit code. Please check your SMS and try again.');
        return;
      }
    }

    // Standard platform verify
    const result = await verifyOtp(
      fullPhone, 
      otpCode, 
      fullName || (isExistingUser ? existingUserName : undefined),
      posterRole
    );
    setIsLoading(false);

    if (!result.success) {
      setError(result.error || 'Verification failed');
    } else {
      closeAuthModal();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div 
        className="relative w-full max-w-md bg-[#FFFFFF] rounded-3xl border border-[#DDE3EA] shadow-2xl p-5 sm:p-8 animate-in fade-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto my-auto"
      >
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-[#263445] hover:bg-[#F2F5F9] transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex flex-col items-center text-center mb-5">
          <Logo size="md" />
          <h2 className="text-lg sm:text-xl font-black text-[#073B70] mt-3">
            {step === 'phone' ? 'Login or Sign Up' : 'Verify Code'}
          </h2>
          <p className="text-xs text-gray-500 mt-1 max-w-xs">
            {step === 'phone'
              ? 'Enter your phone number to continue'
              : `Enter the 6-digit code sent to ${fullPhone}`}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#D93025] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: Phone Entry */}
        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-[#263445]">
                  Phone Number
                </label>
                {typeof window !== 'undefined' && localStorage.getItem('roomandjob_remembered_phone') === fullPhone && phoneNumber && (
                  <span className="text-[10px] font-bold text-[#1E9E5A] bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Save className="w-2.5 h-2.5" />
                    <span>Saved</span>
                  </span>
                )}
              </div>
              <div className="flex rounded-xl border border-[#DDE3EA] focus-within:border-[#073B70] overflow-hidden bg-[#F2F5F9] shadow-2xs">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="bg-transparent px-3 py-2.5 text-xs font-bold text-[#073B70] outline-none border-r border-[#DDE3EA] cursor-pointer"
                >
                  <option value="+977">🇳🇵 +977</option>
                  <option value="+82">🇰🇷 +82</option>
                  <option value="+81">🇯🇵 +81</option>
                </select>
                <input
                  type="tel"
                  inputMode="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="98XXXXXXXX"
                  autoFocus
                  required
                  className="w-full px-3 py-2.5 bg-transparent text-sm font-semibold text-[#263445] placeholder-gray-400 outline-none"
                />
              </div>
            </div>

            {/* Remember Phone Number Checkbox */}
            <div className="flex items-center gap-2 pt-0.5">
              <input
                type="checkbox"
                id="remember_phone"
                checked={rememberNumber}
                onChange={(e) => setRememberNumber(e.target.checked)}
                className="w-4 h-4 text-[#FF7A00] rounded-sm border-gray-300 focus:ring-[#FF7A00] cursor-pointer"
              />
              <label htmlFor="remember_phone" className="text-xs text-[#263445] font-medium cursor-pointer select-none">
                Remember number on this device
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white text-sm font-black shadow-sm transition disabled:opacity-50 cursor-pointer"
            >
              <span>{isLoading ? 'Sending Code...' : 'Continue'}</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
          </form>
        ) : (
          /* STEP 2: OTP Entry & Profile Registration/Login */
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            
            {/* Account Welcome if Existing User */}
            {isExistingUser && existingUserName && (
              <div className="px-3 py-2 bg-blue-50/70 border border-blue-200/60 rounded-xl text-center">
                <span className="text-xs font-bold text-[#073B70]">
                  Welcome back, {existingUserName}!
                </span>
              </div>
            )}

            {/* 6-Digit Verification Code */}
            <div>
              <label className="block text-xs font-bold text-[#263445] mb-1.5 text-center">
                6-Digit Code
              </label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="000000"
                  autoFocus
                  required
                  className="w-full px-4 py-3 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-center text-xl font-mono tracking-widest font-black text-[#073B70] outline-none shadow-2xs"
                />
              </div>
              {devCodeHint && (
                <div className="mt-1.5 p-2 bg-emerald-50 rounded-lg border border-emerald-200 text-[11px] text-[#1E9E5A] flex items-center justify-between">
                  <span>Dev Mock Code: <strong>{devCodeHint}</strong></span>
                  <span className="text-[10px] uppercase font-bold">Auto-filled</span>
                </div>
              )}
            </div>

            {/* If New User Registration: Ask for Name and Account Type */}
            {!isExistingUser && (
              <div className="pt-2 border-t border-[#F2F5F9] space-y-3 animate-in fade-in">
                <div>
                  <label className="block text-xs font-bold text-[#263445] mb-1">
                    Full Name <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ramesh Shrestha"
                    className="w-full px-3 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-sm text-[#263445] outline-none focus:border-[#073B70]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#263445] mb-1.5">
                    Account Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPosterRole('person')}
                      className={`p-2.5 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        posterRole === 'person'
                          ? 'border-[#073B70] bg-blue-50/70 text-[#073B70] font-bold shadow-2xs'
                          : 'border-[#DDE3EA] bg-white text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <User className="w-4 h-4 text-[#073B70]" />
                      <span className="text-xs font-bold">Individual / Owner</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPosterRole('agency')}
                      className={`p-2.5 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        posterRole === 'agency'
                          ? 'border-[#FF7A00] bg-amber-50/70 text-[#FF7A00] font-bold shadow-2xs'
                          : 'border-[#DDE3EA] bg-white text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Building2 className="w-4 h-4 text-[#FF7A00]" />
                      <span className="text-xs font-bold">Agency / Broker</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white font-black text-sm shadow-sm transition disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? 'Verifying...' : (isExistingUser ? 'Log In' : 'Sign Up')}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('phone');
                setError(null);
              }}
              className="w-full text-center text-xs text-gray-500 hover:text-[#073B70] transition cursor-pointer"
            >
              ← Edit phone number
            </button>
          </form>
        )}

        {/* Invisible Firebase Recaptcha Container */}
        <div id="firebase-recaptcha-container"></div>

        {/* Security Assurance */}
        <div className="mt-4 pt-3 border-t border-[#F2F5F9] flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
          <ShieldCheck className="w-3.5 h-3.5 text-[#1E9E5A]" />
          <span>Secure SMS verification</span>
        </div>
      </div>
    </div>
  );
};
