import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Check, CreditCard, LayoutDashboard, Lock, Shield, Stethoscope, Trash2 } from 'lucide-react';
import { mutate, useDB, type DB } from '../api/store';
import { traceInto } from '../api';
import { CLINIC, HISTORY, NO_SHOW_RATE, SPECIALTIES } from '../data/seed';
import { Avatar } from '../components/ui';
import { Side } from '../doctor/Doctor';

const PRICE = { basic: 29, pro: 59 };
const bill = (d: DB) => d.clinicDoctors.length * PRICE[d.plan];
const change = (line: string, fn: (d: DB) => void) => mutate((d) => { fn(d); traceInto(d, `${line} → api-pod-1 → postgres-baku ✓ region AZ`, ['lb', 'api', 'pg', 'dr']); });

function Dashboard() {
  const db = useDB();
  const live = db.bookings.filter((b) => !b.past && b.paid && b.status !== 'cancelled' && db.clinicDoctors.includes(b.doctorId));
  const days = [...HISTORY.slice(1), 12 + live.length];
  const total = days.reduce((a, b) => a + b, 0);
  const max = Math.max(...days, 40);
  const top = db.doctors.filter((d) => db.clinicDoctors.includes(d.id)).map((d, i) => ({ d, n: [212, 168, 141, 117, 96, 84][i] ?? 20 })).map((x) => ({ ...x, n: x.n + live.filter((b) => b.doctorId === x.d.id).length })).sort((a, b) => b.n - a.n).slice(0, 4);
  return (
    <><h1>Dashboard</h1>
      <div className="stats"><div className="card"><small>Visits, last 30 days</small><b>{total}</b></div><div className="card"><small>Revenue estimate</small><b>{(total * 25).toLocaleString('en-US')} AZN</b></div><div className="card"><small>No-show rate</small><b>{NO_SHOW_RATE}%</b></div></div>
      <div className="card"><h3>Visits per day</h3>
        <svg viewBox="0 0 900 220" className="chart" role="img" aria-label="Visits per day for 30 days">
          {days.map((v, i) => <g key={i}><rect x={i * 30 + 4} y={190 - (v / max) * 170} width={22} height={(v / max) * 170} rx={5} fill={i === 29 ? '#E5486B' : '#12B5C4'}><title>{v} visits</title></rect>{i % 5 === 4 && <text x={i * 30 + (i === 29 ? 26 : 15)} y={212} textAnchor={i === 29 ? 'end' : 'middle'}>{i === 29 ? 'Today' : `${i + 1 > 9 ? i - 8 : i + 22}/${i + 1 > 9 ? 12 : 11}`}</text>}</g>)}
        </svg>
      </div>
      <div className="two">
        <div className="card"><h3>Top doctors</h3>{top.map(({ d, n }) => <div key={d.id} className="row line"><Avatar name={d.name} size={34} /><span className="grow">{d.name}</span><b>{n}</b></div>)}</div>
        {db.plan === 'pro' ? <div className="card"><h3>Reports</h3><p>Peak hours: 16:00 to 18:00</p><p>Most booked: Therapist</p><p>Average rating: 4.8 ★</p></div> : <div className="card locked"><Lock /><h3>Reports are a Pro feature</h3><p className="muted">Switch to Pro to see them.</p></div>}
      </div>
    </>
  );
}
function DoctorsPage() {
  const db = useDB();
  const [name, setName] = useState(''); const [spec, setSpec] = useState(SPECIALTIES[0]);
  const list = db.doctors.filter((d) => db.clinicDoctors.includes(d.id));
  return (
    <><h1>Doctors</h1>
      <div className="card bill"><span>Monthly bill: {list.length} × {PRICE[db.plan]} AZN</span><b data-testid="bill">{bill(db)} AZN</b></div>
      <form className="card row" onSubmit={(e) => {
        e.preventDefault(); const clean = name.trim(); if (!clean) return; const id = `new-${Date.now()}`;
        void change('POST /clinic/doctors', (d) => { d.doctors.push({ id, name: `Dr. ${clean.replace(/^Dr\.?\s*/i, '')}`, specialty: spec, city: CLINIC.city, rating: 4.6, price: 20, online: false, availableToday: false, years: 3, langs: ['AZ'], bio: 'New doctor at the clinic (demo).', reviews: [] }); d.clinicDoctors.push(id); }); setName('');
      }}>
        <input className="field grow" placeholder="New doctor's name (fake)" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
        <select value={spec} onChange={(e) => setSpec(e.target.value)} aria-label="Specialty">{SPECIALTIES.map((s) => <option key={s}>{s}</option>)}</select>
        <button className="btn primary">Add doctor</button>
      </form>
      <div className="card table"><table><thead><tr><th>Doctor</th><th>Specialty</th><th>City</th><th>Status</th><th /></tr></thead><tbody>
        {list.map((d) => <tr key={d.id}><td><div className="row"><Avatar name={d.name} size={32} />{d.name}</div></td><td>{d.specialty}</td><td>{d.city}</td><td><span className={d.online ? 'tag ok' : 'tag'}>{d.online ? 'Online' : 'Offline'}</span></td><td>{d.id !== 'aysel' && <button className="btn icon ghost" aria-label={`Remove ${d.name}`} onClick={() => void change('DELETE /clinic/doctors', (x) => { x.clinicDoctors = x.clinicDoctors.filter((i) => i !== d.id); })}><Trash2 size={15} /></button>}</td></tr>)}
      </tbody></table></div>
    </>
  );
}
function Plan() {
  const db = useDB();
  const plans = [['basic', 'Basic', ['HD video visits', 'Online booking and reminders', 'e-Prescription', 'Records stored in Azerbaijan']], ['pro', 'Pro', ['Everything in Basic', 'Call recording', 'Reports', 'API access']]] as const;
  return (
    <><h1>Plan &amp; billing</h1>
      <div className="two">{plans.map(([id, name, features]) => <div key={id} className={db.plan === id ? 'card plan on' : 'card plan'}>{id === 'pro' && <span className="popular">Most popular</span>}<h2>{name}</h2><p><b className="price">{PRICE[id]}</b> AZN / doctor / month</p>{features.map((f) => <p key={f}><Check size={15} /> {f}</p>)}<button className="btn primary wide" disabled={db.plan === id} onClick={() => void change('PUT /clinic/plan', (d) => { d.plan = id; })}>{db.plan === id ? 'Current plan' : `Switch to ${name}`}</button></div>)}</div>
      <div className="stats">{['Call recording', 'Reports', 'API access'].map((f) => <div key={f} className="card"><small>{f}</small><b className={db.plan === 'pro' ? 'okt' : 'muted'}>{db.plan === 'pro' ? 'On' : 'Off'}</b></div>)}</div>
      <div className="card"><h3>Invoices (demo)</h3>{[['December 2026', 'Upcoming', bill(db)], ['November 2026', 'Paid (demo)', 354], ['October 2026', 'Paid (demo)', 354]].map(([m, s, v]) => <div key={m} className="row line"><span className="grow">{m}</span><span className="tag">{s}</span><b>{v} AZN</b></div>)}</div>
    </>
  );
}
function Security() {
  const { audit } = useDB();
  return (
    <><h1>Data &amp; security</h1>
      <div className="card ok-card"><Shield /> <b>Patient data: Baku (primary) + Yevlakh (replica). Public website: global CDN, no patient data.</b></div>
      <div className="card"><h3>Audit log</h3>{[...audit, { at: new Date(2026, 11, 21, 9, 31).getTime(), text: 'Dr. Aysel opened record of Aytan S.' }, { at: new Date(2026, 11, 21, 9, 2).getTime(), text: 'Dr. Aysel opened record of Murad V.' }].map((a, i) => <div key={i} className="row line"><span className="grow">{a.text}</span><time>{new Date(a.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</time></div>)}</div>
    </>
  );
}
export default function Clinic() {
  return (
    <Side title={<div className="who"><Avatar name="Sağlam Klinika" size={40} /><div><strong>{CLINIC.name}</strong><small>{CLINIC.city}</small></div></div>}
      links={[['/clinic', 'Dashboard', LayoutDashboard], ['/clinic/doctors', 'Doctors', Stethoscope], ['/clinic/plan', 'Plan & billing', CreditCard], ['/clinic/security', 'Data & security', Shield]]}>
      <Routes><Route index element={<Dashboard />} /><Route path="doctors" element={<DoctorsPage />} /><Route path="plan" element={<Plan />} /><Route path="security" element={<Security />} /></Routes>
    </Side>
  );
}
