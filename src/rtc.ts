// One-to-one WebRTC between two tabs of the same browser; BroadcastChannel is the signaling server.
import { useCallback, useEffect, useRef, useState } from 'react';

type Role = 'patient' | 'doctor';
type Sig = { call: string; from: Role; type: 'ready' | 'offer' | 'answer' | 'ice' | 'media'; sid?: string; data?: any; cam?: boolean };

export async function openMedia(facing: 'user' | 'environment' = 'user'): Promise<MediaStream | null> {
  if (!navigator.mediaDevices?.getUserMedia) return null;
  const video = { facingMode: facing, width: { ideal: 640 } };
  try { return await navigator.mediaDevices.getUserMedia({ video, audio: { echoCancellation: true } }); }
  catch { try { return await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return null; } }
}
export const stopMedia = (s: MediaStream | null) => s?.getTracks().forEach((t) => t.stop());

export function useCall(callId: string, role: Role, enabled: boolean) {
  const [local, setLocal] = useState<MediaStream | null>(null);
  const [remote, setRemote] = useState<MediaStream | null>(null);
  const [connected, setConnected] = useState(false);
  const [remoteCam, setRemoteCam] = useState(true);
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localRef = useRef<MediaStream | null>(null);
  const chRef = useRef<BroadcastChannel | null>(null);
  const facing = useRef<'user' | 'environment'>('user');
  const camRef = useRef(true);

  const announce = useCallback(() => {
    chRef.current?.postMessage({ call: callId, from: role, type: 'media', cam: camRef.current && !!localRef.current?.getVideoTracks().length } as Sig);
  }, [callId, role]);

  useEffect(() => {
    if (!enabled) return;
    let dead = false, sid = '';
    let pending: RTCIceCandidateInit[] = [];
    const ch = new BroadcastChannel('telemed-rtc');
    chRef.current = ch;
    const send = (m: Omit<Sig, 'call' | 'from'>) => { if (!dead) ch.postMessage({ call: callId, from: role, ...m }); };
    const track = (kind: string) => localRef.current?.getTracks().find((t) => t.kind === kind) ?? null;

    const newPc = (id: string) => {
      pcRef.current?.close();
      sid = id; pending = [];
      const pc = new RTCPeerConnection();
      pcRef.current = pc;
      const stream = new MediaStream();
      setRemote(null); setConnected(false);
      pc.onicecandidate = (e) => e.candidate && send({ type: 'ice', sid: id, data: e.candidate.toJSON() });
      pc.ontrack = (e) => { stream.addTrack(e.track); setRemote(new MediaStream(stream.getTracks())); };
      pc.onconnectionstatechange = () => { if (pcRef.current === pc) setConnected(pc.connectionState === 'connected'); };
      return pc;
    };
    const flush = async (pc: RTCPeerConnection) => { for (const c of pending.splice(0)) await pc.addIceCandidate(c); };
    const offer = async () => {
      const pc = newPc(Math.random().toString(36).slice(2));
      for (const kind of ['audio', 'video'] as const) await pc.addTransceiver(kind, { direction: 'sendrecv' }).sender.replaceTrack(track(kind));
      await pc.setLocalDescription(await pc.createOffer());
      send({ type: 'offer', sid, data: pc.localDescription!.toJSON() });
      announce();
    };

    let queue = Promise.resolve();
    const handle = async (m: Sig) => {
      if (dead || m.call !== callId || m.from === role) return;
      if (m.type === 'media') setRemoteCam(!!m.cam);
      else if (m.type === 'ready') { if (role === 'doctor') await offer(); else send({ type: 'ready' }); }
      else if (m.type === 'offer' && role === 'patient') {
        const early = sid === m.sid ? pending : [];
        const pc = newPc(m.sid!); pending = early;
        await pc.setRemoteDescription(m.data);
        for (const t of pc.getTransceivers()) { t.direction = 'sendrecv'; await t.sender.replaceTrack(track(t.receiver.track.kind)); }
        await pc.setLocalDescription(await pc.createAnswer());
        send({ type: 'answer', sid, data: pc.localDescription!.toJSON() });
        await flush(pc); announce();
      } else if (m.sid === sid && pcRef.current) {
        const pc = pcRef.current;
        if (m.type === 'answer' && pc.signalingState === 'have-local-offer') { await pc.setRemoteDescription(m.data); await flush(pc); }
        if (m.type === 'ice') { if (pc.remoteDescription) await pc.addIceCandidate(m.data); else pending.push(m.data); }
      }
    };

    void openMedia().then((s) => {
      if (dead) { stopMedia(s); return; }
      localRef.current = s; setLocal(s); camRef.current = !!s?.getVideoTracks().length; setCam(camRef.current);
      ch.onmessage = (e) => { queue = queue.then(() => handle(e.data as Sig)).catch((err) => console.warn('signal', err)); };
      send({ type: 'ready' }); announce();
    });
    return () => {
      dead = true; ch.close(); chRef.current = null; pcRef.current?.close(); pcRef.current = null;
      stopMedia(localRef.current); localRef.current = null;
      setLocal(null); setRemote(null); setConnected(false);
    };
  }, [callId, role, enabled, announce]);

  const toggleMic = () => { const on = !mic; localRef.current?.getAudioTracks().forEach((t) => (t.enabled = on)); setMic(on); };
  const toggleCam = () => { const on = !cam; localRef.current?.getVideoTracks().forEach((t) => (t.enabled = on)); camRef.current = on; setCam(on); announce(); };
  const flip = async () => {
    facing.current = facing.current === 'user' ? 'environment' : 'user';
    localRef.current?.getVideoTracks().forEach((t) => t.stop());
    const s = await openMedia(facing.current); if (!s) return;
    localRef.current = s; setLocal(s);
    for (const t of pcRef.current?.getTransceivers() ?? []) await t.sender.replaceTrack(s.getTracks().find((x) => x.kind === t.receiver.track.kind) ?? null);
    setCam(true); camRef.current = true; announce();
  };
  return { local, remote, connected, remoteCam, mic, cam, toggleMic, toggleCam, flip };
}
