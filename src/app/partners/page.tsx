'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { SponsoredBanner } from '@/types';
import { 
  getStoredPartners, 
  saveInquiry, 
  PartnerInquiry 
} from '@/data/partnersStore';
import { 
  Truck, 
  Sofa, 
  Wifi, 
  Bike, 
  GraduationCap, 
  Tag, 
  MapPin, 
  MessageCircle, 
  PhoneCall, 
  ShieldCheck, 
  ExternalLink, 
  PlusCircle, 
  CheckCircle2, 
  Sparkles,
  ArrowRight,
  Send,
  Building2,
  Globe
} from 'lucide-react';

export default function PartnersPage() {
  const [partners, setPartners] = useState<SponsoredBanner[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>('Nepal');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Advertise Form State
  const [inquiryBusinessName, setInquiryBusinessName] = useState('');
  const [inquiryCategory, setInquiryCategory] = useState('moving');
  const [inquiryCountry, setInquiryCountry] = useState('Nepal');
  const [inquiryCity, setInquiryCity] = useState('');
  const [inquiryContactPerson, setInquiryContactPerson] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [inquiryWhatsapp, setInquiryWhatsapp] = useState('');
  const [inquiryDescription, setInquiryDescription] = useState('');
  const [inquiryDiscount, setInquiryDiscount] = useState('');
  const [isSubmittingInquiry, setIsSubmittingInquiry] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(false);

  // Load partners on mount & sync on storage events
  useEffect(() => {
    setPartners(getStoredPartners());

    const handleUpdate = () => {
      setPartners(getStoredPartners());
    };
    window.addEventListener('roomandjob_partners_updated', handleUpdate);
    return () => window.removeEventListener('roomandjob_partners_updated', handleUpdate);
  }, []);

  // Filter partners
  const filteredPartners = useMemo(() => {
    return partners.filter((p) => {
      const matchActive = p.isActive;
      const matchCountry = selectedCountry === 'All' || p.country === selectedCountry || p.country === 'Global';
      const matchCategory = selectedCategory === 'all' || p.category === selectedCategory;
      const matchSearch = searchQuery.trim() === '' || 
        p.partnerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.city && p.city.toLowerCase().includes(searchQuery.toLowerCase())) ||
        p.subtitle.toLowerCase().includes(searchQuery.toLowerCase());

      return matchActive && matchCountry && matchCategory && matchSearch;
    });
  }, [partners, selectedCountry, selectedCategory, searchQuery]);

  const handleContactPartner = (partner: SponsoredBanner, method: 'whatsapp' | 'phone') => {
    partner.clicksCount = (partner.clicksCount || 0) + 1;
    setToastMessage(`Connecting to ${partner.partnerName} via ${method === 'whatsapp' ? 'WhatsApp' : 'Phone'}...`);
    setTimeout(() => setToastMessage(null), 3500);

    if (method === 'whatsapp') {
      const cleanPhone = partner.whatsappNumber.replace(/[^0-9]/g, '');
      const encodedMsg = encodeURIComponent(partner.prefilledMessage || `Hello! I saw your listing on RoomAndJob.com and would like to inquire about your services.`);
      window.open(`https://wa.me/${cleanPhone}?text=${encodedMsg}`, '_blank');
    } else {
      window.open(`tel:${partner.phoneNumber}`, '_self');
    }
  };

  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryBusinessName.trim() || !inquiryPhone.trim()) return;

    setIsSubmittingInquiry(true);
    try {
      saveInquiry({
        businessName: inquiryBusinessName.trim(),
        category: inquiryCategory,
        country: inquiryCountry,
        city: inquiryCity.trim() || 'Kathmandu',
        contactPerson: inquiryContactPerson.trim() || inquiryBusinessName,
        phone: inquiryPhone.trim(),
        whatsapp: inquiryWhatsapp.trim() || inquiryPhone.trim(),
        offerDescription: inquiryDescription.trim(),
        discountOffer: inquiryDiscount.trim() || undefined,
      });

      setInquirySuccess(true);
      setInquiryBusinessName('');
      setInquiryCity('');
      setInquiryContactPerson('');
      setInquiryPhone('');
      setInquiryWhatsapp('');
      setInquiryDescription('');
      setInquiryDiscount('');

      setTimeout(() => {
        setInquirySuccess(false);
      }, 5000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingInquiry(false);
    }
  };

  const getCategoryMeta = (category: string) => {
    switch (category) {
      case 'moving':
        return { label: 'Room Shifting & Movers', icon: <Truck className="w-3.5 h-3.5 text-[#FF8500]" />, bg: 'bg-amber-50 text-amber-800 border-amber-200' };
      case 'furniture':
        return { label: 'Furniture & Setup', icon: <Sofa className="w-3.5 h-3.5 text-[#1E9E5A]" />, bg: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
      case 'internet':
        return { label: 'High-Speed Wi-Fi / ISP', icon: <Wifi className="w-3.5 h-3.5 text-blue-600" />, bg: 'bg-blue-50 text-blue-800 border-blue-200' };
      case 'scooter':
        return { label: 'Delivery Scooters & Gear', icon: <Bike className="w-3.5 h-3.5 text-purple-600" />, bg: 'bg-purple-50 text-purple-800 border-purple-200' };
      case 'training':
        return { label: 'Language & Skills', icon: <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />, bg: 'bg-indigo-50 text-indigo-800 border-indigo-200' };
      default:
        return { label: 'Verified Service', icon: <Building2 className="w-3.5 h-3.5 text-gray-600" />, bg: 'bg-gray-100 text-gray-800 border-gray-200' };
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F5F9] flex flex-col font-sans">
      <Navbar
        currentCountry={selectedCountry}
        onSelectCountry={setSelectedCountry}
        activeTab="all"
        onSelectTab={() => {}}
      />

      {/* Floating Lead Toast */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-[#073B70] text-white text-xs font-semibold px-4 py-3 rounded-2xl shadow-xl border border-[#FF8500]/50 flex items-center gap-2 animate-bounce">
          <MessageCircle className="w-4 h-4 text-[#1E9E5A]" />
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
        
        {/* HERO BANNER SECTION */}
        <div className="relative rounded-3xl bg-gradient-to-r from-[#073B70] via-[#094888] to-[#0d59a8] p-6 sm:p-10 text-white overflow-hidden shadow-sm">
          <div className="absolute top-0 right-1/4 w-72 h-72 bg-[#FF8500]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 right-0 w-80 h-80 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-3.5">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-3 py-1 rounded-full text-xs font-bold text-white shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#FF8500]" />
              <span>Official Business &amp; Service Partners</span>
              <span className="text-gray-300">•</span>
              <span>{selectedCountry}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Essential Services for Tenants &amp; Job Seekers.
            </h1>

            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed font-medium">
              Verified local luggage shifting vans, furniture stores, Wi-Fi installations, and delivery scooters with <strong>exclusive discounts for RoomAndJob users</strong>.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href="#advertise"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white font-black text-xs shadow-md transition transform active:scale-95 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-white" />
                <span>Advertise Your Business Here</span>
              </a>

              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition cursor-pointer backdrop-blur-xs"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#1E9E5A]" />
                <span>Admin Partner Hub</span>
              </Link>
            </div>
          </div>
        </div>

        {/* FILTER BAR: CATEGORY TABS & SEARCH */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-xs border border-[#DDE3EA] space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search partner by name, city, service..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:outline-none focus:border-[#073B70] text-[#263445]"
              />
              <Tag className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            </div>

            {/* Country Filter Toggle */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {(['Nepal', 'South Korea', 'Japan', 'All'] as const).map((country) => (
                <button
                  key={country}
                  type="button"
                  onClick={() => setSelectedCountry(country)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                    selectedCountry === country
                      ? 'bg-[#073B70] text-white shadow-2xs'
                      : 'bg-[#F2F5F9] text-gray-600 hover:text-[#073B70]'
                  }`}
                >
                  {country === 'Nepal' && '🇳🇵 Nepal'}
                  {country === 'South Korea' && '🇰🇷 South Korea'}
                  {country === 'Japan' && '🇯🇵 Japan'}
                  {country === 'All' && '🌐 All Countries'}
                </button>
              ))}
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
            {[
              { id: 'all', label: 'All Services', icon: null },
              { id: 'moving', label: 'Room Shifting & Movers', icon: <Truck className="w-3.5 h-3.5" /> },
              { id: 'furniture', label: 'Furniture & Appliances', icon: <Sofa className="w-3.5 h-3.5" /> },
              { id: 'internet', label: 'High-Speed Wi-Fi / ISP', icon: <Wifi className="w-3.5 h-3.5" /> },
              { id: 'scooter', label: 'Delivery Scooters & Gear', icon: <Bike className="w-3.5 h-3.5" /> },
              { id: 'training', label: 'Training & Job Skills', icon: <GraduationCap className="w-3.5 h-3.5" /> },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition shrink-0 cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#FF8500] text-white shadow-2xs'
                    : 'bg-[#F2F5F9] text-[#263445] hover:bg-gray-200'
                }`}
              >
                {cat.icon}
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* PARTNERS DIRECTORY GRID */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-black text-[#073B70]">
              Available Partners ({filteredPartners.length})
            </h2>
            <span className="text-xs text-gray-500">
              Showing active advertisers in {selectedCountry}
            </span>
          </div>

          {filteredPartners.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-[#DDE3EA] space-y-3">
              <Building2 className="w-10 h-10 text-gray-300 mx-auto" />
              <h3 className="font-bold text-base text-[#263445]">No partners found for this filter</h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                No active advertisers match your selected category and country. Try selecting &quot;All Countries&quot; or advertise your business here.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCountry('All');
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 bg-[#073B70] text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer hover:bg-[#062f59]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPartners.map((partner) => {
                const meta = getCategoryMeta(partner.category);

                return (
                  <div
                    key={partner.id}
                    className="bg-white rounded-3xl border border-[#DDE3EA] hover:border-[#073B70]/30 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden group"
                  >
                    <div>
                      {/* Top Header Card */}
                      <div 
                        className="p-5 text-white relative overflow-hidden"
                        style={{
                          background: `linear-gradient(135deg, ${partner.gradientFrom || '#073B70'} 0%, ${partner.gradientTo || '#0B56A4'} 100%)`
                        }}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className={`inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border shadow-2xs ${meta.bg}`}>
                            {meta.icon}
                            <span>{partner.badge || meta.label}</span>
                          </span>

                          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-white/20 backdrop-blur-xs text-white px-2 py-0.5 rounded-full">
                            <MapPin className="w-3 h-3" />
                            <span>{partner.city || partner.country}</span>
                          </span>
                        </div>

                        <h3 className="text-base sm:text-lg font-black text-white leading-snug">
                          {partner.title}
                        </h3>

                        <span className="text-xs text-blue-100 font-bold block mt-1">
                          By {partner.partnerName}
                        </span>
                      </div>

                      {/* Body Content */}
                      <div className="p-5 space-y-3">
                        <p className="text-xs text-gray-600 leading-relaxed font-medium">
                          {partner.subtitle}
                        </p>

                        {/* Special Discount Perk */}
                        {partner.discountText && (
                          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#1E9E5A] flex items-center gap-2 shadow-2xs">
                            <Tag className="w-4 h-4 text-[#1E9E5A] shrink-0" />
                            <span>{partner.discountText}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Footer Contact Actions */}
                    <div className="p-5 pt-0 border-t border-gray-100 mt-2 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleContactPartner(partner, 'whatsapp')}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleContactPartner(partner, 'phone')}
                        className="w-full py-2.5 rounded-xl bg-[#F2F5F9] hover:bg-gray-200 text-[#073B70] font-extrabold text-xs transition flex items-center justify-center gap-1.5 border border-[#DDE3EA] cursor-pointer"
                      >
                        <PhoneCall className="w-3.5 h-3.5 text-[#073B70]" />
                        <span>Call Direct</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* =========================================================================
            "ADVERTISE YOUR BUSINESS HERE" INQUIRY FORM SECTION
           ========================================================================= */}
        <div id="advertise" className="scroll-mt-20">
          <div className="bg-white rounded-3xl border-2 border-[#073B70]/15 p-6 sm:p-10 shadow-sm space-y-6">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-100">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 bg-[#FF8500]/10 text-[#FF8500] px-3 py-1 rounded-full text-xs font-bold">
                  <MegaphoneIcon />
                  <span>Business Partnership &amp; Advertising</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-[#073B70]">
                  Want to Advertise Your Business on RoomAndJob?
                </h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  Reach thousands of students, tenants, and employers actively looking for room shifting, home furniture, Wi-Fi, and transport every day.
                </p>
              </div>

              <div className="shrink-0 flex items-center gap-2">
                <a
                  href="https://wa.me/9779865575108?text=Hello%20RoomAndJob!%20I%20am%20interested%20in%20advertising%20my%20business%20on%20your%20platform."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-xs transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Direct WhatsApp Inquiries</span>
                </a>
              </div>
            </div>

            {/* Success Alert */}
            {inquirySuccess && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 text-[#1E9E5A] shrink-0" />
                <span>
                  Thank you! Your advertising inquiry has been submitted directly to the RoomAndJob Admin Desk. We will contact you via WhatsApp / Phone within 24 hours.
                </span>
              </div>
            )}

            {/* Inquiry Submission Form */}
            <form onSubmit={handleSubmitInquiry} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                
                {/* Business Name */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#263445] block">
                    Business / Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kathmandu Fast Shifting Express"
                    value={inquiryBusinessName}
                    onChange={(e) => setInquiryBusinessName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:outline-none focus:border-[#073B70] text-xs font-medium text-[#263445]"
                  />
                </div>

                {/* Category */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#263445] block">
                    Service Category *
                  </label>
                  <select
                    value={inquiryCategory}
                    onChange={(e) => setInquiryCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:outline-none focus:border-[#073B70] text-xs font-semibold text-[#263445]"
                  >
                    <option value="moving">Room Shifting Vans &amp; Movers</option>
                    <option value="furniture">Furniture &amp; Home Setup</option>
                    <option value="internet">High-Speed Wi-Fi / ISP</option>
                    <option value="scooter">Delivery Scooters &amp; Job Gear</option>
                    <option value="training">Language, SSW &amp; Job Training</option>
                    <option value="other">Other Commercial Service</option>
                  </select>
                </div>

                {/* Country */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#263445] block">
                    Country Target *
                  </label>
                  <select
                    value={inquiryCountry}
                    onChange={(e) => setInquiryCountry(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:outline-none focus:border-[#073B70] text-xs font-semibold text-[#263445]"
                  >
                    <option value="Nepal">Nepal</option>
                    <option value="South Korea">South Korea</option>
                    <option value="Japan">Japan</option>
                    <option value="Global">Global / All</option>
                  </select>
                </div>

                {/* City / Hub */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#263445] block">
                    City / Operating Area *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kathmandu Valley, Pokhara, Seoul"
                    value={inquiryCity}
                    onChange={(e) => setInquiryCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:outline-none focus:border-[#073B70] text-xs font-medium text-[#263445]"
                  />
                </div>

                {/* Contact Person */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#263445] block">
                    Contact Person Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Suresh Shrestha"
                    value={inquiryContactPerson}
                    onChange={(e) => setInquiryContactPerson(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:outline-none focus:border-[#073B70] text-xs font-medium text-[#263445]"
                  />
                </div>

                {/* Phone & WhatsApp */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#263445] block">
                    WhatsApp / Phone Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +9779800000000"
                    value={inquiryPhone}
                    onChange={(e) => setInquiryPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:outline-none focus:border-[#073B70] text-xs font-medium text-[#263445]"
                  />
                </div>

              </div>

              {/* Offer Description */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#263445] block">
                  Description of What You Want to Advertise *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Tell us what service or product you offer and how you want to advertise to RoomAndJob users..."
                  value={inquiryDescription}
                  onChange={(e) => setInquiryDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:outline-none focus:border-[#073B70] text-xs font-medium text-[#263445] resize-none"
                />
              </div>

              {/* Exclusive Discount for RoomAndJob users */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#263445] flex items-center justify-between">
                  <span>Exclusive Discount / Perk for RoomAndJob Users (Optional)</span>
                  <span className="text-[10px] text-gray-400">Higher engagement guaranteed</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. 10% Discount with RoomAndJob voucher, or Free Delivery"
                  value={inquiryDiscount}
                  onChange={(e) => setInquiryDiscount(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F2F5F9] border border-[#DDE3EA] focus:outline-none focus:border-[#073B70] text-xs font-medium text-[#263445]"
                />
              </div>

              {/* Submit CTA */}
              <div className="pt-2 flex items-center justify-between">
                <span className="text-[11px] text-gray-500">
                  Our admin reviews advertising requests within 24 hours.
                </span>

                <button
                  type="submit"
                  disabled={isSubmittingInquiry}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FF5500] hover:from-[#e66a00] hover:to-[#e64a00] text-white font-black text-xs shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5 text-white" />
                  <span>{isSubmittingInquiry ? 'Submitting...' : 'Submit Advertising Request'}</span>
                </button>
              </div>

            </form>

          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}

function MegaphoneIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 11 18-5v12L3 14v-3z" />
      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
    </svg>
  );
}
