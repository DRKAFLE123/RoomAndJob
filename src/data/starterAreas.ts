export interface StarterArea {
  country: 'Nepal' | 'India' | 'South Korea' | 'Japan';
  city: string;
  district: string;
  nameEn: string;
  nameNe: string;
  aliases: string;
  municipality: string;
  ward: number | null;
}

export interface CityOption {
  value: string;
  labelEn: string;
  labelLocal: string;
  country: 'Nepal' | 'India' | 'South Korea' | 'Japan';
}

export const CITIES_CONFIG: CityOption[] = [
  // Nepal
  { value: 'Kathmandu', labelEn: 'Kathmandu', labelLocal: 'काठमाडौँ', country: 'Nepal' },
  { value: 'Lalitpur', labelEn: 'Lalitpur', labelLocal: 'ललितपुर', country: 'Nepal' },
  { value: 'Bhaktapur', labelEn: 'Bhaktapur', labelLocal: 'भक्तपुर', country: 'Nepal' },
  { value: 'Kirtipur', labelEn: 'Kirtipur', labelLocal: 'कीर्तिपुर', country: 'Nepal' },
  { value: 'Pokhara', labelEn: 'Pokhara', labelLocal: 'पोखरा', country: 'Nepal' },
  { value: 'Butwal', labelEn: 'Butwal', labelLocal: 'बुटवल', country: 'Nepal' },
  { value: 'Dhangadhi', labelEn: 'Dhangadhi', labelLocal: 'धनगढी', country: 'Nepal' },
  { value: 'Chitwan', labelEn: 'Chitwan', labelLocal: 'चितवन / भरतपुर', country: 'Nepal' },

  // India
  { value: 'Delhi NCR', labelEn: 'Delhi NCR', labelLocal: 'दिल्ली एन.सी.आर', country: 'India' },
  { value: 'Bengaluru', labelEn: 'Bengaluru', labelLocal: 'बेंगलुरु', country: 'India' },
  { value: 'Mumbai', labelEn: 'Mumbai', labelLocal: 'मुंबई', country: 'India' },
  { value: 'Pune', labelEn: 'Pune', labelLocal: 'पुणे', country: 'India' },
  { value: 'Hyderabad', labelEn: 'Hyderabad', labelLocal: 'हैदराबाद', country: 'India' },
  { value: 'Kolkata', labelEn: 'Kolkata', labelLocal: 'कोलकाता', country: 'India' },
  { value: 'Chandigarh', labelEn: 'Chandigarh', labelLocal: 'चंडीगढ़', country: 'India' },

  // South Korea
  { value: 'Seoul', labelEn: 'Seoul', labelLocal: '서울', country: 'South Korea' },
  { value: 'Ansan', labelEn: 'Ansan', labelLocal: '안산', country: 'South Korea' },
  { value: 'Suwon', labelEn: 'Suwon', labelLocal: '수원', country: 'South Korea' },
  { value: 'Busan', labelEn: 'Busan', labelLocal: '부산', country: 'South Korea' },
  { value: 'Daegu', labelEn: 'Daegu', labelLocal: '대구', country: 'South Korea' },

  // Japan
  { value: 'Tokyo', labelEn: 'Tokyo', labelLocal: '東京', country: 'Japan' },
  { value: 'Osaka', labelEn: 'Osaka', labelLocal: '大阪', country: 'Japan' },
  { value: 'Nagoya', labelEn: 'Nagoya', labelLocal: '名古屋', country: 'Japan' },
  { value: 'Fukuoka', labelEn: 'Fukuoka', labelLocal: '福岡', country: 'Japan' },
  { value: 'Yokohama', labelEn: 'Yokohama', labelLocal: '横浜', country: 'Japan' },
];

export const CITIES_BY_COUNTRY: Record<string, string[]> = {
  Nepal: [
    'All Cities',
    'Kathmandu',
    'Lalitpur',
    'Bhaktapur',
    'Kirtipur',
    'Pokhara',
    'Butwal',
    'Dhangadhi',
    'Chitwan',
  ],
  India: [
    'All Cities',
    'Delhi NCR',
    'Bengaluru',
    'Mumbai',
    'Pune',
    'Hyderabad',
    'Kolkata',
    'Chandigarh',
  ],
  'South Korea': ['All Cities', 'Seoul', 'Ansan', 'Suwon', 'Busan', 'Daegu'],
  Japan: ['All Cities', 'Tokyo', 'Osaka', 'Nagoya', 'Fukuoka', 'Yokohama'],
};

