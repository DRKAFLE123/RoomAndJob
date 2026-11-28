export const ROOM_CATEGORIES_BY_COUNTRY: Record<string, string[]> = {
  Nepal: [
    'Single Room',
    'Double Room',
    '1BK (Bed & Kitchen)',
    '1BHK Flat',
    '2BHK Flat',
    '3BHK Flat',
    'Full House / Independent House',
    'Apartment',
    'Shutter / Commercial Shop',
    'Office Space / Commercial Hall',
    'Hostel/PG Bed',
    'Shared Room / Flatmate',
  ],
  India: [
    '1 RK (Room Kitchen)',
    '1 BHK Flat / Apartment',
    '2 BHK Flat / Apartment',
    '3 BHK Flat / Apartment',
    'Single Room (Attached Bath)',
    'PG for Men (Paying Guest)',
    'PG for Women (Paying Guest)',
    'Co-Living Studio / Serviced Apt',
    'Independent Builder Floor',
    'Commercial Shop / Shutter',
    'Commercial Office Space',
    'Shared Room / Flatmate',
  ],
  'South Korea': [
    'One-Room / Wonrum (원룸)',
    'Two-Room / Turum (투룸)',
    'Three-Room / Villa (쓰리룸/빌라)',
    'Officetel (오피스텔)',
    'Gosiwon / Gositel (고시원/고시텔)',
    'Hasukjib / Boarding (하숙집)',
    'Apartment (아파트)',
    'Share House / Roommate (쉐어하우스)',
    'Commercial Shop / Sangga (상가/점포)',
    'Office / Studio Space (사무실)',
  ],
  Japan: [
    '1R - One Room (ワンルーム)',
    '1K - Room + Kitchen (1K)',
    '1DK - Room + Dining (1DK)',
    '1LDK - Bed + Living Dining (1LDK)',
    '2K / 2DK - 2 Rooms + Dining',
    '2LDK / 3LDK - Family Mansion (マンション)',
    'Apāto - Low-rise (アパート)',
    'Share House / Guesthouse (シェアハウス)',
    'Dormitory / Student Hall (学生寮)',
    'Tenpo - Commercial Shop (店舗/テナント)',
    'Office / SOHO (事務所)',
  ],
};

export function getRoomCategoriesForCountry(countryName: string = 'Nepal'): string[] {
  return ROOM_CATEGORIES_BY_COUNTRY[countryName] || ROOM_CATEGORIES_BY_COUNTRY['Nepal'];
}

export const ALL_ROOM_CATEGORIES: string[] = Array.from(
  new Set(Object.values(ROOM_CATEGORIES_BY_COUNTRY).flat())
);
