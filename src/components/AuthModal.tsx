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
import { signInWithPopup, ConfirmationResult } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, sendOtp, verifyOtp, loginWithGoogleUser } = useAuth();
  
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

  // Google Sign-In state
  const [googleUser, setGoogleUser] = useState<{
    email: string;
    name: string;
    avatarUrl: string;
    googleId: string;
  } | null>(null);

  // Fast mock OTP delivery state (eliminates carrier SMS delay in Nepal)
  const [fastMockOtp, setFastMockOtp] = useState<string | null>(null);

  // Load remembered phone & reset states on modal open
  useEffect(() => {
    if (isAuthModalOpen) {
      setStep('phone');
      setError(null);
      setFastMockOtp(null);
      
      const savedPhone = localStorage.getItem('roomandjob_remembered_phone');
      const savedChoice = localStorage.getItem('roomandjob_remember_choice');
      
      if (savedChoice !== null) {
        setRememberNumber(savedChoice === 'true');
      }

      if (savedPhone) {
        if (savedPhone.startsWith('+977')) {
          setCountryCode('+977');
          setPhoneNumber(savedPhone.replace('+977', ''));
        } else if (savedPhone.startsWith('+91')) {
          setCountryCode('+91');
          setPhoneNumber(savedPhone.replace('+91', ''));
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
    } else {
      setGoogleUser(null);
    }
  }, [isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const fullPhone = `${countryCode}${phoneNumber.trim()}`;

  // 1. Google One-Click Sign-In
  const handleGoogleSignIn = async () => {
    setError(null);
    setIsLoading(true);
    try {
      if (!auth) throw new Error('Firebase Auth is not available.');
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;

      // Check backend if this Google user already has a verified phone
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: fbUser.email,
          name: fbUser.displayName,
          avatarUrl: fbUser.photoURL,
          googleId: fbUser.uid,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Google login verification failed');
      }

      if (!data.needsPhone && data.user) {
        // User already has an active verified phone bound! Auto login!
        loginWithGoogleUser(data.user);
        closeAuthModal();
        return;
      }

      // New Google User: Compulsory mobile number linking step
      setGoogleUser({
        email: fbUser.email || '',
        name: fbUser.displayName || '',
        avatarUrl: fbUser.photoURL || '',
        googleId: fbUser.uid || '',
      });
      if (fbUser.displayName) {
        setFullName(fbUser.displayName);
      }
      setStep('phone');
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(err.message || 'Google sign-in could not be completed.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Dispatch OTP (Fast Mock Mode to bypass carrier delay)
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

    // Call backend OTP generation
    const checkResult = await sendOtp(fullPhone);
    setIsLoading(false);

    if (checkResult.success) {
      setIsExistingUser(Boolean(checkResult.isExistingUser));
      if (checkResult.userName) {
        setExistingUserName(checkResult.userName);
      }
      if (checkResult.otpCode) {
        setFastMockOtp(checkResult.otpCode);
        setOtpCode(checkResult.otpCode); // Pre-fill for instant frictionless testing
      }
      setStep('otp');
    } else {
      setError(checkResult.error || 'Could not send verification code');
    }
  };

  // 3. Verify OTP & Finalize Registration
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (otpCode.length < 6) {
      setError('Please enter the 6-digit verification code');
      return;
    }

    setIsLoading(true);

    const result = await verifyOtp(
      fullPhone, 
      otpCode.trim(), 
      fullName.trim() || googleUser?.name || (isExistingUser ? existingUserName : undefined),
      posterRole,
      undefined,
      false,
      googleUser?.avatarUrl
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
            {step === 'phone' ? (googleUser ? 'Link Compulsory Mobile' : 'Login or Sign Up') : 'Verify Code'}
          </h2>
          <p className="text-xs text-gray-500 mt-1 max-w-xs">
            {step === 'phone'
              ? (googleUser ? 'Mobile number is required for verified landlord & seeker calls' : 'Continue with Google or your mobile number')
              : `Enter the 6-digit code sent to ${fullPhone}`}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#D93025] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: Phone Entry & Google Sign-In */}
        {step === 'phone' ? (
          <div className="space-y-4">
            
            {/* Google One-Click Sign-In */}
            {!googleUser ? (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-3 py-2.5 sm:py-3 px-4 rounded-xl border border-[#DDE3EA] hover:border-[#073B70] bg-white hover:bg-gray-50 text-xs sm:text-sm font-bold text-[#263445] transition shadow-2xs hover:shadow-xs active:scale-98 cursor-pointer disabled:opacity-50"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                    <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                  </svg>
                  <span>Continue with Google</span>
                </button>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-[#DDE3EA]"></div>
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">or with mobile number</span>
                  <div className="flex-1 h-px bg-[#DDE3EA]"></div>
                </div>
              </div>
            ) : (
              /* Google Connected Status Banner */
              <div className="p-3 rounded-2xl bg-blue-50/80 border border-blue-200/80 space-y-1.5 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    {googleUser.avatarUrl ? (
                      <img src={googleUser.avatarUrl} alt="" className="w-6 h-6 rounded-full border border-blue-300 shrink-0" />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-[#073B70] text-white text-[10px] font-bold flex items-center justify-center shrink-0">G</div>
                    )}
                    <span className="text-xs font-bold text-[#073B70] truncate">{googleUser.name || googleUser.email}</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full shrink-0">Google Linked ✓</span>
                </div>
                <p className="text-[11px] text-[#073B70] font-medium leading-snug">
                  * Mobile number is compulsory so landlords and seekers can contact you directly via phone &amp; WhatsApp.
                </p>
              </div>
            )}

            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-[#263445]">
                    Compulsory Mobile Number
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
                    <option value="+91">🇮🇳 +91</option>
                    <option value="+82">🇰🇷 +82</option>
                    <option value="+81">🇯🇵 +81</option>
                  </select>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="98XXXXXXXX"
                    autoFocus
                    required
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#263445] bg-transparent outline-none tracking-wide"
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
                <span>{isLoading ? 'Sending Code...' : (googleUser ? 'Verify & Link Phone' : 'Continue')}</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </form>
          </div>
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

            {/* Fast Mock OTP Banner (Tap to Auto-fill) */}
            {fastMockOtp && (
              <div 
                onClick={() => setOtpCode(fastMockOtp)}
                className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-center cursor-pointer hover:bg-emerald-100/80 transition shadow-2xs group"
                title="Tap to auto-fill code"
              >
                <div className="text-[11px] font-bold text-emerald-800 flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Instant Verification Code:</span>
                  <span className="font-mono text-sm tracking-wider font-black text-emerald-900 group-hover:underline">{fastMockOtp}</span>
                </div>
                <span className="text-[10px] text-emerald-600 font-medium block mt-0.5">
                  (Tap to auto-fill • Instant fast onboarding)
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

                {/* Account Type: Individual or Agency */}
                <div>
                  <label className="block text-xs font-bold text-[#263445] mb-1.5">
                    Account Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPosterRole('person')}
                      className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        posterRole === 'person'
                          ? 'border-[#073B70] bg-[#073B70]/5 text-[#073B70] ring-1 ring-[#073B70]'
                          : 'border-[#DDE3EA] bg-[#F2F5F9] text-gray-600 hover:border-gray-400'
                      }`}
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Individual [P]</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPosterRole('agency')}
                      className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        posterRole === 'agency'
                          ? 'border-[#073B70] bg-[#073B70]/5 text-[#073B70] ring-1 ring-[#073B70]'
                          : 'border-[#DDE3EA] bg-[#F2F5F9] text-gray-600 hover:border-gray-400'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Agency [A]</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Verification Code */}
            <button
              type="submit"
              disabled={isLoading || otpCode.length < 6}
              className="w-full py-2.5 sm:py-3 rounded-xl bg-[#073B70] hover:bg-[#062d56] text-white text-sm font-black shadow-sm transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isLoading ? 'Verifying...' : 'Verify & Continue'}</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>

            {/* Back to Phone Input */}
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep('phone');
                  setOtpCode('');
                  setError(null);
                }}
                className="text-xs text-gray-500 hover:text-[#073B70] font-semibold underline"
              >
                Change Phone Number
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
