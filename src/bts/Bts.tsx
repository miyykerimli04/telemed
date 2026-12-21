import { useEffect, useRef, useState } from 'react';
import { Server, Send } from 'lucide-react';
import { mutate, useDB, type Trace } from '../api/store';
import { hhmmss, trace, traceInto } from '../api';
import tf from '../../infra/main.tf?raw';

const CURVE = [15,15,15,15,15,20,40,80,140,190,220,230,210,200,220,240,270,270,250,200,140,110,50,25];
export const nodesFor = (calls: number) => Math.min(8, Math.max(2, Math.ceil(calls / 100) + 1));

type N = { x: number; y: number; w: number; h: number; label: string; sub?: string };
const NODES: Record<string, N> = {
  patient: { x: 10, y: 250, w: 130, h: 70, label: 'Patient app' }, doctor: { x: 10, y: 360, w: 130, h: 70, label: 'Doctor app' },
  web: { x: 230, y: 40, w: 200, h: 50, label: 'Public website' }, downloads: { x: 460, y: 40, w: 200, h: 50, label: 'App downloads' }, totals: { x: 690, y: 40, w: 200, h: 50, label: 'Anonymous totals' },
  lb: { x: 225, y: 185, w: 210, h: 56, label: 'Load balancer', sub: ':443' }, media: { x: 500, y: 185, w: 240, h: 56, label: 'Media entry', sub: 'UDP 10000–20000' },
  api: { x: 200, y: 320, w: 170, h: 74, label: 'API & signaling', sub: 'login + roles' }, sfu: { x: 395, y: 320, w: 170, h: 74, label: 'SFU video pods', sub: '2→8 nodes' }, rec: { x: 590, y: 320, w: 150, h: 74, label: 'Recorder', sub: 'svc-recorder' }, vault: { x: 765, y: 320, w: 130, h: 74, label: 'Vault', sub: 'keys in AZ' },
  pg: { x: 205, y: 505, w: 260, h: 66, label: 'PostgreSQL', sub: 'patient records' }, s3: { x: 530, y: 505, w: 180, h: 66, label: 'Object storage', sub: 'recordings' }, dr: { x: 745, y: 505, w: 160, h: 66, label: 'Yevlakh DR', sub: 'replica' },
};
/** Elbow route between two boxes. */
function route(ids: string[]): string {
  const c = (id: string) => ({ x: NODES[id].x + NODES[id].w / 2, y: NODES[id].y + NODES[id].h / 2 });
  let d = `M${c(ids[0]).x} ${c(ids[0]).y}`;
  for (let i = 1; i < ids.length; i++) {
    const a = c(ids[i - 1]), b = c(ids[i]);
    if (ids[i - 1] === 'pg' && ids[i] === 'dr') d += ` V598 H${b.x} V${b.y}`;
    else if (ids[i - 1] === 'patient' || ids[i - 1] === 'doctor') d += ids[i] === 'media' ? ` H165 V160 H${b.x} V${b.y}` : ` H180 V${b.y} H${b.x}`;
    else d += ` V${(a.y + b.y) / 2} H${b.x} V${b.y}`;
  }
  return d;
}
function Packet({ ev, onDone }: { ev: Trace; onDone: () => void }) {
  const path = useRef<SVGPathElement>(null), dot = useRef<SVGCircleElement>(null), done = useRef(onDone);
  done.current = onDone;
  const blocked = ev.kind === 'block';
  const d = blocked ? 'M335 540 H180 V118' : route(ev.path);
  useEffect(() => {
    const len = path.current!.getTotalLength(), ms = Math.max(1200, len * 2.6), t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const q = Math.min(1, (now - t0) / ms), p = path.current!.getPointAtLength(q * len);
      dot.current!.setAttribute('cx', String(p.x)); dot.current!.setAttribute('cy', String(p.y));
      if (q < 1) raf = requestAnimationFrame(tick); else raf = window.setTimeout(() => done.current(), blocked ? 2500 : 500);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(raf); };
  }, [blocked, ev.id]);
  return <g className={`packet ${ev.kind}`}><path ref={path} d={d} /><circle ref={dot} r={9} />{blocked && <g className="blockmark"><circle cx={180} cy={118} r={18} /><text x={180} y={125}>✗</text></g>}</g>;
}
function Diagram({ active, onDone }: { active: Trace[]; onDone: (id: string) => void }) {
  const lit = new Set(active.filter((e) => e.kind !== 'block').flatMap((e) => e.path));
  return (
    <svg viewBox="0 0 920 620" className="arch" role="img" aria-label="Cloud architecture diagram">
      <rect className="z-global" x={160} y={8} width={750} height={96} rx={16} /><text className="z-title orange" x={176} y={28}>Global · AWS + CDN</text>
      <line className="border-line" x1={0} x2={920} y1={125} y2={125} /><text className="border-text" x={460} y={120}>Azerbaijan border</text>
      <rect className="z-az" x={160} y={142} width={750} height={470} rx={18} /><text className="z-title" x={176} y={166}>Baku in-country cloud</text>
      <rect className="z-priv" x={185} y={272} width={715} height={150} rx={14} /><text className="z-sub" x={200} y={294}>subnet app-private 10.20.1.0/24</text>
      <rect className="z-iso" x={185} y={450} width={310} height={136} rx={14} /><text className="z-sub" x={200} y={472}>subnet data-isolated 10.20.2.0/24</text><text className="z-sub" x={200} y={490}>no internet route</text>
      {Object.entries(NODES).map(([id, n]) => <g key={id} className={lit.has(id) ? 'node hl' : 'node'} data-node={id}><rect x={n.x} y={n.y} width={n.w} height={n.h} rx={12} /><text x={n.x + n.w / 2} y={n.y + n.h / 2 + (n.sub ? -3 : 5)}>{n.label}</text>{n.sub && <text className="sub" x={n.x + n.w / 2} y={n.y + n.h / 2 + 17}>{n.sub}</text>}</g>)}
      {active.map((e) => <Packet key={e.id} ev={e} onDone={() => onDone(e.id)} />)}
    </svg>
  );
}
const ACTIONS: [string, boolean, string][] = [
  ['s3:PutObject → consult-recordings/raw/*', true, 'The policy grants PutObject on raw/* only.'],
  ['Vault: encrypt with rec-key', true, 'Vault policy allows transit/encrypt/rec-key.'],
  ['s3:GetObject', false, 'Not granted. The recorder can write but never read back.'],
  ['s3:ListBucket', false, 'Not granted. The recorder cannot see what is stored.'],
  ['s3:DeleteObject', false, 'Not granted. A hacked recorder cannot erase recordings.'],
  ['Vault: decrypt with rec-key', false, 'No decrypt policy. It can lock data but not unlock it.'],
];
function Terraform({ close }: { close: () => void }) {
  const [copied, set] = useState(false);
  return (
    <div className="modal" onClick={close}><div className="card" onClick={(e) => e.stopPropagation()}>
      <div className="row between"><h3>infra/main.tf</h3><div className="row"><button className="btn small" onClick={() => { void navigator.clipboard?.writeText(tf).then(() => set(true)).catch(() => set(false)); }}>{copied ? 'Copied ✓' : 'Copy'}</button><button className="btn small ghost" onClick={close}>Close</button></div></div>
      <pre>{tf.split('\n').map((line, i) => <div key={i}>{line.split(/(#.*$|"[^"]*"|\b(?:terraform|resource|provider|locals|pool|required_providers|true|false)\b|\b\d+\b)/).map((p, k) => <span key={k} className={p.startsWith('#') ? 'c' : p.startsWith('"') ? 's' : /^(terraform|resource|provider|locals|pool|required_providers)$/.test(p) ? 'k' : /^(true|false|\d+)$/.test(p) ? 'n' : ''}>{p}</span>)}{' '}</div>)}</pre>
      <p className="muted">Shown for class. It has not been applied to any account.</p>
    </div></div>
  );
}

export default function Bts() {
  const db = useDB();
  const [active, setActive] = useState<Trace[]>([]);
  // On open, replay the latest few real actions, then animate new ones as they arrive.
  const seen = useRef<Set<string> | null>(null);
  const timers = useRef<number[]>([]);
  const play = (list: Trace[]) => list.forEach((e, i) => timers.current.push(window.setTimeout(() => setActive((a) => [...a.filter((x) => x.id !== e.id), e]), i * 700)));
  useEffect(() => {
    const first = !seen.current; seen.current ??= new Set();
    const fresh = db.events.filter((e) => !seen.current!.has(e.id));
    fresh.forEach((e) => seen.current!.add(e.id));
    play(first ? fresh.slice(-4) : fresh);
  }, [db.events]);
  useEffect(() => () => { timers.current.forEach(clearTimeout); seen.current = null; }, []);

  const [hour, setHour] = useState(17); const [spike, setSpike] = useState(0); const [killed, setKilled] = useState(false);
  const [action, setAction] = useState(2); const [terraform, setTf] = useState(false);
  const liveCall = db.bookings.some((b) => b.status === 'incall');
  const calls = CURVE[hour] + spike + (liveCall ? 1 : 0);
  const nodes = nodesFor(calls);
  const kill = () => {
    setKilled(true); setTimeout(() => setKilled(false), 2000);
    void mutate((d) => {
      if (liveCall) d.reconnectUntil = Date.now() + 2000;
      traceInto(d, `sfu node lost → ${liveCall ? 'live call reconnects to spare node' : 'no live call affected'}; autoscaler adds a replacement`, ['patient', 'media', 'sfu'], 'deny');
    });
  };
  return (
    <div className="bts">
      <div className="row between"><div><h1>Behind the scenes</h1><p className="muted">How each action in the app travels through the cloud. This is a simulation.</p></div><button className="link" onClick={() => setTf(true)}>Terraform</button></div>
      <div className="bts-grid">
        <div className="card"><Diagram active={active} onDone={(id) => setActive((a) => a.filter((x) => x.id !== id))} />
          <div className="row"><button className="btn end-b" onClick={kill}>Kill video node</button><button className="btn" onClick={() => void trace('Send record to AWS → BLOCKED at border: patient data must stay in AZ', ['pg'], 'block')}><Send size={15} /> Send record to AWS</button></div>
          {db.events.at(-1)?.kind === 'block' && <p className="blocked">✗ Blocked at the border: patient data must stay in AZ</p>}
        </div>
        <div className="card log"><h3>Event log</h3><p className="muted">Click a line to replay it.</p>
          {!db.events.length && <p className="muted">Use the app (search, book, call) to see events.</p>}
          {[...db.events].reverse().map((e) => <button key={e.id} className={`ev ${e.kind}`} onClick={() => play([e])}><time>{hhmmss(e.at)}</time> {e.line}</button>)}
        </div>
      </div>
      <div className="two">
        <div className="card">
          <h3>Autoscaling</h3>
          <label className="row between">Hour of day <b>{String(hour).padStart(2, '0')}:00</b></label>
          <input type="range" min={0} max={23} value={hour} onChange={(e) => setHour(Number(e.target.value))} aria-label="Hour of day" />
          <div className="stats"><div><small>Concurrent calls</small><b data-testid="calls">{calls}</b></div><div><small>SFU nodes</small><b data-testid="nodes">{nodes}</b></div><div><small>Live demo call</small><b>{liveCall ? '+1' : '0'}</b></div></div>
          <div className="servers">{Array.from({ length: 8 }, (_, i) => <div key={i} className={i < nodes ? (killed && i === 0 ? 'srv dead' : 'srv on') : 'srv'}><Server size={30} /><small>#{i + 1}</small></div>)}</div>
          {calls >= 800 && <p className="blocked">Scaling limit reached</p>}
          <div className="row"><button className="btn primary" onClick={() => { setSpike(spike + 300); void trace(`Traffic spike +300 calls → autoscaler target ${nodesFor(calls + 300)} nodes`, ['patient', 'media', 'sfu']); }}>+300 spike</button>{spike > 0 && <button className="btn ghost" onClick={() => setSpike(0)}>Clear spike</button>}</div>
          <p><b>Cost per day:</b> reserved 48 + on-demand 22 = <b>70 node-hours</b> vs 96 if sized for peak → <b className="okt">27% less</b></p>
          <p className="muted">Spot instances: disabled. A reclaimed node drops a live call.</p>
        </div>
        <div className="card">
          <h3>IAM test: svc-recorder</h3>
          <select className="field" value={action} onChange={(e) => setAction(Number(e.target.value))} aria-label="Action">{ACTIONS.map(([a], i) => <option key={a} value={i}>{a}</option>)}</select>
          <div className={ACTIONS[action][1] ? 'verdict yes' : 'verdict no'}><b>{ACTIONS[action][1] ? 'ALLOW' : 'DENY'}</b><p>{ACTIONS[action][2]}</p></div>
          <button className="btn primary" onClick={() => void trace(`IAM svc-recorder ${ACTIONS[action][0]} → ${ACTIONS[action][1] ? 'ALLOW' : 'DENY'}`, ['rec', ACTIONS[action][0].startsWith('Vault') ? 'vault' : 's3'], ACTIONS[action][1] ? 'ok' : 'deny')}>Run request</button>
          <p className="muted">Anything not listed in a policy is denied.</p>
        </div>
      </div>
      {terraform && <Terraform close={() => setTf(false)} />}
    </div>
  );
}
