'use client';

import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { 
  FileCheck, 
  Scale, 
  Coins, 
  ShieldAlert, 
  UserCheck, 
  Building2, 
  CheckCircle2, 
  ArrowLeft 
} from 'lucide-react';

export default function TermsOfServicePage() {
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
          <div className="inline-flex items-center gap-2 bg-[#FF8500]/10 text-[#FF8500] px-3 py-1 rounded-full text-xs font-bold mb-4">
            <Scale className="w-4 h-4 text-[#FF8500]" />
            <span>Marketplace Terms &amp; Conditions</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#073B70] tracking-tight">
            Terms of Service
          </h1>
          <p className="mt-3 text-sm sm:text-base text-gray-600 leading-relaxed">
            Welcome to RoomAndJob.com. By accessing or listing on our platform, you agree to these Terms. RoomAndJob is an intermediary platform connecting seekers with both <strong className="text-[#073B70]">Individual Persons [P]</strong> and <strong className="text-[#073B70]">Registered Agencies [A]</strong> under clear rules of role disclosure, transparent service charges, and direct settlements.
          </p>
        </div>

        {/* Key Rules at a Glance */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 text-[#073B70] font-bold text-sm mb-2">
              <span className="w-6 h-6 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-xs">P</span>
              <span>Person [P] Rule</span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Must be genuine direct owners, leaving tenants, or direct employers. Direct deals with transparent service charges (or 0% free).
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 text-[#073B70] font-bold text-sm mb-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 border border-blue-400 flex items-center justify-center text-xs text-[#073B70]">A</span>
              <span>Agency [A] Rule</span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Must declare agency status, register valid details, and disclose all service charges upfront. No surprise offline fees.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 text-[#1E9E5A] font-bold text-sm mb-2">
              <Coins className="w-4 h-4 text-[#1E9E5A]" />
              <span>Direct Settlement</span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              RoomAndJob is a mediator and does not hold any funds. Seekers deal directly with posters upon physical inspection.
            </p>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-6">
          {/* Section 1 */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-[#073B70] mb-3">1. Platform Nature &amp; Scope (Pure Mediator)</h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              RoomAndJob.com operates solely as an online discovery, matching, and communication intermediary. We are not a direct landlord, property broker, or employer, and <strong>we do not collect or hold any rental payments or deposits</strong>. Tenancy and employment agreements are entered directly between the seeker and the poster ([P] or [A]).
            </p>
          </section>

          {/* Section 2 */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-[#073B70] mb-3">2. Service Charge Transparency</h3>
            <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-gray-600 leading-relaxed">
              <li>Nobody works for free in any country. Posters expend real time and effort scouting rooms, showing flats, and coordinating interviews.</li>
              <li>Posters specify their exact <strong>Service Charge (%)</strong> upfront on the listing (e.g. 0%, 5%, 10%, or fixed).</li>
              <li>Seekers pay the service charge directly to the poster only upon physical viewing, verification of amenities, and signing the deal.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-[#073B70] mb-3">3. Platform Charges (Free Plan vs Pro Plan)</h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              RoomAndJob is 100% free to search, browse, and post standard listings. <strong>The platform only charges fees when a poster or agency voluntarily upgrades from the Free Plan to the Pro Plan</strong> for premium benefits such as top-of-feed priority ranking, verified pro badges, and lead analytics.
            </p>
          </section>

          {/* Section 4 */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-[#073B70] mb-3">4. Safety &amp; In-Person Verification Rule</h3>
            <div className="space-y-3 text-xs sm:text-sm text-gray-600 leading-relaxed">
              <p>
                Because RoomAndJob does not hold funds in escrow, seekers must exercise due diligence:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-gray-700">
                <li>Never transfer advance money before physically visiting the room or meeting the employer in person.</li>
                <li>Verify water supply, electricity, and room keys before paying the agreed service charge to the poster.</li>
                <li>Report any poster who demands surprise offline fees exceeding their listed service charge rate.</li>
              </ul>
            </div>
          </section>

          {/* Section 5 */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-[#073B70] mb-3">5. Reviews, Comments &amp; Q&amp;A</h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Public questions and reviews must remain civil, factual, and free of hate speech, defamation, or commercial advertising. Only the listing poster may provide official replies to questions to prevent seeker confusion.
            </p>
          </section>
        </div>

        {/* Footer Navigation */}
        <div className="mt-8 text-center text-xs text-gray-500">
          <Link href="/privacy" className="text-[#073B70] hover:text-[#FF8500] font-bold mx-2">Privacy Policy</Link>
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
