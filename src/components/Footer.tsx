'use client';

import React from 'react';
import Link from 'next/link';
import { Logo } from './Logo';
import { 
  ShieldCheck, 
  PhoneCall, 
  MessageCircle, 
  Home, 
  Briefcase, 
  MessageSquare, 
  Crown, 
  Truck, 
  Sofa, 
  FileText, 
  Lock, 
  Globe, 
  ExternalLink,
  PlusCircle,
  HelpCircle,
  CheckCircle2
} from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#FFFFFF] border-t border-[#DDE3EA] mt-16 pt-12 pb-24 sm:pb-12 text-[#263445]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Top 5-Column Navigation Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-10">
          
          {/* Column 1: Brand & Mission (Spans 2 cols on mobile) */}
          <div className="col-span-2 md:col-span-1 space-y-3.5">
            <Link href="/" className="inline-block">
              <Logo size="md" />
            </Link>
            
            <p className="text-xs text-gray-500 leading-relaxed">
              Nepal, India, South Korea &amp; Japan&apos;s direct Room and Job marketplace with <strong>Zero Hidden Costs</strong>. Transparent mediator connection for Persons [P] and Agencies [A].
            </p>

            <div className="space-y-1.5 pt-1 text-xs">
              <div className="flex items-center gap-1.5 text-gray-600">
                <ShieldCheck className="w-4 h-4 text-[#1E9E5A] shrink-0" />
                <span className="font-semibold">0% Escrow Holding Risk</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-600">
                <CheckCircle2 className="w-4 h-4 text-[#FF8500] shrink-0" />
                <span className="font-semibold">Physical Inspection First</span>
              </div>
            </div>

            {/* Direct Support */}
            <div className="pt-2">
              <a
                href="https://wa.me/9779865575108?text=Namaste!%20I%20have%20an%20inquiry%20regarding%20RoomAndJob.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#1E9E5A] border border-emerald-200 text-xs font-bold transition shadow-2xs"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#1E9E5A]" />
                <span>WhatsApp: +977 9865575108</span>
              </a>
            </div>
          </div>

          {/* Column 2: Marketplace Discovery */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#073B70]">
              Marketplace
            </h4>
            <ul className="space-y-2 text-xs font-medium text-gray-600">
              <li>
                <Link href="/?tab=all" className="hover:text-[#073B70] transition flex items-center gap-1.5">
                  <span>All Active Listings</span>
                </Link>
              </li>
              <li>
                <Link href="/?tab=room" className="hover:text-[#073B70] transition flex items-center gap-1.5">
                  <Home className="w-3.5 h-3.5 text-[#073B70]" />
                  <span>Rooms &amp; Flats</span>
                </Link>
              </li>
              <li>
                <Link href="/?tab=job" className="hover:text-[#073B70] transition flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-[#073B70]" />
                  <span>Job Openings</span>
                </Link>
              </li>
              <li>
                <Link href="/?tab=thought" className="hover:text-[#1E9E5A] transition flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-[#1E9E5A]" />
                  <span>Community Chautari</span>
                </Link>
              </li>
              <li>
                <Link href="/?verified=true" className="hover:text-[#073B70] transition flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#1E9E5A]" />
                  <span>Verified Listings Only</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Posters & Landlords */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#073B70]">
              Posters &amp; Landlords
            </h4>
            <ul className="space-y-2 text-xs font-medium text-gray-600">
              <li>
                <Link href="/post" className="hover:text-[#FF8500] transition flex items-center gap-1.5 font-bold text-[#FF8500]">
                  <PlusCircle className="w-3.5 h-3.5 text-[#FF8500]" />
                  <span>Post Vacancy &amp; Earn</span>
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#073B70] transition">
                  Poster Dashboard
                </Link>
              </li>
              <li>
                <Link href="/wallet" className="hover:text-[#073B70] transition">
                  Wallet &amp; Earnings
                </Link>
              </li>
              <li>
                <Link href="/dashboard#holds" className="hover:text-[#073B70] transition">
                  48–72h Payment Holds
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#073B70] transition flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5 text-[#FF8500]" />
                  <span>Pro &amp; Premium Packages</span>
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#073B70] transition">
                  Get Verified Badge (Rs. 999/yr)
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Partners & Advertising */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#073B70]">
              Partners &amp; Ads
            </h4>
            <ul className="space-y-2 text-xs font-medium text-gray-600">
              <li>
                <Link href="/partners" className="hover:text-[#073B70] transition flex items-center gap-1.5 font-bold text-[#073B70]">
                  <span>✨ Partner Directory</span>
                  <span className="text-[9px] bg-blue-100 text-[#073B70] px-1.5 py-0.2 rounded-md font-bold">New</span>
                </Link>
              </li>
              <li>
                <Link href="/partners#advertise" className="hover:text-[#FF8500] transition flex items-center gap-1 font-semibold text-[#FF8500]">
                  <span>Advertise With Us</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </li>
              <li>
                <Link href="/partners?category=moving" className="hover:text-[#073B70] transition flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-gray-400" />
                  <span>Room Shifting Vans</span>
                </Link>
              </li>
              <li>
                <Link href="/partners?category=furniture" className="hover:text-[#073B70] transition flex items-center gap-1.5">
                  <Sofa className="w-3.5 h-3.5 text-gray-400" />
                  <span>Furniture &amp; Home Setup</span>
                </Link>
              </li>
              <li>
                <Link href="/partners?category=scooter" className="hover:text-[#073B70] transition">
                  Delivery Scooters &amp; Gear
                </Link>
              </li>
              <li>
                <Link href="/partners?category=internet" className="hover:text-[#073B70] transition">
                  High-Speed Internet / ISPs
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Safety, Trust & Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#073B70]">
              Safety &amp; Legal
            </h4>
            <ul className="space-y-2 text-xs font-medium text-gray-600">
              <li>
                <Link href="/terms" className="hover:text-[#073B70] transition">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#073B70] transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy#service-charge-policy" className="hover:text-[#073B70] transition font-semibold text-[#073B70]">
                  Service Charge &amp; Mediator Rule
                </Link>
              </li>
              <li>
                <Link href="/terms#anti-scam" className="hover:text-[#073B70] transition">
                  Anti-Scam &amp; Advance Warning
                </Link>
              </li>
              <li>
                <Link href="/terms#refund-policy" className="hover:text-[#073B70] transition">
                  Direct Resolution Guarantee
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Global Hubs Banner */}
        <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <div className="flex items-center gap-2 flex-wrap">
            <Globe className="w-4 h-4 text-[#073B70] shrink-0" />
            <span className="font-bold text-[#073B70]">Supported Regions:</span>
            <span>🇳🇵 Nepal</span>
            <span>•</span>
            <span>🇮🇳 India (Delhi NCR, Mumbai, Bengaluru)</span>
            <span>•</span>
            <span>🇰🇷 South Korea (Seoul, Incheon, Gyeonggi)</span>
            <span>•</span>
            <span>🇯🇵 Japan (Tokyo, Osaka, Nagoya)</span>
          </div>

          <div className="text-[11px] text-gray-400">
            Platform Currency: NPR (Rs) • INR (₹) • KRW (₩) • JPY (¥)
          </div>
        </div>

        {/* Bottom Copyright & Disclaimer */}
        <div className="pt-4 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-gray-400">
          <div>
            &copy; 2026 RoomAndJob.com. All rights reserved. Nepal &amp; International Direct Hub.
          </div>
          <div className="text-center md:text-right text-[11px] text-gray-400">
            RoomAndJob is a pure direct mediator and information platform. Landlords and seekers transact directly after physical inspection.
          </div>
        </div>

      </div>
    </footer>
  );
}
