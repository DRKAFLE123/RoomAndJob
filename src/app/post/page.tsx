'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/Navbar';
import { RoleSetupModal } from '@/components/RoleSetupModal';
import { PostTypeModal } from '@/components/PostTypeModal';
import { generatePosterImage } from '@/lib/generatePosterImage';
import { STARTER_AREAS, CITIES_CONFIG } from '@/data/starterAreas';
import { 
  Home, 
  Briefcase, 
  MapPin, 
  Coins, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Upload, 
  ShieldCheck, 
  Info, 
  AlertTriangle,
  Building,
  Calendar,
  Lock,
  Plus,
  Trash2,
  Star,
  Camera,
  FileText,
  MessageSquare,
  Save,
  Bold,
  List,
  ListOrdered,
  Video,
  ExternalLink,
  Sparkles,
  Loader2,
  Cloud
} from 'lucide-react';

const THOUGHT_CATEGORIES = [
  'Seeker Looking',
  'Area Question',
  'Rental Advice',
  'Scam Alert',
  'Community Discussion',
];

import { getJobCategoriesForCountry, WORKPLACE_TYPES } from '@/data/jobCategories';
import { getVideoPlatformInfo } from '@/lib/videoUtils';

const ROOM_CATEGORIES = [
  'Single Room',
  '1BHK Flat',
  '2BHK Flat',
  '3BHK Flat',
  'Apartment',
  'Shutter',
  'Hostel/PG Bed',
  'Shared Room',
];

const ROOM_FACILITIES = [
  '24h Water',
  'Water Included',
  'Wi-Fi',
  'Parking (Bike)',
  'Parking (Car)',
  'Attached Bathroom',
  'Kitchen Room',
  'Balcony',
  'Furnished',
  'Hot Water / Geyser',
  'Lift',
  'Rooftop Access',
  'Pets Allowed',
];

function PostPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryType = searchParams.get('type');
  const { user, openAuthModal, updateUser } = useAuth();

  const [step, setStep] = useState<number>(1);
  const [postType, setPostType] = useState<'ROOM' | 'JOB' | 'THOUGHT' | null>(null);
  const [thoughtContent, setThoughtContent] = useState<string>('');
  const [showRoleSetupModal, setShowRoleSetupModal] = useState<boolean>(false);
  const [isPostTypeModalOpen, setIsPostTypeModalOpen] = useState<boolean>(false);
  const [posterRoleType, setPosterRoleType] = useState<'person' | 'agency'>(
    user?.posterRole || (user?.role === 'AGENCY' ? 'agency' : 'person')
  );

  const [draftToast, setDraftToast] = useState<string | null>(null);

  // Sync initial type from query params (e.g. /post?type=room, /post?type=job, /post?type=thought)
  useEffect(() => {
    if (queryType) {
      const lower = queryType.toLowerCase();
      if (lower === 'room') {
        setPostType('ROOM');
      } else if (lower === 'job') {
        setPostType('JOB');
      } else if (lower === 'thought') {
        setPostType('THOUGHT');
        setCategory('Community Thought');
      }
    } else if (!postType) {
      setIsPostTypeModalOpen(true);
    }
  }, [queryType]);

  const handleSaveDraft = () => {
    try {
      const draftData = {
        postType,
        category,
        title,
        thoughtContent,
        price,
        deposit,
        commissionPercent,
        selectedArea,
        city,
        currentCountry,
        landmark,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem('roomandjob_post_draft', JSON.stringify(draftData));
      setDraftToast('Draft saved successfully! You can resume anytime.');
      setTimeout(() => setDraftToast(null), 3500);
    } catch {
      setDraftToast('Unable to save draft.');
      setTimeout(() => setDraftToast(null), 3000);
    }
  };

  // One-time role assignment check: if user hasn't set role yet, ask once
  useEffect(() => {
    if (user) {
      if (user.posterRole) {
        setPosterRoleType(user.posterRole);
        setShowRoleSetupModal(false);
      } else {
        setShowRoleSetupModal(true);
      }
    }
  }, [user]);

  const handleRoleAssigned = (role: 'person' | 'agency') => {
    setPosterRoleType(role);
    updateUser({ posterRole: role });
    setShowRoleSetupModal(false);
  };
  
  // Form fields (Default empty so no option is pre-selected)
  const [category, setCategory] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [price, setPrice] = useState<string>('20000');
  const [deposit, setDeposit] = useState<string>('');
  const [commissionPercent, setCommissionPercent] = useState<number>(10);
  
  // Country & Location (Strictly scoped by top nav selection)
  const [currentCountry, setCurrentCountry] = useState<'Nepal' | 'South Korea' | 'Japan'>('Nepal');
  const [city, setCity] = useState<string>('Kathmandu');
  const [areaInput, setAreaInput] = useState<string>('');
  const [selectedArea, setSelectedArea] = useState<string>('Baneshwor');
  const [landmark, setLandmark] = useState<string>('');

  // Sync country with localStorage if user previously selected in Navbar
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('roomandjob_country') as 'Nepal' | 'South Korea' | 'Japan';
      if (saved && (saved === 'Nepal' || saved === 'South Korea' || saved === 'Japan')) {
        setCurrentCountry(saved);
        if (saved === 'South Korea') {
          setCity('Seoul');
          setSelectedArea('Sinrim-dong');
        } else if (saved === 'Japan') {
          setCity('Tokyo');
          setSelectedArea('Shin-Okubo');
        } else {
          setCity('Kathmandu');
          setSelectedArea('Baneshwor');
        }
      }
    }
  }, []);

  const handleCountryChange = (c: string) => {
    const countryName = (c === 'South Korea' || c === 'Japan' || c === 'Nepal') ? c : 'Nepal';
    setCurrentCountry(countryName);
    if (typeof window !== 'undefined') {
      localStorage.setItem('roomandjob_country', countryName);
    }
    if (countryName === 'South Korea') {
      setCity('Seoul');
      setSelectedArea('Sinrim-dong');
    } else if (countryName === 'Japan') {
      setCity('Tokyo');
      setSelectedArea('Shin-Okubo');
    } else {
      setCity('Kathmandu');
      setSelectedArea('Baneshwor');
    }
    setAreaInput('');
  };

  const availableCitiesForCountry = useMemo(() => {
    return CITIES_CONFIG.filter((c) => c.country === currentCountry);
  }, [currentCountry]);
  
  // Room specifics
  const [whoCanRent, setWhoCanRent] = useState<string>('Anyone');
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([
    '24h Water',
    'Wi-Fi',
    'Attached Bathroom',
  ]);
  
  // Job specifics
  const [jobType, setJobType] = useState<string>('Part-time');
  const [workplaceType, setWorkplaceType] = useState<string>('Home / Private Residence');
  const [vacancies, setVacancies] = useState<string>('1');
  const [workingHours, setWorkingHours] = useState<string>('4 hours/day');
  const [requirements, setRequirements] = useState<string>('');
  const [videoUrl, setVideoUrl] = useState<string>('');

  // Ref & formatting state for requirements textarea
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const [selectedText, setSelectedText] = useState<string>('');

  const applyBold = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const val = el.value;

    if (start === end) {
      const insert = '**Bold Requirement**';
      el.setRangeText(insert, start, end, 'select');
      setRequirements(el.value);
      el.focus();
    } else {
      const selected = val.substring(start, end);
      if (selected.startsWith('**') && selected.endsWith('**')) {
        const unwrapped = selected.slice(2, -2);
        el.setRangeText(unwrapped, start, end, 'select');
      } else {
        const wrapped = `**${selected}**`;
        el.setRangeText(wrapped, start, end, 'select');
      }
      setRequirements(el.value);
      el.focus();
    }
  };

  const applyBulletList = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const val = el.value;

    if (start === end) {
      const prefix = val.length === 0 || val.endsWith('\n') ? '• ' : '\n• ';
      el.setRangeText(prefix, start, end, 'end');
      setRequirements(el.value);
      el.focus();
    } else {
      const selected = val.substring(start, end);
      const lines = selected.split('\n');
      const allBulleted = lines.every((l) => l.trimStart().startsWith('• '));
      const newLines = allBulleted
        ? lines.map((l) => l.replace(/^\s*•\s*/, ''))
        : lines.map((l) => (l.trim().length > 0 && !l.trimStart().startsWith('• ') ? `• ${l}` : l));
      const formatted = newLines.join('\n');
      el.setRangeText(formatted, start, end, 'select');
      setRequirements(el.value);
      el.focus();
    }
  };

  const applyNumberedList = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const val = el.value;

    if (start === end) {
      const prefix = val.length === 0 || val.endsWith('\n') ? '1. ' : '\n1. ';
      el.setRangeText(prefix, start, end, 'end');
      setRequirements(el.value);
      el.focus();
    } else {
      const selected = val.substring(start, end);
      const lines = selected.split('\n');
      const formatted = lines.map((l, i) => `${i + 1}. ${l.replace(/^\s*(\d+\.|•)\s*/, '')}`).join('\n');
      el.setRangeText(formatted, start, end, 'select');
      setRequirements(el.value);
      el.focus();
    }
  };

  const insertPreset = (text: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const val = el.value;
    const prefix = val.length > 0 && !val.endsWith('\n') ? '\n' : '';
    el.setRangeText(`${prefix}${text}\n`, start, end, 'end');
    setRequirements(el.value);
    el.focus();
  };

  const handleTextSelect = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    if (start !== end) {
      setSelectedText(el.value.substring(start, end));
    } else {
      setSelectedText('');
    }
  };

  // Media & Remarks
  const [images, setImages] = useState<string[]>([]);
  const [remarks, setRemarks] = useState<string>('');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingPhoto(true);
    const fileList = Array.from(files);

    for (const file of fileList) {
      try {
        const base64 = await readFileAsBase64(file);
        // Instant visual feedback: add preview immediately
        setImages((prev) => [...prev, base64]);

        // Upload to Cloudinary API
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64, folder: 'roomandjob_listings' }),
        });
        const data = await res.json();
        if (data.url) {
          // Replace base64 preview with permanent Cloudinary CDN URL
          setImages((prev) => {
            const copy = [...prev];
            const idx = copy.indexOf(base64);
            if (idx !== -1) copy[idx] = data.url;
            return copy;
          });
        }
      } catch (err) {
        console.warn('Cloudinary upload notice: keeping local preview fallback', err);
      }
    }
    setIsUploadingPhoto(false);
    e.target.value = '';
  };

  const handleSingleJobFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingPhoto(true);
    try {
      const base64 = await readFileAsBase64(file);
      setImages([base64]);

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64, folder: 'roomandjob_jobs' }),
      });
      const data = await res.json();
      if (data.url) {
        setImages([data.url]);
      }
    } catch (err) {
      console.warn('Cloudinary job upload notice: keeping local preview fallback', err);
    }
    setIsUploadingPhoto(false);
    e.target.value = '';
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMakeCover = (index: number) => {
    if (index === 0) return;
    setImages((prev) => {
      const updated = [...prev];
      const [selected] = updated.splice(index, 1);
      return [selected, ...updated];
    });
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successPostId, setSuccessPostId] = useState<string | null>(null);

  // Commission Caps by plan:
  // Free: up to 15%
  // Pro: up to 25%
  // Business: up to 30%
  const userPlan = user?.plan || 'FREE';
  const maxCommissionCap = userPlan === 'BUSINESS' ? 30 : userPlan === 'PRO' ? 25 : 15;

  // Auto-suggest title when category or area changes
  const suggestedTitle = useMemo(() => {
    if (!postType || !category) return '';
    if (postType === 'ROOM') {
      return `${category} for Rent in ${selectedArea || city}`;
    } else if (postType === 'JOB') {
      return `${category} Opening in ${selectedArea || city} (${jobType})`;
    } else {
      return `${category} in ${selectedArea || city}`;
    }
  }, [postType, category, selectedArea, city, jobType]);

  const isStep1Valid = Boolean(postType && category && category.trim() !== '');

  // Filter area suggestions strictly by current country and selected city
  const filteredAreaSuggestions = useMemo(() => {
    const areasInCity = STARTER_AREAS.filter(
      (a) => a.country === currentCountry && a.city.toLowerCase() === city.toLowerCase()
    );
    if (!areaInput || areaInput.length < 1) {
      return areasInCity.slice(0, 24);
    }
    const q = areaInput.toLowerCase();
    return areasInCity.filter(
      (a) =>
        a.nameEn.toLowerCase().includes(q) ||
        (a.nameNe && a.nameNe.includes(q)) ||
        (a.aliases && a.aliases.toLowerCase().includes(q))
    ).slice(0, 30);
  }, [areaInput, city, currentCountry]);

  const numPrice = Number(price) || 0;
  const calculatedCommission = Math.round((numPrice * commissionPercent) / 100);

  const toggleFacility = (item: string) => {
    if (selectedFacilities.includes(item)) {
      setSelectedFacilities(selectedFacilities.filter((f) => f !== item));
    } else {
      setSelectedFacilities([...selectedFacilities, item]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal();
      return;
    }

    if (!postType || !category) {
      setError('Please select what you are sharing (Room, Job, or Community Thought) and pick a specific category.');
      setStep(1);
      return;
    }

    if (!selectedArea) {
      setError('Please select an Area from the list.');
      setStep(3);
      return;
    }

    let finalImages = [...images];
    let isAutoGenerated = false;

    if (postType === 'ROOM') {
      if (finalImages.length === 0) {
        // Without photos: Remarks / Extra Notes are COMPULSORY
        if (!remarks.trim() || remarks.trim().length < 15) {
          setError('Because you haven\'t uploaded photos, you must write at least 15 characters of remarks or notes describing your space.');
          return;
        }

        // Generate high-contrast branded card poster with remarks
        const posterUri = generatePosterImage({
          category,
          title: title || suggestedTitle,
          price: numPrice,
          pricePeriod: 'month',
          location: `${selectedArea}, ${city}`,
          remarks: remarks.trim(),
          posterName: user.name || 'Verified Poster',
          posterType: posterRoleType,
        });

        finalImages = [posterUri];
        isAutoGenerated = true;
      }
    }

    if (postType === 'JOB' && finalImages.length === 0 && !requirements.trim()) {
      setError('Please either upload 1 photo/flyer or type the job requirements.');
      return;
    }

    if (postType === 'THOUGHT') {
      if (!thoughtContent.trim() || thoughtContent.trim().length < 10) {
        setError('Please write at least 10 characters in the text box describing your thought or question.');
        return;
      }
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const finalTitle = postType === 'THOUGHT'
        ? (title.trim() || (thoughtContent.length > 50 ? thoughtContent.slice(0, 50) + '...' : thoughtContent))
        : (title || suggestedTitle);

      const finalCategory = postType === 'THOUGHT' ? 'Community Thought' : category;

      const payload = {
        type: postType.toLowerCase(),
        category: finalCategory,
        title: finalTitle,
        description: thoughtContent || description,
        thoughtContent: postType === 'THOUGHT' ? thoughtContent : undefined,
        thoughtCategory: postType === 'THOUGHT' ? 'Community Thought' : undefined,
        price: postType === 'THOUGHT' ? 0 : numPrice,
        deposit: postType === 'THOUGHT' ? undefined : (deposit ? Number(deposit) : undefined),
        commissionPercent: postType === 'THOUGHT' ? 0 : commissionPercent,
        country: currentCountry,
        district: city,
        municipality: city,
        area: selectedArea,
        landmark,
        posterType: posterRoleType,
        facilities: postType === 'ROOM' ? selectedFacilities : undefined,
        whoCanRent: postType === 'ROOM' ? whoCanRent : undefined,
        jobType: postType === 'JOB' ? jobType : undefined,
        workplaceType: postType === 'JOB' ? workplaceType : undefined,
        vacancies: postType === 'JOB' ? Number(vacancies) : undefined,
        workingHours: postType === 'JOB' ? workingHours : undefined,
        requirements: postType === 'JOB' ? requirements : undefined,
        videoUrl: postType === 'ROOM' && videoUrl.trim() ? videoUrl.trim() : undefined,
        videoPlatform: postType === 'ROOM' && videoUrl.trim() ? getVideoPlatformInfo(videoUrl).platform : undefined,
        remarks: remarks.trim() || undefined,
        hasAutoGeneratedPoster: isAutoGenerated,
        images: finalImages,
      };

      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit post');
      }

      setSuccessPostId(data.post?.id || 'new');
      setStep(5); // Success step
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F5F9]">
      <Navbar
        currentCountry={currentCountry}
        onSelectCountry={handleCountryChange}
        activeTab="all"
        onSelectTab={() => {}}
        hideBottomNav={true}
      />

      <main className="flex-1 max-w-3xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-8 pb-24 md:pb-8">
        
        {/* DRAFT NOTIFICATION TOAST */}
        {draftToast && (
          <div className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#1E9E5A] flex items-center gap-2 animate-in fade-in">
            <Check className="w-4 h-4 shrink-0" />
            <span>{draftToast}</span>
          </div>
        )}

        {/* UNIFIED TOP ACTION BAR */}
        <div className="mb-4 sm:mb-6 flex items-center justify-between gap-2 bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl p-2 sm:p-2.5 shadow-xs">
          <Link
            href="/"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-[#F2F5F9] text-xs font-bold text-gray-600 transition"
          >
            <ArrowLeft className="w-4 h-4 text-gray-500" />
            <span className="hidden sm:inline">Back to Feed</span>
            <span className="sm:hidden">Back</span>
          </Link>

          {/* Active Post Type with Switch button */}
          <div className="flex items-center gap-2 bg-[#F8FAFC] border border-[#DDE3EA] rounded-full px-3 py-1">
            {postType === 'ROOM' && (
              <span className="flex items-center gap-1.5 text-xs font-black text-[#073B70]">
                <Home className="w-3.5 h-3.5 text-[#073B70]" />
                <span>Room / Flat</span>
              </span>
            )}
            {postType === 'JOB' && (
              <span className="flex items-center gap-1.5 text-xs font-black text-[#FF8500]">
                <Briefcase className="w-3.5 h-3.5 text-[#FF8500]" />
                <span>Job Opening</span>
              </span>
            )}
            {postType === 'THOUGHT' && (
              <span className="flex items-center gap-1.5 text-xs font-black text-[#1E9E5A]">
                <MessageSquare className="w-3.5 h-3.5 text-[#1E9E5A]" />
                <span>Community Thought</span>
              </span>
            )}
            {!postType && (
              <span className="text-xs font-bold text-gray-500">
                Choose Type
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsPostTypeModalOpen(true)}
              className="text-[11px] font-bold text-blue-700 hover:text-blue-900 underline ml-0.5 cursor-pointer"
            >
              Switch
            </button>
          </div>

          {/* Save Draft */}
          <button
            type="button"
            onClick={handleSaveDraft}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#DDE3EA] bg-white hover:bg-gray-50 text-xs font-bold text-gray-700 shadow-2xs cursor-pointer transition active:scale-98"
            title="Save draft progress in browser"
          >
            <Save className="w-3.5 h-3.5 text-gray-500" />
            <span className="hidden sm:inline">Save Draft</span>
            <span className="sm:hidden">Draft</span>
          </button>
        </div>

        {/* STREAMLINED THOUGHT COMPOSER (WHEN postType === 'THOUGHT' && step < 5) */}
        {postType === 'THOUGHT' && step < 5 ? (
          <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in duration-200">
            {/* Thought Header */}
            <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#1E9E5A]/10 text-[#1E9E5A] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1E9E5A]">
                      Community Chautari
                    </span>
                    <span className="text-[10px] font-bold text-[#1E9E5A] bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded-md">
                      100% Free
                    </span>
                  </div>
                  <h1 className="text-base sm:text-xl font-black text-[#073B70]">
                    Share a Community Thought / Question
                  </h1>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Ask local questions, warn about scams, or pitch what you are seeking. No service charge.
                  </p>
                </div>
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-[#D93025] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Thought Composer Card */}
            <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-xs space-y-5">
              
              {/* Poster Identity */}
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1.5">
                  Posting Identity (Assigned Role)
                </label>
                <div className="p-3 bg-[#F8FAFC] border border-[#DDE3EA] rounded-2xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-7 h-7 rounded-full font-black text-xs flex items-center justify-center shrink-0 ${
                      posterRoleType === 'agency'
                        ? 'bg-blue-100 text-[#073B70] border border-blue-200'
                        : 'bg-gray-100 text-gray-800 border border-gray-300'
                    }`}>
                      {posterRoleType === 'agency' ? 'A' : 'P'}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-[#263445]">
                          {user?.name || user?.phone || 'Verified Community Member'}
                        </span>
                        <span className="text-[10px] font-bold text-[#1E9E5A] bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded-md">
                          {posterRoleType === 'agency' ? 'Agency [A]' : 'Person [P]'}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-500 block">
                        Direct peer interaction in Community Chautari
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Headline / Question Input */}
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1.5">
                  Thought Topic / Question Headline <span className="text-gray-400 font-normal">(Optional short title)</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Water shortage in Shankhamul? / CSIT student seeking single room in Kirtipur"
                  className="w-full px-4 py-3 rounded-2xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-xs sm:text-sm font-semibold text-[#263445] outline-none"
                />
              </div>

              {/* Free Text Box (Core Component) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#263445] flex items-center gap-1.5">
                    <span>What&apos;s on your mind? (Free Text Box)</span>
                    <span className="text-red-500">*</span>
                  </label>
                  <span className={`text-[10px] font-bold ${thoughtContent.trim().length < 10 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {thoughtContent.trim().length} chars {thoughtContent.trim().length < 10 ? '(min 10 required)' : '✓'}
                  </span>
                </div>
                <textarea
                  rows={6}
                  value={thoughtContent}
                  onChange={(e) => setThoughtContent(e.target.value)}
                  placeholder="Write your thought, public question, scam alert, rental advice, or inquiry freely here... You can ask about water supply, road conditions, landlord rules, advance deposit warnings, or introduce yourself as a seeker."
                  className="w-full p-4 rounded-2xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-xs sm:text-sm text-[#263445] font-medium outline-none leading-relaxed resize-y"
                />
              </div>

              {/* Location Picker (Area & City) */}
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1.5">
                  Location / Neighbourhood Tag <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <MapPin className="w-4 h-4 text-[#FF8500] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={areaInput}
                        onChange={(e) => {
                          setAreaInput(e.target.value);
                          if (e.target.value.trim()) {
                            setSelectedArea(e.target.value.trim());
                          }
                        }}
                        placeholder={`Search area in ${city} (e.g. Baneshwor, Kirtipur, Pulchowk)...`}
                        className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs sm:text-sm text-[#263445] outline-none"
                      />
                    </div>
                  </div>

                  {/* Quick Starter Area Pills */}
                  <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1 bg-slate-50/50 rounded-xl border border-dashed border-[#DDE3EA]">
                    {filteredAreaSuggestions.map((a) => (
                      <button
                        key={a.nameEn}
                        type="button"
                        onClick={() => {
                          setSelectedArea(a.nameEn);
                          setAreaInput(a.nameEn);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer flex items-center gap-1 ${
                          selectedArea === a.nameEn
                            ? 'bg-[#073B70] text-white border-[#073B70] shadow-2xs'
                            : 'bg-white text-gray-700 border-[#DDE3EA] hover:border-gray-400'
                        }`}
                      >
                        <span>{a.nameEn}</span>
                        {a.nameNe && <span className="text-[10px] opacity-70">({a.nameNe})</span>}
                      </button>
                    ))}
                  </div>

                  {selectedArea && (
                    <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl text-xs text-[#073B70] flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#1E9E5A]" />
                      <span>Tagging location: <strong>{selectedArea}</strong>, {city}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Photo Upload (Picture Support) */}
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1.5">
                  Attach Photos / Pictures <span className="text-gray-400 font-normal">(Optional, up to 4 images)</span>
                </label>
                
                {/* Uploaded Thumbnails Grid */}
                {images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                    {images.map((img, idx) => (
                      <div key={idx} className="relative aspect-video rounded-xl overflow-hidden border border-[#DDE3EA] group bg-gray-100">
                        <img src={img} alt={`Attached ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-1.5 right-1.5 p-1 bg-red-600 hover:bg-red-700 text-white rounded-lg transition cursor-pointer shadow-xs"
                          title="Remove photo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload Button */}
                {images.length < 4 && (
                  <label className="border-2 border-dashed border-[#DDE3EA] hover:border-[#073B70] rounded-2xl p-4 sm:p-5 flex items-center justify-center gap-3 cursor-pointer bg-[#F8FAFC] hover:bg-blue-50/40 transition">
                    <div className="w-9 h-9 rounded-full bg-blue-100 text-[#073B70] flex items-center justify-center shrink-0">
                      <Camera className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <span className="text-xs font-bold text-[#073B70] block">
                        Upload Pictures (Notice, room photo, flyer, screenshot)
                      </span>
                      <span className="text-[10px] text-gray-500">
                        Click or drag images here • JPG, PNG, WebP supported
                      </span>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Submit Action */}
              <div className="pt-3 border-t border-[#F2F5F9] flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs text-gray-500">
                  ⚡ Published instantly to the community feed with 0% service charge.
                </span>
                
                <button
                  type="submit"
                  disabled={isSubmitting || thoughtContent.trim().length < 10}
                  className={`w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-bold text-sm shadow-sm transition ${
                    thoughtContent.trim().length >= 10 && !isSubmitting
                      ? 'bg-[#1E9E5A] hover:bg-[#188048] text-white cursor-pointer shadow-emerald-700/20'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{isSubmitting ? 'Publishing...' : 'Publish Thought to Community'}</span>
                </button>
              </div>

            </div>
          </form>
        ) : (
          /* GUIDED STEPPER WIZARD FOR ROOM AND JOB */
          <>
            {/* Step Indicator Header */}
            <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs mb-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#FF8500]">
                    {postType === 'ROOM' ? 'Rental Property Listing' : 'Fast & Direct Hiring'}
                  </span>
                  <h1 className="text-lg sm:text-2xl font-black text-[#073B70]">
                    {postType === 'ROOM' ? 'List Room or Flat for Rent' : 'Post Job Vacancy & Hire'}
                  </h1>
                </div>
                
                {/* Live Commission Earner Callout */}
                <div className="bg-[#FF8500]/15 border border-[#FF8500]/40 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl text-right">
                  <span className="text-[9px] sm:text-[10px] text-gray-500 block uppercase font-bold">You will earn</span>
                  <span className="text-xs sm:text-sm font-black text-[#073B70]">
                    NPR {calculatedCommission.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Stepper Dots */}
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2 pt-2 border-t border-[#F2F5F9]">
                {[
                  { num: 1, label: 'Category' },
                  { num: 2, label: 'Price' },
                  { num: 3, label: 'Location' },
                  { num: 4, label: 'Details' },
                ].map((s) => (
                  <div 
                    key={s.num} 
                    className={`text-center py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition ${
                      step === s.num
                        ? 'bg-[#073B70] text-white'
                        : step > s.num
                        ? 'bg-emerald-50 text-[#1E9E5A]'
                        : 'bg-[#F2F5F9] text-gray-400'
                    }`}
                  >
                    <span>{s.num}. {s.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-[#D93025] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
                {error.includes('Upgrade') && (
                  <button 
                    onClick={() => alert('Pro plan upgrade modal: NPR 299/month for 20 posts and up to 25% commission!')}
                    className="px-3 py-1 bg-[#073B70] text-white rounded-lg font-bold"
                  >
                    Upgrade to Pro
                  </button>
                )}
              </div>
            )}

            {/* STEP 1: Choose Category */}
            {step === 1 && (
              <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-xs space-y-5 sm:space-y-6">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#263445]">
                    Step 1: Select {postType === 'ROOM' ? 'Property Category' : 'Job Category'}
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {postType === 'ROOM'
                      ? 'Choose what type of room, flat, or commercial space you are renting out.'
                      : 'Choose the job role or vacancy type you are hiring for.'}
                  </p>
                </div>

                {/* Assigned Posting Role (Locked to account, not asked repeatedly) */}
                <div>
                  <label className="block text-xs font-bold text-[#263445] mb-1.5">
                    Posting Identity (Assigned Role)
                  </label>
                  <div className="p-3 bg-[#F8FAFC] border border-[#DDE3EA] rounded-2xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-7 h-7 rounded-full font-black text-xs flex items-center justify-center shrink-0 ${
                        posterRoleType === 'agency'
                          ? 'bg-blue-100 text-[#073B70] border border-blue-200'
                          : 'bg-gray-100 text-gray-800 border border-gray-300'
                      }`}>
                        {posterRoleType === 'agency' ? 'A' : 'P'}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-xs text-[#263445]">
                            {posterRoleType === 'agency' ? 'Agency / Broker [A]' : 'Person / Individual [P]'}
                          </span>
                          <span className="text-[10px] font-bold text-[#1E9E5A] bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded-md">
                            ✓ Assigned Role
                          </span>
                        </div>
                        <span className="text-[10px] text-gray-500 block leading-tight mt-0.5">
                          {posterRoleType === 'agency'
                            ? 'Commercial broker / agency identity verified and assigned to your account.'
                            : 'Individual direct owner identity verified and assigned to your account.'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Specific Category Grid */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-[#263445]">
                      Specific Category <span className="text-red-500">*</span>
                    </label>
                    {category && (
                      <span className="text-[11px] font-bold text-[#1E9E5A] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                        Selected: {category}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(postType === 'JOB' ? getJobCategoriesForCountry(currentCountry) : ROOM_CATEGORIES).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setCategory(cat);
                          if (postType === 'JOB') {
                            if (cat.includes('Home Care') || cat.includes('Housekeeping')) {
                              setWorkplaceType('Home / Private Residence');
                            } else if (cat.includes('Office') || cat.includes('Accounting') || cat.includes('Tally') || cat.includes('IT')) {
                              setWorkplaceType('Corporate Office / Desk');
                            } else if (cat.includes('Kaigo') || cat.includes('Nursing Aide') || cat.includes('Elderly Care')) {
                              setWorkplaceType('Hospital / Clinic / Care Center');
                            } else if (cat.includes('Restaurant') || cat.includes('Cafe') || cat.includes('Food Service') || cat.includes('Barista')) {
                              setWorkplaceType('Restaurant / Cafe / Hotel');
                            } else if (cat.includes('Factory') || cat.includes('Manufacturing')) {
                              setWorkplaceType('Factory / Industrial Plant');
                            } else if (cat.includes('Agriculture') || cat.includes('Greenhouse') || cat.includes('Fisheries')) {
                              setWorkplaceType('Farm / Agriculture / Greenhouse');
                            } else if (cat.includes('Delivery') || cat.includes('Driver')) {
                              setWorkplaceType('Outdoor / Field / Delivery');
                            } else if (cat.includes('Logistics') || cat.includes('Sorting')) {
                              setWorkplaceType('Warehouse / Logistics Center');
                            } else if (cat.includes('Convenience') || cat.includes('Sales') || cat.includes('Showroom') || cat.includes('Mart')) {
                              setWorkplaceType('Retail Store / Mart / Showroom');
                            }
                          }
                        }}
                        className={`px-3 py-2.5 rounded-xl text-xs font-bold border text-left transition cursor-pointer flex items-center justify-between ${
                          category === cat
                            ? 'bg-[#073B70] text-white border-[#073B70] shadow-2xs'
                            : 'bg-[#F2F5F9] text-[#263445] border-[#DDE3EA] hover:border-gray-400 hover:bg-[#e9edf3]'
                        }`}
                      >
                        <span className="truncate">{cat}</span>
                        {category === cat && <span className="shrink-0 ml-1">✓</span>}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#F2F5F9]">
                  {!isStep1Valid ? (
                    <span className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl font-medium w-full sm:w-auto text-center sm:text-left">
                      ⚠️ Please select a specific category above
                    </span>
                  ) : (
                    <span className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl font-medium w-full sm:w-auto text-center sm:text-left">
                      ✓ Selected: <strong>{category}</strong>
                    </span>
                  )}
                  <div className="sm:ml-auto w-full sm:w-auto">
                    <button
                      type="button"
                      disabled={!isStep1Valid}
                      onClick={() => {
                        if (!isStep1Valid) return;
                        setStep(2);
                      }}
                      className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold shadow-sm transition ${
                        isStep1Valid
                          ? 'bg-[#073B70] hover:bg-[#052A50] text-white cursor-pointer'
                          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      <span>Continue to Price &amp; Service Charge</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

        {/* STEP 2: Price & Service Charge */}
        {step === 2 && (
          <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <h2 className="text-lg font-extrabold text-[#263445]">
              Step 2: Price and Service Charge
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Rent / Salary */}
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1.5">
                  {postType === 'ROOM' ? 'Monthly Rent (NPR)' : 'Monthly Salary (NPR)'}{' '}
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-xs text-gray-400">
                    NPR
                  </span>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="20000"
                    required
                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] font-bold text-[#073B70] text-base outline-none"
                  />
                </div>
              </div>

              {/* Deposit (Rooms only) */}
              {postType === 'ROOM' && (
                <div>
                  <label className="block text-xs font-bold text-[#263445] mb-1.5">
                    Advance / Deposit (NPR) <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="number"
                    value={deposit}
                    onChange={(e) => setDeposit(e.target.value)}
                    placeholder="e.g. 20000"
                    className="w-full px-4 py-3 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] font-semibold text-[#263445] text-sm outline-none"
                  />
                </div>
              )}
            </div>

            {/* SERVICE CHARGE SYSTEM (Core Value Prop) */}
            <div className="p-5 rounded-2xl bg-[#FF8500]/10 border border-[#FF8500]/30 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-black uppercase text-[#073B70] tracking-wide flex items-center gap-1.5">
                    <Coins className="w-4 h-4 text-[#FF8500]" />
                    Your Service Charge Rate
                  </span>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {commissionPercent === 0 
                      ? '0% Service Charge (Free Deal): No service charge is requested from seekers.' 
                      : 'Shown clearly to seekers. Paid directly to you by the seeker upon confirmed agreement.'}
                  </p>
                </div>
                <div className="text-right">
                  {commissionPercent === 0 ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-100 border border-emerald-300 text-xs font-black text-[#1E9E5A]">
                      <Check className="w-3.5 h-3.5 text-[#1E9E5A]" />
                      <span>0% Free Deal</span>
                    </span>
                  ) : (
                    <>
                      <span className="text-xl font-black text-[#073B70]">{commissionPercent}%</span>
                      <span className="text-xs text-gray-500 block">
                        = NPR {calculatedCommission.toLocaleString()}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Slider with Plan Cap constraint */}
              <input
                type="range"
                min="0"
                max={maxCommissionCap}
                step="1"
                value={commissionPercent}
                onChange={(e) => setCommissionPercent(Number(e.target.value))}
                className="w-full accent-[#FF8500] cursor-pointer"
              />

              <div className="flex items-center justify-between text-[11px] text-gray-500">
                <button
                  type="button"
                  onClick={() => setCommissionPercent(0)}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-bold transition cursor-pointer ${
                    commissionPercent === 0 
                      ? 'bg-emerald-600 text-white border-emerald-600' 
                      : 'bg-white text-gray-700 border-gray-300 hover:border-emerald-600'
                  }`}
                >
                  <span className="flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    <span>0% (No Service Charge)</span>
                  </span>
                </button>
                <span className="font-bold text-[#073B70]">
                  Max on {userPlan} plan: {maxCommissionCap}%
                </span>
              </div>

              {userPlan === 'FREE' && (
                <div className="pt-2 border-t border-[#FF8500]/20 flex items-center justify-between text-xs text-gray-600">
                  <span>Want to set up to <strong>30%</strong> service charge?</span>
                  <span className="font-bold text-[#073B70] underline cursor-pointer">
                    Upgrade to Business
                  </span>
                </div>
              )}
            </div>

            <div className="pt-4 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#DDE3EA] text-gray-600 font-bold text-xs"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-sm font-bold shadow-sm transition"
              >
                <span>Continue to Location</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Compulsory Area Picker & Landmark */}
        {step === 3 && (
          <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <h2 className="text-lg font-extrabold text-[#263445]">
              Step 3: Where is it located?
            </h2>

            {/* City Selector (Strictly Scoped by Top Nav Country) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-[#263445]">
                  City / District in {currentCountry} <span className="text-red-500">*</span>
                </label>
                <span className="text-[11px] text-gray-500 font-medium">
                  Country: <strong className="text-[#073B70]">{currentCountry}</strong>
                </span>
              </div>
              <select
                value={city}
                onChange={(e) => {
                  const newCity = e.target.value;
                  setCity(newCity);
                  const firstArea = STARTER_AREAS.find((a) => a.country === currentCountry && a.city === newCity);
                  setSelectedArea(firstArea ? firstArea.nameEn : '');
                  setAreaInput('');
                }}
                className="w-full px-4 py-3 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-sm font-bold text-[#073B70] outline-none cursor-pointer focus:border-[#073B70]"
              >
                {availableCitiesForCountry.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.labelEn} ({c.labelLocal})
                  </option>
                ))}
              </select>
            </div>

            {/* COMPULSORY AREA TYPE-AHEAD */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#263445]">
                Area Name (Compulsory) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={areaInput}
                  onChange={(e) => setAreaInput(e.target.value)}
                  placeholder={`Search area in ${city} (e.g. ${
                    city === 'Butwal'
                      ? 'Traffic Chowk, Golpark, Milanchowk'
                      : city === 'Dhangadhi'
                      ? 'Chauraha, Campus Chowk, Boradandi'
                      : city === 'Chitwan'
                      ? 'Narayangarh, Lions Chowk, Chaubiskothi'
                      : city === 'Pokhara'
                      ? 'Lakeside, Chipledhunga'
                      : city === 'Seoul'
                      ? 'Sinrim-dong, Guro-dong'
                      : city === 'Tokyo'
                      ? 'Shin-Okubo, Shinjuku'
                      : 'Baneshwor, Pulchowk, Kalanki'
                  })...`}
                  className="w-full px-4 py-3 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-sm font-semibold text-[#263445] outline-none"
                />
              </div>

              {/* Area Suggestions Pills */}
              <div className="flex flex-wrap gap-2 pt-1 max-h-40 overflow-y-auto p-1 bg-slate-50/50 rounded-xl border border-dashed border-[#DDE3EA]">
                {filteredAreaSuggestions.map((a) => (
                  <button
                    key={a.nameEn}
                    type="button"
                    onClick={() => {
                      setSelectedArea(a.nameEn);
                      setAreaInput(a.nameEn);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                      selectedArea === a.nameEn
                        ? 'bg-[#073B70] text-white border-[#073B70]'
                        : 'bg-white text-[#263445] border-[#DDE3EA] hover:border-[#073B70]'
                    }`}
                  >
                    <span>{a.nameEn}</span>
                    {a.nameNe && <span className="text-[10px] opacity-70 ml-1">({a.nameNe})</span>}
                  </button>
                ))}
              </div>

              {selectedArea && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-[#073B70] flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#1E9E5A]" />
                  <span>Selected Area: <strong>{selectedArea}</strong> ({city})</span>
                </div>
              )}
            </div>

            {/* Optional Landmark */}
            <div>
              <label className="block text-xs font-bold text-[#263445] mb-1.5">
                Nearby Landmark <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="e.g. Behind Apex College, 2 min walk from Main Road"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-sm text-[#263445] outline-none"
              />
            </div>

            <div className="pt-4 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(postType === 'THOUGHT' ? 1 : 2)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#DDE3EA] text-gray-600 font-bold text-xs cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!selectedArea) {
                    setError('Please select an Area from the list.');
                    return;
                  }
                  setError(null);
                  setStep(4);
                }}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-sm font-bold shadow-sm transition"
              >
                <span>Continue to Facilities</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Facilities, Details & Review */}
        {step === 4 && postType !== 'THOUGHT' && (
          <form onSubmit={handleSubmit} className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <h2 className="text-lg font-extrabold text-[#263445]">
              Step 4: Facilities &amp; Final Details
            </h2>

            {/* Title / Heading */}
            <div>
              <label className="block text-xs font-bold text-[#263445] mb-1.5">
                Listing Title <span className="text-gray-400 font-normal">(Auto-suggested)</span>
              </label>
              <input
                type="text"
                value={title || suggestedTitle}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-sm font-semibold text-[#263445] outline-none"
              />
            </div>

            {/* Photos & Requirements Section */}
            {postType === 'ROOM' ? (
              /* ROOM PHOTOS: Cover & Gallery */
              <div className="space-y-3 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <label className="block text-xs font-bold text-[#263445]">
                      Photos of the Space {images.length === 0 ? <span className="text-amber-600 font-semibold">(Optional if you write remarks below)</span> : <span className="text-emerald-600 font-semibold">({images.length} added)</span>}
                    </label>
                    <p className="text-[11px] text-gray-500">
                      The <strong>1st photo is your Cover Photo</strong> (shown on search cards). If you don&apos;t have photos right now, write detailed remarks below and we will automatically generate a branded card poster!
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#073B70] bg-blue-50 px-2.5 py-1 rounded-lg self-start sm:self-auto">
                    {images.length} photo{images.length !== 1 ? 's' : ''} added
                  </span>
                </div>

                {/* Photo Grid Preview */}
                {images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {images.map((imgSrc, idx) => (
                      <div 
                        key={idx} 
                        className={`relative rounded-2xl overflow-hidden border-2 group bg-gray-100 aspect-4/3 flex flex-col justify-between ${
                          idx === 0 ? 'border-[#FF8500] ring-2 ring-[#FF8500]/20' : 'border-[#DDE3EA]'
                        }`}
                      >
                        <img 
                          src={imgSrc} 
                          alt={`Photo ${idx + 1}`} 
                          className="w-full h-full object-cover"
                        />
                        
                        {/* Top Badge: Cover vs Gallery */}
                        <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none">
                          {idx === 0 ? (
                            <span className="inline-flex items-center gap-1 bg-[#FF8500] text-[#073B70] text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm">
                              <Star className="w-3 h-3 fill-current" /> Cover Photo
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                              Gallery #{idx + 1}
                            </span>
                          )}
                        </div>

                        {/* Hover action overlay */}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                          {idx !== 0 && (
                            <button
                              type="button"
                              onClick={() => handleMakeCover(idx)}
                              className="px-2 py-1 bg-[#FF8500] text-[#073B70] rounded-lg text-[10px] font-bold hover:scale-105 transition shadow-xs cursor-pointer"
                              title="Set as Main Cover Photo"
                            >
                              Set Cover
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="p-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition shadow-xs cursor-pointer"
                            title="Remove photo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* File Upload Box (Clean & Direct) */}
                <div className="pt-1 space-y-2">
                  {isUploadingPhoto && (
                    <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#073B70] font-bold animate-in fade-in">
                      <Loader2 className="w-4 h-4 animate-spin text-[#073B70]" />
                      <Cloud className="w-4 h-4 text-[#073B70]" />
                      <span>Uploading to Cloudinary CDN (optimizing WebP/AVIF)...</span>
                    </div>
                  )}
                  <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#073B70]/30 hover:border-[#073B70] rounded-2xl bg-[#073B70]/5 cursor-pointer transition text-center group">
                    <div className="w-10 h-10 rounded-full bg-white border border-[#073B70]/20 flex items-center justify-center text-[#073B70] mb-2 group-hover:scale-105 transition-transform shadow-2xs">
                      {isUploadingPhoto ? (
                        <Loader2 className="w-5 h-5 text-[#073B70] animate-spin" />
                      ) : (
                        <Upload className="w-5 h-5 text-[#073B70]" />
                      )}
                    </div>
                    <span className="text-sm font-bold text-[#073B70]">
                      {isUploadingPhoto ? 'Uploading to Cloudinary...' : 'Upload Photos from Phone / Computer'}
                    </span>
                    <span className="text-xs text-gray-500 mt-0.5">
                      Click to browse or drag &amp; drop photos (JPG, PNG, WebP)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={isUploadingPhoto}
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Owner's Remarks & Special Notes */}
                <div className={`p-4 rounded-2xl border transition-all ${
                  images.length === 0 
                    ? 'bg-amber-50/50 border-amber-300 ring-2 ring-amber-400/20' 
                    : 'bg-[#F2F5F9] border-[#DDE3EA]'
                }`}>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="text-xs font-bold text-[#263445] flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#073B70]" />
                      <span>Special Remarks &amp; Notes</span>
                      {images.length === 0 ? (
                        <span className="text-red-600 font-bold">* (Compulsory without photos)</span>
                      ) : (
                        <span className="text-gray-400 font-normal">(Optional)</span>
                      )}
                    </label>
                    <span className={`text-[10px] font-bold ${
                      images.length === 0 && remarks.trim().length < 15 ? 'text-amber-600' : 'text-emerald-600'
                    }`}>
                      {remarks.trim().length} chars {images.length === 0 && remarks.trim().length < 15 ? '(min 15 required)' : ''}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mb-2">
                    {images.length === 0
                      ? "Since you haven't uploaded photos, your remarks will be automatically generated onto a branded card poster for seekers! Describe floor, sunlight, water, gate closing rules, etc."
                      : "Any special terms, sunny balcony direction, floor level, gate timings, or house rules for seekers."}
                  </p>
                  <textarea
                    rows={3}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder={
                      images.length === 0
                        ? "e.g. 2nd floor, south-facing with all-day sunlight. 24/7 deep boring water, separate sub-meter for electricity, bike parking space available, main gate closes at 10 PM."
                        : "e.g. South facing balcony, 2nd floor flat, separate sub-meter, peaceful family residential house."
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DDE3EA] focus:border-[#073B70] text-xs sm:text-sm text-[#263445] font-medium outline-none resize-none leading-relaxed"
                  />
                </div>

                {/* Video Tour Link (TikTok, Facebook, YouTube, Reels) */}
                <div className="p-4 rounded-2xl bg-[#F2F5F9] border border-[#DDE3EA] space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#263445] flex items-center gap-1.5">
                      <Video className="w-4 h-4 text-[#FF8500]" />
                      <span>Property Video Walkthrough Link</span>
                      <span className="text-gray-400 font-normal">(Optional)</span>
                    </label>
                    <span className="text-[10px] text-gray-500 font-medium">TikTok • Facebook • YouTube</span>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    Paste your video link from TikTok, Facebook Reel, or YouTube. Seekers can tap to watch the full room walkthrough directly on your social page!
                  </p>
                  <div className="flex rounded-xl border border-[#DDE3EA] focus-within:border-[#073B70] overflow-hidden bg-white shadow-2xs">
                    <span className="px-3 py-2 text-xs font-bold text-gray-400 bg-gray-50 border-r border-[#DDE3EA] select-none flex items-center">
                      🔗
                    </span>
                    <input
                      type="url"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="Paste link: tiktok.com/@user/video/... or fb.watch/... or youtu.be/..."
                      className="w-full px-3 py-2.5 text-xs sm:text-sm text-[#263445] outline-none"
                    />
                  </div>
                  {videoUrl.trim() && (
                    <div className="pt-1 flex items-center justify-between animate-in fade-in">
                      {(() => {
                        const vInfo = getVideoPlatformInfo(videoUrl);
                        return (
                          <>
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${vInfo.borderClass} ${vInfo.bgClass} shadow-2xs`}>
                                {vInfo.badgeLabel}
                              </span>
                              <span className="text-[11px] text-emerald-600 font-bold">✓ Platform detected</span>
                            </div>
                            <a
                              href={videoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-bold text-[#073B70] underline hover:text-[#052A50] flex items-center gap-1"
                            >
                              <span>Test Link</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* JOB MEDIA & REQUIREMENTS: Compact Photo Upload + Expanded Requirements Box with Formatting */
              <div className="space-y-4 pt-2">
                <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-2xl text-xs text-[#073B70] flex items-center justify-between">
                  <span className="font-bold flex items-center gap-1.5">
                    <span>💡 Flexible Job Details:</span>
                    <span className="font-medium text-gray-600 hidden sm:inline">Upload optional 1 flyer/logo or type formatted job requirements below.</span>
                  </span>
                  <span className="text-[10px] font-bold bg-white text-[#073B70] px-2 py-0.5 rounded-full border border-blue-200">
                    Fast Post
                  </span>
                </div>

                {/* Option A: Upload 1 Photo (Compact, Space-Saving Row) */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#263445]">
                    Workplace Photo or Hiring Flyer <span className="text-gray-400 font-normal">(Optional, Max 1)</span>
                  </label>
                  {isUploadingPhoto && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#073B70] font-bold animate-in fade-in">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#073B70]" />
                      <Cloud className="w-3.5 h-3.5 text-[#073B70]" />
                      <span>Uploading flyer to Cloudinary CDN...</span>
                    </div>
                  )}
                  {images.length > 0 && images[0] ? (
                    <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-white border border-[#FF8500]/40 shadow-2xs">
                      <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-gray-200 bg-gray-100 shrink-0">
                        <img 
                          src={images[0]} 
                          alt="Job Flyer" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-bold text-[#073B70] block truncate">
                          Flyer / Photo Uploaded
                        </span>
                        <span className="text-[10px] text-gray-500 block truncate">
                          Will be displayed with your job post
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setImages([])}
                        className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-2xs cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  ) : (
                    <label className="flex items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-white hover:bg-blue-50/40 border border-dashed border-[#073B70]/30 hover:border-[#073B70] cursor-pointer transition group shadow-2xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-[#073B70]/10 text-[#073B70] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          {isUploadingPhoto ? (
                            <Loader2 className="w-4 h-4 text-[#073B70] animate-spin" />
                          ) : (
                            <Upload className="w-4 h-4 text-[#073B70]" />
                          )}
                        </div>
                        <div className="min-w-0 text-left">
                          <span className="text-xs font-bold text-[#073B70] block truncate">
                            {isUploadingPhoto ? 'Uploading to Cloudinary...' : 'Upload 1 Job Flyer / Company Logo (Optional)'}
                          </span>
                          <span className="text-[10px] text-gray-400 block truncate">
                            Takes minimal space • Tap to select flyer or photo
                          </span>
                        </div>
                      </div>
                      <span className="px-3 py-1.5 rounded-xl bg-[#073B70]/10 group-hover:bg-[#073B70] text-[#073B70] group-hover:text-white font-bold text-xs transition shrink-0 ml-2 shadow-2xs">
                        + Choose File
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isUploadingPhoto}
                        onChange={handleSingleJobFileUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* Option B: Type Job Requirements (Expanded Height + Rich Text Formatting Toolbar) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-[#263445]">
                      Job Requirements &amp; Qualifications <span className="text-red-500">*</span>
                    </label>
                    <span className="text-[11px] text-gray-400 font-medium">
                      Select text to format or use toolbar
                    </span>
                  </div>

                  {/* Formatting Toolbar Header */}
                  <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl p-2 shadow-2xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-gray-100 pb-2">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={applyBold}
                          className="px-2.5 py-1 rounded-lg border border-gray-200 hover:border-[#073B70] bg-[#F2F5F9] hover:bg-white text-xs font-black text-[#073B70] transition flex items-center gap-1 cursor-pointer"
                          title="Bold selected text (**bold**)"
                        >
                          <Bold className="w-3.5 h-3.5" />
                          <span>Bold</span>
                        </button>
                        <button
                          type="button"
                          onClick={applyBulletList}
                          className="px-2.5 py-1 rounded-lg border border-gray-200 hover:border-[#073B70] bg-[#F2F5F9] hover:bg-white text-xs font-bold text-[#073B70] transition flex items-center gap-1 cursor-pointer"
                          title="Add bullet point list (•)"
                        >
                          <List className="w-3.5 h-3.5" />
                          <span>• Bullet</span>
                        </button>
                        <button
                          type="button"
                          onClick={applyNumberedList}
                          className="px-2.5 py-1 rounded-lg border border-gray-200 hover:border-[#073B70] bg-[#F2F5F9] hover:bg-white text-xs font-bold text-[#073B70] transition flex items-center gap-1 cursor-pointer"
                          title="Add numbered list (1., 2.)"
                        >
                          <ListOrdered className="w-3.5 h-3.5" />
                          <span>1. Numbered</span>
                        </button>
                      </div>

                      {/* Quick Preset Chips */}
                      <div className="flex items-center gap-1 overflow-x-auto">
                        <button
                          type="button"
                          onClick={() => insertPreset('• Shift: 8:30 AM – 5:00 PM')}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 text-[#073B70] hover:bg-blue-100 border border-blue-200 transition whitespace-nowrap cursor-pointer"
                        >
                          + Shift Hours
                        </button>
                        <button
                          type="button"
                          onClick={() => insertPreset('• Minimum 1 year experience required')}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200 transition whitespace-nowrap cursor-pointer"
                        >
                          + Experience
                        </button>
                        <button
                          type="button"
                          onClick={() => insertPreset('• Salary: NPR 25,000 + Lunch provided')}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200 transition whitespace-nowrap cursor-pointer"
                        >
                          + Salary/Perks
                        </button>
                      </div>
                    </div>

                    {/* Floating Selection Action Pill */}
                    {selectedText && (
                      <div className="p-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl flex items-center justify-between text-xs animate-in fade-in">
                        <span className="text-[11px] font-bold text-[#073B70] truncate max-w-[200px]">
                          Selected: &ldquo;{selectedText}&rdquo;
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={applyBold}
                            className="px-2 py-0.5 bg-[#073B70] text-white rounded-lg text-[11px] font-bold hover:bg-[#052A50] transition shadow-2xs cursor-pointer"
                          >
                            Make Bold
                          </button>
                          <button
                            type="button"
                            onClick={applyBulletList}
                            className="px-2 py-0.5 bg-[#073B70] text-white rounded-lg text-[11px] font-bold hover:bg-[#052A50] transition shadow-2xs cursor-pointer"
                          >
                            Add • Bullet
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Generous Height Requirements Textarea */}
                    <textarea
                      ref={textareaRef}
                      rows={10}
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      onSelect={handleTextSelect}
                      onMouseUp={handleTextSelect}
                      onKeyUp={handleTextSelect}
                      placeholder="Write your job requirements, qualifications, and shift hours line by line...&#10;&#10;e.g.&#10;• Experience with espresso machine or hospitality&#10;• Good communication skills in Nepali and basic English&#10;• Punctual, customer-friendly, and trustworthy&#10;• Working shift: 7:30 AM to 1:30 PM (Morning shift)&#10;• Monthly salary: NPR 18,000 to 22,000 (Based on experience)"
                      className="w-full min-h-[250px] sm:min-h-[280px] p-3.5 bg-[#F8FAFC] border border-[#DDE3EA] focus:border-[#073B70] rounded-xl text-xs sm:text-sm text-[#263445] font-medium outline-none leading-relaxed"
                    />
                  </div>

                  <span className="text-[11px] text-gray-400 block">
                    Use <strong>Bold</strong> or bullet points (•) to highlight required skills, salary perks, and shift timings.
                  </span>
                </div>
              </div>
            )}

            {/* Room Facilities */}
            {postType === 'ROOM' ? (
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-2">
                  Available Facilities &amp; Amenities
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ROOM_FACILITIES.map((facility) => {
                    const isChecked = selectedFacilities.includes(facility);
                    return (
                      <button
                        key={facility}
                        type="button"
                        onClick={() => toggleFacility(facility)}
                        className={`p-2.5 rounded-xl text-xs font-semibold border flex items-center justify-between transition ${
                          isChecked
                            ? 'bg-blue-50 border-[#073B70] text-[#073B70]'
                            : 'bg-[#F2F5F9] border-[#DDE3EA] text-gray-600'
                        }`}
                      >
                        <span>{facility}</span>
                        {isChecked && <Check className="w-3.5 h-3.5 text-[#073B70]" />}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-bold text-[#263445] mb-1.5">
                    Who Can Rent?
                  </label>
                  <select
                    value={whoCanRent}
                    onChange={(e) => setWhoCanRent(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs font-semibold text-[#263445] outline-none"
                  >
                    <option value="Anyone">Anyone (Open to All)</option>
                    <option value="Family">Family Only</option>
                    <option value="Students">Students Only</option>
                    <option value="Working">Working Professionals</option>
                    <option value="Female / Girls Only">Female / Girls Only</option>
                    <option value="Male / Boys Only">Male / Boys Only</option>
                    <option value="Couple">Couple</option>
                  </select>
                </div>
              </div>
            ) : (
              /* Job details */
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#263445] mb-1.5">
                      Job Type
                    </label>
                    <select
                      value={jobType}
                      onChange={(e) => setJobType(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs font-bold"
                    >
                      <option value="Part-time">Part-time</option>
                      <option value="Full-time">Full-time</option>
                      <option value="Weekend">Weekend</option>
                      <option value="Remote">Remote</option>
                      <option value="Internship">Internship</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#263445] mb-1.5">
                      Working Hours
                    </label>
                    <input
                      type="text"
                      value={workingHours}
                      onChange={(e) => setWorkingHours(e.target.value)}
                      placeholder="e.g. 10 AM - 3 PM"
                      className="w-full px-3 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] text-xs"
                    />
                  </div>
                </div>

                {/* Workplace / Premises Type ("Where do they have to work?") */}
                <div className="space-y-2 pt-2 border-t border-[#F2F5F9]">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-[#263445]">
                      Workplace / Job Premises (Where do they have to work?) <span className="text-red-500">*</span>
                    </label>
                    <span className="text-[11px] font-bold text-[#073B70] bg-blue-50 px-2 py-0.5 rounded-md">
                      Selected: {workplaceType}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {WORKPLACE_TYPES.map((wp) => (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => setWorkplaceType(wp.label)}
                        className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2.5 cursor-pointer ${
                          workplaceType === wp.label
                            ? 'bg-[#073B70] text-white border-[#073B70] shadow-2xs'
                            : 'bg-[#F2F5F9] text-[#263445] border-[#DDE3EA] hover:border-gray-400 hover:bg-[#e9edf3]'
                        }`}
                      >
                        <span className="text-sm">📍</span>
                        <div className="min-w-0">
                          <span className="text-xs font-bold block truncate">{wp.label}</span>
                          <span className={`text-[10px] block truncate ${workplaceType === wp.label ? 'text-blue-200' : 'text-gray-500'}`}>
                            {wp.nepaliLabel}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Poster Info / Verification Callout */}
            <div className="p-4 rounded-2xl bg-[#F2F5F9] border border-[#DDE3EA] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#073B70] text-white flex items-center justify-center font-bold text-sm">
                  {user?.name ? user.name.charAt(0) : 'P'}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs text-[#263445]">
                      {user?.name || 'Logged-in Poster'}
                    </span>
                    {user?.isStudentVerified && (
                      <span className="text-[10px] font-bold text-[#1E9E5A] bg-emerald-50 px-1.5 py-0.5 rounded-md">
                        Student Verified
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-gray-500">
                    Phone: {user?.phone || 'OTP Verified on submit'}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-gray-500 block">
                  Direct Service Charge
                </span>
                <span className="text-sm font-black text-[#FF8500]">
                  NPR {calculatedCommission.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="pt-4 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#DDE3EA] text-gray-600 font-bold text-xs"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-8 py-3 rounded-xl bg-[#FF8500] hover:bg-[#e67700] text-[#073B70] text-sm font-black shadow-sm transition disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Publishing...' : 'Publish Listing'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
          </>
        )}

        {/* STEP 5: Success & Share */}
        {step === 5 && (
          <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-3xl p-8 shadow-xs text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-[#1E9E5A] rounded-full flex items-center justify-center mx-auto">
              <Check className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-[#073B70]">
              Listing Published Successfully!
            </h2>
            <p className="text-sm text-gray-600 max-w-md mx-auto">
              Your {postType === 'THOUGHT' ? 'community thought / discussion' : postType === 'ROOM' ? 'room' : 'job'} post in <strong>{selectedArea}, {city}</strong> is live! {postType === 'THOUGHT' ? 'Community members and seekers can now read and answer directly in public comments.' : `Seekers can contact you directly, and when the deal is confirmed you collect NPR ${calculatedCommission.toLocaleString()} directly from the seeker!`}
            </p>

            <div className="pt-4 flex flex-wrap justify-center gap-3">
              <Link
                href="/"
                className="px-6 py-2.5 rounded-xl bg-[#073B70] text-white font-bold text-xs hover:bg-[#052A50] transition"
              >
                View on Live Feed
              </Link>
              <button
                onClick={() => {
                  setStep(1);
                  setTitle('');
                  setDeposit('');
                }}
                className="px-6 py-2.5 rounded-xl border border-[#DDE3EA] text-[#263445] font-bold text-xs hover:bg-[#F2F5F9] transition"
              >
                Post Another Vacancy
              </button>
            </div>
          </div>
        )}

        {/* One-time Role Assignment Modal (Only shown for first-time posters without assigned role) */}
        <RoleSetupModal
          isOpen={showRoleSetupModal}
          userName={user?.name}
          onAssignRole={handleRoleAssigned}
        />

        {/* Post Type Selection Modal */}
        <PostTypeModal
          isOpen={isPostTypeModalOpen}
          onClose={() => setIsPostTypeModalOpen(false)}
          onSelectType={(type) => {
            const upper = type.toUpperCase() as 'ROOM' | 'JOB' | 'THOUGHT';
            setPostType(upper);
            setStep(1);
            if (upper === 'THOUGHT') {
              setCategory('Community Thought');
            } else {
              setCategory('');
            }
          }}
        />

      </main>
    </div>
  );
}

export default function PostPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#F2F5F9]">
        <div className="w-8 h-8 border-3 border-[#073B70] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <PostPageContent />
    </Suspense>
  );
}
