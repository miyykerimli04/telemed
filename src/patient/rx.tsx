import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { Rx } from '../api/store';
import { doctorOf } from '../api';
import { PATIENT } from '../data/seed';
import { useT } from '../i18n';

const qr = (id: string) => QRCode.toDataURL(id, { margin: 1, width: 240, color: { dark: '#000000', light: '#ffffff' } });

export function RxCard({ rx }: { rx: Rx }) {
  const t = useT();
  const [src, set] = useState('');
  useEffect(() => { void qr(rx.id).then(set); }, [rx.id]);
  return (
    <div className="card rx">
      <div className="row between"><h3>{t('e-Prescription')}</h3><span className="tag az">{rx.id}</span></div>
      {rx.items.map((i) => <div key={i.med} className="rx-item"><strong>{i.med}</strong><small>{i.dose} · {i.days} days</small><small>{i.instructions}</small></div>)}
      <div className="row between">{src && <img src={src} width={96} height={96} alt={`QR code ${rx.id}`} />}<small className="muted right">{doctorOf(rx.doctorId).name}<br />{rx.date}<br />Demo data, not medical advice</small></div>
    </div>
  );
}

/** Drawn on a canvas first so that Azerbaijani letters print correctly. */
export async function downloadRx(rx: Rx) {
  const { jsPDF } = await import('jspdf');
  const c = document.createElement('canvas'); c.width = 1240; c.height = 1754;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  const text = (s: string, x: number, y: number, size = 32, color = '#14215B', weight = 400) => { g.fillStyle = color; g.font = `${weight} ${size}px Inter, sans-serif`; g.fillText(s, x, y, 1240 - x - 80); };
  text('TeleMed · e-Prescription (DEMO)', 80, 130, 52, '#14215B', 700);
  text(`ID: ${rx.id}     Date: ${rx.date}`, 80, 200, 30, '#5B6380');
  text(`Patient: ${PATIENT.name}, ${PATIENT.age}`, 80, 290, 36);
  text(`Doctor: ${doctorOf(rx.doctorId).name}`, 80, 345, 36);
  let y = 470;
  for (const i of rx.items) { text(i.med, 80, y, 40, '#14215B', 700); text(`${i.dose} · ${i.days} days`, 80, y + 52); text(i.instructions, 80, y + 100, 30, '#5B6380'); y += 180; }
  const img = new Image(); img.src = await qr(rx.id); await img.decode();
  g.drawImage(img, 80, 1360, 260, 260);
  text('Demo data, not medical advice. Not valid at any pharmacy.', 380, 1480, 30, '#C42A4D', 700);
  text('Stored in Baku, AZ', 380, 1535, 30, '#5B6380');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  pdf.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297);
  pdf.save(`${rx.id}-DEMO.pdf`);
}
