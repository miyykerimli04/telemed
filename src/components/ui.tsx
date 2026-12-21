import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Send, Volume2, VolumeX } from 'lucide-react';
import { useDB, type Message } from '../api/store';
import { sendMessage } from '../api';
import { useT } from '../i18n';

export const Logo = ({ size = 28 }: { size?: number }) => (
  <span className="logo" style={{ fontSize: size * 0.72 }}>
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#14215B" /><path d="M16.5 9h7v7.5H31v7h-7.5V31h-7v-7.5H9v-7h7.5z" fill="#fff" /></svg>
    <b>Tele<i>Med</i></b>
  </span>
);
export const initials = (name: string) => name.replace('Dr. ', '').split(' ').map((w) => w[0]).slice(0, 2).join('');
export const Avatar = ({ name, size = 46, online }: { name: string; size?: number; online?: boolean }) => (
  <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.36 }}>{initials(name)}{online !== undefined && <em className={online ? 'dot on' : 'dot'} />}</span>
);
export function useNow(ms = 1000) {
  const [n, set] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => set(Date.now()), ms); return () => clearInterval(t); }, [ms]);
  return n;
}
export const mmss = (ms: number) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export function Video({ stream, muted, className }: { stream: MediaStream | null; muted: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { const v = ref.current; if (!v) return; v.srcObject = stream; if (stream) v.play().catch(() => undefined); }, [stream]);
  return <video ref={ref} className={className} muted={muted} autoPlay playsInline />;
}
export const AvatarTile = ({ name }: { name: string }) => (
  <div className="avatar-tile"><div className="pulse"><Avatar name={name} size={96} /></div><strong>{name}</strong></div>
);
/** Remote video with an avatar fallback. Sound starts off so two tabs on one laptop do not howl. */
export function RemoteView({ stream, show, name }: { stream: MediaStream | null; show: boolean; name: string }) {
  const [sound, setSound] = useState(false);
  const has = show && !!stream?.getVideoTracks().length;
  return (
    <div className="remote">
      {stream && <Video stream={stream} muted={!sound} className={has ? 'fill' : 'hidden'} />}
      {!has && <AvatarTile name={name} />}
      {stream && <button className="sound" onClick={() => setSound(!sound)} aria-label="Speaker">{sound ? <Volume2 size={15} /> : <VolumeX size={15} />} {sound ? 'Sound on' : 'Sound off'}</button>}
    </div>
  );
}
export function Chat({ thread, me }: { thread: string; me: Message['from'] }) {
  const db = useDB(); const t = useT();
  const [text, setText] = useState('');
  const list = db.messages.filter((m) => m.thread === thread);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [list.length]);
  return (
    <div className="chat">
      <div className="msgs">
        {!list.length && <p className="muted center">No messages yet.</p>}
        {list.map((m) => <p key={m.id} className={m.from === me ? 'bubble mine' : 'bubble'}>{m.text}</p>)}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; void sendMessage(thread, me, text.trim()); setText(''); }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('Type a message')} aria-label="Message" />
        <button className="btn icon" aria-label="Send"><Send size={16} /></button>
      </form>
    </div>
  );
}
export const Reconnecting = () => {
  const { reconnectUntil } = useDB(); const now = useNow(200);
  return reconnectUntil > now ? <div className="reconnect"><span className="spinner" /> Reconnecting…</div> : null;
};
export const Toast = ({ children }: { children: ReactNode }) => <div className="toast" role="status">{children}</div>;
