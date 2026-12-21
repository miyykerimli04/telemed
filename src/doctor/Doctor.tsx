import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { CalendarDays, Camera, CameraOff, Clock, MessageCircle, Mic, MicOff, PhoneOff, Plus, Settings, Trash2, Users, Video as VideoIcon } from 'lucide-react';
import { mutate, useDB, type Booking, type RxItem } from '../api/store';
import * as api from '../api';
import { DATES, MEDICINES, PATIENT, SCHEDULE_TODAY } from '../data/seed';
import { Avatar, AvatarTile, Chat, Logo, Reconnecting, RemoteView, Toast, Video, mmss, useNow } from '../components/ui';
import { useCall } from '../rtc';

const ME = 'aysel';
const when = (b: Booking) => b.past ?? `${DATES.find((d) => d[1] === b.day)?.[0]} ${b.day} Dec, ${b.time}`;
const useMine = () => useDB().bookings.filter((b) => b.doctorId === ME && b.paid && b.status !== 'cancelled');

export function Side({ title, links, children }: { title: ReactNode; links: (readonly [string, string, typeof Clock])[]; children: ReactNode }) {
  return (
    <div className="desk">
      <aside><Logo />{title}<nav>{links.map(([to, label, Icon]) => <NavLink key={to} end to={to}><Icon size={18} />{label}</NavLink>)}</nav></aside>
      <main>{children}</main>
    </div>
  );
}

function Today() {
  const db = useDB(); const mine = useMine(); const nav = useNavigate(); const now = useNow();
  const waiting = mine.filter((b) => b.status === 'waiting');
  const live = mine.filter((b) => b.status === 'incall');
  const fresh = mine.filter((b) => !b.past);
  const doneToday = SCHEDULE_TODAY.filter((s) => s.done).length + fresh.filter((b) => b.status === 'done').length;
  const times = fresh.filter((b) => b.endedAt && b.startedAt).map((b) => (b.endedAt! - b.startedAt!) / 60000);
  const avg = times.length ? Math.max(1, Math.round(times.reduce((a, b) => a + b, 0) / times.length)) : 18;
  const rows = [...SCHEDULE_TODAY.map((s) => ({ time: s.time, name: s.name, reason: s.reason, tag: s.done ? 'Done' : 'Booked', id: '', day: 21 })),
    ...fresh.map((b) => ({ time: b.time, name: PATIENT.name, reason: b.reason, tag: ({ booked: 'Booked', waiting: 'Waiting', incall: 'In call', done: 'Done', cancelled: '' })[b.status], id: b.id, day: b.day }))]
    .sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));
  return (
    <>
      <h1>Today</h1><p className="muted">Monday, 21 December 2026</p>
      <div className="stats"><div className="card"><small>Visits today</small><b>{doneToday + waiting.length + live.length + 1}</b></div><div className="card"><small>Waiting now</small><b>{waiting.length}</b></div><div className="card"><small>Average visit time</small><b>{avg} min</b></div></div>
      <div className="two">
        <section className="card"><h3>Schedule</h3>
          <ol className="timeline">{rows.map((r, i) => <li key={i} className={r.id ? 'live' : ''}><time>{r.day !== 21 && <small>{r.day} Dec</small>}{r.time}</time><div className="grow"><strong>{r.name}</strong><small>{r.reason}</small></div><span className="tag">{r.tag}</span>{r.id && r.tag !== 'Done' && <button className="btn small ghost" onClick={() => nav(`/doctor/visit/${r.id}`)}>Open</button>}</li>)}</ol>
        </section>
        <section className="card"><h3>Waiting list</h3>
          {!waiting.length && !live.length && <p className="muted">{db.settings.solo ? 'Solo mode is on: the patient screen plays the doctor.' : 'Nobody is waiting.'}</p>}
          {waiting.map((b) => <div key={b.id} className="row wait"><Avatar name={PATIENT.name} /><div className="grow"><strong>{PATIENT.name}</strong><small className="pinkt">Waiting • {mmss(now - (b.waitingSince ?? now))}</small></div><button className="btn primary" onClick={async () => { await api.startCall(b.id); nav(`/doctor/visit/${b.id}`); }}>Admit</button></div>)}
          {live.map((b) => <div key={b.id} className="row wait"><Avatar name={PATIENT.name} /><div className="grow"><strong>{PATIENT.name}</strong><small>In call</small></div><button className="btn primary" onClick={() => nav(`/doctor/visit/${b.id}`)}>Return to call</button></div>)}
        </section>
      </div>
    </>
  );
}

