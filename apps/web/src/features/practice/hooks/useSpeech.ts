import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const SPEECH_RATE = 0.88;

const NOVELTY_VOICES = new Set([
  "bad news",
  "bahh",
  "bells",
  "boing",
  "bubbles",
  "cellos",
  "good news",
  "jester",
  "organ",
  "superstar",
  "trinoids",
  "whisper",
  "wobble",
  "zarvox",
]);

const VOICE_PRIORITY = [
  "google us english",
  "microsoft aria",
  "microsoft jenny",
  "microsoft guy",
  "samantha",
  "ava",
  "allison",
  "susan",
  "victoria",
  "serena",
  "kate",
  "nicky",
  "karen",
  "moira",
  "tessa",
  "daniel",
  "aaron",
  "arthur",
  "catherine",
  "martha",
  "rishi",
  "gordon",
];

export function formatVoiceLabel(voice: SpeechSynthesisVoice): string {
  const name = voice.name
    .replace(/\s*\(英语（[^）]*）\)\s*/g, "")
    .replace(/\s*-\s*English.*$/i, "")
    .trim();

  return `${name} · ${voice.lang}`;
}

function voiceScore(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase();
  const priorityIndex = VOICE_PRIORITY.findIndex((item) =>
    name.includes(item),
  );
  const qualityBoost = /enhanced|premium|natural/i.test(voice.name) ? -10 : 0;
  const cloudBoost = voice.localService ? 0 : -6;
  const lang = voice.lang.toLowerCase();
  const langScore = lang === "en-us" ? 0 : lang === "en-gb" ? 1 : 2;

  return (
    (priorityIndex === -1 ? 100 : priorityIndex) +
    qualityBoost +
    cloudBoost +
    langScore
  );
}

function rankVoices(allVoices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const seen = new Set<string>();

  return allVoices
    .filter((voice) => voice.lang.toLowerCase().startsWith("en"))
    .filter(
      (voice) => !NOVELTY_VOICES.has(voice.name.toLowerCase()),
    )
    .filter((voice) => {
      if (seen.has(voice.voiceURI)) {
        return false;
      }
      seen.add(voice.voiceURI);
      return true;
    })
    .sort(
      (a, b) =>
        voiceScore(a) - voiceScore(b) ||
        formatVoiceLabel(a).localeCompare(formatVoiceLabel(b)),
    );
}

function pickVoice(
  voices: SpeechSynthesisVoice[],
  preferredVoiceURI?: string | null,
): SpeechSynthesisVoice | null {
  if (preferredVoiceURI) {
    const preferred = voices.find(
      (voice) => voice.voiceURI === preferredVoiceURI,
    );
    if (preferred) {
      return preferred;
    }
  }

  return voices[0] ?? null;
}

export function useSpeech(preferredVoiceURI: string | null = null) {
  const supported =
    typeof window !== "undefined" && "speechSynthesis" in window;
  const [allVoices, setAllVoices] = useState<SpeechSynthesisVoice[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!supported) {
      return;
    }

    const synth = window.speechSynthesis;
    const refresh = () => setAllVoices(synth.getVoices());

    refresh();
    synth.addEventListener("voiceschanged", refresh);

    return () => synth.removeEventListener("voiceschanged", refresh);
  }, [supported]);

  const voices = useMemo(() => rankVoices(allVoices), [allVoices]);
  const selectedVoice = useMemo(
    () => pickVoice(voices, preferredVoiceURI),
    [voices, preferredVoiceURI],
  );

  const speak = useCallback(
    (text: string, overrideVoiceURI?: string) => {
      if (!("speechSynthesis" in window)) {
        return;
      }

      const synth = window.speechSynthesis;

      const start = () => {
        const ranked = rankVoices(synth.getVoices());
        const voice = pickVoice(
          ranked,
          overrideVoiceURI ?? preferredVoiceURI,
        );
        const utterance = new SpeechSynthesisUtterance(text);

        utterance.lang = voice?.lang ?? "en-US";
        utterance.rate = SPEECH_RATE;
        utterance.pitch = 1;
        utterance.volume = 1;

        if (voice) {
          utterance.voice = voice;
        }

        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
          timerRef.current = null;
        }

        utteranceRef.current = utterance;
        utterance.onend = () => {
          if (utteranceRef.current === utterance) {
            utteranceRef.current = null;
          }
        };
        utterance.onerror = () => {
          if (utteranceRef.current === utterance) {
            utteranceRef.current = null;
          }
        };

        synth.cancel();

        // Chrome/macOS 在 cancel 后立即 speak 偶发不发声，留出短暂间隔。
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          if (synth.paused) {
            synth.resume();
          }
          synth.speak(utterance);
        }, 40);
      };

      if (synth.getVoices().length === 0) {
        window.setTimeout(start, 250);
      } else {
        start();
      }
    },
    [preferredVoiceURI],
  );

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    utteranceRef.current = null;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  return useMemo(
    () => ({ supported, voices, selectedVoice, speak, stop }),
    [supported, voices, selectedVoice, speak, stop],
  );
}
