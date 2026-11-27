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
        <div className="flex flex-col items-center text-center mb-6">
          <Logo size="md" />
          <h2 className="text-xl font-black text-[#073B70] mt-3">
            {step === 'phone' ? 'Login or Sign Up' : (isExistingUser ? 'Welcome Back!' : 'Create Your Account')}
          </h2>
          <p className="text-xs text-gray-500 mt-1 max-w-xs leading-relaxed">
            {step === 'phone'
              ? 'Find verified rooms, apply to direct jobs, or post vacancies with zero hidden cuts.'
              : `Enter the 6-digit SMS verification code sent to ${fullPhone}`}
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
                  Phone Number (Nepal, Korea, Japan) <span className="text-red-500">*</span>
                </label>
                {typeof window !== 'undefined' && localStorage.getItem('roomandjob_remembered_phone') === fullPhone && phoneNumber && (
                  <span className="text-[10px] font-bold text-[#1E9E5A] bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Save className="w-2.5 h-2.5" />
                    <span>Remembered</span>
                  </span>
                )}
              </div>
              <div className="flex rounded-xl border border-[#DDE3EA] focus-within:border-[#073B70] overflow-hidden bg-[#F2F5F9] shadow-2xs">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="bg-transparent px-3 py-2.5 text-xs font-bold text-[#073B70] outline-none border-r border-[#DDE3EA] cursor-pointer"
                >
                  <option value="+977">🇳🇵 +977 (Nepal)</option>
                  <option value="+82">🇰🇷 +82 (Korea)</option>
                  <option value="+81">🇯🇵 +81 (Japan)</option>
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
              <span className="text-[11px] text-gray-400 mt-1 block">
                Standard SMS OTP verification. No password needed.
              </span>
            </div>

            {/* Remember Phone Number Checkbox */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="remember_phone"
                checked={rememberNumber}
                onChange={(e) => setRememberNumber(e.target.checked)}
                className="w-4 h-4 text-[#FF7A00] rounded-sm border-gray-300 focus:ring-[#FF7A00] cursor-pointer"
              />
              <label htmlFor="remember_phone" className="text-xs text-[#263445] font-semibold cursor-pointer select-none">
                Remember this phone number on this device
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white text-sm font-black shadow-sm transition disabled:opacity-50 cursor-pointer"
            >
              <span>{isLoading ? 'Checking Number...' : 'Continue with Phone Number'}</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
          </form>
        ) : (
          /* STEP 2: OTP Entry & Profile Registration/Login */
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            
            {/* Account Status Identification Badge */}
            {isExistingUser ? (
              <div className="p-3 bg-blue-50 border border-blue-200/80 rounded-2xl flex items-center gap-3 animate-in fade-in">
                <div className="w-9 h-9 rounded-full bg-[#073B70] text-white flex items-center justify-center font-bold text-xs shrink-0">
                  {existingUserName ? existingUserName.charAt(0) : 'U'}
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#073B70] block">
                    Existing Account Found
                  </span>
                  <span className="text-xs font-bold text-[#263445] truncate block">
                    Welcome back, {existingUserName || 'Poster'}!
                  </span>
                  <span className="text-[10px] text-gray-500 block">
                    Opening your same account, wallet, &amp; listings for {fullPhone}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-emerald-50 border border-emerald-200/80 rounded-2xl flex items-center gap-3 animate-in fade-in">
                <CheckCircle2 className="w-6 h-6 text-[#1E9E5A] shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#1E9E5A] block">
                    New Account Registration
                  </span>
                  <span className="text-xs font-bold text-[#263445] block">
                    Registering new profile for {fullPhone}
                  </span>
                  <span className="text-[10px] text-gray-500 block">
                    Choose role &amp; enter OTP to activate your account.
                  </span>
                </div>
              </div>
            )}

            {/* 6-Digit Verification Code */}
            <div>
              <label className="block text-xs font-bold text-[#263445] mb-1.5">
                6-Digit Verification Code <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456"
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

            {/* If New User Registration: Ask for Name and Account Type [P] vs [A] */}
            {!isExistingUser ? (
              <div className="pt-2 border-t border-[#F2F5F9] space-y-3 animate-in fade-in">
                <div>
                  <label className="block text-xs font-bold text-[#263445] mb-1">
                    Your Full Name <span className="text-gray-400 font-normal">(Optional)</span>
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
                    Account Classification <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPosterRole('person')}
                      className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2 cursor-pointer ${
                        posterRole === 'person'
                          ? 'border-[#073B70] bg-blue-50/60 text-[#073B70] font-bold shadow-2xs'
                          : 'border-[#DDE3EA] bg-white text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <User className="w-4 h-4 text-[#073B70] shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs block font-extrabold truncate">Person [P]</span>
                        <span className="text-[10px] text-gray-500 block truncate">Individual / Owner</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPosterRole('agency')}
                      className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2 cursor-pointer ${
                        posterRole === 'agency'
                          ? 'border-[#FF7A00] bg-amber-50/60 text-[#FF7A00] font-bold shadow-2xs'
                          : 'border-[#DDE3EA] bg-white text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Building2 className="w-4 h-4 text-[#FF7A00] shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs block font-extrabold truncate">Agency [A]</span>
                        <span className="text-[10px] text-gray-500 block truncate">Office / Business</span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* If Existing User: Optional display of profile name */
              <div className="text-xs text-gray-500 flex items-center justify-between px-1">
                <span>Account Name: <strong className="text-[#073B70]">{existingUserName || 'Registered User'}</strong></span>
                <span className="text-[10px] text-gray-400">Settings retained</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white font-black text-sm shadow-sm transition disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? 'Verifying...' : (isExistingUser ? 'Open My Account →' : 'Complete Registration →')}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('phone');
                setError(null);
              }}
              className="w-full text-center text-xs text-gray-500 hover:text-[#073B70] transition cursor-pointer"
            >
              ← Change phone number
            </button>
          </form>
        )}

        {/* Invisible Firebase Recaptcha Container */}
        <div id="firebase-recaptcha-container"></div>

        {/* Security Assurance */}
        <div className="mt-6 pt-4 border-t border-[#F2F5F9] flex items-center justify-center gap-2 text-[11px] text-gray-400">
          <ShieldCheck className="w-3.5 h-3.5 text-[#1E9E5A]" />
          <span>Verified Phone Login • Electronic Transactions Act Compliant</span>
        </div>
      </div>
    </div>
  );
};
