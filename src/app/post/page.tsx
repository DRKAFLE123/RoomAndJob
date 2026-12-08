'use client';

import React, { useState, useMemo, useEffect, useRef, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Navbar } from '@/components/Navbar';
import { RoleSetupModal } from '@/components/RoleSetupModal';
import { PostTypeModal } from '@/components/PostTypeModal';
import { optimizeMobileImageFile } from '@/lib/imageUtils';
import { getCoordsForLocation, resolveCountryAndCityFromCoords } from '@/lib/geoUtils';
import { buildSeoPath } from '@/utils/seoUrl';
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
  Loader2,
  Cloud,
  RotateCcw,
  LocateFixed,
  ChevronDown,
  ChevronUp,
  Award,
  GraduationCap
} from 'lucide-react';

const JOB_EXPERIENCE_OPTIONS = [
  'Fresher / No Experience',
  '0–1 Year',
  '1–2 Years',
  '2–5 Years',
  '5+ Years',
];

const JOB_QUALIFICATION_OPTIONS = [
  'Any / Skill-Based',
  'SEE / SLC',
  '+2 / High School',
  'Diploma / Vocational',
  "Bachelor's Degree",
  "Master's / Above",
];

const JOB_BENEFIT_OPTIONS = [
  'Weekly Off',
  'Paid Leave',
  'Festival Bonus',
  'Overtime Pay',
  'Health / Medical',
  'Training Provided',
  'Lunch / Tea',
  'Travel Allowance',
];

const THOUGHT_CATEGORIES = [
  'Seeker Looking',
  'Area Question',
  'Rental Advice',
  'Scam Alert',
  'Selling Furniture',
  'Selling Furnished Room',
  'Community Discussion',
];

