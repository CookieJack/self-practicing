import type { ReactNode } from "react";
import {
  AudioLines,
  CornerDownLeft,
  Lightbulb,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatVoiceLabel } from "../hooks/useSpeech";

interface PracticeToolbarProps {
  speechSupported: boolean;
  revealed: boolean;
  revealDisabled: boolean;
  soundEnabled: boolean;
  speakOnNewSentence: boolean;
  voices: SpeechSynthesisVoice[];
  selectedVoiceURI: string;
  onSpeak: () => void;
  onReveal: () => void;
  onToggleSound: () => void;
  onToggleAutoSpeak: () => void;
  onSelectVoice: (voiceURI: string) => void;
}

function ToolbarButton({
  icon,
  label,
  hint,
  active = false,
  disabled = false,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  hint?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      onMouseDown={(event) => event.preventDefault()}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-35",
        active
          ? "border-lime bg-lime text-ink"
          : "border-paper/15 bg-paper/5 text-paper/70 hover:border-paper/30 hover:text-paper",
      )}
    >
      {icon}
      <span>{label}</span>
      {hint ? (
        <kbd className="ml-0.5 hidden rounded border border-current px-1 py-0.5 font-mono text-[9px] opacity-60 sm:inline">
          {hint}
        </kbd>
      ) : null}
    </button>
  );
}

export function PracticeToolbar({
  speechSupported,
  revealed,
  revealDisabled,
  soundEnabled,
  speakOnNewSentence,
  voices,
  selectedVoiceURI,
  onSpeak,
  onReveal,
  onToggleSound,
  onToggleAutoSpeak,
  onSelectVoice,
}: PracticeToolbarProps) {
  return (
    <div className="flex max-w-3xl flex-wrap items-center justify-center gap-2">
      <ToolbarButton
        icon={<Volume2 className="size-3.5" />}
        label="发音"
        hint="Ctrl + '"
        disabled={!speechSupported}
        onClick={onSpeak}
      />
      <ToolbarButton
        icon={<Lightbulb className="size-3.5" />}
        label={revealed ? "答案已显示" : "显示答案"}
        hint="Ctrl + ;"
        disabled={revealDisabled || revealed}
        onClick={onReveal}
      />
      <ToolbarButton
        icon={
          soundEnabled ? (
            <Volume2 className="size-3.5" />
          ) : (
            <VolumeX className="size-3.5" />
          )
        }
        label={soundEnabled ? "音效开" : "音效关"}
        active={soundEnabled}
        onClick={onToggleSound}
      />
      <ToolbarButton
        icon={<AudioLines className="size-3.5" />}
        label="自动发音"
        active={speakOnNewSentence}
        disabled={!speechSupported}
        onClick={onToggleAutoSpeak}
      />
      <label className="inline-flex items-center gap-1.5 rounded-lg border border-paper/15 bg-paper/5 px-2.5 py-1.5 text-xs font-bold text-paper/70">
        <span className="hidden sm:inline">音色</span>
        <select
          aria-label="选择发音音色"
          value={selectedVoiceURI}
          onChange={(event) => onSelectVoice(event.target.value)}
          disabled={voices.length === 0}
          className="max-w-[150px] cursor-pointer bg-transparent text-xs font-bold text-paper outline-none disabled:cursor-not-allowed disabled:opacity-40"
        >
          <option value="" className="text-ink">
            自动选择
          </option>
          {voices.map((voice) => (
            <option
              key={voice.voiceURI}
              value={voice.voiceURI}
              className="text-ink"
            >
              {formatVoiceLabel(voice)}
            </option>
          ))}
        </select>
      </label>
      <span className="hidden items-center gap-1.5 rounded-lg border border-paper/10 px-2.5 py-1.5 text-xs font-bold text-paper/35 sm:inline-flex">
        <CornerDownLeft className="size-3.5" />
        Enter 提交
      </span>
    </div>
  );
}
