'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface FilterDropdownOption {
  value: string;
  label: string;
  count?: number;
}

export interface FilterDropdownGroup {
  label?: string;
  options: FilterDropdownOption[];
}

interface FilterDropdownProps {
  value: string;
  onChange: (value: string) => void;
  groups: FilterDropdownGroup[];
  placeholder?: string;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

/**
 * Mobile-first, responsive custom dropdown using in-flow collapsible panel
 * so long category labels wrap cleanly without overflowing narrow viewports
 * or clipping inside scrollable sheets/sidebars.
 */
export const FilterDropdown: React.FC<FilterDropdownProps> = ({
  value,
  onChange,
  groups,
  placeholder = 'Select...',
  isOpen,
  onToggle,
  onClose,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && menuRef.current) {
      const timer = setTimeout(() => {
        menuRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const selectedOption = useMemo(() => {
    for (const group of groups) {
      const match = group.options.find((opt) => opt.value === value);
      if (match) return match;
    }
    return undefined;
  }, [groups, value]);

  const selectedLabel = selectedOption?.label ?? placeholder;

  return (
    <div className="w-full min-w-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className={`w-full min-w-0 px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 transition cursor-pointer ${
          isOpen
            ? 'bg-white border-[#073B70] text-[#073B70] ring-2 ring-[#073B70]/10 shadow-2xs'
            : 'bg-[#F2F5F9] border-[#DDE3EA] hover:border-[#073B70] text-[#073B70]'
        }`}
      >
        <span className="truncate flex-1 text-left min-w-0">{selectedLabel}</span>
        <div className="flex items-center gap-1.5 shrink-0">
          {typeof selectedOption?.count === 'number' && (
            <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-white border border-[#DDE3EA] text-[#073B70]">
              {selectedOption.count}
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 shrink-0 text-[#073B70] transition-transform duration-200 ${
              isOpen ? 'rotate-180' : 'opacity-70'
            }`}
          />
        </div>
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          className="mt-1.5 w-full rounded-2xl border border-[#DDE3EA] bg-white shadow-md max-h-[min(15rem,38dvh)] overflow-y-auto overscroll-contain py-1.5 animate-in fade-in slide-in-from-top-1 duration-150"
        >
          {groups.map((group, gIdx) => (
            <div key={group.label || gIdx} className={gIdx > 0 ? 'mt-1 pt-1 border-t border-gray-100' : ''}>
              {group.label && (
                <div className="px-3 py-1 text-[10px] font-black uppercase tracking-wider text-gray-400">
                  {group.label}
                </div>
              )}
              <div className="space-y-0.5 px-1.5">
                {group.options.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                    <button
                      key={`${group.label || 'g'}-${opt.value}-${opt.label}`}
                      type="button"
                      onClick={() => {
                        onChange(opt.value);
                        onClose();
                      }}
                      className={`w-full px-2.5 py-2 rounded-xl text-left text-xs flex items-center justify-between gap-2 transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#073B70] text-white font-bold shadow-2xs'
                          : 'text-[#263445] hover:bg-[#F2F5F9] font-semibold'
                      }`}
                    >
                      <span className="flex-1 min-w-0 whitespace-normal break-words leading-snug">
                        {opt.label}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {typeof opt.count === 'number' && (
                          <span
                            className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : opt.count > 0
                                ? 'bg-[#EEF4FF] text-[#073B70]'
                                : 'bg-gray-100 text-gray-400'
                            }`}
                          >
                            {opt.count}
                          </span>
                        )}
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