import { getJobCategoriesForCountry, WORKPLACE_TYPES } from '@/data/jobCategories';
import { getRoomCategoriesForCountry } from '@/data/roomCategories';
import { getVideoPlatformInfo } from '@/lib/videoUtils';
import { clearFeedCache } from '@/lib/postMapper';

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
  const resumeParam = searchParams.get('resume') === '1';
  const { user, openAuthModal, updateUser, savePosterRole } = useAuth();

  const [step, setStep] = useState<number>(1);
  const [maxStepReached, setMaxStepReached] = useState<number>(1);
  const [postType, setPostType] = useState<'ROOM' | 'JOB' | 'THOUGHT' | null>(null);
  const [thoughtContent, setThoughtContent] = useState<string>('');
  const [showRoleSetupModal, setShowRoleSetupModal] = useState<boolean>(false);
  const [isPostTypeModalOpen, setIsPostTypeModalOpen] = useState<boolean>(false);
  const [posterRoleType, setPosterRoleType] = useState<'person' | 'agency'>(
    user?.posterRole || (user?.role === 'AGENCY' ? 'agency' : 'person')
  );

  const [draftToast, setDraftToast] = useState<string | null>(null);
  const [isDraftResumed, setIsDraftResumed] = useState<boolean>(false);
  const hasHydratedDraftRef = useRef<boolean>(false);
  const priceInputRef = useRef<HTMLInputElement | null>(null);

  const goToStep = useCallback((nextStep: number) => {
    setError(null);
    setStep(nextStep);
    if (nextStep < 5) {
      setMaxStepReached((prev) => Math.max(prev, nextStep));
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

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

  const handleRoleAssigned = async (role: 'person' | 'agency') => {
    setPosterRoleType(role);
    setShowRoleSetupModal(false);
    await savePosterRole(role);
  };
  
  // Form fields (Default empty so no option is pre-selected)
  const [category, setCategory] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [price, setPrice] = useState<string>('');
  const [deposit, setDeposit] = useState<string>('');
  const [commissionPercent, setCommissionPercent] = useState<number>(10);
  
  // Country & Location (Strictly scoped by top nav selection)
  const [currentCountry, setCurrentCountry] = useState<'Nepal' | 'India' | 'South Korea' | 'Japan'>('Nepal');
  const [city, setCity] = useState<string>('Kathmandu');
  const [areaInput, setAreaInput] = useState<string>('');
  const [selectedArea, setSelectedArea] = useState<string>('');
  const [landmark, setLandmark] = useState<string>('');
  const [pinnedCoords, setPinnedCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isPinningLocation, setIsPinningLocation] = useState<boolean>(false);

  // Currency symbol helper based on current country
  const currencySymbol = currentCountry === 'India' ? '₹' : currentCountry === 'South Korea' ? '₩' : currentCountry === 'Japan' ? '¥' : 'NPR';

  const handleCountryChange = (c: string) => {
    const countryName = (c === 'India' || c === 'South Korea' || c === 'Japan' || c === 'Nepal') ? c : 'Nepal';
    setCurrentCountry(countryName);
    if (typeof window !== 'undefined') {
      localStorage.setItem('roomandjob_country', countryName);
    }

    // Cleanly clear selected category if not applicable to new country
    if (category) {
      const roomCats = getRoomCategoriesForCountry(countryName);
      const jobCats = getJobCategoriesForCountry(countryName);
      if (postType === 'ROOM' && !roomCats.includes(category)) {
        setCategory('');
      } else if (postType === 'JOB' && !jobCats.includes(category)) {
        setCategory('');
      }
    }

    if (countryName === 'India') {
      setCity('Delhi NCR');
      setSelectedArea('Lajpat Nagar');
    } else if (countryName === 'South Korea') {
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
  const [jobType, setJobType] = useState<string>('');
  const [jobShift, setJobShift] = useState<string>('');
  const [jobPayMode, setJobPayMode] = useState<'full_time' | 'paid_intern' | 'unpaid_intern'>('full_time');
  const [jobInputMode, setJobInputMode] = useState<'requirements' | 'photo'>('requirements');
  const [workplaceType, setWorkplaceType] = useState<string>('Home / Private Residence');
  const [otherWorkplaceRemarks, setOtherWorkplaceRemarks] = useState<string>('');
  const [vacancies, setVacancies] = useState<string>('1');
  const [workingHours, setWorkingHours] = useState<string>('');
  const [deadline, setDeadline] = useState<string>('');
  const [is24Hours, setIs24Hours] = useState<boolean>(false);
  const [hasFoodAndShelter, setHasFoodAndShelter] = useState<boolean>(false);
  const [isSalaryNegotiable, setIsSalaryNegotiable] = useState<boolean>(false);
  const [jobExperience, setJobExperience] = useState<string>('');
  const [jobQualification, setJobQualification] = useState<string>('');
  const [showMoreJobDetails, setShowMoreJobDetails] = useState<boolean>(false);
  const [jobAboutRole, setJobAboutRole] = useState<string>('');
  const [jobResponsibilities, setJobResponsibilities] = useState<string>('');
  const [jobSkills, setJobSkills] = useState<string>('');
  const [jobBenefits, setJobBenefits] = useState<string[]>([]);
  const [jobBenefitsNote, setJobBenefitsNote] = useState<string>('');
  const [requirements, setRequirements] = useState<string>('');
  const [videoUrl, setVideoUrl] = useState<string>('');

  // Ref & formatting state for requirements textarea
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const [selectedText, setSelectedText] = useState<string>('');

  // Ref for auto-focusing Topic Title input when switching to Thought Chautari
  const topicTitleInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (postType === 'THOUGHT') {
      const timer = setTimeout(() => {
        topicTitleInputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [postType]);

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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingPhoto(true);
    const fileList = Array.from(files);

    for (const file of fileList) {
      try {
        const base64 = await optimizeMobileImageFile(file, 1400, 0.84);
        // Instant visual feedback: add normalized mobile photo preview immediately
        setImages((prev) => [...prev, base64]);

        // Upload to Cloudinary API
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image: base64,
            folder: postType === 'JOB' ? 'roomandjob_jobs' : 'roomandjob_listings',
          }),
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
  const submittingRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [successPostId, setSuccessPostId] = useState<string | null>(null);

  const persistDraftToStorage = useCallback(
    (payload: Record<string, any>) => {
      if (typeof window === 'undefined') return false;
      const storageKey = payload?.postType === 'THOUGHT' ? 'roomandjob_thought_draft' : 'roomandjob_post_draft';
      try {
        localStorage.setItem(storageKey, JSON.stringify(payload));
        return true;
      } catch {
        // Fallback if un-uploaded huge base64 images exceed localStorage quota: keep CDN URLs & smaller previews
        try {
          const compactImages = Array.isArray(payload.images)
            ? payload.images.filter((src: string) => typeof src === 'string' && (!src.startsWith('data:') || src.length < 150000))
            : [];
          localStorage.setItem(storageKey, JSON.stringify({ ...payload, images: compactImages }));
          return true;
        } catch {
          return false;
        }
      }
    },
    []
  );

  const buildDraftPayload = useCallback(() => {
    return {
      step,
      maxStepReached,
      postType,
      category,
      title,
      description,
      thoughtContent,
      price,
      deposit,
      commissionPercent,
      currentCountry,
      city,
      areaInput,
      selectedArea,
      landmark,
      whoCanRent,
      selectedFacilities,
      jobType,
      jobShift,
      jobPayMode,
      jobInputMode,
      workplaceType,
      otherWorkplaceRemarks,
      vacancies,
      workingHours,
      deadline,
      is24Hours,
      hasFoodAndShelter,
      isSalaryNegotiable,
      jobExperience,
      jobQualification,
      jobAboutRole,
      jobResponsibilities,
      jobSkills,
      jobBenefits,
      jobBenefitsNote,
      requirements,
      videoUrl,
      remarks,
      images,
      savedAt: new Date().toISOString(),
    };
  }, [
    step,
    maxStepReached,
    postType,
    category,
    title,
    description,
    thoughtContent,
    price,
    deposit,
    commissionPercent,
    currentCountry,
    city,
    areaInput,
    selectedArea,
    landmark,
    whoCanRent,
    selectedFacilities,
    jobType,
    jobShift,
    jobPayMode,
    jobInputMode,
    workplaceType,
    otherWorkplaceRemarks,
    vacancies,
    workingHours,
    deadline,
    is24Hours,
    hasFoodAndShelter,
    isSalaryNegotiable,
    jobExperience,
    jobQualification,
    jobAboutRole,
    jobResponsibilities,
    jobSkills,
    jobBenefits,
    jobBenefitsNote,
    requirements,
    videoUrl,
    remarks,
    images,
  ]);

  const handleSaveDraft = () => {
    const ok = persistDraftToStorage(buildDraftPayload());
    setDraftToast(ok ? 'Draft saved! You can resume anytime.' : 'Unable to save draft.');
    setTimeout(() => setDraftToast(null), 3500);
  };

  const handleDiscardDraft = () => {
    if (typeof window !== 'undefined') {
      if (postType === 'THOUGHT') {
        localStorage.removeItem('roomandjob_thought_draft');
      } else {
        localStorage.removeItem('roomandjob_post_draft');
      }
    }
    setIsDraftResumed(false);
    setStep(1);
    setMaxStepReached(1);
    setCategory(postType === 'THOUGHT' ? 'Community Discussion' : '');
    setTitle('');
    setDescription('');
    setThoughtContent('');
    setPrice('');
    setDeposit('');
    setCommissionPercent(10);
    setLandmark('');
    setJobType('');
    setJobShift('');
    setJobPayMode('full_time');
    setJobInputMode('requirements');
    setOtherWorkplaceRemarks('');
    setWorkingHours('');
    setDeadline('');
    setIs24Hours(false);
    setHasFoodAndShelter(false);
    setIsSalaryNegotiable(false);
    setJobExperience('');
    setJobQualification('');
    setShowMoreJobDetails(false);
    setJobAboutRole('');
    setJobResponsibilities('');
    setJobSkills('');
    setJobBenefits([]);
    setJobBenefitsNote('');
    setRequirements('');
    setVideoUrl('');
    setRemarks('');
    setImages([]);
    setError(null);
  };

  // Hydrate draft or initial query type on mount cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let restored = false;
    try {
      const targetDraftKey =
        queryType?.toLowerCase() === 'thought' ? 'roomandjob_thought_draft' : 'roomandjob_post_draft';
      const raw = localStorage.getItem(targetDraftKey);
      if (raw) {
        const d = JSON.parse(raw);
        const isThoughtDraft = d?.postType === 'THOUGHT';
        const hasMeaningfulDraft = Boolean(
          d?.postType &&
            (d.step || 1) < 5 &&
            (isThoughtDraft
              ? d.title?.trim() ||
                d.thoughtContent?.trim() ||
                (Array.isArray(d.images) && d.images.length > 0)
              : d.category ||
                d.title ||
                d.thoughtContent ||
                d.price ||
                d.remarks ||
                d.requirements ||
                (Array.isArray(d.images) && d.images.length > 0) ||
                (d.step || 1) > 1)
        );
        const matchesQuery =
          resumeParam || !queryType || queryType.toUpperCase() === String(d.postType).toUpperCase();

        if (hasMeaningfulDraft && matchesQuery) {
          const restoredStep = Math.min(Math.max(Number(d.step) || 1, 1), 4);
          const restoredMax = Math.min(Math.max(Number(d.maxStepReached) || restoredStep, restoredStep), 4);
          setPostType(d.postType);
          setStep(restoredStep);
          setMaxStepReached(restoredMax);
          if (typeof d.category === 'string') setCategory(d.category);
          if (typeof d.title === 'string') setTitle(d.title);
          if (typeof d.description === 'string') setDescription(d.description);
          if (typeof d.thoughtContent === 'string') setThoughtContent(d.thoughtContent);
          if (typeof d.price === 'string') setPrice(d.price);
          if (typeof d.deposit === 'string') setDeposit(d.deposit);
          if (typeof d.commissionPercent === 'number') setCommissionPercent(d.commissionPercent);
          if (d.currentCountry === 'Nepal' || d.currentCountry === 'India' || d.currentCountry === 'South Korea' || d.currentCountry === 'Japan') {
            setCurrentCountry(d.currentCountry);
          }
          if (typeof d.city === 'string') setCity(d.city);
          if (typeof d.areaInput === 'string') setAreaInput(d.areaInput);
          if (typeof d.selectedArea === 'string') setSelectedArea(d.selectedArea);
          if (typeof d.landmark === 'string') setLandmark(d.landmark);
          if (typeof d.whoCanRent === 'string') setWhoCanRent(d.whoCanRent);
          if (Array.isArray(d.selectedFacilities)) setSelectedFacilities(d.selectedFacilities);
          if (typeof d.jobType === 'string') setJobType(d.jobType);
          if (typeof d.jobShift === 'string') setJobShift(d.jobShift);
          if (d.jobPayMode === 'full_time' || d.jobPayMode === 'paid_intern' || d.jobPayMode === 'unpaid_intern') {
            setJobPayMode(d.jobPayMode);
          }
          if (d.jobInputMode === 'requirements' || d.jobInputMode === 'photo') {
            setJobInputMode(d.jobInputMode);
          }
          if (typeof d.workplaceType === 'string') setWorkplaceType(d.workplaceType);
          if (typeof d.otherWorkplaceRemarks === 'string') setOtherWorkplaceRemarks(d.otherWorkplaceRemarks);
          if (typeof d.vacancies === 'string') setVacancies(d.vacancies);
          if (typeof d.workingHours === 'string') setWorkingHours(d.workingHours);
          if (typeof d.deadline === 'string') setDeadline(d.deadline);
          if (typeof d.is24Hours === 'boolean') setIs24Hours(d.is24Hours);
          if (typeof d.hasFoodAndShelter === 'boolean') setHasFoodAndShelter(d.hasFoodAndShelter);
          if (typeof d.isSalaryNegotiable === 'boolean') setIsSalaryNegotiable(d.isSalaryNegotiable);
          if (typeof d.jobExperience === 'string') setJobExperience(d.jobExperience);
          if (typeof d.jobQualification === 'string') setJobQualification(d.jobQualification);
          if (typeof d.jobAboutRole === 'string') setJobAboutRole(d.jobAboutRole);
          if (typeof d.jobResponsibilities === 'string') setJobResponsibilities(d.jobResponsibilities);
          if (typeof d.jobSkills === 'string') setJobSkills(d.jobSkills);
          if (Array.isArray(d.jobBenefits)) setJobBenefits(d.jobBenefits);
          if (typeof d.jobBenefitsNote === 'string') setJobBenefitsNote(d.jobBenefitsNote);
          if (d.jobAboutRole || d.jobResponsibilities || d.jobSkills || (Array.isArray(d.jobBenefits) && d.jobBenefits.length > 0)) {
            setShowMoreJobDetails(true);
          }
          if (typeof d.requirements === 'string') setRequirements(d.requirements);
          if (typeof d.videoUrl === 'string') setVideoUrl(d.videoUrl);
          if (typeof d.remarks === 'string') setRemarks(d.remarks);
          if (Array.isArray(d.images) && (d.postType !== 'JOB' || d.jobInputMode === 'photo')) {
            setImages(d.images);
          } else if (d.postType === 'JOB') {
            setImages([]);
          }
          setIsDraftResumed(true);
          setIsPostTypeModalOpen(false);
          restored = true;
        }
      }
    } catch {}

    if (!restored) {
      const savedCountry = localStorage.getItem('roomandjob_country') as 'Nepal' | 'India' | 'South Korea' | 'Japan';
      if (savedCountry === 'India') {
        setCurrentCountry('India');
        setCity('Delhi NCR');
        setSelectedArea('Lajpat Nagar');
      } else if (savedCountry === 'South Korea') {
        setCurrentCountry('South Korea');
        setCity('Seoul');
        setSelectedArea('Sinrim-dong');
      } else if (savedCountry === 'Japan') {
        setCurrentCountry('Japan');
        setCity('Tokyo');
        setSelectedArea('Shin-Okubo');
      } else if (savedCountry === 'Nepal') {
        setCurrentCountry('Nepal');
        setCity('Kathmandu');
        setSelectedArea('Baneshwor');
      }

      if (queryType) {
        const lower = queryType.toLowerCase();
        if (lower === 'room') setPostType('ROOM');
        else if (lower === 'job') setPostType('JOB');
        else if (lower === 'thought') {
          setPostType('THOUGHT');
          setCategory('Community Discussion');
        }
      } else {
        setIsPostTypeModalOpen(true);
      }
    }

    hasHydratedDraftRef.current = true;
  }, [queryType, resumeParam]);

  // Auto-save draft automatically whenever user edits, switches apps, goes back, or closes tab/app
  useEffect(() => {
    if (!hasHydratedDraftRef.current) return;
    if (!postType || step >= 5) return;

    const hasMeaningfulProgress =
      postType === 'THOUGHT'
        ? Boolean(title.trim() || thoughtContent.trim() || images.length > 0)
        : Boolean(
            category ||
              title.trim() ||
              thoughtContent.trim() ||
              price ||
              remarks.trim() ||
              requirements.trim() ||
              images.length > 0 ||
              step > 1
          );

    if (!hasMeaningfulProgress) {
      if (postType === 'THOUGHT' && typeof window !== 'undefined') {
        localStorage.removeItem('roomandjob_thought_draft');
      }
      return;
    }

    const payload = buildDraftPayload();
    persistDraftToStorage(payload);

    const flushSave = () => {
      persistDraftToStorage(payload);
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushSave();
      }
    };
    window.addEventListener('beforeunload', flushSave);
    window.addEventListener('pagehide', flushSave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      flushSave();
      window.removeEventListener('beforeunload', flushSave);
      window.removeEventListener('pagehide', flushSave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [
    postType,
    step,
    category,
    title,
    thoughtContent,
    price,
    remarks,
    requirements,
    images,
    currentCountry,
    city,
    selectedArea,
    areaInput,
    buildDraftPayload,
    persistDraftToStorage,
  ]);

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
      return `${category} Opening in ${selectedArea || city}${jobType ? ` (${jobType})` : ''}`;
    } else {
      return `${category} in ${selectedArea || city}`;
    }
  }, [postType, category, selectedArea, city, jobType]);

  const isStep1Valid = Boolean(postType && category && category.trim() !== '');
  const isStep2PriceRequired =
    postType === 'ROOM' || (jobPayMode !== 'unpaid_intern' && !isSalaryNegotiable);
  const isStep2Valid =
    postType === 'THOUGHT' ||
    !isStep2PriceRequired ||
    (price.trim() !== '' && !isNaN(Number(price)) && Number(price) > 0);
  const step2PriceLabel =
    postType === 'ROOM'
      ? 'Monthly Rent'
      : jobPayMode === 'paid_intern'
      ? 'Monthly Stipend'
      : 'Monthly Salary';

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
    if (submittingRef.current || isSubmitting) return;

    if (!user) {
      openAuthModal();
      return;
    }

    if (isUploadingPhoto) {
      setError('Please wait a moment while your photos finish uploading.');
      return;
    }

    if (!postType || !category) {
      setError('Please select what you are sharing (Room, Job, or Community Thought) and pick a specific category.');
      setStep(1);
      return;
    }

    if (postType !== 'THOUGHT' && !isStep2Valid) {
      setError(`Please enter ${step2PriceLabel} (${currencySymbol}) before publishing.`);
      setStep(2);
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
        isAutoGenerated = true;
      }
    }

    const buildCombinedJobRequirements = () => {
      const sections: string[] = [];
      if (jobExperience.trim()) sections.push(`**Experience:** ${jobExperience.trim()}`);
      if (jobQualification.trim()) sections.push(`**Qualification:** ${jobQualification.trim()}`);
      if (jobAboutRole.trim()) sections.push(`**About the Role:**\n${jobAboutRole.trim()}`);
      if (jobResponsibilities.trim()) sections.push(`**Key Responsibilities:**\n${jobResponsibilities.trim()}`);
      if (jobSkills.trim()) sections.push(`**Required Skills:** ${jobSkills.trim()}`);
      const benefitsAll = [...jobBenefits, ...(jobBenefitsNote.trim() ? [jobBenefitsNote.trim()] : [])];
      if (benefitsAll.length > 0) {
        sections.push(`**Perks & Benefits:** ${benefitsAll.join(', ')}`);
      }
      if (requirements.trim()) {
        sections.push(
          sections.length > 0
            ? `**Additional Requirements:**\n${requirements.trim()}`
            : requirements.trim()
        );
      }
      return sections.join('\n\n').trim();
    };

    const combinedJobRequirements = postType === 'JOB' ? buildCombinedJobRequirements() : '';

    if (postType === 'JOB') {
      if (jobInputMode === 'photo') {
        if (!(title || suggestedTitle).trim()) {
          setError('Please enter a Job Title for your vacancy photo.');
          return;
        }
        if (finalImages.length === 0) {
          setError('Please upload a Vacancy Notice / Flyer photo, or switch to Write Requirements.');
          return;
        }
        isAutoGenerated = false;
      } else {
        if (!is24Hours && !jobType) {
          setError('Please select a Job Type (e.g. Paid Intern, Unpaid Intern, Full-Time).');
          return;
        }
        if (workplaceType === 'Other / Custom Premises' && !otherWorkplaceRemarks.trim()) {
          setError('Please specify your workplace / premises name under Other Remarks.');
          return;
        }
        if (!combinedJobRequirements || combinedJobRequirements.length < 10) {
          setError('Please write Job Requirements & Qualifications or fill Experience / Role Details (at least 10 characters), or switch to Upload Vacancy Photo.');
          return;
        }
        finalImages = [];
        isAutoGenerated = false;
      }
    }

    if (postType === 'THOUGHT') {
      if (!thoughtContent.trim() || thoughtContent.trim().length < 10) {
        setError('Please write at least 10 characters in the text box describing your thought or question.');
        return;
      }
    }

    submittingRef.current = true;
    setError(null);
    setIsSubmitting(true);

    try {
      const finalTitle = postType === 'THOUGHT'
        ? (title.trim() || (thoughtContent.length > 50 ? thoughtContent.slice(0, 50) + '...' : thoughtContent))
        : (title || suggestedTitle);

      const finalCategory = postType === 'THOUGHT' ? (category || 'Community Discussion') : category;
      const isJobPhotoMode = postType === 'JOB' && jobInputMode === 'photo';
      const resolvedWorkplaceType =
        workplaceType === 'Other / Custom Premises' && otherWorkplaceRemarks.trim()
          ? otherWorkplaceRemarks.trim()
          : workplaceType;

      const fallbackGeo = getCoordsForLocation(selectedArea, city);
      const finalLat = pinnedCoords?.lat ?? fallbackGeo?.lat;
      const finalLng = pinnedCoords?.lng ?? fallbackGeo?.lng;

      const payload = {
        type: postType.toLowerCase(),
        category: finalCategory,
        title: finalTitle,
        description: thoughtContent || description,
        thoughtContent: postType === 'THOUGHT' ? thoughtContent : undefined,
        thoughtCategory: postType === 'THOUGHT' ? finalCategory : undefined,
        price: postType === 'THOUGHT' ? 0 : numPrice,
        pricePeriod:
          postType === 'JOB' && jobPayMode !== 'unpaid_intern' && isSalaryNegotiable
            ? 'negotiable'
            : 'month',
        deposit: postType === 'THOUGHT' ? undefined : (deposit ? Number(deposit) : undefined),
        commissionPercent: postType === 'THOUGHT' ? 0 : commissionPercent,
        country: currentCountry,
        district: city,
        municipality: city,
        area: selectedArea,
        landmark,
        latitude: finalLat,
        longitude: finalLng,
        posterType: posterRoleType,
        facilities: postType === 'ROOM' ? selectedFacilities : undefined,
        whoCanRent: postType === 'ROOM' ? whoCanRent : undefined,
        jobType:
          postType === 'JOB'
            ? isJobPhotoMode
              ? jobPayMode === 'unpaid_intern'
                ? 'Unpaid Intern'
                : undefined
              : is24Hours
              ? '24 Hours'
              : jobType
            : undefined,
        workplaceType: postType === 'JOB' && !isJobPhotoMode ? resolvedWorkplaceType : undefined,
        vacancies: postType === 'JOB' && !isJobPhotoMode ? Number(vacancies) || 1 : 1,
        workingHours:
          postType === 'JOB' && !isJobPhotoMode
            ? is24Hours
              ? '24 Hours'
              : [jobShift, workingHours.trim()].filter(Boolean).join(' • ')
            : undefined,
        deadline: postType === 'JOB' && !isJobPhotoMode && deadline ? deadline : undefined,
        is24Hours: postType === 'JOB' && !isJobPhotoMode ? is24Hours : false,
        hasFoodAndShelter: postType === 'JOB' && !isJobPhotoMode ? hasFoodAndShelter : false,
        requirements: postType === 'JOB' && combinedJobRequirements ? combinedJobRequirements : undefined,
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

      if (typeof window !== 'undefined') {
        if (postType === 'THOUGHT') {
          localStorage.removeItem('roomandjob_thought_draft');
        } else {
          localStorage.removeItem('roomandjob_post_draft');
        }
      }
      clearFeedCache();
      setIsDraftResumed(false);
      setSuccessPostId(data.post?.id || 'new');
      setStep(5); // Success step
    } catch (err: any) {
      setError(err.message);
    } finally {
      submittingRef.current = false;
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
        
        {/* RESUMED DRAFT BANNER (Room & Job only — Thoughts auto-save silently without banner clutter) */}
        {isDraftResumed && postType !== 'THOUGHT' && step < 5 && (
          <div className="mb-4 p-3 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-[#073B70] flex items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-2 min-w-0">
              <RotateCcw className="w-4 h-4 text-[#FF8500] shrink-0" />
              <span className="font-bold truncate">
                Resumed your saved draft at Step {step} of 4. All progress auto-saves.
              </span>
            </div>
            <button
              type="button"
              onClick={handleDiscardDraft}
              className="text-[11px] font-bold text-red-600 hover:underline whitespace-nowrap cursor-pointer shrink-0"
            >
              Start Fresh
            </button>
          </div>
        )}

        {/* DRAFT NOTIFICATION TOAST */}
        {draftToast && (
          <div className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#1E9E5A] flex items-center gap-2 animate-in fade-in">
            <Check className="w-4 h-4 shrink-0" />
            <span>{draftToast}</span>
          </div>
        )}

        {/* UNIFIED TOP BAR (Dedicated clean single-row bar for Thought — no Switch & automatic draft save; standard bar for Room/Job) */}
        {postType === 'THOUGHT' && step < 5 ? (
          <div className="mb-4 flex items-center justify-between gap-2 bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5 shadow-xs">
            <button
              type="button"
              onClick={() => {
                if (title.trim() || thoughtContent.trim() || images.length > 0) {
                  persistDraftToStorage(buildDraftPayload());
                }
                router.push(buildSeoPath({ country: currentCountry, tab: 'thought' }));
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-[#F2F5F9] text-xs font-bold text-gray-600 transition cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-gray-500" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <MessageSquare className="w-4 h-4 text-[#1E9E5A] shrink-0" />
              <h1 className="text-xs sm:text-sm font-black text-[#073B70] truncate">
                Write a Thought
              </h1>
              <span className="text-[10px] font-bold text-[#1E9E5A] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                Free
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {(title.trim() || thoughtContent.trim() || images.length > 0) ? (
                <>
                  <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                    <Check className="w-3 h-3" />
                    <span>Auto-saved</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleDiscardDraft}
                    className="text-[11px] font-bold text-gray-400 hover:text-red-600 px-2 py-1 rounded-lg hover:bg-red-50 transition cursor-pointer"
                    title="Clear current draft"
                  >
                    Clear
                  </button>
                </>
              ) : (
                <span className="text-[10px] font-semibold text-gray-400 px-1">Auto-saves</span>
              )}
            </div>
          </div>
        ) : (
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
        )}

        {/* STREAMLINED THOUGHT COMPOSER (WHEN postType === 'THOUGHT' && step < 5) */}
        {postType === 'THOUGHT' && step < 5 ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-4 animate-in fade-in duration-200">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-[#D93025] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Clean Thought Composer Card */}
            <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl p-4 sm:p-6 shadow-xs space-y-4">
              
              {/* Thought Category Selector */}
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1.5">
                  Topic Category <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {THOUGHT_CATEGORIES.map((tCat) => {
                    const isSelected = (category || 'Community Discussion') === tCat;
                    return (
                      <button
                        key={tCat}
                        type="button"
                        onClick={() => setCategory(tCat)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          isSelected
                            ? 'bg-[#073B70] text-white border-[#073B70] shadow-2xs'
                            : 'bg-[#F2F5F9] text-[#263445] border-[#DDE3EA] hover:border-[#073B70]'
                        }`}
                      >
                        {tCat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Topic Title */}
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1.5">
                  Topic Title
                </label>
                <input
                  ref={topicTitleInputRef}
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Water supply inquiry in Shankhamul"
                  className="w-full px-3.5 py-2.5 sm:px-4 sm:py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-xs sm:text-sm font-semibold text-[#263445] outline-none"
                />
              </div>

              {/* Thoughts + Attached Photo Footer Toolbar */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#263445]">
                    Thoughts <span className="text-red-500">*</span>
                  </label>
                  <span className={`text-[10px] font-bold ${thoughtContent.trim().length < 10 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {thoughtContent.trim().length} chars {thoughtContent.trim().length < 10 ? '(min 10 required)' : '✓'}
                  </span>
                </div>

                <div className="rounded-2xl bg-[#F2F5F9] border border-[#DDE3EA] focus-within:border-[#073B70] transition overflow-hidden">
                  <textarea
                    rows={5}
                    value={thoughtContent}
                    onChange={(e) => setThoughtContent(e.target.value)}
                    placeholder="Share your thoughts or question..."
                    className="w-full p-3.5 bg-transparent text-xs sm:text-sm text-[#263445] font-medium outline-none leading-relaxed resize-y"
                  />

                  {/* Compact Previews inside Composer Box */}
                  {images.length > 0 && (
                    <div className="px-3 pb-2.5 flex items-center gap-2 flex-wrap">
                      {images.map((img, idx) => (
                        <div
                          key={idx}
                          className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-[#DDE3EA] bg-white shadow-2xs group"
                        >
                          <img src={img} alt={`Attached ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="absolute top-1 right-1 p-1 bg-black/70 hover:bg-red-600 text-white rounded-full transition cursor-pointer"
                            title="Remove photo"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Bottom Toolbar inside Thought Input with Small Photo Icon */}
                  <div className="px-3 py-2 bg-white/90 border-t border-[#DDE3EA]/80 flex items-center justify-between gap-2">
                    {images.length < 4 ? (
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#F2F5F9] hover:bg-[#E8EEF5] border border-[#DDE3EA] text-xs font-bold text-[#073B70] cursor-pointer transition">
                        <Camera className="w-3.5 h-3.5 text-[#1E9E5A] shrink-0" />
                        <span>{images.length > 0 ? `Add Photo (${images.length}/4)` : 'Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                    ) : (
                      <span className="text-[11px] font-bold text-emerald-700">
                        4/4 photos attached
                      </span>
                    )}

                    <span className="text-[10px] text-gray-400 font-medium">
                      {isUploadingPhoto ? 'Uploading...' : 'Optional • up to 4 photos'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Location Tag */}
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1.5">
                  Location Tag <span className="text-red-500">*</span>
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

              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-[#D93025] font-semibold flex items-center gap-2 animate-in fade-in">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Submit Action */}
              <div className="pt-3 border-t border-[#F2F5F9] flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs text-gray-500">
                  ⚡ Published instantly to the community feed with 0% service charge.
                </span>
                
                <button
                  type="submit"
                  disabled={isSubmitting || isUploadingPhoto || thoughtContent.trim().length < 10}
                  className={`w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-bold text-sm shadow-sm transition ${
                    thoughtContent.trim().length >= 10 && !isSubmitting && !isUploadingPhoto
                      ? 'bg-[#1E9E5A] hover:bg-[#188048] text-white cursor-pointer shadow-emerald-700/20'
                      : 'bg-gray-200 text-gray-500 cursor-not-allowed pointer-events-none'
                  }`}
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <MessageSquare className="w-4 h-4" />
                  )}
                  <span>{isSubmitting ? 'Publishing Thought...' : isUploadingPhoto ? 'Uploading photo...' : 'Publish Thought to Community'}</span>
                </button>
              </div>

            </div>
          </form>
        ) : (
          /* GUIDED STEPPER WIZARD FOR ROOM AND JOB */
          <>
            {/* Thin & Clean Step Indicator Header */}
            <div className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl p-3 sm:px-5 sm:py-3.5 shadow-2xs mb-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h1 className="text-sm sm:text-base font-black text-[#073B70]">
                    {postType === 'ROOM' ? 'List Room or Flat' : 'Post Job Vacancy'}
                  </h1>
                </div>
                
                {/* Live Commission Earner Callout (Only shown when price entered) */}
                {calculatedCommission > 0 && (
                  <div className="bg-[#FF8500]/15 border border-[#FF8500]/40 px-2.5 py-0.5 sm:py-1 rounded-xl text-right animate-in fade-in">
                    <span className="text-[9px] text-gray-500 block uppercase font-bold leading-none">Earn</span>
                    <span className="text-xs sm:text-sm font-black text-[#073B70] leading-tight">
                      NPR {calculatedCommission.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              {/* Clickable Forward / Backward Stepper Dots */}
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2 pt-2 border-t border-[#F2F5F9]">
                {[
                  { num: 1, label: 'Category' },
                  { num: 2, label: 'Price' },
                  { num: 3, label: 'Location' },
                  { num: 4, label: 'Details' },
                ].map((s) => {
                  const canJump =
                    s.num === step ||
                    s.num < step ||
                    (s.num <= maxStepReached &&
                      (s.num <= 2 || isStep2Valid) &&
                      (s.num <= 3 || Boolean(selectedArea))) ||
                    (s.num === 2 && isStep1Valid) ||
                    (s.num === 3 && isStep1Valid && isStep2Valid) ||
                    (s.num === 4 && isStep1Valid && isStep2Valid && Boolean(selectedArea));
                  return (
                    <button
                      key={s.num}
                      type="button"
                      disabled={!canJump}
                      onClick={() => {
                        if (!canJump || s.num === step) return;
                        if (s.num > 1 && !isStep1Valid) {
                          setError('Please select a specific category first.');
                          goToStep(1);
                          return;
                        }
                        if (s.num > 2 && !isStep2Valid) {
                          setError(`Please enter ${step2PriceLabel} (${currencySymbol}) before moving to Location.`);
                          setStep(2);
                          setTimeout(() => priceInputRef.current?.focus(), 50);
                          return;
                        }
                        if (s.num === 4 && !selectedArea) {
                          setError('Please select an Area first before jumping to Details.');
                          goToStep(3);
                          return;
                        }
                        goToStep(s.num);
                      }}
                      title={
                        canJump
                          ? `Go to Step ${s.num}: ${s.label}`
                          : `Complete previous steps to unlock Step ${s.num}`
                      }
                      className={`text-center py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition ${
                        step === s.num
                          ? 'bg-[#073B70] text-white shadow-2xs'
                          : s.num <= maxStepReached || step > s.num
                          ? 'bg-emerald-50 text-[#1E9E5A] hover:bg-emerald-100 border border-emerald-200 cursor-pointer'
                          : canJump
                          ? 'bg-[#F2F5F9] text-[#073B70] hover:bg-blue-50 cursor-pointer'
                          : 'bg-[#F2F5F9] text-gray-400 cursor-not-allowed opacity-70'
                      }`}
                    >
                      <span>{s.num}. {s.label}</span>
                    </button>
                  );
                })}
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
                    onClick={() => alert('Upgrade plans: Pro (NPR 100/mo or NPR 1,000/yr) for 15 posts & up to 25% commission, or Premium (NPR 200/mo or NPR 2,000/yr) for 100 posts & Verified Badge!')}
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
                <div className="flex items-center justify-between pb-1 border-b border-[#F2F5F9]">
                  <h2 className="text-sm sm:text-base font-black text-[#263445]">
                    Select {postType === 'ROOM' ? 'Property Category' : 'Job Category'}
                  </h2>
                  <span className="text-[11px] text-gray-400 font-medium">Step 1 of 4</span>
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
                    {(postType === 'JOB' ? getJobCategoriesForCountry(currentCountry) : getRoomCategoriesForCountry(currentCountry)).map((cat) => (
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
                        goToStep(2);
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

            {/* Job Type (Paid Intern / Unpaid Intern / Full-Time) */}
            {postType === 'JOB' && (
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1.5">
                  Job Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'full_time' as const, label: 'Full-Time' },
                    { id: 'paid_intern' as const, label: 'Paid Intern' },
                    { id: 'unpaid_intern' as const, label: 'Unpaid Intern' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setJobPayMode(opt.id);
                        if (opt.id === 'unpaid_intern') {
                          setPrice('0');
                          setIsSalaryNegotiable(false);
                          setCommissionPercent(0);
                          setJobType('Unpaid Intern');
                          if (error) setError(null);
                        } else if (opt.id === 'paid_intern') {
                          if (price === '0') setPrice('');
                          setJobType('Paid Intern');
                        } else {
                          if (price === '0') setPrice('');
                          setJobType('Full-Time');
                        }
                      }}
                      className={`py-2.5 px-2 sm:px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        jobPayMode === opt.id
                          ? 'bg-[#073B70] text-white border-[#073B70] shadow-xs'
                          : 'bg-[#F2F5F9] text-[#263445] border-[#DDE3EA] hover:border-[#073B70]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Rent / Salary */}
              <div>
                <label className="block text-xs font-bold text-[#263445] mb-1.5">
                  {postType === 'ROOM'
                    ? `Monthly Rent (${currencySymbol})`
                    : jobPayMode === 'unpaid_intern'
                    ? `Monthly Stipend (${currencySymbol}) — Unpaid Intern (0)`
                    : jobPayMode === 'paid_intern'
                    ? `Monthly Stipend (${currencySymbol})`
                    : `Monthly Salary (${currencySymbol})`}{' '}
                  {(postType === 'ROOM' || (jobPayMode !== 'unpaid_intern' && !isSalaryNegotiable)) && (
                    <span className="text-red-500">*</span>
                  )}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-xs text-gray-400">
                    {currencySymbol}
                  </span>
                  <input
                    ref={priceInputRef}
                    type="number"
                    min="0"
                    value={jobPayMode === 'unpaid_intern' ? '0' : price}
                    disabled={postType === 'JOB' && jobPayMode === 'unpaid_intern'}
                    onChange={(e) => {
                      setPrice(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={
                      postType === 'JOB' && isSalaryNegotiable
                        ? 'Optional base (or leave blank)'
                        : jobPayMode === 'paid_intern'
                        ? '10000'
                        : '20000'
                    }
                    required={postType === 'ROOM' || (jobPayMode !== 'unpaid_intern' && !isSalaryNegotiable)}
                    className={`w-full pl-12 pr-4 py-3 rounded-xl bg-[#F2F5F9] border font-bold text-[#073B70] text-base outline-none disabled:opacity-60 ${
                      !isStep2Valid && error
                        ? 'border-red-400 focus:border-red-500 ring-2 ring-red-100'
                        : 'border-[#DDE3EA] focus:border-[#073B70]'
                    }`}
                  />
                </div>
                {postType === 'JOB' && jobPayMode !== 'unpaid_intern' && (
                  <label className="mt-2.5 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#F8FBFF] border border-[#CFE0F5] hover:border-[#073B70] cursor-pointer select-none transition">
                    <input
                      type="checkbox"
                      checked={isSalaryNegotiable}
                      onChange={(e) => {
                        setIsSalaryNegotiable(e.target.checked);
                        if (e.target.checked && error) setError(null);
                      }}
                      className="w-4 h-4 accent-[#073B70] rounded cursor-pointer shrink-0"
                    />
                    <span className="text-xs font-bold text-[#073B70]">
                      Negotiable Salary
                    </span>
                    <span className="text-[10px] text-gray-500 ml-auto">
                      (Tick if salary is flexible or open)
                    </span>
                  </label>
                )}
                {!isStep2Valid && error && (
                  <p className="mt-1.5 text-[11px] font-semibold text-[#D93025]">
                    Please enter {step2PriceLabel} ({currencySymbol}) to continue.
                  </p>
                )}
              </div>

              {/* Deposit (Rooms only) */}
              {postType === 'ROOM' && (
                <div>
                  <label className="block text-xs font-bold text-[#263445] mb-1.5">
                    Advance / Deposit ({currencySymbol}) <span className="text-gray-400 font-normal">(Optional)</span>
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

            <div className="pt-4 space-y-2.5 border-t border-[#F2F5F9]">
              {!isStep2Valid && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl font-medium text-center sm:text-left">
                  ⚠️ Please enter {step2PriceLabel} ({currencySymbol}) marked with * before moving to Location.
                </p>
              )}
              <div className="flex justify-between gap-2">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#DDE3EA] hover:border-[#073B70] text-gray-600 hover:text-[#073B70] font-bold text-xs cursor-pointer transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isStep2Valid) {
                      setError(`Please enter ${step2PriceLabel} (${currencySymbol}) before moving to Location.`);
                      priceInputRef.current?.focus();
                      priceInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      return;
                    }
                    goToStep(3);
                  }}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-sm font-bold shadow-sm transition cursor-pointer"
                >
                  <span>Continue to Location</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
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
                      if (error) setError(null);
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

            {/* Optional Exact GPS Pin for Accurate Nearest Search */}
            <div className="p-3.5 rounded-2xl bg-[#F8FBFF] border border-[#CFE0F5] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#073B70] block">
                  {pinnedCoords ? '✓ Exact GPS Location Pinned' : 'Pin Exact Location (Optional)'}
                </span>
                <span className="text-[11px] text-gray-500 block">
                  {pinnedCoords
                    ? `Coordinates attached (${pinnedCoords.lat.toFixed(4)}, ${pinnedCoords.lng.toFixed(4)}) for accurate Nearest sorting`
                    : 'Helps nearby seekers see distance accurately when sorting by Nearest'}
                </span>
              </div>
              <button
                type="button"
                disabled={isPinningLocation}
                onClick={() => {
                  if (typeof navigator === 'undefined' || !navigator.geolocation) {
                    setError('Location access is not supported by your browser.');
                    return;
                  }
                  setIsPinningLocation(true);
                  navigator.geolocation.getCurrentPosition(
                    (pos) => {
                      const lat = pos.coords.latitude;
                      const lng = pos.coords.longitude;
                      setPinnedCoords({ lat, lng });
                      const resolved = resolveCountryAndCityFromCoords(lat, lng);
                      if (resolved) {
                        setCurrentCountry(resolved.country);
                        if (resolved.nearestCity) setCity(resolved.nearestCity);
                      }
                      setIsPinningLocation(false);
                    },
                    () => {
                      setIsPinningLocation(false);
                      setError('Could not access device location. You can still continue using Area selection.');
                    },
                    { enableHighAccuracy: false, timeout: 8000 }
                  );
                }}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#EEF4FF] border border-[#CFE0F5] text-xs font-bold text-[#073B70] flex items-center gap-1.5 shrink-0 cursor-pointer transition"
              >
                {isPinningLocation ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF8500]" />
                ) : (
                  <LocateFixed className="w-3.5 h-3.5 text-[#FF8500]" />
                )}
                <span>{isPinningLocation ? 'Locating...' : pinnedCoords ? 'Update Pin' : 'Pin My Location'}</span>
              </button>
            </div>

            <div className="pt-4 flex justify-between gap-2">
              <button
                type="button"
                onClick={() => goToStep(postType === 'THOUGHT' ? 1 : 2)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#DDE3EA] hover:border-[#073B70] text-gray-600 hover:text-[#073B70] font-bold text-xs cursor-pointer transition"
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
                  goToStep(4);
                }}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-sm font-bold shadow-sm transition cursor-pointer"
              >
                <span>Continue to Details</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Facilities, Details & Review */}
        {step === 4 && postType !== 'THOUGHT' && (
          <form onSubmit={handleSubmit} noValidate className="bg-[#FFFFFF] border border-[#DDE3EA] rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-xs space-y-4 sm:space-y-5">
            <div className="flex items-center justify-between pb-2 border-b border-[#F2F5F9]">
              <h2 className="text-sm sm:text-base font-black text-[#263445]">
                Final Details
              </h2>
              <span className="text-[11px] text-gray-400 font-medium">Step 4 of 4</span>
            </div>

            {/* Title / Heading */}
            <div>
              <label className="block text-xs font-bold text-[#263445] mb-1.5">
                Title
              </label>
              <input
                type="text"
                value={title || suggestedTitle}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-xs sm:text-sm font-semibold text-[#263445] outline-none"
              />
            </div>

            {/* Photos & Requirements Section */}
            {postType === 'ROOM' ? (
              /* ROOM PHOTOS: Cover & Gallery */
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#263445]">
                    Photos <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  {images.length > 0 && (
                    <span className="text-[11px] font-bold text-[#073B70] bg-blue-50 px-2 py-0.5 rounded-md">
                      {images.length} added
                    </span>
                  )}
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
                      <span>Uploading photo...</span>
                    </div>
                  )}
                  <label className="flex flex-col items-center justify-center p-4 sm:p-5 border-2 border-dashed border-[#073B70]/30 hover:border-[#073B70] rounded-2xl bg-[#073B70]/5 cursor-pointer transition text-center group">
                    <div className="w-9 h-9 rounded-full bg-white border border-[#073B70]/20 flex items-center justify-center text-[#073B70] mb-1.5 group-hover:scale-105 transition-transform shadow-2xs">
                      {isUploadingPhoto ? (
                        <Loader2 className="w-4 h-4 text-[#073B70] animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4 text-[#073B70]" />
                      )}
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-[#073B70]">
                      {isUploadingPhoto ? 'Uploading photo...' : 'Upload Photos (JPG, PNG, WebP)'}
                    </span>
                    <span className="text-[11px] text-gray-400 mt-0.5">
                      1st photo becomes the cover photo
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

                {/* Notes & House Rules */}
                <div className={`p-3 rounded-2xl border transition-all ${
                  images.length === 0 
                    ? 'bg-amber-50/40 border-amber-300 ring-1 ring-amber-400/20' 
                    : 'bg-[#F2F5F9] border-[#DDE3EA]'
                }`}>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label className="text-xs font-bold text-[#263445] flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#073B70]" />
                      <span>Notes &amp; House Rules</span>
                      {images.length === 0 ? (
                        <span className="text-red-500 font-bold">* (Required if no photos)</span>
                      ) : (
                        <span className="text-gray-400 font-normal">(Optional)</span>
                      )}
                    </label>
                    <span className={`text-[10px] font-bold ${
                      images.length === 0 && remarks.trim().length < 15 ? 'text-amber-600' : 'text-emerald-600'
                    }`}>
                      {remarks.trim().length} chars {images.length === 0 && remarks.trim().length < 15 ? '(min 15)' : '✓'}
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="e.g. 2nd floor, sunny balcony, 24/7 water supply, gate closes at 10 PM."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#DDE3EA] focus:border-[#073B70] text-xs sm:text-sm text-[#263445] font-medium outline-none resize-none leading-relaxed"
                  />
                </div>

                {/* Video Tour Link (TikTok, Facebook, YouTube, Reels) */}
                <div className="p-3 sm:p-3.5 rounded-2xl bg-[#F2F5F9] border border-[#DDE3EA] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#263445] flex items-center gap-1.5">
                      <Video className="w-3.5 h-3.5 text-[#FF8500]" />
                      <span>Room / Flat Video Link</span>
                      <span className="text-gray-400 font-normal">(Optional)</span>
                    </label>
                    <span className="text-[10px] text-gray-400 font-medium">TikTok • Facebook • YouTube</span>
                  </div>
                  <p className="text-[11px] text-gray-500 leading-normal">
                    Add room/flat video link from your social media by copying the link.
                  </p>
                  <div className="flex rounded-xl border border-[#DDE3EA] focus-within:border-[#073B70] overflow-hidden bg-white shadow-2xs">
                    <span className="px-2.5 py-2 text-xs font-bold text-gray-400 bg-gray-50 border-r border-[#DDE3EA] select-none flex items-center">
                      🔗
                    </span>
                    <input
                      type="url"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="Paste copied video link here (TikTok, Facebook, YouTube)"
                      className="w-full px-3 py-2 text-xs sm:text-sm text-[#263445] outline-none"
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
              /* TWO-MODE JOB DETAILS: Either Write Requirements OR Upload Vacancy Notice Photo */
              <div className="space-y-4 pt-1">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#263445]">
                    How do you want to share job details?
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-[#F2F5F9] rounded-2xl border border-[#DDE3EA]">
                    <button
                      type="button"
                      onClick={() => {
                        setJobInputMode('requirements');
                        setError(null);
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        jobInputMode === 'requirements'
                          ? 'bg-white text-[#073B70] shadow-xs border border-[#CFE0F5]'
                          : 'text-gray-600 hover:text-[#073B70]'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5 text-[#FF8500] shrink-0" />
                      <span>Write Requirements</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setJobInputMode('photo');
                        setError(null);
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        jobInputMode === 'photo'
                          ? 'bg-white text-[#073B70] shadow-xs border border-[#CFE0F5]'
                          : 'text-gray-600 hover:text-[#073B70]'
                      }`}
                    >
                      <Camera className="w-3.5 h-3.5 text-[#FF8500] shrink-0" />
                      <span>Upload Vacancy Photo</span>
                    </button>
                  </div>
                </div>

                {jobInputMode === 'photo' ? (
                  /* EXPRESS VACANCY PHOTO MODE: Skips extra inputs cleanly */
                  <div className="space-y-3 p-4 rounded-2xl bg-[#F8FBFF] border border-[#CFE0F5]">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-black text-[#073B70] block">
                          Vacancy Notice / Flyer Photo <span className="text-red-500">*</span>
                        </span>
                        <span className="text-[11px] text-gray-500 block mt-0.5">
                          Upload your vacancy picture directly — extra requirement questions are skipped automatically.
                        </span>
                      </div>
                      {images.length > 0 && (
                        <span className="text-[11px] font-bold text-[#073B70] bg-white border border-[#CFE0F5] px-2 py-0.5 rounded-md shrink-0">
                          {images.length} added
                        </span>
                      )}
                    </div>

                    {images.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {images.map((imgSrc, idx) => (
                          <div
                            key={idx}
                            className="relative rounded-2xl overflow-hidden border border-[#CFE0F5] bg-white aspect-[4/3] group"
                          >
                            <img
                              src={imgSrc}
                              alt={`Vacancy notice ${idx + 1}`}
                              className="w-full h-full object-contain p-1"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition shadow-xs cursor-pointer"
                              title="Remove vacancy photo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {isUploadingPhoto && (
                      <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#073B70] font-bold">
                        <Loader2 className="w-4 h-4 animate-spin text-[#073B70]" />
                        <span>Uploading vacancy photo...</span>
                      </div>
                    )}

                    <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-[#073B70]/30 hover:border-[#073B70] rounded-2xl bg-white cursor-pointer transition text-center group">
                      <div className="w-10 h-10 rounded-full bg-[#F4F8FF] border border-[#CFE0F5] flex items-center justify-center text-[#073B70] mb-1.5 group-hover:scale-105 transition-transform">
                        {isUploadingPhoto ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-[#073B70]">
                        {isUploadingPhoto ? 'Uploading photo...' : 'Upload Vacancy Photo / Poster'}
                      </span>
                      <span className="text-[11px] text-gray-400 mt-0.5">
                        JPG, PNG, or WebP from mobile or gallery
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
                ) : (
                  /* REQUIREMENTS MODE: Structured Experience, Qualification & Rich Requirements Editor */
                  <div className="space-y-4">
                    {/* Experience & Qualification Quick Pickers */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#F8FBFF] border border-[#CFE0F5]">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[#073B70] flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-[#FF8500]" />
                          <span>Experience Required</span>
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {JOB_EXPERIENCE_OPTIONS.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setJobExperience(jobExperience === opt ? '' : opt)}
                              className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                                jobExperience === opt
                                  ? 'bg-[#073B70] text-white border-[#073B70]'
                                  : 'bg-white text-[#263445] border-[#DDE3EA] hover:border-[#073B70]'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          value={jobExperience}
                          onChange={(e) => setJobExperience(e.target.value)}
                          placeholder="Or type custom (e.g. 3+ yrs in Tally/Accounting)"
                          className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#DDE3EA] focus:border-[#073B70] text-xs font-medium text-[#263445] outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[#073B70] flex items-center gap-1.5">
                          <GraduationCap className="w-3.5 h-3.5 text-[#FF8500]" />
                          <span>Minimum Qualification</span>
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {JOB_QUALIFICATION_OPTIONS.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setJobQualification(jobQualification === opt ? '' : opt)}
                              className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                                jobQualification === opt
                                  ? 'bg-[#073B70] text-white border-[#073B70]'
                                  : 'bg-white text-[#263445] border-[#DDE3EA] hover:border-[#073B70]'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          value={jobQualification}
                          onChange={(e) => setJobQualification(e.target.value)}
                          placeholder="Or type custom (e.g. BBS / B.Com / Nursing License)"
                          className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#DDE3EA] focus:border-[#073B70] text-xs font-medium text-[#263445] outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-xs font-bold text-[#263445]">
                          Job Requirements &amp; Qualifications <span className="text-red-500">*</span>
                        </label>
                        {(() => {
                          const totalLen =
                            requirements.trim().length +
                            jobAboutRole.trim().length +
                            jobResponsibilities.trim().length +
                            jobSkills.trim().length;
                          return (
                            <span
                              className={`text-[10px] font-bold ${
                                totalLen < 10 ? 'text-amber-600' : 'text-emerald-600'
                              }`}
                            >
                              {totalLen} chars {totalLen < 10 ? '(min 10)' : '✓'}
                            </span>
                          );
                        })()}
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

                    {/* Requirements Textarea */}
                    <textarea
                      ref={textareaRef}
                      rows={6}
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      onSelect={handleTextSelect}
                      onMouseUp={handleTextSelect}
                      onKeyUp={handleTextSelect}
                      placeholder="e.g.&#10;• Punctual, customer-friendly, and trustworthy&#10;• Must be comfortable working in team environment&#10;• Bring CV/citizenship copy during interview"
                      className="w-full min-h-[140px] sm:min-h-[160px] p-3.5 bg-[#F8FAFC] border border-[#DDE3EA] focus:border-[#073B70] rounded-xl text-xs sm:text-sm text-[#263445] font-medium outline-none leading-relaxed"
                    />
                  </div>
                </div>
              </div>
                )}

                {/* Optional LinkedIn-Style "Add More Details" Accordion */}
                <div className="rounded-2xl border border-[#CFE0F5] bg-[#F8FBFF] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowMoreJobDetails((prev) => !prev)}
                    className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-[#EEF4FF] transition cursor-pointer"
                  >
                    <div>
                      <span className="text-xs font-black text-[#073B70] flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#FF8500]" />
                        <span>Add More Job Details (Optional — Long LinkedIn-Style View)</span>
                      </span>
                      <span className="text-[11px] text-gray-500 block mt-0.5">
                        About Role, Key Responsibilities, Required Skills &amp; Benefits / Perks
                      </span>
                    </div>
                    {showMoreJobDetails ? (
                      <ChevronUp className="w-4 h-4 text-[#073B70] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#073B70] shrink-0" />
                    )}
                  </button>

                  {showMoreJobDetails && (
                    <div className="p-4 pt-2 border-t border-[#CFE0F5] space-y-3.5 bg-white">
                      {jobInputMode === 'photo' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-[#263445] mb-1">
                              Experience Required
                            </label>
                            <input
                              type="text"
                              value={jobExperience}
                              onChange={(e) => setJobExperience(e.target.value)}
                              placeholder="e.g. 1–2 Years / Fresher"
                              className="w-full px-3 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-xs font-medium text-[#263445] outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-[#263445] mb-1">
                              Minimum Qualification
                            </label>
                            <input
                              type="text"
                              value={jobQualification}
                              onChange={(e) => setJobQualification(e.target.value)}
                              placeholder="e.g. +2 / Bachelor's Degree"
                              className="w-full px-3 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-xs font-medium text-[#263445] outline-none"
                            />
                          </div>
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-bold text-[#263445] mb-1">
                          About the Role / Employer Summary
                        </label>
                        <textarea
                          rows={3}
                          value={jobAboutRole}
                          onChange={(e) => setJobAboutRole(e.target.value)}
                          placeholder="Describe your company/team, work environment, and what makes this role great..."
                          className="w-full p-3 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-xs text-[#263445] font-medium outline-none leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#263445] mb-1">
                          Key Responsibilities
                        </label>
                        <textarea
                          rows={3}
                          value={jobResponsibilities}
                          onChange={(e) => setJobResponsibilities(e.target.value)}
                          placeholder="• Handle daily accounting & billing in Tally&#10;• Prepare monthly VAT & tax reports&#10;• Coordinate with vendors and clients"
                          className="w-full p-3 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-xs text-[#263445] font-medium outline-none leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#263445] mb-1">
                          Required Skills &amp; Competencies
                        </label>
                        <input
                          type="text"
                          value={jobSkills}
                          onChange={(e) => setJobSkills(e.target.value)}
                          placeholder="e.g. Tally ERP, MS Excel, Communication, Nepali & English Typing"
                          className="w-full px-3 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-xs font-medium text-[#263445] outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-[#263445]">
                          Perks &amp; Benefits
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {JOB_BENEFIT_OPTIONS.map((benefit) => {
                            const selected = jobBenefits.includes(benefit);
                            return (
                              <button
                                key={benefit}
                                type="button"
                                onClick={() =>
                                  setJobBenefits((prev) =>
                                    selected ? prev.filter((b) => b !== benefit) : [...prev, benefit]
                                  )
                                }
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer flex items-center gap-1 ${
                                  selected
                                    ? 'bg-emerald-50 border-emerald-300 text-[#1E9E5A]'
                                    : 'bg-[#F2F5F9] border-[#DDE3EA] text-gray-600 hover:border-[#073B70]'
                                }`}
                              >
                                {selected && <Check className="w-3 h-3" />}
                                <span>{benefit}</span>
                              </button>
                            );
                          })}
                        </div>
                        <input
                          type="text"
                          value={jobBenefitsNote}
                          onChange={(e) => setJobBenefitsNote(e.target.value)}
                          placeholder="Other benefits (e.g. Performance bonus, motorbike fuel allowance)"
                          className="w-full px-3 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-xs font-medium text-[#263445] outline-none"
                        />
                      </div>
                    </div>
                  )}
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
            ) : jobInputMode === 'requirements' ? (
              /* Job details (only asked in Write Requirements mode — hidden in Express Vacancy Photo mode) */
              <div className="space-y-4">
                {/* 24 Hours Duty Checkbox & Khana Basna / Food & Lodge */}
                <div className="p-3.5 rounded-2xl bg-[#F2F5F9] border border-[#DDE3EA] space-y-3">
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <div>
                      <span className="text-xs font-black text-[#073B70] block">
                        24 Hours Job / Full-Day Duty
                      </span>
                      <span className="text-[11px] text-gray-500 block">
                        For live-in care, guard, hostel, hotel, or 24-hour roles (hides shift timings)
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={is24Hours}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setIs24Hours(checked);
                        if (checked) {
                          setJobShift('24 Hours');
                          setWorkingHours('');
                          if (['Morning Shift', 'Day Shift', 'Evening Shift', 'Night Shift', 'Evening / Night Shift'].includes(jobType) || !jobType) {
                            setJobType('24 Hours');
                          }
                        } else {
                          if (jobShift === '24 Hours') setJobShift('');
                          if (jobType === '24 Hours') {
                            setJobType('');
                          }
                          setHasFoodAndShelter(false);
                        }
                      }}
                      className="w-4 h-4 accent-[#073B70] rounded cursor-pointer shrink-0"
                    />
                  </label>

                  {is24Hours && (
                    <label className="flex items-center justify-between gap-3 pt-2.5 border-t border-gray-200 cursor-pointer animate-in fade-in">
                      <div>
                        <span className="text-xs font-bold text-[#1E9E5A] block">
                          {currentCountry === 'Nepal'
                            ? 'With Khana Basna (Food & Shelter)'
                            : 'With Food & Lodge'}
                        </span>
                        <span className="text-[11px] text-gray-500 block">
                          {currentCountry === 'Nepal'
                            ? 'Check if meals and accommodation (Khana Basna) are provided'
                            : 'Check if meals and lodging/accommodation are provided'}
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={hasFoodAndShelter}
                        onChange={(e) => setHasFoodAndShelter(e.target.checked)}
                        className="w-4 h-4 accent-[#1E9E5A] rounded cursor-pointer shrink-0"
                      />
                    </label>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {/* Job Type */}
                  {!is24Hours && (
                    <div>
                      <label className="block text-xs font-bold text-[#263445] mb-1.5">
                        Job Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={jobType}
                        required={!is24Hours}
                        onChange={(e) => setJobType(e.target.value)}
                        className={`w-full px-3 py-2.5 rounded-xl border text-xs font-bold outline-none transition cursor-pointer ${
                          !jobType 
                            ? 'bg-amber-50/50 border-amber-300 text-gray-500 focus:border-[#073B70]' 
                            : 'bg-[#F2F5F9] border-[#DDE3EA] text-[#263445] focus:border-[#073B70]'
                        }`}
                      >
                        <option value="" disabled>-- Select Job Type (Compulsory) --</option>
                        <option value="Full-Time">Full-Time</option>
                        <option value="Paid Intern">Paid Intern</option>
                        <option value="Unpaid Intern">Unpaid Intern</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Remote">Remote / Work from Home</option>
                        <option value="Freelance / Contract">Freelance / Contract</option>
                      </select>
                    </div>
                  )}

                  {/* Work Shift (Day, Evening, Night, Morning — hidden when 24h is checked) */}
                  {!is24Hours && (
                    <div>
                      <label className="block text-xs font-bold text-[#263445] mb-1.5">
                        Work Shift <span className="text-gray-400 font-normal">(Optional)</span>
                      </label>
                      <select
                        value={jobShift}
                        onChange={(e) => setJobShift(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-xs font-bold text-[#263445] outline-none cursor-pointer"
                      >
                        <option value="">Any / Flexible Shift</option>
                        <option value="Day Shift">Day Shift</option>
                        <option value="Morning Shift">Morning Shift</option>
                        <option value="Evening Shift">Evening Shift</option>
                        <option value="Night Shift">Night Shift</option>
                      </select>
                    </div>
                  )}

                  {/* Custom Working Hours (Hidden when 24h is checked) */}
                  {!is24Hours && (
                    <div>
                      <label className="block text-xs font-bold text-[#263445] mb-1.5">
                        Exact Hours <span className="text-gray-400 font-normal">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        value={workingHours}
                        onChange={(e) => setWorkingHours(e.target.value)}
                        placeholder="e.g. 10 AM - 5 PM"
                        className="w-full px-3 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-xs font-medium text-[#263445] outline-none"
                      />
                    </div>
                  )}

                  {/* Number of Vacancies */}
                  <div>
                    <label className="block text-xs font-bold text-[#263445] mb-1.5">
                      No. of Vacancies <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={999}
                        value={vacancies}
                        onChange={(e) => setVacancies(e.target.value)}
                        onBlur={() => {
                          const parsed = parseInt(vacancies, 10);
                          if (!parsed || parsed < 1) setVacancies('1');
                        }}
                        className="w-24 px-3 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-xs font-black text-[#073B70] outline-none text-center"
                      />
                      <div className="flex items-center gap-1 flex-wrap">
                        {['1', '2', '3', '5', '10'].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setVacancies(num)}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                              vacancies === num
                                ? 'bg-[#073B70] text-white border-[#073B70]'
                                : 'bg-[#F8FAFC] text-[#263445] border-[#DDE3EA] hover:border-[#073B70]'
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Application Deadline */}
                  <div>
                    <label className="block text-xs font-bold text-[#263445] mb-1.5">
                      Application Deadline <span className="text-gray-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:border-[#073B70] text-xs font-semibold text-[#263445] outline-none"
                    />
                  </div>
                </div>

                {/* Workplace / Premises Type */}
                <div className="space-y-2 pt-2 border-t border-[#F2F5F9]">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-[#263445]">
                      Workplace Premises <span className="text-red-500">*</span>
                    </label>
                    <span className="text-[11px] font-bold text-[#073B70] bg-blue-50 px-2 py-0.5 rounded-md">
                      {workplaceType}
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

                  {workplaceType === 'Other / Custom Premises' && (
                    <div className="pt-2 animate-in fade-in">
                      <label className="block text-xs font-bold text-[#263445] mb-1.5">
                        Other Premises Remarks <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={otherWorkplaceRemarks}
                        onChange={(e) => setOtherWorkplaceRemarks(e.target.value)}
                        placeholder="e.g. Dental Clinic, Beauty Parlour, Gym, Photo Studio..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#073B70]/40 focus:border-[#073B70] text-xs sm:text-sm font-semibold text-[#263445] outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>
            ) : null}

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

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-[#D93025] font-semibold flex items-center gap-2 animate-in fade-in">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="pt-4 flex justify-between gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => goToStep(3)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#DDE3EA] hover:border-[#073B70] text-gray-600 hover:text-[#073B70] font-bold text-xs cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              
              <button
                type="submit"
                disabled={isSubmitting || isUploadingPhoto}
                className={`flex items-center justify-center gap-2 px-8 py-3 rounded-xl text-sm font-black shadow-sm transition ${
                  isSubmitting || isUploadingPhoto
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed pointer-events-none'
                    : 'bg-[#FF8500] hover:bg-[#e67700] text-[#073B70] cursor-pointer'
                }`}
              >
                {isSubmitting || isUploadingPhoto ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                ) : null}
                <span>
                  {isSubmitting
                    ? 'Publishing...'
                    : isUploadingPhoto
                    ? 'Uploading Photo...'
                    : 'Publish Listing'}
                </span>
                {!isSubmitting && !isUploadingPhoto && <ArrowRight className="w-4 h-4" />}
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
                  setMaxStepReached(1);
                  setTitle('');
                  setDeposit('');
                  setImages([]);
                  setIsDraftResumed(false);
                }}
                className="px-6 py-2.5 rounded-xl border border-[#DDE3EA] text-[#263445] font-bold text-xs hover:bg-[#F2F5F9] transition cursor-pointer"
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
            setMaxStepReached(1);
            setIsDraftResumed(false);
            if (upper === 'JOB') {
              setImages([]);
            }
            if (upper === 'THOUGHT') {
              setCategory('Community Discussion');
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
