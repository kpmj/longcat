import { isNativeIos, nativeBuzz } from "../native.js";

/* A small tap you can feel: native Taptic Engine inside the iPhone app, or navigator.vibrate on Android browsers. */
export function buzz(msOrStyle = 12) {
  if (isNativeIos()) {
    const style = typeof msOrStyle === "string"
      ? msOrStyle
      : msOrStyle <= 10 ? "light" : msOrStyle <= 20 ? "medium" : "heavy";
    nativeBuzz(style);
    return;
  }
  const ms = typeof msOrStyle === "number" ? msOrStyle : msOrStyle === "success" ? 18 : 12;
  try { if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(ms); } catch { /* not allowed here */ }
}
