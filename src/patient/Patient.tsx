import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Camera, CameraOff, Check, ChevronRight, FileText, Home as HomeIcon, Lock, MessageCircle, Mic, MicOff, PhoneOff, Search, SlidersHorizontal, Star, SwitchCamera, User, X } from 'lucide-react';
import { useDB, mutate, type Booking } from '../api/store';
import * as api from '../api';
import { BUSY_SLOTS, CITIES, DATES, PATIENT, SLOTS, SPECIALTIES, type Doctor } from '../data/seed';
import { Avatar, AvatarTile, Chat, Logo, Reconnecting, RemoteView, Toast, Video, mmss, useNow } from '../components/ui';
import { openMedia, stopMedia, useCall } from '../rtc';
import { useT } from '../i18n';
import { downloadRx, RxCard } from './rx';

export const isSimulated = (b: Booking, solo: boolean) => solo || b.doctorId !== 'aysel';
const dayLabel = (b: Booking) => b.past ?? `${DATES.find((d) => d[1] === b.day)?.[0]} ${b.day} December, ${b.time}`;

function Screen({ title, back, children, footer }: { title?: string; back?: boolean; children: ReactNode; footer?: ReactNode }) {
  const nav = useNavigate();
  return (
    <>
      {title && <header className="ph-head">{back && <button className="btn icon ghost" onClick={() => nav(-1)} aria-label="Back"><ArrowLeft size={18} /></button>}<h2>{title}</h2></header>}
      <div className="ph-body">{children}</div>
      {footer && <div className="ph-foot">{footer}</div>}
    </>
  );
}

function DoctorRow({ d }: { d: Doctor }) {
  const nav = useNavigate(); const t = useT();
  return (
    <div className="card doc-row" onClick={() => nav(`/patient/doctor/${d.id}`)}>
      <Avatar name={d.name} online={d.online} />
      <div className="grow">
        <strong>{d.name}</strong>
        <small>{t(d.specialty)} · {d.city}</small>
        <small><Star size={12} className="star" /> {d.rating} · <b>{d.price} AZN</b></small>
      </div>
      <button className="btn small" onClick={(e) => { e.stopPropagation(); nav(`/patient/book/${d.id}`); }}>{t('Book')}</button>
    </div>
  );
}
function useDoctors(q: Parameters<typeof api.searchDoctors>[0]) {
  const { doctors } = useDB();
  const [list, set] = useState<Doctor[] | null>(null);
  const key = JSON.stringify(q);
  const data = JSON.stringify(doctors); // changes only when doctor data really changes
  const logged = useRef('');
  useEffect(() => {
    let live = true;
    const query = JSON.parse(key);
    const log = query.log && logged.current !== key;
    logged.current = key;
    void api.searchDoctors({ ...query, log }).then((r) => live && set(r));
    return () => { live = false; };
  }, [key, data]);
  return list;
}
const Skeleton = () => <>{[0, 1, 2].map((i) => <div key={i} className="card skeleton" />)}</>;