function RxEditor({ b }: { b: Booking }) {
  const sent = useDB().rx.find((r) => r.bookingId === b.id);
  const [q, setQ] = useState('');
  const [items, setItems] = useState<RxItem[]>([]);
  const [diagnosis, setDiagnosis] = useState('Tension headache. Rest, fluids, less screen time.');
  const [busy, setBusy] = useState(false);
  const found = MEDICINES.filter((m) => m.toLowerCase().includes(q.toLowerCase()) && !items.some((i) => i.med === m));
  const edit = (k: number, patch: Partial<RxItem>) => setItems(items.map((x, i) => (i === k ? { ...x, ...patch } : x)));
  return (
    <section className="card rx-edit">
      <div className="row between"><h3>e-Prescription</h3><span className="tag warn">Demo data — not medical advice</span></div>
      <label>Diagnosis note<input className="field" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} /></label>
      <input className="field" placeholder="Search medicine" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="chips wrap">{found.map((m) => <button key={m} className="chip" onClick={() => { setItems([...items, { med: m, dose: '1 tablet, twice a day', days: 3, instructions: 'After food' }]); setQ(''); }}><Plus size={13} /> {m}</button>)}</div>
      {items.map((i, k) => (
        <div key={i.med} className="rx-item">
          <div className="row between"><strong>{i.med}</strong><button className="btn icon ghost" aria-label={`Remove ${i.med}`} onClick={() => setItems(items.filter((_, x) => x !== k))}><Trash2 size={14} /></button></div>
          <div className="row"><input className="field grow" aria-label="Dose" value={i.dose} onChange={(e) => edit(k, { dose: e.target.value })} /><input className="field days" aria-label="Days" type="number" min={1} max={30} value={i.days} onChange={(e) => edit(k, { days: Number(e.target.value) })} /></div>
          <input className="field" aria-label="Instructions" value={i.instructions} onChange={(e) => edit(k, { instructions: e.target.value })} />
        </div>
      ))}
      <button className="btn primary wide" disabled={!items.length || busy} onClick={async () => { setBusy(true); await api.savePrescription(b.id, items, diagnosis); setBusy(false); }}>Sign &amp; send</button>
      {sent && <p className="okt">✓ Sent to patient: {sent.id}</p>}
    </section>
  );
}

