'use client';

import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { 
  ShieldCheck, 
  Lock, 
  UserCheck, 
  Building2, 
  FileText, 
  Eye, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowLeft 
} from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#F2F5F9] flex flex-col font-sans">
      <Navbar currentCountry="Nepal" onSelectCountry={() => {}} activeTab="all" onSelectTab={() => {}} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 sm:py-12">
        {/* Back Link */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#073B70] hover:text-[#FF8500] mb-6 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Marketplace</span>
        </Link>

        {/* Header Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-gray-100 mb-8">
          <div className="inline-flex items-center gap-2 bg-[#073B70]/10 text-[#073B70] px-3 py-1 rounded-full text-xs font-bold mb-4">
            <ShieldCheck className="w-4 h-4 text-[#073B70]" />
            <span>Official Policy &amp; Data Governance</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#073B70] tracking-tight">
            Privacy Policy &amp; Role Transparency
          </h1>
          <p className="mt-3 text-sm sm:text-base text-gray-600 leading-relaxed">
            RoomAndJob is a <strong className="text-[#073B70]">Dual-Participant Marketplace</strong> hosting both <strong className="text-[#073B70]">Individual Persons [P]</strong> and <strong className="text-[#073B70]">Registered Agencies [A]</strong>. We believe in radical transparency: you always know whether you are communicating with an individual owner or a commercial broker before you share personal details or transact.
          </p>
          <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between text-xs text-gray-500">
            <span>Last Updated: November 2026</span>
            <span>Applies to: Nepal, South Korea, Japan &amp; International Hubs</span>
          </div>
        </div>

        {/* The Two Roles: Visual Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-6 border-2 border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-9 h-9 rounded-full bg-slate-100 border border-slate-300 text-slate-800 font-extrabold text-sm flex items-center justify-center">
                P
              </span>
              <div>
                <h2 className="text-base font-bold text-[#073B70]">Person (Individual Poster)</h2>
                <span className="text-xs text-gray-500">Direct Landlord, Moving Tenant, Flatmate, Direct Employer</span>
              </div>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              When dealing with a [P] listing, your contact details are shared directly with the individual owner or occupant. These posters often charge <strong>0% service charge</strong> or a small direct finder fee.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border-2 border-[#1E9E5A]/30 bg-emerald-50/20 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-9 h-9 rounded-full bg-blue-100 border border-blue-400 text-[#073B70] font-extrabold text-sm flex items-center justify-center">
                A
              </span>
              <div>
                <h2 className="text-base font-bold text-[#073B70]">Agency (Broker / Consultancy)</h2>
                <span className="text-xs text-[#1E9E5A] font-semibold">Licensed Broker, Room Consultancy, Hiring Agency</span>
              </div>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Agencies [A] provide curated inventory, showings, and contract help. They are required to disclose their exact service charge rate upfront. <strong>Hidden or offline surprise charges are strictly forbidden.</strong>
            </p>
          </div>
        </div>

        {/* Detailed Policy Sections */}
        <div className="space-y-6">
          {/* Section 1 */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#073B70]/10 flex items-center justify-center text-[#073B70]">
                <Eye className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-[#073B70]">1. Information We Collect</h3>
            </div>
            <div className="space-y-3 text-xs sm:text-sm text-gray-600 leading-relaxed">
              <p>
                <strong>For Seekers (Tenants &amp; Job Seekers):</strong> We collect your verified phone number (via OTP verification), preferred search criteria, inquiry messages, and any reviews or ratings you submit.
              </p>
              <p>
                <strong>For Direct Persons [P]:</strong> We collect proof of ownership or rental tenancy, contact numbers, and verified payout details for referral rewards.
              </p>
              <p>
                <strong>For Agencies [A]:</strong> We collect registered business names, commercial registration/license numbers, authorized agent contact information, and verified banking information for commission settlements.
              </p>
            </div>
          </section>

          {/* Section 2 */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#FF8500]/10 flex items-center justify-center text-[#FF8500]">
                <UserCheck className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-[#073B70]">2. How Data is Shared Between [P], [A], and Seekers</h3>
            </div>
            <div className="space-y-3 text-xs sm:text-sm text-gray-600 leading-relaxed">
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Public Questions:</strong> Questions asked via the Facebook-style Q&amp;A comment section are publicly visible to all seekers to ensure answer transparency. Only the designated poster ([P] or [A]) may reply.
                </li>
                <li>
                  <strong>Private Inquiries (WhatsApp / Call):</strong> Your phone number is only shared with the poster when you explicitly click to call or chat. 
                </li>
                <li>
                  <strong>Agency Anti-Spam Prohibition:</strong> Agencies [A] receiving seeker contact details are strictly prohibited from selling, sharing, or cold-calling seekers with unrelated offers or commercial spam. Violations result in immediate account termination.
                </li>
              </ul>
            </div>
          </section>

          {/* Section 3 */}
          <section id="service-charge-policy" className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#1E9E5A]/10 flex items-center justify-center text-[#1E9E5A]">
                <Lock className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-[#073B70]">3. Pure Mediator Model &amp; Direct Service Charge Settlement</h3>
            </div>
            <div className="space-y-3 text-xs sm:text-sm text-gray-600 leading-relaxed">
              <p>
                RoomAndJob operates purely as a discovery and communication mediator. <strong>We do not hold any funds, collect deposits, or act as an escrow agent.</strong>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-3">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1">Direct Settlement</span>
                  <span className="text-xs text-gray-700">Seekers pay rental deposits and agreed service charges directly to the poster [P] or agency [A] upon physical inspection.</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1">Transparent Service Charge</span>
                  <span className="text-xs text-gray-700">None do work for free in any country. Posters declare their exact service charge (%) upfront on the listing.</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-[11px] font-bold text-[#1E9E5A] uppercase tracking-wider block mb-1">Platform Charges (Free vs Pro)</span>
                  <span className="text-xs text-gray-700">Standard browsing &amp; posting is 100% Free. RoomAndJob only charges a platform fee if a user upgrades to a Pro Plan.</span>
                </div>
              </div>
            </div>
          </section>

          {/* Section 4 */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-600">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-[#073B70]">4. Anti-Deception &amp; Service Charge Misrepresentation</h3>
            </div>
            <div className="space-y-3 text-xs sm:text-sm text-gray-600 leading-relaxed">
              <p>
                Any agency, broker, or poster caught misrepresenting their role or demanding undeclared offline fees will face:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-red-700 font-medium">
                <li>Immediate removal of all active listings</li>
                <li>Permanent blacklist of phone numbers and accounts</li>
                <li>Downgrade and revocation of Pro Plan status with zero refund</li>
              </ul>
            </div>
          </section>

          {/* Section 5 */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[#073B70]/10 flex items-center justify-center text-[#073B70]">
                <FileText className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-bold text-[#073B70]">5. Contact Us &amp; Privacy Officer</h3>
            </div>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              If you have questions regarding data handling, wish to request account deletion, or suspect an agency is falsely listing as an individual, contact our Trust &amp; Safety Desk at <span className="font-bold text-[#073B70]">support@roomandjob.com</span> or report the listing directly using the <strong>Report</strong> button on any listing page.
            </p>
          </section>
        </div>

        {/* Footer Navigation */}
        <div className="mt-8 text-center text-xs text-gray-500">
          <Link href="/terms" className="text-[#073B70] hover:text-[#FF8500] font-bold mx-2">Terms of Service</Link>
          &bull;
          <Link href="/" className="text-[#073B70] hover:text-[#FF8500] font-bold mx-2">Home Feed</Link>
          &bull;
          <Link href="/post" className="text-[#073B70] hover:text-[#FF8500] font-bold mx-2">Post a Room or Job</Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
