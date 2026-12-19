/* Optional bridge to the native iOS WKWebView shell (ios/Longcat).
   In a normal web browser every call is a harmless no-op, so the web build stays 100% standalone. */

let latestPitch = null;
let clipEndedCb = null;
let nativeMeta = { mode: "iphone-internal", port: "builtInMic", rate: 48000, ec: false, ns: false, agc: false };

if (typeof window !== "undefined") {
  window.__lcPitch = (midi, conf, rms) => {
    if (midi == null || !Number.isFinite(midi)) {
      latestPitch = null;
      return;
    }
    latestPitch = { midi, conf, rms, at: performance.now() };
  };
  window.__lcClipEnded = () => {
    const fn = clipEndedCb;
    clipEndedCb = null;
    if (typeof fn === "function") fn();
  };
}

export function isNativeIos() {
  return typeof window !== "undefined" && !!window.webkit?.messageHandlers?.longcat;
}

function hasNativeAsync() {
  return typeof window !== "undefined" && typeof window.webkit?.messageHandlers?.longcatAsync?.postMessage === "function";
}

function post(msg) {
  try {
    if (isNativeIos()) window.webkit.messageHandlers.longcat.postMessage(msg);
  } catch { /* ignore if bridge is unavailable */ }
}

async function postAsync(msg) {
  try {
    if (hasNativeAsync()) return await window.webkit.messageHandlers.longcatAsync.postMessage(msg);
  } catch { /* ignore if bridge is unavailable */ }
  return null;
}

/* Native iPhone internal microphone capture (AVAudioEngine -> YIN pitch numbers, zero webpage getUserMedia) */
export async function nativeOpenMic() {
  latestPitch = null;
  const res = await postAsync({ type: "openMic" });
  if (res && res.ok) {
    nativeMeta = {
      mode: "iphone-internal",
      port: res.port || "builtInMic",
      rate: res.sampleRate || 48000,
      ec: false,
      ns: false,
      agc: false,
    };
    return true;
  }
  return false;
}

export function nativeCloseMic() {
  latestPitch = null;
  post({ type: "closeMic" });
}

export function nativeReadMic() {
  if (!latestPitch) return null;
  if (performance.now() - latestPitch.at > 260) return null;
  return { midi: latestPitch.midi, conf: latestPitch.conf, rms: latestPitch.rms };
}

export async function nativeMicState() {
  const res = await postAsync({ type: "micState" });
  return res?.state || "ask";
}

export function nativeMicInfo() {
  return { ...nativeMeta };
}

/* the screen stays on while Home is sat with (sit.js, a Dev tools trial); off again when Home is left */
export function nativeKeepAwake(on) {
  post({ type: "keepAwake", on: !!on });
}

export function nativeOpenSettings() {
  post({ type: "openSettings" });
}

/* Stream synthesized / decoded WebAudio PCM directly to Swift's AVAudioPlayerNode so all game sound plays on the
   native loudspeaker session (audible even with Silent Switch ON, zero WebKit Dynamic Island media widget, and
   zero multi-process conflict with the iPhone internal microphone). */
export function nativeSendAudio(b64, sr) {
  post({ type: "pcm", b64, sr });
}

/* Native iPhone Taptic Engine feedback: "light" | "medium" | "heavy" | "success" | "warning" */
export function nativeBuzz(style = "light") {
  post({ type: "haptic", style });
}

/* Mirror save JSON into native iOS Application Support storage so browser cache eviction never loses progress */
export function nativeSave(json) {
  if (typeof json === "string") post({ type: "save", data: json });
}

/* Native backup injected at document-start by Swift (WKUserScript) before main.js boots */
export function nativeRestoreSave() {
  return typeof window !== "undefined" && typeof window.__LONGCAT_NATIVE_SAVE__ === "string"
    ? window.__LONGCAT_NATIVE_SAVE__
    : null;
}

/* Tell native AVAudioSession whether we are singing (playAndRecord + defaultToSpeaker) or idle (playback) */
export function nativeAudioMode(mode = "playback") {
  post({ type: "audio", mode });
}

/* The Full Journey Pass through Apple's App Store (ios/Longcat/Purchases.swift, StoreKit 2). Each returns null in
   a browser, where there is nothing to buy. */
export const nativeIapPrice = async () => (await postAsync({ type: "iapProduct" }))?.price || null;
export const nativeIapBuy = () => postAsync({ type: "iapBuy" });
export const nativeIapRestore = () => postAsync({ type: "iapRestore" });
export const nativeIapOwned = async () => !!(await postAsync({ type: "iapOwned" }))?.owned;

/* Ephemeral On-Device RAM Voice Clip Replay (prototype stage voice replay; zero disk, zero network) */
export function nativeClipStart() { post({ type: "clipStart" }); }
export function nativeClipStop() { post({ type: "clipStop" }); }
export async function nativeClipInfo() { return (await postAsync({ type: "clipInfo" })) || { ok: false, duration: 0 }; }
export function nativeClipPlay(gain = 1.0, onEnded = null) {
  clipEndedCb = onEnded;
  post({ type: "clipPlay", gain });
}
export function nativeClipStopPlay() {
  clipEndedCb = null;
  post({ type: "clipStopPlay" });
}
export function nativeClipClear() {
  clipEndedCb = null;
  post({ type: "clipClear" });
}
