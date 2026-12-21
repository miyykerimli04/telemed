import { lazy, Suspense } from 'react';
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { ExternalLink, RotateCcw } from 'lucide-react';
import { mutate, resetDemo, useDB } from './api/store';
import Patient from './patient/Patient';
import Doctor from './doctor/Doctor';
import Clinic from './clinic/Clinic';
const Bts = lazy(() => import('./bts/Bts'));

export default function App() {
  const { settings } = useDB();
  const { pathname } = useLocation();
  const role = pathname.split('/')[1];
  return (
    <div className={`app role-${role || 'patient'}`}>
      <div className="banner">Demo — fake data, no real patients, no real payments.</div>
      <div className="demobar">
        <nav>{([['patient', 'Patient'], ['doctor', 'Doctor'], ['clinic', 'Clinic'], ['behind', 'Behind the scenes']] as const).map(([to, label]) => <NavLink key={to} to={`/${to}`}>{label}</NavLink>)}</nav>
        <button className="btn small ghost" onClick={() => window.open(`${location.pathname}#/doctor`, '_blank')}><ExternalLink size={13} /> Open doctor in new tab</button>
        <label className="solo"><input type="checkbox" className="switch" checked={settings.solo} onChange={(e) => { const v = e.target.checked; void mutate((d) => { d.settings.solo = v; }); }} /> Solo mode</label>
        <button className="btn small ghost" onClick={() => void resetDemo()}><RotateCcw size={13} /> Reset demo</button>
      </div>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/patient/*" element={<Patient />} />
          <Route path="/doctor/*" element={<Doctor />} />
          <Route path="/clinic/*" element={<Clinic />} />
          <Route path="/behind" element={<Bts />} />
          <Route path="*" element={<Navigate to="/patient" replace />} />
        </Routes>
      </Suspense>
    </div>
  );
}
