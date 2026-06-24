/** Web Speech API — Chrome / Edge / Safari; Firefox may lack support */

export function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null
}

export function speechRecognitionSupported() {
  return getSpeechRecognitionCtor() !== null
}
