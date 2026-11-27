import { UpgradePackage, UpgradeRequest } from '@/types';

export const UPGRADE_PACKAGES: UpgradePackage[] = [
  {
    id: 'FREE',
    name: 'Starter / Basic',
    tagline: 'Best for individual owners, students, and single-room posters',
    price: 0,
    period: 'free',
    activeListingsLimit: 3,
    maxCommissionPercent: 15,
    hasVerificationBadge: false,
    searchBoost: 'Standard Search',
    features: [
      'Up to 3 active room or job listings',
      'Free slot recycling (mark "Taken" to post again)',
      'Standard search placement & location cards',
      'Direct deal mediator transparency',
      'Seeker Q&A comments & replies',
      'Standard Phone OTP verification [P] / [A]'
    ],
    recommended: false,
    buttonLabel: 'Current Default'
  },
  {
    id: 'PRO',
    name: 'Growth / Pro Landlord',
    tagline: 'Designed for landlords with multiple flats & growing employers',
    price: 999,
    period: 'month',
    activeListingsLimit: 15,
    maxCommissionPercent: 25,
    hasVerificationBadge: false,
    searchBoost: '2× Search Boost',
    badgeLabel: 'Most Popular',
    recommended: true,
    features: [
      'Up to 15 simultaneous active listings',
      '2× Boosted feed visibility in search & sliders',
      'Direct service charge cap up to 25%',
      'Detailed lead analytics (view counts & seeker contacts)',
      'Priority seeker inquiries highlighted in amber',
      'WhatsApp & Email ticketing support'
    ],
    buttonLabel: 'Request Pro Upgrade'
  },
  {
    id: 'BUSINESS',
    name: 'VIP Agency / Premium',
    tagline: 'For real estate agencies, commercial brokers, and top recruiters',
    price: 2499,
    period: 'month',
    activeListingsLimit: 100,
    maxCommissionPercent: 30,
    hasVerificationBadge: true, // VERIFICATION BADGE INCLUDED IN MOST PREMIUM PACKAGE!
    searchBoost: 'Top-of-Feed #1 Priority',
    badgeLabel: 'Includes Verified Badge',
    recommended: false,
    features: [
      'Official Verified Shield Badge (✓ Verified ID / Agency)',
      'Unlimited / 100 active listings simultaneously',
      'Top-of-feed #1 ranking in all cities & area feeds',
      'Maximum service charge cap flexibility (up to 30%)',
      '20% Discount on Homepage Hero Sponsored Ad Banners',
      'Featured placement in "Top Rated Agencies" carousel',
      'Dedicated 24/7 broker account manager on WhatsApp'
    ],
    buttonLabel: 'Request Premium Upgrade'
  },
  {
    id: 'VERIFIED_YEARLY',
    name: 'Annual Verified Badge',
    tagline: 'Get the Official Verified Shield Badge on all your listings & profile for 1 year',
    price: 999,
    period: 'year',
    activeListingsLimit: 3,
    maxCommissionPercent: 15,
    hasVerificationBadge: true,
    searchBoost: 'Official Verified Shield (✓)',
    badgeLabel: 'Rs. 999 / Year',
    recommended: false,
    features: [
      'Official Verified Shield Badge (✓) next to your name & all listings',
      'Government ID / Citizenship / License verification check',
      'Valid for 1 full year (365 days) from approval',
      'Builds instant trust with room seekers and direct employers',
      'Works seamlessly on Free or Pro accounts without Premium subscription',
      'Priority verification review within 24 hours'
    ],
    buttonLabel: 'Get Verified for Rs. 999 / Year'
  }
];

export const ANNUAL_VERIFICATION_PACKAGE: UpgradePackage = UPGRADE_PACKAGES[3];

export const INITIAL_UPGRADE_REQUESTS: UpgradeRequest[] = [
  {
    id: 'req_101',
    userId: 'user_aayush',
    userName: 'Aayush Shrestha',
    userPhone: '+9779841234567',
    userRole: 'person',
    currentPlan: 'FREE',
    requestedPackage: 'BUSINESS',
    amount: 2499,
    paymentMethod: 'eSewa',
    paymentReference: 'ESW-98234-KTM',
    remarks: 'Managing 6 student flats near Baneshwor. Attached citizenship card front/back for official Verified Badge.',
    status: 'PENDING',
    createdAt: '2 hours ago'
  },
  {
    id: 'req_102',
    userId: 'user_ram',
    userName: 'Kathmandu Ghar Jagga Kendra',
    userPhone: '+9779851122334',
    userRole: 'agency',
    currentPlan: 'PRO',
    requestedPackage: 'BUSINESS',
    amount: 2499,
    paymentMethod: 'Bank Transfer',
    paymentReference: 'NABIL-TXN-449102',
    remarks: 'Real estate agency registration no. 48821/078. Requesting official Registered Agency verification badge.',
    status: 'PENDING',
    createdAt: '5 hours ago'
  },
  {
    id: 'req_103',
    userId: 'user_suman',
    userName: 'Suman Thapa',
    userPhone: '+9779861234567',
    userRole: 'person',
    currentPlan: 'FREE',
    requestedPackage: 'PRO',
    amount: 999,
    paymentMethod: 'Khalti',
    paymentReference: 'KHL-338192',
    remarks: 'Upgrading to post 4 room listings near Kirtipur university.',
    status: 'APPROVED',
    createdAt: 'Yesterday',
    reviewedAt: 'Yesterday',
    reviewedBy: 'Super Admin',
    adminNote: 'Payment verified via Khalti statement.'
  },
  {
    id: 'req_104',
    userId: 'user_bikash',
    userName: 'Bikash Karki',
    userPhone: '+9779849988776',
    userRole: 'person',
    currentPlan: 'FREE',
    requestedPackage: 'VERIFIED_YEARLY',
    amount: 999,
    paymentMethod: 'eSewa',
    paymentReference: 'ESW-VERIF-99124',
    remarks: 'Attached Citizenship Card (Front & Back) for official Rs. 999/yr Verified Badge verification.',
    status: 'PENDING',
    createdAt: '1 hour ago'
  }
];
