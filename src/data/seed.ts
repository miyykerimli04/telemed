// All data here is invented. Edit freely, then press "Reset demo" in the app.
export type Doctor = {
  id: string; name: string; specialty: string; city: string; rating: number; price: number;
  online: boolean; availableToday: boolean; years: number; langs: string[]; bio: string;
  reviews: { who: string; stars: number; text: string }[];
};
export const SPECIALTIES = ['Therapist', 'Pediatrics', 'Cardiology', 'Dermatology', 'Neurology', 'Gynecology'];
export const CITIES = ['Baku', 'Ganja', 'Sumqayıt', 'Lankaran', 'Shaki'];

const R = [
  { who: 'N. A.', stars: 5, text: 'Explained everything calmly and clearly.' },
  { who: 'R. H.', stars: 5, text: 'No travel to the clinic. The visit started on time.' },
  { who: 'S. M.', stars: 4, text: 'Good advice and a quick e-prescription.' },
];
const d = (id: string, name: string, specialty: string, city: string, rating: number, price: number, online: boolean, years: number, availableToday = online): Doctor => ({
  id, name, specialty, city, rating, price, online, availableToday, years,
  langs: ['AZ', 'RU', 'EN'], reviews: R,
  bio: `${specialty === 'Therapist' ? 'General practice' : specialty} doctor in ${city}. ${years} years of experience with in-clinic and video visits.`,
});
export const DOCTORS: Doctor[] = [
  d('aysel', 'Dr. Aysel Mammadova', 'Therapist', 'Baku', 4.9, 20, true, 11),
  d('rashad', 'Dr. Rashad Aliyev', 'Cardiology', 'Baku', 4.8, 35, true, 16),
  d('nigar', 'Dr. Nigar Huseynova', 'Pediatrics', 'Ganja', 4.9, 22, true, 9),
  d('elvin', 'Dr. Elvin Guliyev', 'Dermatology', 'Sumqayıt', 4.7, 25, true, 7),
  d('sevinj', 'Dr. Sevinj Ismayilova', 'Gynecology', 'Baku', 4.8, 30, false, 14),
  d('tural', 'Dr. Tural Hasanov', 'Neurology', 'Baku', 4.6, 32, true, 12),
  d('gunel', 'Dr. Gunel Karimova', 'Therapist', 'Lankaran', 4.7, 15, true, 6),
  d('orkhan', 'Dr. Orkhan Safarov', 'Therapist', 'Shaki', 4.6, 15, false, 8),
  d('lala', 'Dr. Lala Rzayeva', 'Pediatrics', 'Baku', 4.8, 24, false, 10),
  d('kamran', 'Dr. Kamran Abbasov', 'Cardiology', 'Ganja', 4.7, 28, true, 13),
];
export const PATIENT = { name: 'Leyla Hasanova', first: 'Leyla', age: 29, phone: '+994 00 000 00 00' };
export const CLINIC = { name: 'Sağlam Klinika', city: 'Baku', doctorIds: ['aysel', 'rashad', 'nigar', 'elvin', 'sevinj', 'tural'] };
// 30 days of visits, oldest first (21 November – 20 December)
export const HISTORY = [18,22,9,7,24,26,23,27,21,11,8,28,30,26,29,25,12,10,31,33,29,34,30,14,11,35,37,32,36,33];
export const NO_SHOW_RATE = 6.4;
export const BUSY_SLOTS = ['09:30', '11:00', '14:00', '16:30'];
export const SLOTS = ['09:00','09:30','10:00','10:30','11:00','11:30','14:00','14:30','15:00','15:30','16:00','16:30'];
export const DATES = [['Mon', 21], ['Tue', 22], ['Wed', 23], ['Thu', 24], ['Fri', 25]] as const;
export const SCHEDULE_TODAY = [
  { time: '09:00', name: 'Murad V.', reason: 'Blood pressure follow-up', done: true },
  { time: '09:30', name: 'Aytan S.', reason: 'Sore throat', done: true },
  { time: '15:00', name: 'Farid N.', reason: 'Test results', done: false },
];
export const MEDICINES = ['Paracetamol 500 mg', 'Ibuprofen 200 mg', 'Cetirizine 10 mg', 'ORS sachets', 'Vitamin D 1000 IU'];
