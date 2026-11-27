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
        <div className="text-center space-y-1.5">
          <div className="flex justify-center">
            <Logo size="sm" />
          </div>
          <h2 className="text-lg sm:text-xl font-black text-[#263445]">
            Select Your Role
          </h2>
          <p className="text-xs text-gray-500 max-w-xs mx-auto">
            Choose how your listings will appear on RoomAndJob.
          </p>
        </div>

        {/* 2 Role Choice Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          
          {/* Card 1: Person / Individual [P] */}
          <div
            onClick={() => setSelectedRole('person')}
            className={`p-3.5 rounded-2xl border-2 cursor-pointer transition relative flex flex-col justify-between ${
              selectedRole === 'person'
                ? 'border-[#073B70] bg-[#073B70]/5 shadow-xs'
                : 'border-[#DDE3EA] hover:border-gray-300 bg-white'
            }`}
          >
            {selectedRole === 'person' && (
              <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-[#073B70] text-white flex items-center justify-center">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </div>
            )}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-gray-100 border border-gray-300 text-gray-800 font-black text-xs flex items-center justify-center">
                  P
                </span>
                <div>
                  <h3 className="font-bold text-sm text-[#073B70]">
                    Individual [P]
                  </h3>
                  <span className="text-[10px] text-gray-400">
                    Direct Owner / Seeker
                  </span>
                </div>
              </div>
              <p className="text-xs text-gray-500 leading-normal">
                Direct property owner, flatmate, or employer hiring directly.
              </p>
            </div>
          </div>

          {/* Card 2: Agency / Broker [A] */}
          <div
            onClick={() => setSelectedRole('agency')}
            className={`p-3.5 rounded-2xl border-2 cursor-pointer transition relative flex flex-col justify-between ${
              selectedRole === 'agency'
                ? 'border-[#FF8500] bg-[#FF8500]/5 shadow-xs'
                : 'border-[#DDE3EA] hover:border-gray-300 bg-white'
            }`}
          >
            {selectedRole === 'agency' && (
              <div className="absolute top-3 right-3 w-4 h-4 rounded-full bg-[#FF8500] text-white flex items-center justify-center">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </div>
            )}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-blue-100 border border-blue-300 text-[#073B70] font-black text-xs flex items-center justify-center">
                  A
                </span>
                <div>
                  <h3 className="font-bold text-sm text-[#073B70]">
                    Agency [A]
                  </h3>
                  <span className="text-[10px] text-gray-400">
                    Agent / Broker
                  </span>
                </div>
              </div>
              <p className="text-xs text-gray-500 leading-normal">
                Real estate agent, broker, or recruitment consultancy.
              </p>
            </div>
          </div>

        </div>

        {/* Action Button */}
        <div>
          <button
            type="button"
            onClick={() => onAssignRole(selectedRole)}
            className="w-full py-3 rounded-xl bg-[#073B70] hover:bg-[#052A50] text-white font-black text-sm flex items-center justify-center gap-2 shadow-sm transition active:scale-[0.98] cursor-pointer"
          >
            <span>Continue as {selectedRole === 'agency' ? 'Agency [A]' : 'Individual [P]'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
