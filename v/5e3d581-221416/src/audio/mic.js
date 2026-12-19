/* Microphone input:
   - Native iOS app: Swift AVAudioEngine reads the iPhone internal microphone directly and streams YIN pitch numbers
     (no webpage getUserMedia allowance).
   - Web browser: getUserMedia -> analyser -> YIN, read once per animation frame, at the microphone's own sample rate.
   Audio never leaves the device: frames are turned into numbers on-device and the stream is never recorded. */
import { yin } from "./pitch.js";
import { audioContext } from "./synth.js";
import {
  isNativeIos,
  nativeAudioMode,
  nativeOpenMic,
  nativeCloseMic,
  nativeReadMic,
  nativeMicInfo,
  nativeClipStart,
  nativeClipStop,
  nativeClipInfo,
  nativeClipPlay,
  nativeClipStopPlay,
  nativeClipClear,
} from "../native.js";

let stream = null, srcNode = null, analyser = null, buf = null, granted = false, streamEc = null;
let nativeOpen = false;
let webClipProc = null, webClipMute = null, webClipChunks = [], webClipFrames = 0, webClipCapturing = false, webClipSrc = null;

/* How the microphone is opened in web browsers (an iPhone browser decides where a page's sound comes out by how the
   page asked for the microphone):
     speaker  echo cancelling on. Sound comes from the loudspeaker at about its usual level.
     plain    echo cancelling off. The microphone is untouched, quieter on newer iOS Safari builds.
   In the native iOS app, AVAudioEngine + AVAudioSession handles internal mic capture and bottom-speaker output directly. */
export const MIC_MODES = [
  { id: "speaker", name: "Loudspeaker (the phone filters the microphone)" },
  { id: "plain", name: "Untouched microphone (quiet on a new iPhone)" },
];
let mode = "speaker";
export const micMode = () => mode;
export function setMicMode(m) {
  const next = MIC_MODES.some((x) => x.id === m) ? m : "speaker";
  if (next !== mode && stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; streamEc = null; }
  mode = next;
}
/* what the device really gave, for the take log (Dev tools -> Copy last take) */
export function micInfo() {
  if (isNativeIos()) return nativeMicInfo();
  try { const s = stream?.getAudioTracks()[0]?.getSettings() || {}; return { mode, ec: s.echoCancellation ?? null, ns: s.noiseSuppression ?? null, agc: s.autoGainControl ?? null, rate: s.sampleRate ?? null }; }
  catch { return { mode }; }
}

export const micReady = () => (isNativeIos() ? nativeOpen : !!analyser);
/* true once the singer has allowed the microphone in this visit, so opening it again asks nothing */
export const micGranted = () => granted;

function audioSession(type) {
  try { if (navigator.audioSession) navigator.audioSession.type = type; } catch { /* not supported: fine */ }
  if (!isNativeIos()) nativeAudioMode(type === "play-and-record" ? "sing" : "playback");
}

export async function openMic() {
  if (isNativeIos()) {
    if (nativeOpen) return true;
    const ok = await nativeOpenMic();
    nativeOpen = ok;
    if (ok) granted = true;
    return ok;
  }
  if (analyser) return true;
  if (!navigator.mediaDevices?.getUserMedia) return false;
  audioSession("play-and-record");
  const useEc = mode === "speaker";
  const hasLive = stream && streamEc === useEc && stream.getAudioTracks().some((t) => t.readyState === "live");
  if (hasLive) {
    stream.getAudioTracks().forEach((t) => { t.enabled = true; });
  } else {
    if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: useEc, noiseSuppression: false, autoGainControl: false } });
      streamEc = useEc;
    } catch {
      audioSession("playback");
      return false;
    }
  }
  granted = true;
  const ac = audioContext();
  if (!ac) return false;
  try { if (srcNode) srcNode.disconnect(); } catch { /* ignore */ }
  srcNode = ac.createMediaStreamSource(stream);
  analyser = ac.createAnalyser();
  analyser.fftSize = 4096;
  srcNode.connect(analyser);
  buf = new Float32Array(analyser.fftSize);
  return true;
}

