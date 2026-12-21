// Mock backend: every call waits like a network request, stores to IndexedDB and emits a trace event.
import { getDB, mutate, type Booking, type DB, type RxItem, type Trace } from './store';
import { DOCTORS, PATIENT } from '../data/seed';

const lag = () => new Promise((r) => setTimeout(r, 150 + Math.random() * 250));
const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 7)}`;
export const hhmmss = (t: number) => new Date(t).toLocaleTimeString('en-GB');

export function traceInto(d: DB, line: string, path: string[], kind: Trace['kind'] = 'ok') {
  d.events = [...d.events, { id: uid('e'), at: Date.now(), line, path, kind }].slice(-150);
}
export const trace = (line: string, path: string[], kind: Trace['kind'] = 'ok') => mutate((d) => traceInto(d, line, path, kind));
const http = (verb: string, store = 'postgres-baku') => `${verb} → api-pod-${1 + Math.round(Math.random())} → ${store} ${8 + Math.floor(Math.random() * 12)} ms ✓ region AZ`;
const audit = (d: DB, text: string) => { d.audit = [{ at: Date.now(), text }, ...d.audit].slice(0, 40); };
const find = (d: DB, id: string) => d.bookings.find((b) => b.id === id);
export const doctorOf = (id: string) => getDB().doctors.find((x) => x.id === id) ?? DOCTORS[0];
const READ = ['patient', 'lb', 'api', 'pg'];
const WRITE = ['patient', 'lb', 'api', 'pg', 'dr'];

export async function searchDoctors(q: { text?: string; specialty?: string; city?: string; maxPrice?: number; today?: boolean; log?: boolean }) {
  await lag();
  const text = (q.text ?? '').trim().toLowerCase();
  const out = getDB().doctors.filter((x) =>
    (!text || `${x.name} ${x.specialty} ${x.city}`.toLowerCase().includes(text)) &&
    (!q.specialty || x.specialty === q.specialty) && (!q.city || x.city === q.city) &&
    (!q.maxPrice || x.price <= q.maxPrice) && (!q.today || (x.availableToday && x.online)));
  if (q.log) await trace(http('GET /doctors'), READ);
  return out;
}
export async function getDoctor(id: string) { await lag(); const x = doctorOf(id); await trace(http(`GET /doctors/${id}`), READ); return x; }

export async function createBooking(doctorId: string, day: number, time: string, reason: string) {
  await lag();
  const b: Booking = { id: uid('b'), doctorId, day, time, reason, status: 'booked', paid: false, fee: doctorOf(doctorId).price };
  await mutate((d) => {
    d.bookings = d.bookings.filter((x) => !(x.status === 'booked' && !x.paid)); // drop abandoned checkouts
    d.bookings.push(b);
    traceInto(d, http('POST /bookings'), WRITE);
  });
  return b;
}
export async function pay(id: string) {
  await lag(); await lag();
  await mutate((d) => { const b = find(d, id); if (!b) return; b.paid = true; traceInto(d, `${http('POST /payments (demo, no card data)')}`, WRITE); });
}
export async function cancelBooking(id: string) {
  await lag();
  await mutate((d) => { const b = find(d, id); if (!b) return; b.status = 'cancelled'; traceInto(d, http(`DELETE /bookings/${id}`), WRITE); });
}
export async function joinWaitingRoom(id: string) {
  await lag();
  await mutate((d) => { const b = find(d, id); if (!b || b.status !== 'booked') return; b.status = 'waiting'; b.waitingSince = Date.now(); traceInto(d, http('POST /waiting-room'), READ); });
}
export async function startCall(id: string) {
  await lag();
  await mutate((d) => {
    const b = find(d, id); if (!b || b.status === 'incall' || b.status === 'done') return;
    b.status = 'incall'; b.startedAt = Date.now();
    traceInto(d, http('POST /calls (signaling)'), ['doctor', 'lb', 'api']);
    traceInto(d, 'UDP media → media-entry → sfu-pod-1 (DTLS-SRTP) ✓ region AZ', ['patient', 'media', 'sfu']);
    audit(d, `${doctorOf(b.doctorId).name.split(' ').slice(0, 2).join(' ')} opened record of Leyla H.`);
  });
}
export async function endCall(id: string) {
  await lag();
  await mutate((d) => {
    const b = find(d, id); if (!b || b.status === 'done') return;
    b.status = 'done'; b.endedAt = Date.now();
    b.diagnosis ||= 'Visit completed. The doctor will add notes.';
    traceInto(d, http(`POST /calls/${id}/end`), WRITE);
    if (d.plan === 'pro') {
      const rec = `rec_${8000 + Math.floor(Math.random() * 1999)}.webm`;
      traceInto(d, 'sfu-pod-1 → recorder: stream closed ✓', ['sfu', 'rec']);
      traceInto(d, 'Vault transit/encrypt/rec-key (svc-recorder) → ALLOW', ['rec', 'vault', 'rec']);
      traceInto(d, `IAM svc-recorder s3:PutObject raw/${rec} → ALLOW`, ['rec', 's3']);
    }
  });
}
export async function sendMessage(thread: string, from: 'patient' | 'doctor', text: string) {
  await lag();
  await mutate((d) => {
    d.messages.push({ id: uid('m'), thread, from, text, at: Date.now() });
    traceInto(d, http('POST /messages'), [from, 'lb', 'api', 'pg']);
  });
}
export async function savePrescription(bookingId: string, items: RxItem[], diagnosis: string) {
  await lag();
  await mutate((d) => {
    const b = find(d, bookingId); if (!b) return;
    b.diagnosis = diagnosis || b.diagnosis;
    d.rx = d.rx.filter((r) => r.bookingId !== bookingId);
    d.rx.push({ id: `RX-2026-${1000 + Math.floor(Math.random() * 8999)}`, bookingId, doctorId: b.doctorId, items, at: Date.now(), date: '21 December 2026' });
    traceInto(d, http('POST /prescriptions'), ['doctor', 'lb', 'api', 'pg', 'dr']);
  });
}
export async function saveNotes(id: string, notes: string) { await mutate((d) => { const b = find(d, id); if (b) b.notes = notes; }); }
export async function rateVisit(id: string, rating: number) {
  await lag(); await mutate((d) => { const b = find(d, id); if (b) b.rating = rating; traceInto(d, http('POST /ratings'), WRITE); });
}
export async function getRecords() {
  await lag();
  await trace(http(`GET /records (${PATIENT.first}, own data only)`), READ);
  const d = getDB();
  return d.bookings.filter((b) => b.status === 'done').reverse().map((b) => ({ booking: b, rx: d.rx.find((r) => r.bookingId === b.id) }));
}
