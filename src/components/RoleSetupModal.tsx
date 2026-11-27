'use client';

import React, { useState } from 'react';
import { ShieldCheck, User, Building, ArrowRight, Check } from 'lucide-react';
import { Logo } from './Logo';

interface RoleSetupModalProps {
  isOpen: boolean;
  userName?: string | null;
  onAssignRole: (role: 'person' | 'agency') => void;
}

export const RoleSetupModal: React.FC<RoleSetupModalProps> = ({
  isOpen,
  userName,
  onAssignRole,
}) => {
  const [selectedRole, setSelectedRole] = useState<'person' | 'agency'>('person');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#DDE3EA] overflow-hidden flex flex-col animate-in zoom-in-95 duration-150 p-6 sm:p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Logo */}
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <Logo size="sm" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#073B70] text-xs font-bold border border-blue-200">
            <ShieldCheck className="w-3.5 h-3.5 text-[#1E9E5A]" />
            One-Time Identity Setup
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#263445]">
            Who are you posting as?
          </h2>
          <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
            Welcome{userName ? `, ${userName}` : ''}! Before posting for the first time, select your role. This will be assigned to your account and displayed on your listings. <strong>You will not be asked again.</strong>
          </p>
        </div>

        {/* 2 Role Choice Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          
          {/* Card 1: Person / Individual [P] */}
          <div
            onClick={() => setSelectedRole('person')}
            className={`p-4 rounded-2xl border-2 cursor-pointer transition relative flex flex-col justify-between ${
              selectedRole === 'person'
                ? 'border-[#073B70] bg-[#073B70]/5 shadow-sm'
                : 'border-[#DDE3EA] hover:border-gray-300 bg-white'
            }`}
          >
            {selectedRole === 'person' && (
              <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#073B70] text-white flex items-center justify-center">
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
            )}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-gray-100 border border-gray-300 text-gray-800 font-black text-sm flex items-center justify-center">
                  P
                </span>
                <div>
                  <h3 className="font-extrabold text-sm text-[#073B70]">
                    Person (Individual)
                  </h3>
                  <span className="text-[10px] text-gray-400 font-medium">
                    Direct Owner / Seeker
                  </span>
                </div>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                Direct property owner, flatmate, room landlord, or direct employer hiring for your shop or business.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-gray-100">
              <span className="text-[10px] font-bold text-gray-500">
                • Direct deals without broker tag
              </span>
            </div>
          </div>

          {/* Card 2: Agency / Broker [A] */}
          <div
            onClick={() => setSelectedRole('agency')}
            className={`p-4 rounded-2xl border-2 cursor-pointer transition relative flex flex-col justify-between ${
              selectedRole === 'agency'
                ? 'border-[#FF8500] bg-[#FF8500]/5 shadow-sm'
                : 'border-[#DDE3EA] hover:border-gray-300 bg-white'
            }`}
          >
            {selectedRole === 'agency' && (
              <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#FF8500] text-white flex items-center justify-center">
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
            )}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-blue-100 border border-blue-300 text-[#073B70] font-black text-sm flex items-center justify-center">
                  A
                </span>
                <div>
                  <h3 className="font-extrabold text-sm text-[#073B70]">
                    Agency (Agent / Broker)
                  </h3>
                  <span className="text-[10px] text-gray-400 font-medium">
                    Commercial Intermediary
                  </span>
                </div>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                Real estate agent, broker, property consultancy, or recruitment consultancy posting on behalf of clients.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-gray-100">
              <span className="text-[10px] font-bold text-gray-500">
                • Commercial Agency [A] badge
              </span>
            </div>
          </div>

        </div>

        {/* Security / Trust Assurance */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-gray-500 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#1E9E5A] shrink-0" />
          <span>
            This role is permanently assigned to your account to maintain transparency and trust across the platform.
          </span>
        </div>

        {/* Action Button */}
        <div>
          <button
            type="button"
            onClick={() => onAssignRole(selectedRole)}
            className="w-full py-3.5 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white font-black text-sm flex items-center justify-center gap-2 shadow-sm transition active:scale-[0.98] cursor-pointer"
          >
            <span>Assign Role as {selectedRole === 'agency' ? 'Agency [A]' : 'Person [P]'} &amp; Continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
