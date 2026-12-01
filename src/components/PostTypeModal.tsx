'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Home, Briefcase, MessageSquare, X, ChevronRight, RotateCcw, Trash2 } from 'lucide-react';

interface SavedDraftPreview {
  postType: 'ROOM' | 'JOB' | 'THOUGHT';
  step?: number;
  category?: string;
  title?: string;
  images?: string[];
  savedAt?: string;
}

interface PostTypeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectType?: (type: 'room' | 'job' | 'thought') => void;
}

export const PostTypeModal: React.FC<PostTypeModalProps> = ({ isOpen, onClose, onSelectType }) => {
  const router = useRouter();
  const [savedDraft, setSavedDraft] = useState<SavedDraftPreview | null>(null);

  // Load any auto-saved unfinished draft whenever modal opens
  useEffect(() => {
    if (isOpen && typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('roomandjob_post_draft');
        if (raw) {
          const parsed = JSON.parse(raw) as SavedDraftPreview;
          if (parsed?.postType && (parsed.step || 1) < 5) {
            setSavedDraft(parsed);
            return;
          }
        }
      } catch {}
      setSavedDraft(null);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'unset';
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelect = (type: 'room' | 'job' | 'thought') => {
    onClose();
    if (onSelectType) {
      onSelectType(type);
    }
    router.push(`/post?type=${type}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Dimmed Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-200 animate-in fade-in"
        onClick={onClose}
      />

      {/* Modal Card / Bottom Sheet */}
      <div 
        className="relative w-full sm:max-w-md bg-[#FFFFFF] rounded-t-3xl sm:rounded-3xl shadow-2xl z-10 border border-[#DDE3EA] overflow-hidden transition-all duration-300 animate-in slide-in-from-bottom sm:zoom-in-95"
        role="dialog"
        aria-modal="true"
      >
        {/* Mobile Pull Handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-12 h-1.5 rounded-full bg-gray-300" />
        </div>

        {/* Modal Header */}
        <div className="p-4 sm:p-6 pb-2 sm:pb-3 flex items-center justify-between border-b border-[#F2F5F9]">
          <div>
            <h2 className="text-base sm:text-lg font-black text-[#263445]">
              What would you like to post?
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Select an option to open the quick guided posting page.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Options + Saved Draft Resume Banner */}
        <div className="p-4 sm:p-6 pb-[max(env(safe-area-inset-bottom),1.5rem)] space-y-3">
          {savedDraft && (
            <div className="p-3.5 rounded-2xl bg-blue-50/90 border border-blue-200 space-y-2.5 animate-in fade-in">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-black text-[#073B70] uppercase tracking-wider">
                    <RotateCcw className="w-3.5 h-3.5 text-[#FF8500] shrink-0" />
                    <span>
                      Saved Draft •{' '}
                      {savedDraft.postType === 'ROOM'
                        ? 'Room / Flat'
                        : savedDraft.postType === 'JOB'
                        ? 'Job Opening'
                        : 'Thought'}
                      {savedDraft.postType !== 'THOUGHT' ? ` (Step ${savedDraft.step || 1}/4)` : ''}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#263445] truncate mt-0.5">
                    {savedDraft.title || savedDraft.category || 'Unfinished post'}
                    {savedDraft.images && savedDraft.images.length > 0
                      ? ` • ${savedDraft.images.length} photo${savedDraft.images.length > 1 ? 's' : ''}`
                      : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      localStorage.removeItem('roomandjob_post_draft');
                    }
                    setSavedDraft(null);
                  }}
                  title="Discard saved draft"
                  aria-label="Discard saved draft"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-white transition cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  router.push('/post?resume=1');
                }}
                className="w-full py-2 px-3 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white text-xs font-black flex items-center justify-center gap-1.5 transition cursor-pointer shadow-2xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Continue Where You Left Off</span>
              </button>
            </div>
          )}
          
          {/* 1. ROOM / FLAT / SHUTTER */}
          <button
            type="button"
            onClick={() => handleSelect('room')}
            className="w-full p-4 rounded-2xl border border-[#DDE3EA] hover:border-[#073B70] bg-[#FFFFFF] hover:bg-blue-50/40 text-left transition-all duration-150 flex items-center justify-between group shadow-2xs cursor-pointer active:scale-98"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#073B70]/10 text-[#073B70] flex items-center justify-center shrink-0 group-hover:bg-[#073B70] group-hover:text-white transition">
                <Home className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm sm:text-base text-[#263445] group-hover:text-[#073B70]">
                    Room / Flat / Shutter
                  </span>
                  <span className="text-[10px] font-bold text-[#1E9E5A] bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded-md">
                    Direct Service Fee
                  </span>
                </div>
                <span className="text-xs text-gray-500 block mt-0.5">
                  Rooms, 1BHK/2BHK flats, commercial shutters, hostels
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-[#073B70] group-hover:translate-x-0.5 transition shrink-0 ml-2" />
          </button>

          {/* 2. JOB OPENING */}
          <button
            type="button"
            onClick={() => handleSelect('job')}
            className="w-full p-4 rounded-2xl border border-[#DDE3EA] hover:border-[#FF8500] bg-[#FFFFFF] hover:bg-amber-50/40 text-left transition-all duration-150 flex items-center justify-between group shadow-2xs cursor-pointer active:scale-98"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#FF8500]/10 text-[#FF8500] flex items-center justify-center shrink-0 group-hover:bg-gradient-to-r group-hover:from-[#FF7A00] group-hover:to-[#FF5500] group-hover:text-white transition">
                <Briefcase className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm sm:text-base text-[#263445] group-hover:text-[#073B70]">
                    Job Opening
                  </span>
                  <span className="text-[10px] font-bold text-[#FF8500] bg-[#FFF8F0] border border-[#FF8500]/30 px-1.5 py-0.2 rounded-md">
                    Fast Hiring
                  </span>
                </div>
                <span className="text-xs text-gray-500 block mt-0.5">
                  Barista, cafe staff, cook, tuition teacher, office, rider
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-[#FF8500] group-hover:translate-x-0.5 transition shrink-0 ml-2" />
          </button>

          {/* 3. COMMUNITY THOUGHT */}
          <button
            type="button"
            onClick={() => handleSelect('thought')}
            className="w-full p-4 rounded-2xl border border-[#DDE3EA] hover:border-[#1E9E5A] bg-[#FFFFFF] hover:bg-emerald-50/40 text-left transition-all duration-150 flex items-center justify-between group shadow-2xs cursor-pointer active:scale-98"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#1E9E5A]/10 text-[#1E9E5A] flex items-center justify-center shrink-0 group-hover:bg-[#1E9E5A] group-hover:text-white transition">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm sm:text-base text-[#263445] group-hover:text-[#073B70]">
                    Community Thought (चौतारी)
                  </span>
                  <span className="text-[10px] font-bold text-[#073B70] bg-blue-50 border border-blue-200 px-1.5 py-0.2 rounded-md">
                    100% Free
                  </span>
                </div>
                <span className="text-xs text-gray-500 block mt-0.5">
                  Ask public questions, share scam alerts, seek flatmate/job
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-[#1E9E5A] group-hover:translate-x-0.5 transition shrink-0 ml-2" />
          </button>

        </div>

        {/* Footer info */}
        <div className="p-3 sm:p-4 bg-[#F8FAFC] border-t border-[#F2F5F9] text-center">
          <span className="text-[11px] text-gray-400">
            RoomAndJob.com • Pure direct deals &amp; transparent local community
          </span>
        </div>
      </div>
    </div>
  );
};
