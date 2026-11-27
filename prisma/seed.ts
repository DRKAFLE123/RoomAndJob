import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const STARTER_AREAS = [
  // Kathmandu
  { city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Kalopul', nameNe: 'कालोपुल', aliases: 'Kalo Pul, Kalopool', municipality: 'Kathmandu Metropolitian City', ward: 10 },
  { city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Ratopul', nameNe: 'रातोपुल', aliases: 'Rato Pul', municipality: 'Kathmandu Metropolitian City', ward: 10 },
  { city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Tinkune', nameNe: 'तीनकुने', aliases: 'Tin Kune', municipality: 'Kathmandu Metropolitian City', ward: 32 },
  { city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Baneshwor', nameNe: 'बानेश्वर', aliases: 'New Baneshwor, Old Baneshwor, Baneshwar', municipality: 'Kathmandu Metropolitian City', ward: 10 },
  { city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Koteshwor', nameNe: 'कोटेश्वर', aliases: 'Koteshwar', municipality: 'Kathmandu Metropolitian City', ward: 32 },
  { city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Kalanki', nameNe: 'कलंकी', aliases: 'Kalanky', municipality: 'Kathmandu Metropolitian City', ward: 14 },
  { city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Balkhu', nameNe: 'बल्खु', aliases: '', municipality: 'Kathmandu Metropolitian City', ward: 14 },
  { city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Chabahil', nameNe: 'चाबहिल', aliases: 'Chabahil Chowk', municipality: 'Kathmandu Metropolitian City', ward: 7 },
  { city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Maharajgunj', nameNe: 'महाराजगंज', aliases: 'Maharajgunj Teaching Hospital', municipality: 'Kathmandu Metropolitian City', ward: 3 },
  { city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Thamel', nameNe: 'ठमेल', aliases: '', municipality: 'Kathmandu Metropolitian City', ward: 26 },
  { city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Putalisadak', nameNe: 'पुतलीसडक', aliases: 'Putalisadak Padmodaya', municipality: 'Kathmandu Metropolitian City', ward: 28 },
  { city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Kalimati', nameNe: 'कालीमाटी', aliases: '', municipality: 'Kathmandu Metropolitian City', ward: 13 },
  { city: 'Kathmandu', district: 'Kathmandu', nameEn: 'Samakhusi', nameNe: 'सामाखुसी', aliases: 'Samakhusi Chowk', municipality: 'Kathmandu Metropolitian City', ward: 26 },

  // Lalitpur
  { city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Pulchowk', nameNe: 'पुल्चोक', aliases: 'IOE Pulchowk', municipality: 'Lalitpur Metropolitian City', ward: 3 },
  { city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Jawalakhel', nameNe: 'जावलाखेल', aliases: 'Jawalakhel Zoo', municipality: 'Lalitpur Metropolitian City', ward: 4 },
  { city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Kupondole', nameNe: 'कुपण्डोल', aliases: 'Kupandol', municipality: 'Lalitpur Metropolitian City', ward: 10 },
  { city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Satdobato', nameNe: 'सातदोबाटो', aliases: '', municipality: 'Lalitpur Metropolitian City', ward: 15 },
  { city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Gwarko', nameNe: 'ग्वार्को', aliases: '', municipality: 'Lalitpur Metropolitian City', ward: 17 },
  { city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Imadol', nameNe: 'इमाडोल', aliases: '', municipality: 'Mahalaxmi Municipality', ward: 1 },
  { city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Lagankhel', nameNe: 'लगनखेल', aliases: 'Lagankhel Bus Park', municipality: 'Lalitpur Metropolitian City', ward: 5 },
  { city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Sanepa', nameNe: 'सानेपा', aliases: '', municipality: 'Lalitpur Metropolitian City', ward: 2 },
  { city: 'Lalitpur', district: 'Lalitpur', nameEn: 'Bhaisepati', nameNe: 'भैंसेपाटी', aliases: '', municipality: 'Lalitpur Metropolitian City', ward: 25 },

  // Bhaktapur
  { city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Suryabinayak', nameNe: 'सूर्यविनायक', aliases: '', municipality: 'Suryabinayak Municipality', ward: 5 },
  { city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Thimi', nameNe: 'थिमि', aliases: 'Madhyapur Thimi', municipality: 'Madhyapur Thimi Municipality', ward: 4 },
  { city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Lokanthali', nameNe: 'लोकन्थली', aliases: '', municipality: 'Madhyapur Thimi Municipality', ward: 1 },
  { city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Sallaghari', nameNe: 'सल्लाघारी', aliases: '', municipality: 'Bhaktapur Municipality', ward: 1 },
  { city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Katunje', nameNe: 'कटुञ्जे', aliases: '', municipality: 'Suryabinayak Municipality', ward: 5 },
  { city: 'Bhaktapur', district: 'Bhaktapur', nameEn: 'Bode', nameNe: 'बोडे', aliases: '', municipality: 'Madhyapur Thimi Municipality', ward: 8 },

  // Kirtipur
  { city: 'Kirtipur', district: 'Kathmandu', nameEn: 'Kirtipur Bazaar', nameNe: 'कीर्तिपुर बजार', aliases: '', municipality: 'Kirtipur Municipality', ward: 2 },
  { city: 'Kirtipur', district: 'Kathmandu', nameEn: 'Naya Bazaar', nameNe: 'नयाँ बजार (कीर्तिपुर)', aliases: '', municipality: 'Kirtipur Municipality', ward: 3 },
  { city: 'Kirtipur', district: 'Kathmandu', nameEn: 'TU Gate', nameNe: 'टियू गेट', aliases: 'Tribhuvan University Gate', municipality: 'Kirtipur Municipality', ward: 1 },
  { city: 'Kirtipur', district: 'Kathmandu', nameEn: 'Panga', nameNe: 'पांगा', aliases: '', municipality: 'Kirtipur Municipality', ward: 5 },

  // Pokhara
  { city: 'Pokhara', district: 'Kaski', nameEn: 'Lakeside', nameNe: 'लेकसाइड', aliases: 'Phewa Lake, Baidam', municipality: 'Pokhara Lekhnath Metropolitian City', ward: 6 },
  { city: 'Pokhara', district: 'Kaski', nameEn: 'Chipledhunga', nameNe: 'चिप्लेढुङ्गा', aliases: '', municipality: 'Pokhara Lekhnath Metropolitian City', ward: 4 },
  { city: 'Pokhara', district: 'Kaski', nameEn: 'Prithvi Chowk', nameNe: 'पृथ्वीचोक', aliases: '', municipality: 'Pokhara Lekhnath Metropolitian City', ward: 9 },
  { city: 'Pokhara', district: 'Kaski', nameEn: 'Mahendrapul', nameNe: 'महेन्द्रपुल', aliases: '', municipality: 'Pokhara Lekhnath Metropolitian City', ward: 9 },
  { city: 'Pokhara', district: 'Kaski', nameEn: 'Bagar', nameNe: 'बगर', aliases: 'Prithvi Narayan Campus Bagar', municipality: 'Pokhara Lekhnath Metropolitian City', ward: 1 },

  // International - South Korea
  { city: 'Seoul', district: 'Gwanak-gu', nameEn: 'Sinrim-dong', nameNe: 'सिन्रिम-दोङ', aliases: 'Sillim, Sillim-dong, Sinrim Station', municipality: 'Seoul Special City', ward: null },
  { city: 'Seoul', district: 'Guro-gu', nameEn: 'Guro-dong', nameNe: 'गुरो-दोङ', aliases: 'Guro Digital Complex', municipality: 'Seoul Special City', ward: null },
  { city: 'Seoul', district: 'Jongno-gu', nameEn: 'Dongdaemun', nameNe: 'दोङ्देमुन', aliases: 'Dongdaemun History & Culture Park', municipality: 'Seoul Special City', ward: null },
  { city: 'Ansan', district: 'Danwon-gu', nameEn: 'Wongok-dong', nameNe: 'वान्गोक-दोङ', aliases: 'Ansan Multiculture Street', municipality: 'Ansan City', ward: null },

  // International - Japan
  { city: 'Tokyo', district: 'Shinjuku-ku', nameEn: 'Shin-Okubo', nameNe: 'शिन-ओकुबो', aliases: 'Shinokubo Station', municipality: 'Tokyo Metropolis', ward: null },
  { city: 'Tokyo', district: 'Shinjuku-ku', nameEn: 'Shinjuku', nameNe: 'शिन्जुकु', aliases: 'Shinjuku Station', municipality: 'Tokyo Metropolis', ward: null },
  { city: 'Tokyo', district: 'Toshima-ku', nameEn: 'Ikebukuro', nameNe: 'इकेबुकुरो', aliases: 'Ikebukuro West', municipality: 'Tokyo Metropolis', ward: null },
];

async function main() {
  console.log('Seeding starter areas for RoomAndJob...');
  for (const area of STARTER_AREAS) {
    await prisma.area.create({
      data: area,
    });
  }
  console.log(`Seeded ${STARTER_AREAS.length} starter areas.`);
}

if (require.main === module) {
  main()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
