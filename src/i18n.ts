import { useDB } from './api/store';
const az: Record<string, string> = {
  'Hello': 'Salam', 'Find a doctor': 'Həkim tapın', 'Search doctor, specialty, city': 'Həkim, ixtisas, şəhər axtarın',
  'Available now': 'İndi əlçatandır', 'Book': 'Yazıl', 'Home': 'Əsas', 'Visits': 'Vizitlər', 'Records': 'Qeydlər', 'Profile': 'Profil',
  'Therapist': 'Terapevt', 'Pediatrics': 'Pediatriya', 'Cardiology': 'Kardiologiya', 'Dermatology': 'Dermatologiya', 'Neurology': 'Nevrologiya', 'Gynecology': 'Ginekologiya',
  'All cities': 'Bütün şəhərlər', 'Any price': 'İstənilən qiymət', 'Available today': 'Bu gün boşdur', 'No doctors match': 'Uyğun həkim yoxdur',
  'Book video visit': 'Video vizitə yazıl', 'Languages': 'Dillər', 'years of experience': 'il təcrübə', 'Reviews': 'Rəylər',
  'Choose a date': 'Tarix seçin', 'Choose a time': 'Vaxt seçin', 'Reason for visit': 'Müraciət səbəbi', 'Summary': 'Xülasə', 'Visit fee': 'Vizit haqqı', 'Service fee': 'Xidmət haqqı', 'Total': 'Cəmi', 'Continue to payment': 'Ödənişə keç',
  'Payment': 'Ödəniş', 'Pay': 'Ödə', 'Payment successful': 'Ödəniş uğurludur', 'Receipt': 'Qəbz', 'Go to my visits': 'Vizitlərimə keç',
  'Upcoming': 'Qarşıdan gələn', 'No upcoming visits': 'Qarşıda vizit yoxdur', 'Join waiting room': 'Gözləmə otağına keç', 'Cancel': 'Ləğv et', 'Reschedule': 'Vaxtı dəyiş', 'Starts in': 'Başlayır', 'Past visits': 'Keçmiş vizitlər',
  'Waiting room': 'Gözləmə otağı', 'Connection good': 'Bağlantı yaxşıdır', 'will join shortly': 'tezliklə qoşulacaq', 'Visit summary': 'Vizitin xülasəsi', "Doctor's note": 'Həkimin qeydi', 'e-Prescription': 'e-Resept', 'Download PDF': 'PDF yüklə', 'Follow-up chat open for 14 days': 'Sonrakı yazışma 14 gün açıqdır', 'Rate your visit': 'Viziti qiymətləndirin', 'Waiting for the prescription…': 'Resept gözlənilir…', 'Open chat': 'Yazışmanı aç',
  'Stored in Baku, AZ': 'Bakıda saxlanılır, AZ', 'Name': 'Ad', 'Phone': 'Telefon', 'Language': 'Dil', 'Notifications': 'Bildirişlər', 'Follow-up chat': 'Sonrakı yazışma', 'Type a message': 'Mesaj yazın', 'Back to home': 'Əsas səhifəyə',
};
export function useT() {
  const { settings } = useDB();
  return (s: string) => (settings.lang === 'az' ? az[s] ?? s : s);
}