function Visit() {
  const { id = '' } = useParams(); const db = useDB(); const nav = useNavigate(); const now = useNow();
  const b = db.bookings.find((x) => x.id === id);
  const call = useCall(id, 'doctor', b?.status === 'incall' && !db.settings.solo);
  const [notes, setNotes] = useState(''); const loaded = useRef(false);
  useEffect(() => { if (b && !loaded.current) { setNotes(b.notes ?? ''); loaded.current = true; } }, [b]);
  if (!b) return <p>Visit not found. <button className="btn small" onClick={() => nav('/doctor')}>Back</button></p>;
  const previous = db.bookings.filter((x) => x.status === 'done' && x.id !== id);
  return (
    <>
      <div className="row between"><h1>Visit · {PATIENT.name}</h1><span className="tag">{when(b)}</span></div>
      <div className="visit">
        <div className="col">
          <div className="stage" data-connected={call.connected}>
            {b.status === 'incall' ? <>
              <RemoteView stream={call.remote} show={call.remoteCam} name={PATIENT.name} />
              <div className="call-top"><span className="badge">🔒 Encrypted · stays in Azerbaijan</span><span className="timer">{mmss(now - (b.startedAt ?? now))}</span></div>
              <div className="self fixed">{call.local?.getVideoTracks().length && call.cam ? <Video stream={call.local} muted className="fill mirror" /> : <Avatar name="Aysel Mammadova" size={48} />}</div>
              <Reconnecting />
              <div className="controls">
                <button className={call.mic ? 'round' : 'round off'} onClick={call.toggleMic} aria-label="Mute">{call.mic ? <Mic /> : <MicOff />}</button>
                <button className={call.cam ? 'round' : 'round off'} onClick={call.toggleCam} aria-label="Camera">{call.cam ? <Camera /> : <CameraOff />}</button>
                <button className="round end" onClick={() => void api.endCall(id)} aria-label="End call"><PhoneOff /></button>
              </div>
            </> : <div className="idle"><AvatarTile name={PATIENT.name} /><p>{b.status === 'done' ? 'Call ended.' : b.status === 'waiting' ? 'Patient is in the waiting room.' : 'Patient has not joined yet.'}</p>{b.status === 'waiting' && <button className="btn primary" onClick={() => void api.startCall(id)}>Admit</button>}</div>}
          </div>
          <RxEditor b={b} />
        </div>
        <div className="col">
          <section className="card"><h3>Patient</h3><div className="row"><Avatar name={PATIENT.name} /><div><strong>{PATIENT.name}</strong><small>{PATIENT.age} years</small></div></div><p><b>Reason:</b> {b.reason}</p><p><b>Previous visits</b></p>{previous.map((p) => <small key={p.id}>{when(p)}: {p.reason}</small>)}</section>
          <section className="card"><h3>Notes</h3><textarea rows={4} value={notes} placeholder="Private visit notes" onChange={(e) => setNotes(e.target.value)} onBlur={() => void api.saveNotes(id, notes)} /></section>
          <section className="card"><h3>Chat</h3><Chat thread={id} me="doctor" /></section>
        </div>
      </div>
    </>
  );
}
function Patients() {
  const db = useDB(); const mine = useMine(); const nav = useNavigate();
  useEffect(() => { void mutate((d) => { d.audit.unshift({ at: Date.now(), text: 'Dr. Aysel opened record of Leyla H.' }); }); }, []);
  return (
    <><h1>Patients</h1>
      <div className="card"><div className="row"><Avatar name={PATIENT.name} /><div className="grow"><strong>{PATIENT.name}</strong><small>{PATIENT.age} years · {mine.length} visits with you</small></div></div>
        {[...mine].reverse().map((b) => <div key={b.id} className="row line"><span className="grow">{when(b)}: {b.reason} <small>{db.rx.find((r) => r.bookingId === b.id)?.id}</small></span><button className="btn small ghost" onClick={() => nav(`/doctor/visit/${b.id}`)}>Open</button></div>)}
      </div>
    </>
  );
}
function Messages() {
  const mine = useMine().filter((b) => !b.past || b.status === 'done');
  const [sel, setSel] = useState('');
  const id = sel || mine[mine.length - 1]?.id;
  return (
    <><h1>Messages</h1>
      <div className="two msg-grid"><div className="card">{[...mine].reverse().map((b) => <button key={b.id} className={b.id === id ? 'thread on' : 'thread'} onClick={() => setSel(b.id)}><strong>{PATIENT.name}</strong><small>{when(b)}: {b.reason}</small></button>)}</div>
        <div className="card">{id ? <Chat thread={id} me="doctor" /> : <p className="muted">No follow-up chats.</p>}</div></div>
    </>
  );
}
function Availability() {
  const db = useDB(); const me = db.doctors.find((d) => d.id === ME);
  return (
    <><h1>Availability</h1>
      <label className="card row between"><span><strong>{me?.online ? 'Online' : 'Offline'}</strong><small>Offline doctors leave the patient's “Available now” list.</small></span><input type="checkbox" className="switch" aria-label="Online" checked={!!me?.online} onChange={(e) => { const v = e.target.checked; void mutate((d) => { const x = d.doctors.find((y) => y.id === ME); if (x) { x.online = v; x.availableToday = v; } }); }} /></label>
      <div className="card"><h3>Working hours</h3><div className="row">{(['from', 'to'] as const).map((k) => <label key={k}>{k === 'from' ? 'From' : 'To'}<input type="time" className="field" value={db.hours[k]} onChange={(e) => { const v = e.target.value; void mutate((d) => { d.hours[k] = v; }); }} /></label>)}</div></div>
    </>
  );
}

export default function Doctor() {
  const db = useDB(); const mine = useMine(); const nav = useNavigate();
  const known = useRef<Set<string> | null>(null);
  const [toast, setToast] = useState('');
  useEffect(() => {
    const ids = mine.map((b) => b.id);
    if (!known.current) {
      known.current = new Set(ids);
      const open = mine.find((b) => b.status === 'booked' && !b.past);
      if (open && db.settings.notify) setToast(`New booking: ${PATIENT.name}, ${open.time}`);
      return;
    }
    const added = mine.find((b) => !known.current!.has(b.id));
    ids.forEach((i) => known.current!.add(i));
    if (added && db.settings.notify) setToast(`New booking: ${PATIENT.name}, ${added.time}`);
  }, [mine, db.settings.notify]);
  useEffect(() => { if (!toast) return; const x = setTimeout(() => setToast(''), 6000); return () => clearTimeout(x); }, [toast]);
  return (
    <Side title={<div className="who"><Avatar name="Aysel Mammadova" size={40} /><div><strong>Dr. Aysel Mammadova</strong><small>Therapist · Baku</small></div></div>}
      links={[['/doctor', 'Today', CalendarDays], ['/doctor/patients', 'Patients', Users], ['/doctor/messages', 'Messages', MessageCircle], ['/doctor/availability', 'Availability', Settings]]}>
      {toast && <Toast><VideoIcon size={16} /> {toast} <button className="btn small ghost" onClick={() => { setToast(''); nav('/doctor'); }}>View</button></Toast>}
      <Routes><Route index element={<Today />} /><Route path="visit/:id" element={<Visit />} /><Route path="patients" element={<Patients />} /><Route path="messages" element={<Messages />} /><Route path="availability" element={<Availability />} /></Routes>
    </Side>
  );
}
