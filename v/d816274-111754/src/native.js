/* Optional bridge to the native iOS WKWebView shell (ios/Longcat).
   In a normal web browser every call is a harmless no-op, so the web build stays 100% standalone. */

export function isNativeIos() {
  return typeof window !== "undefined" && !!window.webkit?.messageHandlers?.longcat;
}

function post(msg) {
  try {
    if (isNativeIos()) window.webkit.messageHandlers.longcat.postMessage(msg);
  } catch { /* ignore if bridge is unavailable */ }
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