export function closeMic() {
  if (isNativeIos()) {
    nativeOpen = false;
    nativeCloseMic();
    return;
  }
  try { if (srcNode) srcNode.disconnect(); } catch { /* ignore */ }
  try { if (webClipProc) webClipProc.disconnect(); if (webClipMute) webClipMute.disconnect(); } catch { /* ignore */ }
  srcNode = null;
  analyser = null;
  webClipProc = null;
  webClipMute = null;
  webClipCapturing = false;
  /* On browsers with navigator.audioSession (iOS 17+ Safari / Home-Screen Web Apps), switching audioSession back to
     "playback" and disabling the track restores normal playback loudness WITHOUT calling track.stop(), which prevents
     iOS Standalone Web Apps from re-prompting for microphone permission on every drill! */
  const keepStream = typeof navigator !== "undefined" && "audioSession" in navigator;
  if (stream) {
    if (keepStream) stream.getAudioTracks().forEach((t) => { t.enabled = false; });
    else { stream.getTracks().forEach((t) => t.stop()); stream = null; streamEc = null; }
  }
  audioSession("playback");
}

/* The pitch right now: { midi, conf, rms } or null. */
export function readMic() {
  if (isNativeIos()) return nativeOpen ? nativeReadMic() : null;
  if (!analyser) return null;
  analyser.getFloatTimeDomainData(buf);
  return yin(buf, audioContext().sampleRate);
}

/* Ephemeral in-memory RAM voice clip capture for post-stage replay (never touches disk or network; wiped on clear) */
export function startVoiceClip() {
  stopVoiceClipPlayback();
  if (isNativeIos()) {
    if (nativeOpen) nativeClipStart();
    return;
  }
  webClipChunks = [];
  webClipFrames = 0;
  const ac = audioContext();
  if (!ac || !srcNode) return;
  if (!webClipProc && ac.createScriptProcessor) {
    webClipProc = ac.createScriptProcessor(2048, 1, 1);
    webClipMute = ac.createGain();
    webClipMute.gain.value = 0;
    webClipProc.onaudioprocess = (ev) => {
      if (!webClipCapturing) return;
      const maxFrames = ac.sampleRate * 24;
      if (webClipFrames >= maxFrames) return;
      const inp = ev.inputBuffer.getChannelData(0);
      const copy = new Float32Array(inp.length);
      copy.set(inp);
      webClipChunks.push(copy);
      webClipFrames += copy.length;
    };
    try {
      srcNode.connect(webClipProc);
      webClipProc.connect(webClipMute);
      webClipMute.connect(ac.destination);
    } catch { /* ignore */ }
  }
  webClipCapturing = true;
}

export function stopVoiceClip() {
  if (isNativeIos()) {
    nativeClipStop();
    return;
  }
  webClipCapturing = false;
}

export async function voiceClipInfo() {
  if (isNativeIos()) return nativeClipInfo();
  const ac = audioContext();
  const sr = ac?.sampleRate || 48000;
  return { ok: webClipFrames > sr * 0.25, samples: webClipFrames, duration: webClipFrames / sr };
}

export function playVoiceClip({ gain = 1.0, onEnded = null } = {}) {
  stopVoiceClipPlayback();
  if (isNativeIos()) {
    nativeClipPlay(gain, onEnded);
    return true;
  }
  const ac = audioContext();
  if (!ac || webClipFrames < 1024) return false;
  const buffer = ac.createBuffer(1, webClipFrames, ac.sampleRate);
  const dst = buffer.getChannelData(0);
  let off = 0, peak = 0.001;
  for (const ch of webClipChunks) {
    for (let i = 0; i < ch.length; i++) {
      const a = Math.abs(ch[i]);
      if (a > peak) peak = a;
    }
    dst.set(ch, off);
    off += ch.length;
  }
  const norm = Math.min(4.2, 0.82 / Math.max(0.025, peak)) * Math.max(0.2, Math.min(2.0, gain));
  for (let i = 0; i < dst.length; i++) {
    dst[i] = Math.max(-0.98, Math.min(0.98, dst[i] * norm));
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.connect(ac.destination);
  src.onended = () => {
    if (webClipSrc === src) webClipSrc = null;
    if (typeof onEnded === "function") onEnded();
  };
  webClipSrc = src;
  src.start();
  return true;
}

export function stopVoiceClipPlayback() {
  if (isNativeIos()) {
    nativeClipStopPlay();
    return;
  }
  if (webClipSrc) {
    try { webClipSrc.onended = null; webClipSrc.stop(); } catch { /* ignore */ }
    webClipSrc = null;
  }
}

export function clearVoiceClip() {
  stopVoiceClipPlayback();
  if (isNativeIos()) {
    nativeClipClear();
    return;
  }
  webClipCapturing = false;
  for (const ch of webClipChunks) ch.fill(0);
  webClipChunks = [];
  webClipFrames = 0;
  try {
    if (webClipProc) webClipProc.disconnect();
    if (webClipMute) webClipMute.disconnect();
  } catch { /* ignore */ }
  webClipProc = null;
  webClipMute = null;
}
