import { UpgradePackage, UpgradeRequest } from '@/types';

export const UPGRADE_PACKAGES: UpgradePackage[] = [
  {
    id: 'FREE',
    name: 'Free Tier',
    tagline: '3 posts per month — ideal for individual owners, students & single listings',
    price: 0,
    annualPrice: 0,
    period: 'free',
    activeListingsLimit: 3,
    maxCommissionPercent: 15,
    hasVerificationBadge: false,
    searchBoost: 'Standard Search',
    features: [
      'Up to 3 posts per month',
      'Standard search placement & location cards',
      'Direct deal mediator transparency (up to 15% cap)',
      'Seeker Q&A comments & replies',
      'Standard Phone OTP / Gmail verification [P] / [A]'
    ],
    recommended: false,
    buttonLabel: 'Current Default'
  },
  {
    id: 'PRO',
    name: 'Pro',
    tagline: 'Rs. 100/month or Rs. 1,000/year — built for active landlords & employers',
    price: 100,
    annualPrice: 1000,
    period: 'month',
    activeListingsLimit: 15,
    maxCommissionPercent: 25,
    hasVerificationBadge: false,
    searchBoost: '2× Search Boost',
    badgeLabel: 'Rs. 100/mo • Rs. 1,000/yr',
    recommended: true,
    features: [
      'Up to 15 active room or job listings per month',
      '2× Boosted feed visibility in search & sliders',
      'Save Rs. 200 with Annual plan (Rs. 1,000/year)',
      'Service charge cap up to 25%',
      'Detailed lead analytics (views & seeker contacts)',
      'Priority WhatsApp & Email support'
    ],
    buttonLabel: 'Upgrade to Pro'
  },
  {
    id: 'BUSINESS',
    name: 'Premium',
    tagline: 'Rs. 200/month or Rs. 2,000/year — VIP Agency tier with Verified Shield Badge',
    price: 200,
    annualPrice: 2000,
    period: 'month',
    activeListingsLimit: 100,
    maxCommissionPercent: 30,
    hasVerificationBadge: true,
    searchBoost: 'Top-of-Feed #1 Priority',
    badgeLabel: 'Rs. 200/mo • Rs. 2,000/yr',
    recommended: false,
    features: [
      'Official Verified Shield Badge (✓ Verified ID / Agency)',
      'Up to 100 active listings simultaneously',
      'Save Rs. 400 with Annual plan (Rs. 2,000/year)',
      'Top-of-feed #1 ranking in all city & area feeds',
      'Maximum service charge cap flexibility (up to 30%)',
      '20% Discount on Homepage Hero Sponsored Ad Banners',
      'Featured placement in "Top Rated Agencies" carousel'
    ],
    buttonLabel: 'Upgrade to Premium'
  },
  {
    id: 'VERIFIED_YEARLY',
    name: 'Annual Verified Badge',
    tagline: 'Get the Official Verified Shield Badge on all your listings & profile for 1 year',
    price: 999,
    annualPrice: 999,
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
    billingCycle: 'monthly',
    amount: 200,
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
    billingCycle: 'annual',
    amount: 2000,
    paymentMethod: 'Bank Transfer',
    paymentReference: 'NABIL-TXN-449102',
    remarks: 'Real estate agency registration no. 48821/078. Requesting annual Premium plan with Verified Badge.',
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
    billingCycle: 'annual',
    amount: 1000,
    paymentMethod: 'Khalti',
    paymentReference: 'KHL-338192',
    remarks: 'Upgrading to annual Pro plan for room listings near Kirtipur university.',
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
    billingCycle: 'annual',
    amount: 999,
    paymentMethod: 'eSewa',
    paymentReference: 'ESW-VERIF-99124',
    remarks: 'Attached Citizenship Card (Front & Back) for official Rs. 999/yr Verified Badge verification.',
    status: 'PENDING',
    createdAt: '1 hour ago'
  }
];