export const STARTER_AREAS: StarterArea[] = [
  // =========================================================================
  // 1. KATHMANDU (Comprehensive Neighborhoods & Toles)
  // =========================================================================
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'New Baneshwor', nameNe: 'नयाँ बानेश्वर', aliases: 'Baneshwor, Parliament, Eyeplex Mall', municipality: 'Kathmandu Metropolitian City', ward: 10 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Old Baneshwor', nameNe: 'पुरानो बानेश्वर', aliases: 'Purano Baneshwor, Apex College', municipality: 'Kathmandu Metropolitian City', ward: 31 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Shankhamul', nameNe: 'शंखमुल', aliases: 'Sankhamul, Shankhamul Bridge', municipality: 'Kathmandu Metropolitian City', ward: 31 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Minbhawan', nameNe: 'मीनभवन', aliases: 'Commerce Campus Minbhawan', municipality: 'Kathmandu Metropolitian City', ward: 31 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Shantinagar', nameNe: 'शान्तिनगर', aliases: 'Shanti Nagar, Gate', municipality: 'Kathmandu Metropolitian City', ward: 31 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Thapagaun', nameNe: 'थापागाउँ', aliases: 'Thapa Gaun Baneshwor', municipality: 'Kathmandu Metropolitian City', ward: 10 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Koteshwor', nameNe: 'कोटेश्वर', aliases: 'Koteshwar, Bhatbhateni Koteshwor', municipality: 'Kathmandu Metropolitian City', ward: 32 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Tinkune', nameNe: 'तीनकुने', aliases: 'Tin Kune Chowk', municipality: 'Kathmandu Metropolitian City', ward: 32 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Jadibuti', nameNe: 'जडीबुटी', aliases: 'Jadibuti Chowk, Manohara Bridge', municipality: 'Kathmandu Metropolitian City', ward: 32 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Subidhanagar', nameNe: 'सुविधानगर', aliases: 'Subidha Nagar Tinkune', municipality: 'Kathmandu Metropolitian City', ward: 32 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Chabahil', nameNe: 'चाबहिल', aliases: 'Chabahil Chowk, KL Tower, Stupa', municipality: 'Kathmandu Metropolitian City', ward: 7 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Mitrapark', nameNe: 'मित्रपार्क', aliases: 'Mitra Park, Boys Union', municipality: 'Kathmandu Metropolitian City', ward: 7 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Gaushala', nameNe: 'गौशाला', aliases: 'Pashupatinath, Gaushala Chowk', municipality: 'Kathmandu Metropolitian City', ward: 8 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Battisputali', nameNe: 'बत्तीसपुतली', aliases: 'Dwarika Hotel Area', municipality: 'Kathmandu Metropolitian City', ward: 9 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Sinamangal', nameNe: 'सिनामंगल', aliases: 'KMC Hospital Sinamangal', municipality: 'Kathmandu Metropolitian City', ward: 9 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Airport', nameNe: 'विमानस्थल / त्रिभुवन एयरपोर्ट', aliases: 'TIA, Golden Gate, Airport Gate', municipality: 'Kathmandu Metropolitian City', ward: 9 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Kalopul', nameNe: 'कालोपुल', aliases: 'Kalo Pul, Siphal', municipality: 'Kathmandu Metropolitian City', ward: 5 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Ratopul', nameNe: 'रातोपुल', aliases: 'Rato Pul, Dhobi Khola', municipality: 'Kathmandu Metropolitian City', ward: 30 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Setopul', nameNe: 'सेतोपul', aliases: 'Seto Pul Maitidevi', municipality: 'Kathmandu Metropolitian City', ward: 30 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Maitidevi', nameNe: 'मैतीदेवी', aliases: 'Maitidevi Temple, Chowk', municipality: 'Kathmandu Metropolitian City', ward: 30 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Gyaneshwor', nameNe: 'ज्ञानेश्वर', aliases: 'German Embassy, Gyaneshwar', municipality: 'Kathmandu Metropolitian City', ward: 30 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Dillibazar', nameNe: 'डिल्लीबजार', aliases: 'Dilli Bazaar, Char Khal', municipality: 'Kathmandu Metropolitian City', ward: 29 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Putalisadak', nameNe: 'पुतलीसडक', aliases: 'Star Mall, Shankar Dev Campus', municipality: 'Kathmandu Metropolitian City', ward: 28 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Bagbazar', nameNe: 'बागबजार', aliases: 'PK Campus Bagbazar', municipality: 'Kathmandu Metropolitian City', ward: 28 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Anamnagar', nameNe: 'अनामनगर', aliases: 'Singha Durbar North Gate, Hanumansthan', municipality: 'Kathmandu Metropolitian City', ward: 29 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Ghantaghar', nameNe: 'घण्टाघर', aliases: 'Tri-Chandra Campus, Clock Tower', municipality: 'Kathmandu Metropolitian City', ward: 28 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Thamel', nameNe: 'ठमेल', aliases: 'Chaksibari, Mandala Street, Thamel Marg', municipality: 'Kathmandu Metropolitian City', ward: 26 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Paknajol', nameNe: 'पक्नाजोल', aliases: 'Paknajol Thamel, Chhetrapati Height', municipality: 'Kathmandu Metropolitian City', ward: 16 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Chhetrapati', nameNe: 'क्षेत्रपाटी', aliases: 'Chhetrapati Free Clinic, Dhobichaur', municipality: 'Kathmandu Metropolitian City', ward: 17 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Asan', nameNe: 'असन', aliases: 'Ason Chowk, Annapurna Temple', municipality: 'Kathmandu Metropolitian City', ward: 25 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'New Road', nameNe: 'नयाँ सडक (न्यूरोड)', aliases: 'Newroad, Pipalbot, Bishal Bazar', municipality: 'Kathmandu Metropolitian City', ward: 22 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Lazimpat', nameNe: 'लाजिम्पाट', aliases: 'Radisson Hotel, French Embassy', municipality: 'Kathmandu Metropolitian City', ward: 2 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Baluwatar', nameNe: 'बालुवाटार', aliases: 'PM Quarter, Nepal Rastra Bank', municipality: 'Kathmandu Metropolitian City', ward: 4 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Maharajgunj', nameNe: 'महाराजगंज', aliases: 'Teaching Hospital, TUTH, US Embassy, Narayan Gopal Chowk', municipality: 'Kathmandu Metropolitian City', ward: 3 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Panipokhari', nameNe: 'पानीपोखरी', aliases: 'Japanese Embassy Panipokhari', municipality: 'Kathmandu Metropolitian City', ward: 3 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Samakhusi', nameNe: 'सामाखुसी', aliases: 'Samakhushi Town Planning, Chowk', municipality: 'Kathmandu Metropolitian City', ward: 26 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Gongabu', nameNe: 'गोंगबु', aliases: 'New Bus Park, Naya Buspark Gongabu', municipality: 'Kathmandu Metropolitian City', ward: 26 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Machhapokhari', nameNe: 'माछापोखरी', aliases: 'Machha Pokhari Chowk, Balaju Bypass', municipality: 'Kathmandu Metropolitian City', ward: 16 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Balaju', nameNe: 'बालाजु', aliases: 'Balaju Industrial, Baise Dhara', municipality: 'Kathmandu Metropolitian City', ward: 16 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Sorhakhutte', nameNe: 'सोह्रखुट्टे', aliases: 'Sorhakhutte Chowk, Nayabazar Road', municipality: 'Kathmandu Metropolitian City', ward: 16 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Nayabazar', nameNe: 'नयाँबजार', aliases: 'Naya Bazaar Town Planning', municipality: 'Kathmandu Metropolitian City', ward: 16 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Basundhara', nameNe: 'वसुन्धरा', aliases: 'Basundhara Chowk, Ringroad', municipality: 'Kathmandu Metropolitian City', ward: 3 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Dhapasi', nameNe: 'धापासी', aliases: 'Dhapasi Height, Nature Club', municipality: 'Tokha Municipality', ward: 6 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Tokha', nameNe: 'टोखा', aliases: 'Tokha Chandeshwori, Grande Hospital Area', municipality: 'Tokha Municipality', ward: 2 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Budhanilkantha', nameNe: 'बुढानीलकण्ठ', aliases: 'Budhanilkantha Temple, Deuba Chowk', municipality: 'Budhanilkantha Municipality', ward: 3 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Golfutar', nameNe: 'गल्फुटार', aliases: 'Golfutar Chowk, Bansbari Road', municipality: 'Budhanilkantha Municipality', ward: 8 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Mandikhatar', nameNe: 'मण्डीखाटार', aliases: 'Mandikhatar Chowk, HAMS Hospital', municipality: 'Budhanilkantha Municipality', ward: 9 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Sukedhara', nameNe: 'सुकेधारा', aliases: 'Sukedhara Chowk, Dhumbarahi', municipality: 'Kathmandu Metropolitian City', ward: 4 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Dhumbarahi', nameNe: 'धुम्बाराही', aliases: 'Dhumbarahi Chowk, Sankha Park', municipality: 'Kathmandu Metropolitian City', ward: 4 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Kapan', nameNe: 'कपन', aliases: 'Kapan Monastery, Faika, Milan Chowk', municipality: 'Budhanilkantha Municipality', ward: 11 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Paiyatar', nameNe: 'पैंयाटार', aliases: 'Paiyatar Kapan', municipality: 'Budhanilkantha Municipality', ward: 11 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Boudha', nameNe: 'बौद्ध', aliases: 'Boudhanath Stupa, Ramhiti, Tusal', municipality: 'Kathmandu Metropolitian City', ward: 6 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Jorpati', nameNe: 'जोरपाटी', aliases: 'Jorpati Chowk, Narayantar, Attarkhel, Nepal Medical College', municipality: 'Gokarneshwor Municipality', ward: 5 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Mulpani', nameNe: 'मूलपानी', aliases: 'Mulpani Cricket Ground, Chaur', municipality: 'Kageshwori Manohara Municipality', ward: 6 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Thali', nameNe: 'थली', aliases: 'Thali Danchhi Road', municipality: 'Kageshwori Manohara Municipality', ward: 5 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Kalanki', nameNe: 'कलंकी', aliases: 'Kalanki Underpass, Khasi Bazaar', municipality: 'Kathmandu Metropolitian City', ward: 14 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Balkhu', nameNe: 'बल्खु', aliases: 'Balkhu Ringroad, TU Road Balkhu', municipality: 'Kathmandu Metropolitian City', ward: 14 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Kuleshwor', nameNe: 'कुलेश्वर', aliases: 'Kuleshwor Awas, Housing', municipality: 'Kathmandu Metropolitian City', ward: 14 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Kalimati', nameNe: 'कालीमाटी', aliases: 'Tarkari Bazar, Kalimati Chowk', municipality: 'Kathmandu Metropolitian City', ward: 13 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Teku', nameNe: 'टेकु', aliases: 'Teku Hospital, Pachali', municipality: 'Kathmandu Metropolitian City', ward: 12 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Tripureshwor', nameNe: 'त्रिपुरेश्वर', aliases: 'Dasharath Stadium, World Trade Centre', municipality: 'Kathmandu Metropolitian City', ward: 11 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Thapathali', nameNe: 'थापाथली', aliases: 'Thapathali Campus, Norvic Hospital', municipality: 'Kathmandu Metropolitian City', ward: 11 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Sitapaila', nameNe: 'सीतापाइला', aliases: 'Sitapaila Chowk, Ramkot Road', municipality: 'Nagarjun Municipality', ward: 4 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Swayambhu', nameNe: 'स्वयम्भू', aliases: 'Monkey Temple, Bhagwan Pau', municipality: 'Kathmandu Metropolitian City', ward: 15 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Bafal', nameNe: 'बाफल', aliases: 'Bafal Chowk, Kageshwori Marg', municipality: 'Kathmandu Metropolitian City', ward: 13 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Syuchatar', nameNe: 'स्युचाटार', aliases: 'Syuchatar Substation', municipality: 'Nagarjun Municipality', ward: 8 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Thankot', nameNe: 'थानकोट', aliases: 'Thankot Checkpost, Chandragiri Cable Car Bottom', municipality: 'Chandragiri Municipality', ward: 1 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Gurjudhara', nameNe: 'गुर्जुधारा', aliases: 'Gurjudhara Vehicle Fitness Center', municipality: 'Chandragiri Municipality', ward: 7 },
  { country: 'Nepal', city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Naikap', nameNe: 'नैकाप', aliases: 'Purano Naikap, Naya Naikap', municipality: 'Chandragiri Municipality', ward: 13 },

  // =========================================================================
  // 2. LALITPUR (Comprehensive Hubs & Residential Toles)
  // =========================================================================
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Pulchowk', nameNe: 'पुल्चोक', aliases: 'IOE Pulchowk, Labim Mall, UN House', municipality: 'Lalitpur Metropolitian City', ward: 3 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Jawalakhel', nameNe: 'जावलाखेल', aliases: 'Jawalakhel Zoo, Staff College, Roundabout', municipality: 'Lalitpur Metropolitian City', ward: 4 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Kupondole', nameNe: 'कुपण्डोल', aliases: 'Kupandol, Bagmati Bridge, Kandevsthan', municipality: 'Lalitpur Metropolitian City', ward: 10 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Sanepa', nameNe: 'सानेपा', aliases: 'Sanepa Chowk, Star Hospital, British School', municipality: 'Lalitpur Metropolitian City', ward: 2 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Jhamsikhel', nameNe: 'झम्सिखेल', aliases: 'Restaurant Street, Moksh, St. Marys', municipality: 'Lalitpur Metropolitian City', ward: 3 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Bakhundole', nameNe: 'बखुण्डोल', aliases: 'Bakhundol Sanepa', municipality: 'Lalitpur Metropolitian City', ward: 3 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Kumaripati', nameNe: 'कुमारीपाटी', aliases: 'Kumaripati Shopping Center, Mega Mall', municipality: 'Lalitpur Metropolitian City', ward: 5 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Lagankhel', nameNe: 'लगनखेल', aliases: 'Lagankhel Bus Park, Patan Hospital, Batuk Bhairab', municipality: 'Lalitpur Metropolitian City', ward: 5 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Mangalbazar', nameNe: 'मंगलबजार', aliases: 'Patan Durbar Square, Krishna Mandir', municipality: 'Lalitpur Metropolitian City', ward: 11 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Patan Dhoka', nameNe: 'पाटनढोका', aliases: 'Patan Dhoka Gate, Rato Bangala Area', municipality: 'Lalitpur Metropolitian City', ward: 1 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Satdobato', nameNe: 'सातदोबाटो', aliases: 'Swimming Complex Satdobato, ANFA Ground', municipality: 'Lalitpur Metropolitian City', ward: 15 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Gwarko', nameNe: 'ग्वार्को', aliases: 'Gwarko Flyover, KIST Hospital Gwarko', municipality: 'Lalitpur Metropolitian City', ward: 17 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Imadol', nameNe: 'इमाडोल', aliases: 'Krishna Mandir Imadol, Bojepokhari, Mahalaxmi', municipality: 'Mahalaxmi Municipality', ward: 1 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Balkumari', nameNe: 'बालकुमारी', aliases: 'Balkumari Ringroad Bridge', municipality: 'Lalitpur Metropolitian City', ward: 8 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Mahalaxmisthan', nameNe: 'महालक्ष्मीस्थान', aliases: 'Mahalaxmi Temple, Ringroad', municipality: 'Lalitpur Metropolitian City', ward: 14 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Tikathali', nameNe: 'टीकाथली', aliases: 'Tikathali Chowk, Sanagaun', municipality: 'Mahalaxmi Municipality', ward: 5 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Lubhu', nameNe: 'लुभु', aliases: 'Lubhu Textile Area', municipality: 'Mahalaxmi Municipality', ward: 8 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Bhaisepati', nameNe: 'भैंसेपाटी', aliases: 'Minister Quarters, Radio Nepal Colony, Awas', municipality: 'Lalitpur Metropolitian City', ward: 25 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Nakkhu', nameNe: 'नख्खु', aliases: 'Nakkhu Jail, Nakkhu Dobato, Mediciti Hospital', municipality: 'Lalitpur Metropolitian City', ward: 18 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Ekantakuna', nameNe: 'एकान्तकुना', aliases: 'Yatayat Karyalaya, Transport Office Ekantakuna', municipality: 'Lalitpur Metropolitian City', ward: 13 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Dhobighat', nameNe: 'धोबीघाट', aliases: 'Dhobighat Ringroad, Ring Road', municipality: 'Lalitpur Metropolitian City', ward: 4 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Kusunti', nameNe: 'कुसुन्ती', aliases: 'Kusunti Ringroad, Traffic Police', municipality: 'Lalitpur Metropolitian City', ward: 13 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Hattiban', nameNe: 'हात्तीवन', aliases: 'Little Angels School, LA Campus Hattiban', municipality: 'Lalitpur Metropolitian City', ward: 28 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Harisiddhi', nameNe: 'हरिसिद्धि', aliases: 'Nepal Cancer Hospital Harisiddhi', municipality: 'Lalitpur Metropolitian City', ward: 28 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Thaiba', nameNe: 'थैब', aliases: 'Thaiba Chowk Godawari Road', municipality: 'Godawari Municipality', ward: 14 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Godawari', nameNe: 'गोदावरी', aliases: 'Botanical Garden Godawari', municipality: 'Godawari Municipality', ward: 3 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Thecho', nameNe: 'ठेचो', aliases: 'Thecho Bazar, Saraswoti Chowk', municipality: 'Godawari Municipality', ward: 12 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Sunakothi', nameNe: 'सुनाकोठी', aliases: 'Sunakothi Chowk, Bhuikhel', municipality: 'Godawari Municipality', ward: 27 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Khokana', nameNe: 'खोना', aliases: 'Mustard Oil Village Khokana', municipality: 'Karyabinayak / Lalitpur', ward: 21 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Bungamati', nameNe: 'बुंगमती', aliases: 'Rato Machhindranath Temple Bungal', municipality: 'Lalitpur Metropolitian City', ward: 22 },
  { country: 'Nepal', city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Dhapakhel', nameNe: 'धापाखेल', aliases: 'Nagdaha, GEMS School Dhapakhel', municipality: 'Lalitpur Metropolitian City', ward: 24 },

  // =========================================================================
  // 3. BHAKTAPUR (Every Key Neighborhood & Tole)
  // =========================================================================
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Suryabinayak', nameNe: 'सूर्यविनायक', aliases: 'Suryabinayak Chowk, Temple', municipality: 'Suryabinayak Municipality', ward: 5 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Katunje', nameNe: 'कटुञ्जे', aliases: 'Katunje Chowk, Subarna Chowk', municipality: 'Suryabinayak Municipality', ward: 5 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Jagati', nameNe: 'जगाती', aliases: 'Jagati Police Checkpost, Transport Office', municipality: 'Bhaktapur Municipality', ward: 8 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Srijana Nagar', nameNe: 'सृजना नगर', aliases: 'Srijananagar, Sallaghari Bypass', municipality: 'Suryabinayak Municipality', ward: 5 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Thimi', nameNe: 'थिमि', aliases: 'Madhyapur Thimi, Shankhadhar Chowk', municipality: 'Madhyapur Thimi Municipality', ward: 4 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Lokanthali', nameNe: 'लोकन्थली', aliases: 'Lokanthali Bridge, Chowk', municipality: 'Madhyapur Thimi Municipality', ward: 1 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Kaushaltar', nameNe: 'कौशलटार', aliases: 'Kaushaltar Chowk, 6 Lane Highway', municipality: 'Madhyapur Thimi Municipality', ward: 3 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Gatthaghar', nameNe: 'गट्ठाघर', aliases: 'Gatthaghar Chowk, Nagarik Hospital', municipality: 'Madhyapur Thimi Municipality', ward: 2 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Sano Thimi', nameNe: 'सानो थिमि', aliases: 'Sanothimi Campus, Education Board OCE', municipality: 'Madhyapur Thimi Municipality', ward: 2 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Sallaghari', nameNe: 'सल्लाघारी', aliases: 'Sallaghari Chowk, Chonga Ganesh', municipality: 'Bhaktapur Municipality', ward: 1 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Bhaktapur Durbar Square', nameNe: 'भक्तपुर दरबार स्क्वायर', aliases: 'Nyatapola, 55 Window Palace', municipality: 'Bhaktapur Municipality', ward: 3 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Dattatreya', nameNe: 'दत्तात्रेय', aliases: 'Tachapal, Dattatreya Square', municipality: 'Bhaktapur Municipality', ward: 9 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Kamalbinayak', nameNe: 'कमलबिनायक', aliases: 'Kamalpokhari Bhaktapur, Buspark', municipality: 'Bhaktapur Municipality', ward: 10 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Byasi', nameNe: 'ब्यासी', aliases: 'Byasi Bhaktapur, Dekhocha', municipality: 'Bhaktapur Municipality', ward: 2 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Bode', nameNe: 'बोडे', aliases: 'Bode Mahankal, Tongue Piercing Festival', municipality: 'Madhyapur Thimi Municipality', ward: 8 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Nilbarahi', nameNe: 'नीलबाराही', aliases: 'Nil Barahi Temple Tigani', municipality: 'Madhyapur Thimi Municipality', ward: 9 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Duwakot', nameNe: 'दुवाकोट', aliases: 'KMC Engineering College Duwakot', municipality: 'Changunarayan Municipality', ward: 2 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Changunarayan', nameNe: 'चाँगुनारायण', aliases: 'Changu Narayan Temple', municipality: 'Changunarayan Municipality', ward: 4 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Jhaukhel', nameNe: 'झाउखेल', aliases: 'Jhaukhel Chowk', municipality: 'Changunarayan Municipality', ward: 3 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Balkot', nameNe: 'बालकोट', aliases: 'Balkot Height, Rose Village', municipality: 'Suryabinayak Municipality', ward: 2 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Sirutar', nameNe: 'सिरुटार', aliases: 'Sirutar Chowk', municipality: 'Suryabinayak Municipality', ward: 1 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Dadhikot', nameNe: 'दधिकोट', aliases: 'Dadhikot Height, Ananta Lingeshwor', municipality: 'Suryabinayak Municipality', ward: 4 },
  { country: 'Nepal', city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Gundu', nameNe: 'गुन्दु', aliases: 'Gundu Valley, Makhamali Flower Village', municipality: 'Suryabinayak Municipality', ward: 7 },

  // =========================================================================
  // 4. KIRTIPUR (Student & Residential Hubs)
  // =========================================================================
  { country: 'Nepal', city: 'Kirtipur', district: 'Kathmandu', nameEn: 'Kirtipur Bazaar', nameNe: 'कीर्तिपुर बजार', aliases: 'Baghbhairab, Chilanchu Stupa', municipality: 'Kirtipur Municipality', ward: 2 },
  { country: 'Nepal', city: 'Kirtipur', district: 'Kathmandu', nameEn: 'Naya Bazaar', nameNe: 'नयाँ बजार (कीर्तिपुर)', aliases: 'Naya Bazaar Gate, Ringroad Link', municipality: 'Kirtipur Municipality', ward: 3 },
  { country: 'Nepal', city: 'Kirtipur', district: 'Kathmandu', nameEn: 'TU Gate', nameNe: 'टियू गेट', aliases: 'Tribhuvan University Gate, Clock Tower TU', municipality: 'Kirtipur Municipality', ward: 1 },
  { country: 'Nepal', city: 'Kirtipur', district: 'Kathmandu', nameEn: 'Panga', nameNe: 'पांगा', aliases: 'Panga Buspark, Lachhi', municipality: 'Kirtipur Municipality', ward: 5 },
  { country: 'Nepal', city: 'Kirtipur', district: 'Kathmandu', nameEn: 'Chobhar', nameNe: 'चोभार', aliases: 'Chobhar Gorge, Dry Port, Jalbinayak', municipality: 'Kirtipur Municipality', ward: 6 },
  { country: 'Nepal', city: 'Kirtipur', district: 'Kathmandu', nameEn: 'Tyanglaphat', nameNe: 'त्यांग्लाफाँट', aliases: 'Tyanglephat TU Area', municipality: 'Kirtipur Municipality', ward: 4 },

  // =========================================================================
  // 5. POKHARA (Lakeside, Core City, Campuses & Suburbs)
  // =========================================================================
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Lakeside', nameNe: 'लेकसाइड (बैदाम)', aliases: 'Baidam, Phewa Lake, Hallan Chowk, Gaurighat', municipality: 'Pokhara Metropolitian City', ward: 6 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Hallan Chowk', nameNe: 'हल्लन चोक', aliases: 'Center Lakeside, Barahi Chowk', municipality: 'Pokhara Metropolitian City', ward: 6 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Khahare', nameNe: 'खहरे', aliases: 'Khahare Lakeside, North Lakeside', municipality: 'Pokhara Metropolitian City', ward: 6 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Sedi Bagar', nameNe: 'सेदी बगर', aliases: 'Sedi Cable Car Station Sarangkot', municipality: 'Pokhara Metropolitian City', ward: 18 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Damside', nameNe: 'ड्यामसाइड', aliases: 'Dam Side, Pardi, Water Dam', municipality: 'Pokhara Metropolitian City', ward: 17 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Birauta', nameNe: 'बिरौटा', aliases: 'Birauta Chowk, Mahat Gauda', municipality: 'Pokhara Metropolitian City', ward: 17 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Chorepatan', nameNe: 'छोरेपाटन', aliases: 'Davis Falls, Gupteshwor Cave Chorepatan', municipality: 'Pokhara Metropolitian City', ward: 17 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Chipledhunga', nameNe: 'चिप्लेढुङ्गा', aliases: 'BP Chowk Chipledhunga, Trade Mall', municipality: 'Pokhara Metropolitian City', ward: 4 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Mahendrapul', nameNe: 'महेन्द्रपुल', aliases: 'Mahendra Pool, Seti River Bridge', municipality: 'Pokhara Metropolitian City', ward: 9 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Prithvi Chowk', nameNe: 'पृथ्वीचोक', aliases: 'Bus Park Pokhara, China Bridge', municipality: 'Pokhara Metropolitian City', ward: 9 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Naya Bazaar', nameNe: 'नयाँ बजार (पोखरा)', aliases: 'Exhibition Ground Naya Bazar', municipality: 'Pokhara Metropolitian City', ward: 9 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Palikhe Chowk', nameNe: 'पालिखे चोक', aliases: 'Palikhe Chowk Mahendrapul', municipality: 'Pokhara Metropolitian City', ward: 3 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Bagar', nameNe: 'बगर', aliases: 'PN Campus Bagar, Prithvi Narayan Campus', municipality: 'Pokhara Metropolitian City', ward: 1 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Nadipur', nameNe: 'नादीपुर', aliases: 'Nadipur Kanya Campus', municipality: 'Pokhara Metropolitian City', ward: 3 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Simpani', nameNe: 'सिम्पानी', aliases: 'Simpani Bagar', municipality: 'Pokhara Metropolitian City', ward: 1 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Lamachaur', nameNe: 'लामाचौर', aliases: 'Engineering Campus Lamachaur, WRC', municipality: 'Pokhara Metropolitian City', ward: 16 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Batulechaur', nameNe: 'बाटुलेचौर', aliases: 'Mahendra Cave, Bat Cave Batulechaur', municipality: 'Pokhara Metropolitian City', ward: 16 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Amarsingh Chowk', nameNe: 'अमरसिंह चोक', aliases: 'Amarsingh Model School, Stadium Link', municipality: 'Pokhara Metropolitian City', ward: 10 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Ranipauwa', nameNe: 'रानीपौवा', aliases: 'Ranipauwa Chowk, Red Cross', municipality: 'Pokhara Metropolitian City', ward: 11 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Kundahar', nameNe: 'कुँडहर', aliases: 'Kundahar Chowk, Arba Vijaya', municipality: 'Pokhara Metropolitian City', ward: 14 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Buddhachowk', nameNe: 'बुद्धचोक', aliases: 'Buddha Chowk Pokhara', municipality: 'Pokhara Metropolitian City', ward: 10 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Hospital Chowk', nameNe: 'हस्पिटल चोक', aliases: 'Western Regional Hospital, Gandaki Hospital', municipality: 'Pokhara Metropolitian City', ward: 10 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Zero KM', nameNe: 'जिरो किमी', aliases: 'Zero Kilometer Chowk', municipality: 'Pokhara Metropolitian City', ward: 5 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Srijana Chowk', nameNe: 'सृजना चोक', aliases: 'Srijana Chowk, Kaski Finance', municipality: 'Pokhara Metropolitian City', ward: 8 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Ratnachowk', nameNe: 'रत्नचोक', aliases: 'Ratna Chowk, Airport West', municipality: 'Pokhara Metropolitian City', ward: 7 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Mustang Chowk', nameNe: 'मुस्ताङ चोक', aliases: 'Mustang Chowk, Civil Aviation', municipality: 'Pokhara Metropolitian City', ward: 7 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Malepatan', nameNe: 'मालेपाटन', aliases: 'Malepatan Agriculture Area', municipality: 'Pokhara Metropolitian City', ward: 5 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Parsyang', nameNe: 'पर्साङ', aliases: 'Parsyang Chowk', municipality: 'Pokhara Metropolitian City', ward: 5 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Hemja', nameNe: 'हेम्जा', aliases: 'Milanchowk Hemja, Baglung Highway', municipality: 'Pokhara Metropolitian City', ward: 25 },
  { country: 'Nepal', city: 'Pokhara', district: 'Kaski', nameEn: 'Sarangkot', nameNe: 'सराङकोट', aliases: 'View Tower, Paragliding Takeoff', municipality: 'Pokhara Metropolitian City', ward: 18 },

  // =========================================================================
  // 6. DHANGADHI & NEARBY CITY / HIGHWAY HUBS (Far-Western Epicenter)
  // =========================================================================
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Chauraha', nameNe: 'चौराहा (मुख्य चोक)', aliases: 'Chauraha Main Chowk, Traffic Chauraha, Dhangadhi Hub', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 1 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Campus Chowk', nameNe: 'क्याम्पस चोक', aliases: 'Kailali Multiple Campus Chowk, KMC Dhangadhi', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 8 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Boradandi', nameNe: 'बोराडाँडी', aliases: 'Boradandi Military Camp, Army Hospital', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 3 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Hospital Road', nameNe: 'अस्पताल रोड (सेती अस्पताल)', aliases: 'Seti Provincial Hospital, CP Hospital, Blood Bank', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 1 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Hasanpur', nameNe: 'हसनपुर', aliases: 'Hasanpur Chowk, Aishwarya Vidya Niketan Area', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 5 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Taranagar', nameNe: 'तारा नगर', aliases: 'Tara Nagar, Shivam Mandir Area', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 5 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Trinagar', nameNe: 'त्रिनगर (भन्सार / बोर्डर)', aliases: 'Trinagar Border, Customs Checkpost, Gauriphanta Link', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 2 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Chaturbhuj', nameNe: 'चतुर्भुज', aliases: 'Chaturbhuj Chowk, Uttar Behadi Link', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 4 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Baiya Behadi', nameNe: 'बैँया बेहडी', aliases: 'Behadi, Dhangadhi-2', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 2 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Uttar Behadi', nameNe: 'उत्तर बेहडी', aliases: 'Uttar Behadi Chowk', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 4 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Buspark Dhangadhi', nameNe: 'नयाँ बसपार्क धनगढी', aliases: 'Dhangadhi Buspark, Tikapur Counter', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 4 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Main Road Dhangadhi', nameNe: 'मेनरोड धनगढी', aliases: 'Park Mor, LN Chowk, Ratuwapul, Bazaar', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 1 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Shaktinagar', nameNe: 'शक्तिनगर', aliases: 'Shakti Nagar Dhangadhi', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 3 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Rajpur Dhangadhi', nameNe: 'राजपुर', aliases: 'Rajpur Chowk, Customs Road', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 3 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Fulbari', nameNe: 'फूलबारी', aliases: 'Fulbari Dhangadhi, Ward 14', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 14 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Urma', nameNe: 'उर्मा', aliases: 'Urma Dhangadhi, Ward 15', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 15 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Beladevipur', nameNe: 'बेलादेवीपुर', aliases: 'Bela Devipur Dhangadhi', municipality: 'Dhangadhi Sub-Metropolitian City', ward: 17 },
  
  // Dhangadhi Sub-City / Highway Connectors:
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Attariya', nameNe: 'अत्तरिया (प्रमुख जंक्सन)', aliases: 'Attariya Chowk, Godawari Gateway, Mahendra Highway Junction', municipality: 'Godawari Municipality (Kailali)', ward: 2 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Malakheti', nameNe: 'मालाखेती', aliases: 'Malakheti Attariya', municipality: 'Godawari Municipality (Kailali)', ward: 1 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Geta', nameNe: 'गेटा', aliases: 'Geta Medical College, Shahid Dashrath Chand Health University', municipality: 'Godawari Municipality (Kailali)', ward: 5 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Dhangadhi Airport', nameNe: 'धनगढी विमानस्थल (गेटा)', aliases: 'DHI Airport, Geta Airport Road', municipality: 'Dhangadhi / Godawari', ward: null },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Chaumala', nameNe: 'चौमाला', aliases: 'Chaumala Bazar Kailali', municipality: 'Gauriganga Municipality', ward: 1 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Masuriya', nameNe: 'मसुरिया', aliases: 'Masuriya Kailali Highway', municipality: 'Gauriganga Municipality', ward: 9 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Sukhad', nameNe: 'सुखड', aliases: 'Sukhad Chowk, Ghodaghodi Lake Area', municipality: 'Ghodaghodi Municipality', ward: 1 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Pahalmanpur', nameNe: 'पहलमानपुर', aliases: 'Pahalmanpur Bazar', municipality: 'Ghodaghodi Municipality', ward: 10 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kailali', nameEn: 'Tikapur', nameNe: 'टीकापुर', aliases: 'Tikapur Park, Tikapur Bazaar Kailali', municipality: 'Tikapur Municipality', ward: 1 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kanchanpur', nameEn: 'Mahendranagar', nameNe: 'महेन्द्रनगर (भीमदत्त)', aliases: 'Bhimdatta, Traffic Chowk Mahendranagar, Far-West Link', municipality: 'Bhimdatta Municipality', ward: 4 },
  { country: 'Nepal', city: 'Dhangadhi', district: 'Kanchanpur', nameEn: 'Gaddachauki', nameNe: 'गड्डाचौकी (सीमा नाका)', aliases: 'Gadda Chauki Border, India Border Gate', municipality: 'Bhimdatta Municipality', ward: 10 },

  // =========================================================================
  // 7. BUTWAL
  // =========================================================================
  { country: 'Nepal', city: 'Butwal', district: 'Rupandehi', nameEn: 'Traffic Chowk', nameNe: 'ट्राफिक चोक', aliases: 'Traffic Chowk Butwal', municipality: 'Butwal Sub-Metropolitian City', ward: 6 },
  { country: 'Nepal', city: 'Butwal', district: 'Rupandehi', nameEn: 'Golpark', nameNe: 'गोलपार्क', aliases: 'Gol Park', municipality: 'Butwal Sub-Metropolitian City', ward: 3 },
  { country: 'Nepal', city: 'Butwal', district: 'Rupandehi', nameEn: 'Milanchowk', nameNe: 'मिलनचोक', aliases: 'Milan Chowk', municipality: 'Butwal Sub-Metropolitian City', ward: 8 },
  { country: 'Nepal', city: 'Butwal', district: 'Rupandehi', nameEn: 'Kalikanagar', nameNe: 'कालिका नगर', aliases: 'Kalika Chowk', municipality: 'Butwal Sub-Metropolitian City', ward: 11 },
  { country: 'Nepal', city: 'Butwal', district: 'Rupandehi', nameEn: 'Devinagar', nameNe: 'देवी नगर', aliases: 'Devi Nagar', municipality: 'Butwal Sub-Metropolitian City', ward: 11 },
  { country: 'Nepal', city: 'Butwal', district: 'Rupandehi', nameEn: 'Drivertole', nameNe: 'ड्राइभरटोल', aliases: 'Driver Tole Tilottama', municipality: 'Tilottama Municipality', ward: 1 },
  { country: 'Nepal', city: 'Butwal', district: 'Rupandehi', nameEn: 'Yogikuti', nameNe: 'योगिकुटी', aliases: 'Yogikuti Chowk', municipality: 'Tilottama Municipality', ward: 2 },
  { country: 'Nepal', city: 'Butwal', district: 'Rupandehi', nameEn: 'Deepnagar', nameNe: 'दीपनगर', aliases: 'Deep Nagar', municipality: 'Butwal Sub-Metropolitian City', ward: 8 },
  { country: 'Nepal', city: 'Butwal', district: 'Rupandehi', nameEn: 'Sukhkhanagar', nameNe: 'सुख्खानगर', aliases: '', municipality: 'Butwal Sub-Metropolitian City', ward: 8 },

  // =========================================================================
  // 8. CHITWAN / BHARATPUR
  // =========================================================================
  { country: 'Nepal', city: 'Chitwan', district: 'Chitwan', nameEn: 'Narayangarh', nameNe: 'नारायणगढ', aliases: 'Pulchowk Narayangarh', municipality: 'Bharatpur Metropolitian City', ward: 1 },
  { country: 'Nepal', city: 'Chitwan', district: 'Chitwan', nameEn: 'Bharatpur Height', nameNe: 'भरतपुर हाइट', aliases: 'Chauki Chowk', municipality: 'Bharatpur Metropolitian City', ward: 10 },
  { country: 'Nepal', city: 'Chitwan', district: 'Chitwan', nameEn: 'Lions Chowk', nameNe: 'लायन्स चोक', aliases: '', municipality: 'Bharatpur Metropolitian City', ward: 2 },
  { country: 'Nepal', city: 'Chitwan', district: 'Chitwan', nameEn: 'Chaubiskothi', nameNe: 'चौबिसकोठी', aliases: 'Hospital Chowk', municipality: 'Bharatpur Metropolitian City', ward: 10 },
  { country: 'Nepal', city: 'Chitwan', district: 'Chitwan', nameEn: 'Shahid Chowk', nameNe: 'शहीद चोक', aliases: '', municipality: 'Bharatpur Metropolitian City', ward: 1 },
  { country: 'Nepal', city: 'Chitwan', district: 'Chitwan', nameEn: 'Paras Buspark', nameNe: 'पारस बसपार्क', aliases: 'Bharatpur Buspark', municipality: 'Bharatpur Metropolitian City', ward: 9 },
  { country: 'Nepal', city: 'Chitwan', district: 'Chitwan', nameEn: 'Hakim Chowk', nameNe: 'हाकिम चोक', aliases: '', municipality: 'Bharatpur Metropolitian City', ward: 11 },
  { country: 'Nepal', city: 'Chitwan', district: 'Chitwan', nameEn: 'Tandi', nameNe: 'टाँडी', aliases: 'Ratnanagar Tandi', municipality: 'Ratnanagar Municipality', ward: 1 },
  { country: 'Nepal', city: 'Chitwan', district: 'Chitwan', nameEn: 'Rampur', nameNe: 'रामपुर', aliases: 'Agriculture Campus Rampur', municipality: 'Bharatpur Metropolitian City', ward: 15 },
  { country: 'Nepal', city: 'Chitwan', district: 'Chitwan', nameEn: 'Gaindakot', nameNe: 'गैँडाकोट', aliases: 'Narayani River Bridge', municipality: 'Gaindakot Municipality', ward: 1 },

  // =========================================================================
  // 9. SOUTH KOREA
  // =========================================================================
  { country: 'South Korea', city: 'Seoul', district: 'Gwanak-gu', nameEn: 'Sinrim-dong', nameNe: 'सिन्रिम-दोङ', aliases: 'Sillim, Sillim Station Exit 3', municipality: 'Seoul Special City', ward: null },
  { country: 'South Korea', city: 'Seoul', district: 'Guro-gu', nameEn: 'Guro-dong', nameNe: 'गुरो-दोङ', aliases: 'Guro Digital Complex', municipality: 'Seoul Special City', ward: null },
  { country: 'South Korea', city: 'Seoul', district: 'Jongno-gu', nameEn: 'Dongdaemun', nameNe: 'दोङ्देमुन', aliases: 'Dongdaemun History Park', municipality: 'Seoul Special City', ward: null },
  { country: 'South Korea', city: 'Seoul', district: 'Mapo-gu', nameEn: 'Hongdae', nameNe: 'होङ्दे', aliases: 'Hongik University Station', municipality: 'Seoul Special City', ward: null },
  { country: 'South Korea', city: 'Seoul', district: 'Gangnam-gu', nameEn: 'Gangnam', nameNe: 'गाङ्नाम', aliases: 'Gangnam Station Exit 11', municipality: 'Seoul Special City', ward: null },

  { country: 'South Korea', city: 'Ansan', district: 'Danwon-gu', nameEn: 'Wongok-dong', nameNe: 'वान्गोक-दोङ', aliases: 'Ansan Multiculture Street', municipality: 'Ansan City', ward: null },
  { country: 'South Korea', city: 'Ansan', district: 'Danwon-gu', nameEn: 'Gojan-dong', nameNe: 'गोजान-दोङ', aliases: 'Gojan Station', municipality: 'Ansan City', ward: null },

  { country: 'South Korea', city: 'Suwon', district: 'Paldal-gu', nameEn: 'Suwon Station', nameNe: 'सुवोन स्टेशन', aliases: 'Suwon Rodeo Street', municipality: 'Suwon City', ward: null },
  { country: 'South Korea', city: 'Suwon', district: 'Yeongtong-gu', nameEn: 'Yeongtong', nameNe: 'योङथोङ', aliases: 'Kyunghee University Campus', municipality: 'Suwon City', ward: null },

  { country: 'South Korea', city: 'Busan', district: 'Busanjin-gu', nameEn: 'Seomyeon', nameNe: 'सोम्योन', aliases: 'Seomyeon Station', municipality: 'Busan Metropolitan City', ward: null },
  { country: 'South Korea', city: 'Busan', district: 'Haeundae-gu', nameEn: 'Haeundae', nameNe: 'हेउन्दे', aliases: 'Haeundae Beach', municipality: 'Busan Metropolitan City', ward: null },

  { country: 'South Korea', city: 'Daegu', district: 'Jung-gu', nameEn: 'Dongseong-ro', nameNe: 'दोङ्सोङ्रो', aliases: 'Banwoldang Station', municipality: 'Daegu Metropolitan City', ward: null },

  // =========================================================================
  // 9. INDIA (Major Metro Hubs)
  // =========================================================================
  { country: 'India', city: 'Delhi NCR', district: 'South Delhi', nameEn: 'Lajpat Nagar', nameNe: 'लाजपत नगर', aliases: 'Central Market, Metro Line', municipality: 'Delhi Municipal Corp', ward: null },
  { country: 'India', city: 'Delhi NCR', district: 'South Delhi', nameEn: 'Saket', nameNe: 'साकेत', aliases: 'Select Citywalk Mall, Metro', municipality: 'Delhi Municipal Corp', ward: null },
  { country: 'India', city: 'Delhi NCR', district: 'South Delhi', nameEn: 'Hauz Khas', nameNe: 'हौज खास', aliases: 'HKV, IIT Delhi, Metro', municipality: 'Delhi Municipal Corp', ward: null },
  { country: 'India', city: 'Delhi NCR', district: 'North Delhi', nameEn: 'North Campus / GTB Nagar', nameNe: 'नर्थ क्याम्पस / जीटीबी नगर', aliases: 'Delhi University, Hudson Lane', municipality: 'Delhi Municipal Corp', ward: null },
  { country: 'India', city: 'Delhi NCR', district: 'Gautam Buddha Nagar', nameEn: 'Noida Sector 62', nameNe: 'नोएडा सेक्टर ६२', aliases: 'IT Hub, Electronic City Metro', municipality: 'Noida Authority', ward: null },
  { country: 'India', city: 'Delhi NCR', district: 'Gurugram', nameEn: 'Cyber City Gurgaon', nameNe: 'साइबर सिटी गुड़गाँव', aliases: 'DLF Phase 2, Rapid Metro', municipality: 'Gurugram MC', ward: null },

  { country: 'India', city: 'Bengaluru', district: 'Bengaluru Urban', nameEn: 'Koramangala', nameNe: 'कोरामंगला', aliases: 'Sony World Junction, 5th Block', municipality: 'BBMP', ward: null },
  { country: 'India', city: 'Bengaluru', district: 'Bengaluru Urban', nameEn: 'Indiranagar', nameNe: 'इन्दिरा नगर', aliases: '100ft Road, Metro', municipality: 'BBMP', ward: null },
  { country: 'India', city: 'Bengaluru', district: 'Bengaluru Urban', nameEn: 'HSR Layout', nameNe: 'एच.एस.आर लेआउट', aliases: 'Sector 1 to 7, Startups', municipality: 'BBMP', ward: null },
  { country: 'India', city: 'Bengaluru', district: 'Bengaluru Urban', nameEn: 'Whitefield', nameNe: 'ह्वाइटफिल्ड', aliases: 'ITPB, Hope Farm', municipality: 'BBMP', ward: null },

  { country: 'India', city: 'Mumbai', district: 'Mumbai Suburban', nameEn: 'Andheri West', nameNe: 'अन्धेरी वेस्ट', aliases: 'Lokhandwala, Metro Line 1', municipality: 'BMC', ward: null },
  { country: 'India', city: 'Mumbai', district: 'Mumbai Suburban', nameEn: 'Bandra West', nameNe: 'बान्ड्रा वेस्ट', aliases: 'Hill Road, Linking Road', municipality: 'BMC', ward: null },
  { country: 'India', city: 'Mumbai', district: 'Mumbai Suburban', nameEn: 'Powai', nameNe: 'पोवई', aliases: 'IIT Bombay, Hiranandani', municipality: 'BMC', ward: null },

  { country: 'India', city: 'Pune', district: 'Pune', nameEn: 'Viman Nagar', nameNe: 'विमान नगर', aliases: 'Phoenix Marketcity, Symbiosis', municipality: 'PMC', ward: null },
  { country: 'India', city: 'Pune', district: 'Pune', nameEn: 'Hinjewadi', nameNe: 'हिंजेवडी', aliases: 'Rajiv Gandhi Infotech Park', municipality: 'PMC', ward: null },

  { country: 'India', city: 'Hyderabad', district: 'Hyderabad', nameEn: 'Hitec City', nameNe: 'हाइटेक सिटी', aliases: 'Cyber Towers, Madhapur', municipality: 'GHMC', ward: null },
  { country: 'India', city: 'Hyderabad', district: 'Hyderabad', nameEn: 'Gachibowli', nameNe: 'गाचीबोवली', aliases: 'Financial District', municipality: 'GHMC', ward: null },

  { country: 'India', city: 'Kolkata', district: 'North 24 Parganas', nameEn: 'Salt Lake Sector V', nameNe: 'सल्ट लेक सेक्टर ५', aliases: 'IT Hub, Karunamoyee', municipality: 'Bidhannagar MC', ward: null },
  { country: 'India', city: 'Chandigarh', district: 'Chandigarh', nameEn: 'Sector 17', nameNe: 'सेक्टर १७', aliases: 'City Centre Plaza', municipality: 'MCC', ward: null },

  // =========================================================================
  // 10. JAPAN
  // =========================================================================
  { country: 'Japan', city: 'Tokyo', district: 'Shinjuku-ku', nameEn: 'Shin-Okubo', nameNe: 'शिन-ओकुबो', aliases: 'Little Nepal, Shinokubo Station', municipality: 'Tokyo Metropolis', ward: null },
  { country: 'Japan', city: 'Tokyo', district: 'Shinjuku-ku', nameEn: 'Shinjuku', nameNe: 'शिन्जुकु', aliases: 'Shinjuku Station West Exit', municipality: 'Tokyo Metropolis', ward: null },
  { country: 'Japan', city: 'Tokyo', district: 'Toshima-ku', nameEn: 'Ikebukuro', nameNe: 'इकेबुकुरो', aliases: 'Ikebukuro Station', municipality: 'Tokyo Metropolis', ward: null },
  { country: 'Japan', city: 'Tokyo', district: 'Shibuya-ku', nameEn: 'Shibuya', nameNe: 'शिबुया', aliases: 'Shibuya Crossing', municipality: 'Tokyo Metropolis', ward: null },

  { country: 'Japan', city: 'Osaka', district: 'Chuo-ku', nameEn: 'Namba', nameNe: 'नाम्बा', aliases: 'Namba Station, Dotonbori', municipality: 'Osaka City', ward: null },
  { country: 'Japan', city: 'Osaka', district: 'Kita-ku', nameEn: 'Umeda', nameNe: 'उमेदा', aliases: 'Osaka Station Umeda', municipality: 'Osaka City', ward: null },

  { country: 'Japan', city: 'Nagoya', district: 'Naka-ku', nameEn: 'Sakae', nameNe: 'साकाए', aliases: 'Sakae Station', municipality: 'Nagoya City', ward: null },
  { country: 'Japan', city: 'Nagoya', district: 'Nakamura-ku', nameEn: 'Nagoya Station', nameNe: 'नागोया स्टेशन', aliases: 'Meieki', municipality: 'Nagoya City', ward: null },

  { country: 'Japan', city: 'Fukuoka', district: 'Hakata-ku', nameEn: 'Hakata', nameNe: 'हाकाता', aliases: 'Hakata Station', municipality: 'Fukuoka City', ward: null },
  { country: 'Japan', city: 'Fukuoka', district: 'Chuo-ku', nameEn: 'Tenjin', nameNe: 'तेन्जिन', aliases: 'Tenjin Underground Mall', municipality: 'Fukuoka City', ward: null },

  { country: 'Japan', city: 'Yokohama', district: 'Naka-ku', nameEn: 'Kannai', nameNe: 'कान्नाइ', aliases: 'Yokohama Chinatown', municipality: 'Yokohama City', ward: null },
];
