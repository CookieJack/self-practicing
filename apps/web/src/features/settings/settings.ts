import { useCallback, useState } from "react";

// v2 起默认开启自动发音，旧版默认关闭的设置不再沿用。
const STORAGE_KEY = "typequest:settings:v2";

export interface Settings {
  sound: boolean;
  speakOnNewSentence: boolean;
  voiceURI: string | null;
}

const DEFAULT_SETTINGS: Settings = {
  sound: true,
  speakOnNewSentence: true,
  voiceURI: null,
};

export function getSettings(): Settings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }

    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      sound: typeof parsed.sound === "boolean" ? parsed.sound : true,
      speakOnNewSentence:
        typeof parsed.speakOnNewSentence === "boolean"
          ? parsed.speakOnNewSentence
          : true,
      voiceURI:
        typeof parsed.voiceURI === "string" ? parsed.voiceURI : null,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(settings: Settings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // localStorage may be unavailable in private mode
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(getSettings);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((previous) => {
      const next = { ...previous, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  return { settings, update };
}