function Home() {
  const t = useT(); const nav = useNavigate();
  const [text, setText] = useState('');
  const list = useDoctors({});
  return (
    <Screen>
      <div className="row between"><Logo /><Avatar name={PATIENT.name} size={36} /></div>
      <h1>{t('Hello')}, {PATIENT.first}</h1>
      <p className="muted">{t('Find a doctor')}</p>
      <form className="search" onSubmit={(e) => { e.preventDefault(); nav(`/patient/search?q=${encodeURIComponent(text)}`); }}>
        <Search size={18} />
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('Search doctor, specialty, city')} aria-label="Search" />
        <button type="button" className="btn icon ghost" aria-label="Filters" onClick={() => nav('/patient/search')}><SlidersHorizontal size={16} /></button>
      </form>
      <div className="chips">{SPECIALTIES.map((s) => <button key={s} className="chip" onClick={() => nav(`/patient/search?specialty=${s}`)}>{t(s)}</button>)}</div>
      <h3>{t('Available now')}</h3>
      {list ? list.filter((d) => d.online).map((d) => <DoctorRow key={d.id} d={d} />) : <Skeleton />}
    </Screen>
  );
}
function SearchPage() {
  const t = useT();
  const [p, setP] = useSearchParams();
  const q = p.get('q') ?? '', specialty = p.get('specialty') ?? '', city = p.get('city') ?? '', max = Number(p.get('max') ?? 0), today = p.get('today') === '1';
  const put = (k: string, v: string) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); setP(n, { replace: true }); };
  // Typing a specialty name works like picking it.
  const typed = SPECIALTIES.find((s) => s.toLowerCase() === q.trim().toLowerCase());
  const list = useDoctors({ text: typed ? '' : q, specialty: specialty || typed, city, maxPrice: max, today, log: true });
  return (
    <Screen title={t('Find a doctor')} back>
      <div className="search"><Search size={18} /><input value={q} onChange={(e) => put('q', e.target.value)} placeholder={t('Search doctor, specialty, city')} aria-label="Search" /></div>
      <div className="chips">{SPECIALTIES.map((s) => <button key={s} className={specialty === s ? 'chip on' : 'chip'} onClick={() => put('specialty', specialty === s ? '' : s)}>{t(s)}</button>)}</div>
      <div className="row">
        <select value={city} onChange={(e) => put('city', e.target.value)} aria-label="City"><option value="">{t('All cities')}</option>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
        <select value={max || ''} onChange={(e) => put('max', e.target.value)} aria-label="Price"><option value="">{t('Any price')}</option>{[20, 25, 30].map((v) => <option key={v} value={v}>≤ {v} AZN</option>)}</select>
      </div>
      <label className="check"><input type="checkbox" checked={today} onChange={(e) => put('today', e.target.checked ? '1' : '')} /> {t('Available today')}</label>
      {!list ? <Skeleton /> : list.length ? list.map((d) => <DoctorRow key={d.id} d={d} />) : <p className="muted center">{t('No doctors match')}</p>}
    </Screen>
  );
}
function DoctorPage() {
  const { id = '' } = useParams(); const t = useT(); const nav = useNavigate();
  const [d, set] = useState<Doctor | null>(null);
  useEffect(() => { void api.getDoctor(id).then(set); }, [id]);
  if (!d) return <Screen title=" " back><Skeleton /></Screen>;
  return (
    <Screen title={t('Profile')} back footer={<button className="btn primary wide" onClick={() => nav(`/patient/book/${d.id}`)}>{t('Book video visit')} · {d.price} AZN</button>}>
      <div className="center"><Avatar name={d.name} size={88} online={d.online} /><h2>{d.name}</h2><p className="muted">{t(d.specialty)} · {d.city}</p><p><Star size={14} className="star" /> {d.rating} · <b>{d.price} AZN</b></p></div>
      <div className="card"><p>{d.bio}</p><p><b>{d.years}</b> {t('years of experience')}</p><p>{t('Languages')}: {d.langs.map((l) => <span key={l} className="tag">{l}</span>)}</p></div>
      <h3>{t('Reviews')}</h3>
      {d.reviews.map((r) => <div key={r.who} className="card"><div className="row between"><b>{r.who}</b><span className="star">{'★'.repeat(r.stars)}</span></div><p className="muted">{r.text}</p></div>)}
    </Screen>
  );
}
function BookPage() {
  const { id = '' } = useParams(); const t = useT(); const nav = useNavigate();
  const db = useDB(); const d = api.doctorOf(id);
  const [day, setDay] = useState(22); const [time, setTime] = useState(''); const [reason, setReason] = useState('Headache and tiredness'); const [busy, setBusy] = useState(false);
  const taken = (s: string) => BUSY_SLOTS.includes(s) || db.bookings.some((b) => b.doctorId === id && b.day === day && b.time === s && b.paid && b.status !== 'cancelled');
  return (
    <Screen title={d.name} back footer={<button className="btn primary wide" disabled={!time || busy} onClick={async () => { setBusy(true); const b = await api.createBooking(id, day, time, reason || 'Consultation'); nav(`/patient/pay/${b.id}`); }}>{busy ? <span className="spinner" /> : t('Continue to payment')}</button>}>
      <h3>{t('Choose a date')}</h3>
      <div className="dates">{DATES.map(([w, n]) => <button key={n} className={day === n ? 'date on' : 'date'} onClick={() => { setDay(n); setTime(''); }}><small>{w}</small><b>{n}</b><small>Dec</small></button>)}</div>
      <h3>{t('Choose a time')}</h3>
      <div className="slots">{SLOTS.map((s) => <button key={s} disabled={taken(s)} className={time === s ? 'chip on' : 'chip'} onClick={() => setTime(s)}>{s}</button>)}</div>
      <h3>{t('Reason for visit')}</h3>
      <input className="field" value={reason} maxLength={80} onChange={(e) => setReason(e.target.value)} aria-label="Reason" />
      <div className="card">
        <h3>{t('Summary')}</h3>
        <div className="row between"><span>{t('Visit fee')}</span><b>{d.price} AZN</b></div>
        <div className="row between"><span>{t('Service fee')}</span><b>0 AZN</b></div>
        <div className="row between total"><span>{t('Total')}</span><b>{d.price} AZN</b></div>
      </div>
    </Screen>
  );
}
function PayPage() {
  const { id = '' } = useParams(); const t = useT(); const nav = useNavigate();
  const b = useDB().bookings.find((x) => x.id === id);
  const [busy, setBusy] = useState(false);
  if (!b) return <Screen title={t('Payment')} back><p className="muted">Booking not found.</p></Screen>;
  if (b.paid) return (
    <Screen footer={<button className="btn primary wide" onClick={() => nav('/patient/visits')}>{t('Go to my visits')}</button>}>
      <div className="center success">
        <div className="confetti">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ ['--a' as string]: `${i * 15}deg`, ['--c' as string]: ['#12B5C4', '#E5486B', '#B9B4F5', '#14215B'][i % 4] }} />)}<span className="tick"><Check size={44} /></span></div>
        <h2>{t('Payment successful')}</h2>
      </div>
      <div className="card receipt">
        <span className="stamp">DEMO</span>
        <h3>{t('Receipt')}</h3>
        <p>{api.doctorOf(b.doctorId).name}<br />{dayLabel(b)}</p>
        <div className="row between total"><span>{t('Total')}</span><b>{b.fee} AZN</b></div>
        <p className="muted">No money moved. No card data exists.</p>
      </div>
    </Screen>
  );
  return (
    <Screen title={t('Payment')} back>
      <div className="card center pay-card">
        <p className="muted">{api.doctorOf(b.doctorId).name}<br />{dayLabel(b)}</p>
        <div className="amount">{b.fee} AZN</div>
        <button className="btn primary wide" disabled={busy} onClick={async () => { setBusy(true); await new Promise((r) => setTimeout(r, 700)); await api.pay(b.id); }}>{busy ? <span className="spinner" /> : `${t('Pay')} ${b.fee} AZN (demo)`}</button>
        <p className="muted"><Lock size={13} /> Fake payment for class. There are no card fields.</p>
      </div>
    </Screen>
  );
}
function Visits() {
  const t = useT(); const nav = useNavigate(); const db = useDB(); const now = useNow();
  const upcoming = db.bookings.filter((b) => b.paid && ['booked', 'waiting', 'incall'].includes(b.status)).reverse();
  const past = db.bookings.filter((b) => b.status === 'done').reverse();
  const count = (b: Booking) => {
    let s = Math.max(0, Math.floor((new Date(2026, 11, b.day, Number(b.time.slice(0, 2)), Number(b.time.slice(3))).getTime() - now) / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    return `${d ? d + 'd ' : ''}${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m ${s % 60}s`;
  };
  return (
    <Screen title={t('Visits')}>
      <h3>{t('Upcoming')}</h3>
      {!upcoming.length && <div className="card center muted">{t('No upcoming visits')}<br /><button className="btn small" onClick={() => nav('/patient/search')}>{t('Find a doctor')}</button></div>}
      {upcoming.map((b) => (
        <div key={b.id} className="card upcoming">
          <div className="row"><Avatar name={api.doctorOf(b.doctorId).name} /><div className="grow"><strong>{api.doctorOf(b.doctorId).name}</strong><small>{dayLabel(b)}</small></div></div>
          <p className="countdown">{t('Starts in')} <b>{count(b)}</b></p>
          <button className="btn primary wide" onClick={async () => { if (b.status === 'incall') { nav(`/patient/call/${b.id}`); return; } await api.joinWaitingRoom(b.id); nav(`/patient/waiting/${b.id}`); }}>{t('Join waiting room')}</button>
          <div className="row">
            <button className="btn ghost grow" onClick={() => void api.cancelBooking(b.id)}>{t('Cancel')}</button>
            <button className="btn ghost grow" onClick={async () => { await api.cancelBooking(b.id); nav(`/patient/book/${b.doctorId}`); }}>{t('Reschedule')}</button>
          </div>
        </div>
      ))}
      <h3>{t('Past visits')}</h3>
      {past.map((b) => <div key={b.id} className="card row" onClick={() => nav(`/patient/summary/${b.id}`)}><Avatar name={api.doctorOf(b.doctorId).name} size={38} /><div className="grow"><strong>{api.doctorOf(b.doctorId).name}</strong><small>{dayLabel(b)}</small></div><ChevronRight size={16} /></div>)}
    </Screen>
  );
}
function Waiting() {
  const { id = '' } = useParams(); const t = useT(); const nav = useNavigate(); const db = useDB();
  const b = db.bookings.find((x) => x.id === id);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [mic, setMic] = useState(true); const [cam, setCam] = useState(true);
  useEffect(() => { let s: MediaStream | null = null, dead = false; void openMedia().then((m) => { if (dead) stopMedia(m); else { s = m; setStream(m); } }); return () => { dead = true; stopMedia(s); }; }, []);
  useEffect(() => { if (b?.status === 'incall') nav(`/patient/call/${id}`, { replace: true }); }, [b?.status, id, nav]);
  const sim = b ? isSimulated(b, db.settings.solo) : false;
  useEffect(() => { if (!sim || b?.status !== 'waiting') return; const x = setTimeout(() => void api.startCall(id), 3500); return () => clearTimeout(x); }, [sim, b?.status, id]);
  if (!b) return <Screen title={t('Waiting room')} back><p>Visit not found.</p></Screen>;
  const d = api.doctorOf(b.doctorId);
  const toggle = (kind: 'audio' | 'video', on: boolean) => stream?.getTracks().filter((x) => x.kind === kind).forEach((x) => (x.enabled = on));
  return (
    <Screen title={t('Waiting room')} back>
      <div className="preview">{stream?.getVideoTracks().length && cam ? <Video stream={stream} muted className="fill mirror" /> : <AvatarTile name={PATIENT.name} />}</div>
      <div className="row center-row">
        <button className={mic ? 'round' : 'round off'} onClick={() => { toggle('audio', !mic); setMic(!mic); }} aria-label="Microphone">{mic ? <Mic /> : <MicOff />}</button>
        <button className={cam ? 'round' : 'round off'} onClick={() => { toggle('video', !cam); setCam(!cam); }} aria-label="Camera">{cam ? <Camera /> : <CameraOff />}</button>
      </div>
      <div className="card center ok-card">{t('Connection good')} ✓</div>
      <div className="card center"><span className="spinner teal" /><p><b>{d.name}</b> {t('will join shortly')}</p>{sim && <small className="muted">Solo mode: the doctor is simulated.</small>}</div>
    </Screen>
  );
}

const SCRIPT = ['Hello Leyla, I can see and hear you well.', 'How long have you had the headache?', 'Drink enough water and rest. I am sending your e-prescription now.'];
function Call() {
  const { id = '' } = useParams(); const nav = useNavigate(); const db = useDB(); const now = useNow();
  const b = db.bookings.find((x) => x.id === id);
  const sim = b ? isSimulated(b, db.settings.solo) : false;
  const call = useCall(id, 'patient', !!b && !sim && b.status === 'incall');
  const [own, setOwn] = useState<MediaStream | null>(null);
  const [chat, setChat] = useState(false); const [mic, setMic] = useState(true); const [cam, setCam] = useState(true);
  const [pos, setPos] = useState({ x: 14, y: 64 }); const drag = useRef<{ x: number; y: number } | null>(null);
  const seen = useRef(db.messages.filter((m) => m.thread === id && m.from === 'doctor').length);
  const unread = db.messages.filter((m) => m.thread === id && m.from === 'doctor').length - seen.current;
  if (chat) seen.current += Math.max(0, unread);
  const hasRx = db.rx.some((r) => r.bookingId === id);

  useEffect(() => { if (b?.status === 'done') nav(`/patient/summary/${id}`, { replace: true }); }, [b?.status, id, nav]);
  useEffect(() => { if (!sim) return; let s: MediaStream | null = null, dead = false; void openMedia().then((m) => { if (dead) stopMedia(m); else { s = m; setOwn(m); } }); return () => { dead = true; stopMedia(s); setOwn(null); }; }, [sim]);
  useEffect(() => {
    if (!sim || b?.status !== 'incall') return;
    const sent = (text: string) => api.doctorOf(b.doctorId) && db.messages.some((m) => m.thread === id && m.text === text);
    const timers = SCRIPT.map((text, i) => setTimeout(() => { if (!sent(text)) void api.sendMessage(id, 'doctor', text); }, 2000 + i * 3000));
    timers.push(setTimeout(() => void api.savePrescription(id, [{ med: 'Paracetamol 500 mg', dose: '1 tablet, up to 3 times a day', days: 3, instructions: 'After food' }], 'Tension headache. Rest, fluids, less screen time.'), 10500));
    return () => timers.forEach(clearTimeout);
    // The script runs once per call.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sim, b?.status, id]);

  if (!b) return <Screen title="Video visit" back><p>Visit not found.</p></Screen>;
  const d = api.doctorOf(b.doctorId);
  const local = sim ? own : call.local;
  const micOn = sim ? mic : call.mic, camOn = sim ? cam : call.cam;
  const toggleMic = () => { if (!sim) return call.toggleMic(); own?.getAudioTracks().forEach((x) => (x.enabled = !mic)); setMic(!mic); };
  const toggleCam = () => { if (!sim) return call.toggleCam(); own?.getVideoTracks().forEach((x) => (x.enabled = !cam)); setCam(!cam); };
  return (
    <div className="call" data-connected={sim || call.connected}>
      <RemoteView stream={sim ? null : call.remote} show={call.remoteCam} name={d.name} />
      <div className="call-top"><span className="badge"><Lock size={11} /> End-to-end encrypted · stays in Azerbaijan</span><span className="timer">{mmss(now - (b.startedAt ?? now))}</span></div>
      <div className="self" style={{ right: pos.x, top: pos.y }}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX + pos.x, y: e.clientY - pos.y }; }}
        onPointerMove={(e) => drag.current && setPos({ x: Math.max(8, Math.min(260, drag.current.x - e.clientX)), y: Math.max(50, Math.min(560, e.clientY - drag.current.y)) })}
        onPointerUp={() => (drag.current = null)}>
        {local?.getVideoTracks().length && camOn ? <Video stream={local} muted className="fill mirror" /> : <Avatar name={PATIENT.name} size={44} />}
      </div>
      <Reconnecting />
      {hasRx && <Toast>e-Prescription received ✓</Toast>}
      {!sim && !call.connected && <div className="connecting">Connecting to {d.name}…</div>}
      {chat && <div className="sheet"><div className="row between"><b>Chat</b><button className="btn icon ghost" onClick={() => setChat(false)} aria-label="Close chat"><X size={16} /></button></div><Chat thread={id} me="patient" /></div>}
      <div className="controls">
        <button className={micOn ? 'round' : 'round off'} onClick={toggleMic} aria-label="Mute">{micOn ? <Mic /> : <MicOff />}</button>
        <button className={camOn ? 'round' : 'round off'} onClick={toggleCam} aria-label="Camera">{camOn ? <Camera /> : <CameraOff />}</button>
        <button className="round" onClick={() => setChat(!chat)} aria-label="Chat"><MessageCircle />{!chat && unread > 0 && <em className="count">{unread}</em>}</button>
        <button className="round" onClick={() => void call.flip()} aria-label="Flip camera" disabled={sim}><SwitchCamera /></button>
        <button className="round end" onClick={() => void api.endCall(id)} aria-label="End call"><PhoneOff /></button>
      </div>
    </div>
  );
}
function Summary() {
  const { id = '' } = useParams(); const t = useT(); const nav = useNavigate(); const db = useDB();
  const b = db.bookings.find((x) => x.id === id);
  if (!b) return <Screen title={t('Visit summary')} back><p>Visit not found.</p></Screen>;
  const rx = db.rx.find((r) => r.bookingId === id);
  return (
    <Screen title={t('Visit summary')} back footer={<button className="btn ghost wide" onClick={() => nav('/patient')}>{t('Back to home')}</button>}>
      <p className="muted">{api.doctorOf(b.doctorId).name} · {dayLabel(b)}</p>
      <div className="card"><h3>{t("Doctor's note")}</h3><p>{b.diagnosis}</p></div>
      {rx ? <><RxCard rx={rx} /><button className="btn primary wide" onClick={() => void downloadRx(rx)}><FileText size={16} /> {t('Download PDF')}</button></> : <div className="card center muted"><span className="spinner teal" /><p>{t('Waiting for the prescription…')}</p></div>}
      <div className="card center">
        <p><MessageCircle size={15} /> {t('Follow-up chat open for 14 days')}</p>
        <button className="btn small" onClick={() => nav(`/patient/chat/${id}`)}>{t('Open chat')}</button>
      </div>
      <div className="card center"><h3>{t('Rate your visit')}</h3>{[1, 2, 3, 4, 5].map((n) => <button key={n} className="rate" aria-label={`${n} stars`} onClick={() => void api.rateVisit(id, n)}><Star size={28} className={(b.rating ?? 0) >= n ? 'star full' : 'star'} /></button>)}</div>
    </Screen>
  );
}
function Records() {
  const t = useT(); const db = useDB(); const nav = useNavigate();
  const [list, set] = useState<Awaited<ReturnType<typeof api.getRecords>> | null>(null);
  const version = db.rx.length + db.bookings.filter((b) => b.status === 'done').length;
  useEffect(() => { void api.getRecords().then(set); }, [version]);
  return (
    <Screen title={t('Records')}>
      {!list ? <Skeleton /> : list.map(({ booking: b, rx }) => (
        <div key={b.id} className="card" onClick={() => nav(`/patient/summary/${b.id}`)}>
          <div className="row between"><strong>{api.doctorOf(b.doctorId).name}</strong><ChevronRight size={16} /></div>
          <small>{dayLabel(b)}</small><p>{b.diagnosis}</p>
          {rx && <p className="rx-line"><FileText size={14} /> {rx.id} · {rx.items.map((i) => i.med).join(', ')}</p>}
          <span className="tag az"><Lock size={11} /> {t('Stored in Baku, AZ')}</span>
        </div>
      ))}
    </Screen>
  );
}
function ChatPage() {
  const { id = '' } = useParams(); const t = useT(); const b = useDB().bookings.find((x) => x.id === id);
  return <Screen title={t('Follow-up chat')} back><p className="muted">{b ? api.doctorOf(b.doctorId).name : ''} · {t('Follow-up chat open for 14 days')}</p><Chat thread={id} me="patient" /></Screen>;
}
function Profile() {
  const t = useT(); const { settings } = useDB();
  return (
    <Screen title={t('Profile')}>
      <div className="center"><Avatar name={PATIENT.name} size={84} /><h2>{PATIENT.name}</h2></div>
      <div className="card"><div className="row between"><span>{t('Name')}</span><b>{PATIENT.name}</b></div><div className="row between"><span>{t('Phone')}</span><b>{PATIENT.phone}</b></div></div>
      <div className="card row between"><span>{t('Language')}</span><span className="seg">{(['en', 'az'] as const).map((l) => <button key={l} className={settings.lang === l ? 'on' : ''} onClick={() => void mutate((d) => { d.settings.lang = l; })}>{l.toUpperCase()}</button>)}</span></div>
      <label className="card row between"><span>{t('Notifications')}</span><input type="checkbox" className="switch" checked={settings.notify} onChange={(e) => { const v = e.target.checked; void mutate((d) => { d.settings.notify = v; }); }} /></label>
      <p className="muted center">All data is fake and stays in this browser.</p>
    </Screen>
  );
}

export default function Patient() {
  const t = useT(); const { pathname } = useLocation();
  const bare = /\/(call|pay|book|waiting|chat)\//.test(pathname);
  return (
    <div className="phone-wrap"><div className="phone">
      <Routes>
        <Route index element={<Home />} /><Route path="search" element={<SearchPage />} /><Route path="doctor/:id" element={<DoctorPage />} />
        <Route path="book/:id" element={<BookPage />} /><Route path="pay/:id" element={<PayPage />} /><Route path="visits" element={<Visits />} />
        <Route path="waiting/:id" element={<Waiting />} /><Route path="call/:id" element={<Call />} /><Route path="summary/:id" element={<Summary />} />
        <Route path="records" element={<Records />} /><Route path="chat/:id" element={<ChatPage />} /><Route path="profile" element={<Profile />} />
      </Routes>
      {!bare && <nav className="tabs">{([['', 'Home', HomeIcon], ['visits', 'Visits', Calendar], ['records', 'Records', FileText], ['profile', 'Profile', User]] as const).map(([p, label, Icon]) => <NavLink key={label} end to={`/patient${p && '/' + p}`}><Icon size={20} /><span>{t(label)}</span></NavLink>)}</nav>}
    </div></div>
  );
}
