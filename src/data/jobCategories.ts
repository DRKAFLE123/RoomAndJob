export interface WorkplaceType {
  id: string;
  label: string;
  nepaliLabel: string;
  iconName: string;
  description: string;
}

export const WORKPLACE_TYPES: WorkplaceType[] = [
  {
    id: 'home',
    label: 'Home / Private Residence',
    nepaliLabel: 'घर / निजी आवास',
    iconName: 'Home',
    description: 'Private households for Home Care, Patient Care, Housekeeping, Nanny, Private Tutor',
  },
  {
    id: 'office',
    label: 'Corporate Office / Desk',
    nepaliLabel: 'कार्यालय / अफिस',
    iconName: 'Building',
    description: 'Corporate offices, commercial premises for Admin, Reception, Tally, IT, Support',
  },
  {
    id: 'healthcare',
    label: 'Hospital / Clinic / Care Center',
    nepaliLabel: 'अस्पताल / केयर सेन्टर',
    iconName: 'HeartPulse',
    description: 'Care homes, nursing institutions, clinics, rehabilitation centers',
  },
  {
    id: 'hospitality',
    label: 'Restaurant / Cafe / Hotel',
    nepaliLabel: 'रेस्टुरेन्ट / क्याफे / होटल',
    iconName: 'Coffee',
    description: 'Cafes, bakeries, dining halls, hotels, izakaya, food outlets',
  },
  {
    id: 'factory',
    label: 'Factory / Industrial Plant',
    nepaliLabel: 'कारखाना / फ्याक्ट्री',
    iconName: 'Factory',
    description: 'Manufacturing plants, assembly lines, packaging units, food processing',
  },
  {
    id: 'retail',
    label: 'Retail Store / Mart / Showroom',
    nepaliLabel: 'पसल / मार्ट / सोरुम',
    iconName: 'Store',
    description: 'Shopping marts, convenience stores (Konbini), clothing showrooms, grocery',
  },
  {
    id: 'education',
    label: 'School / College / Institute',
    nepaliLabel: 'विद्यालय / कलेज / इन्स्टिच्युट',
    iconName: 'GraduationCap',
    description: 'Schools, coaching centers, language academies, computer institutes',
  },
  {
    id: 'warehouse',
    label: 'Warehouse / Logistics Center',
    nepaliLabel: 'वेयरहाउस / लजिस्टिक',
    iconName: 'Truck',
    description: 'Courier hubs, sorting facilities, parcel distribution centers',
  },
  {
    id: 'agriculture',
    label: 'Farm / Agriculture / Greenhouse',
    nepaliLabel: 'फार्म / कृषि / ग्रीनहाउस',
    iconName: 'Sprout',
    description: 'Farming fields, greenhouse vegetable growing, poultry, livestock',
  },
  {
    id: 'remote',
    label: 'Remote / Work From Home (WFH)',
    nepaliLabel: 'रिमोट / घरबाटै',
    iconName: 'Laptop',
    description: '100% online/digital roles, graphic design, content, virtual assistance',
  },
  {
    id: 'outdoor',
    label: 'Outdoor / Field / Delivery',
    nepaliLabel: 'फिल्ड / डेलिभरी',
    iconName: 'Bike',
    description: 'Ride sharing, product deliveries, site visits, field sales',
  },
  {
    id: 'other',
    label: 'Other / Custom Premises',
    nepaliLabel: 'अन्य कार्यस्थल',
    iconName: 'PlusCircle',
    description: 'Salon, clinic, gym, studio, workshop, or custom workplace',
  },
];

export const JOB_CATEGORIES_BY_COUNTRY: Record<string, string[]> = {
  Nepal: [
    'Home Care & Elderly Care',
    'Office Assistant & Receptionist',
    'Accounting & Tally',
    'Barista & Cafe Staff',
    'Cook & Kitchen Helper',
    'Housekeeping & Maid',
    'IT, Web & Graphic Design',
    'Teaching & Tuition',
    'Delivery Rider & Driver',
    'Sales & Showroom Staff',
    'Security Guard',
    'Technical, Plumber & Electrician',
    'Other / General Jobs',
  ],
  India: [
    'Tech & Software Developer (IT/BPO)',
    'Hotel & Hospitality (Front Desk, Chef, Steward)',
    'Retail, Mall & Store Executive',
    'Customer Support & Telecalling (BPO/Call Center)',
    'Accounts, Billing & Back Office',
    'Delivery Partner & Logistics (Swiggy, Zomato, Blinkit, Porter)',
    'Hospital & Nursing Staff / Healthcare Aide',
    'Security Officer & Facility Supervisor',
    'Education, Tuition & Coaching Faculty',
    'Electrician, AC Technician & Facility Maintenance',
    'Other / General India Jobs',
  ],
  'South Korea': [
    'Factory & Manufacturing (제조업)',
    'Agriculture & Greenhouse (농축산업)',
    'Fisheries & Aquaculture (어업)',
    'Construction & Site Helper (건설업)',
    'Restaurant & Kitchen Staff (식당/주방)',
    'Home Care & Nursing Aide (요양보호사/간병)',
    'Hotel & Room Maid / Cleaning (호텔/청소)',
    'Convenience Store & Mart (편의점/마트)',
    'Logistics & Parcel Sorting (물류센터)',
    'Office & Translation / Support (사무/통역)',
    'Other / General Korea Jobs',
  ],
  Japan: [
    'Kaigo - Elderly Care & Nursing (介護)',
    'Food Service & Restaurant (外食業/飲食店)',
    'Building Cleaning & Hotel (ビルクリーニング/ホテル)',
    'Convenience Store - Konbini (コンビニ)',
    'Food & Beverage Manufacturing (飲食料品製造業)',
    'Agriculture & Farming (農業)',
    'Office & Bilingual Assistant (事務・通訳・IT)',
    'Logistics & Sorting (物流倉庫・仕分け)',
    'Construction & Technical (建設業)',
    'Other / General Japan Jobs',
  ],
};

export function getJobCategoriesForCountry(countryName: string = 'Nepal'): string[] {
  return JOB_CATEGORIES_BY_COUNTRY[countryName] || JOB_CATEGORIES_BY_COUNTRY['Nepal'];
}

export const ALL_JOB_CATEGORIES: string[] = Array.from(
  new Set(Object.values(JOB_CATEGORIES_BY_COUNTRY).flat())
);
