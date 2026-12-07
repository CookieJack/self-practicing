import { useCallback, useMemo, useRef } from "react";

interface ToneOptions {
  frequency: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
  slideTo?: number;
}

export function useSound(enabled: boolean) {
  const contextRef = useRef<AudioContext | null>(null);

  const getContext = useCallback(() => {
    if (!enabled || typeof window === "undefined") {
      return null;
    }

    const AudioContextClass = window.AudioContext;
    if (!AudioContextClass) {
      return null;
    }

    if (!contextRef.current) {
      contextRef.current = new AudioContextClass();
    }

    if (contextRef.current.state === "suspended") {
      void contextRef.current.resume();
    }

    return contextRef.current;
  }, [enabled]);

  const playTone = useCallback(
    ({
      frequency,
      duration,
      type = "sine",
      gain = 0.04,
      delay = 0,
      slideTo,
    }: ToneOptions) => {
      const context = getContext();
      if (!context) {
        return;
      }

      const start = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      if (slideTo) {
        oscillator.frequency.exponentialRampToValueAtTime(
          slideTo,
          start + duration,
        );
      }

      gainNode.gain.setValueAtTime(0.0001, start);
      gainNode.gain.exponentialRampToValueAtTime(gain, start + 0.008);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      oscillator.connect(gainNode).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
    },
    [getContext],
  );

  const click = useCallback(
    () =>
      playTone({
        frequency: 760,
        duration: 0.035,
        type: "triangle",
        gain: 0.022,
      }),
    [playTone],
  );

  const error = useCallback(
    () =>
      playTone({
        frequency: 150,
        duration: 0.12,
        type: "sawtooth",
        gain: 0.045,
        slideTo: 100,
      }),
    [playTone],
  );

  const word = useCallback(() => {
    playTone({ frequency: 620, duration: 0.06, type: "sine", gain: 0.045 });
    playTone({
      frequency: 880,
      duration: 0.08,
      type: "sine",
      gain: 0.035,
      delay: 0.035,
    });
  }, [playTone]);

  const combo = useCallback(() => {
    [660, 880, 1100].forEach((frequency, index) => {
      playTone({
        frequency,
        duration: 0.08,
        type: "triangle",
        gain: 0.04,
        delay: index * 0.06,
      });
    });
  }, [playTone]);

  const sentence = useCallback(() => {
    [523.25, 659.25, 783.99].forEach((frequency, index) => {
      playTone({
        frequency,
        duration: 0.12,
        type: "sine",
        gain: 0.04,
        delay: index * 0.07,
      });
    });
  }, [playTone]);

  const finish = useCallback(() => {
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
      playTone({
        frequency,
        duration: 0.18,
        type: "triangle",
        gain: 0.045,
        delay: index * 0.09,
      });
    });
  }, [playTone]);

  return useMemo(
    () => ({ click, error, word, combo, sentence, finish }),
    [click, error, word, combo, sentence, finish],
  );
}
