import { get, set, update } from 'idb-keyval';
import { useSyncExternalStore } from 'react';
import { CLINIC, DOCTORS, type Doctor } from '../data/seed';

export type Status = 'booked' | 'waiting' | 'incall' | 'done' | 'cancelled';
export type Booking = { id: string; doctorId: string; day: number; time: string; reason: string; status: Status; paid: boolean; fee: number; waitingSince?: number; startedAt?: number; endedAt?: number; diagnosis?: string; notes?: string; rating?: number; past?: string };
export type Message = { id: string; thread: string; from: 'patient' | 'doctor'; text: string; at: number };
export type RxItem = { med: string; dose: string; days: number; instructions: string };
export type Rx = { id: string; bookingId: string; doctorId: string; items: RxItem[]; at: number; date: string };
export type Trace = { id: string; at: number; line: string; path: string[]; kind: 'ok' | 'deny' | 'block' };
export type DB = {
  bookings: Booking[]; messages: Message[]; rx: Rx[]; events: Trace[];
  audit: { at: number; text: string }[];
  doctors: Doctor[]; clinicDoctors: string[]; plan: 'basic' | 'pro';
  hours: { from: string; to: string };
  settings: { solo: boolean; lang: 'en' | 'az'; notify: boolean };
  reconnectUntil: number;
};

export const seedDB = (): DB => ({
  bookings: [
    { id: 'v-100', doctorId: 'aysel', day: 0, past: '12 October 2026', time: '11:00', reason: 'Cough and fever', status: 'done', paid: true, fee: 20, diagnosis: 'Seasonal viral infection. Rest and fluids.' },
    { id: 'v-101', doctorId: 'elvin', day: 0, past: '3 August 2026', time: '15:30', reason: 'Skin rash', status: 'done', paid: true, fee: 25, diagnosis: 'Mild allergic skin reaction.' },
  ],
  messages: [],
  rx: [
    { id: 'RX-2026-0412', bookingId: 'v-100', doctorId: 'aysel', date: '12 October 2026', at: 0, items: [{ med: 'Paracetamol 500 mg', dose: '1 tablet, up to 3 times a day', days: 3, instructions: 'After food' }] },
    { id: 'RX-2026-0287', bookingId: 'v-101', doctorId: 'elvin', date: '3 August 2026', at: 0, items: [{ med: 'Cetirizine 10 mg', dose: '1 tablet in the evening', days: 7, instructions: 'May cause sleepiness' }] },
  ],
  events: [], audit: [],
  doctors: DOCTORS.map((x) => ({ ...x })),
  clinicDoctors: [...CLINIC.doctorIds],
  plan: 'pro',
  hours: { from: '09:00', to: '17:00' },
  settings: { solo: false, lang: 'en', notify: true },
  reconnectUntil: 0,
});

const KEY = 'telemed-db-v1';
let db: DB = seedDB();
const listeners = new Set<() => void>();
const bus = new BroadcastChannel('telemed-db');
const emit = () => listeners.forEach((f) => f());

async function reload() { db = (await get<DB>(KEY)) ?? seedDB(); emit(); }
export async function initStore() {
  if (!(await get(KEY))) await set(KEY, db);
  await reload();
  bus.onmessage = (e) => { if (e.data === 'reset') location.reload(); else void reload(); };
}
/** Atomic read-modify-write, then tell the other tabs. */
export async function mutate(fn: (d: DB) => void) {
  await update<DB>(KEY, (old) => { const next = old ?? seedDB(); fn(next); db = next; return next; });
  emit();
  bus.postMessage('db');
}
export async function resetDemo() { await set(KEY, seedDB()); bus.postMessage('reset'); location.reload(); }
export const getDB = () => db;
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const useDB = () => useSyncExternalStore(subscribe, getDB);
