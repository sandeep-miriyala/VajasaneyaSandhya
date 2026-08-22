export type VoiceProviderId = "browser" | "microsoft" | "opensource" | "swaram";
export type VoiceGender = "male" | "female" | "unknown";

export interface VoiceOption {
  id: string;
  label: string;
  gender: VoiceGender;
  lang: string;
}

export interface SpeakHandlers {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

export interface VoiceEngine {
  id: VoiceProviderId;
  label: string;
  description: string;
  isAvailable: () => boolean;
  supportsGender: () => boolean;
  getVoices: () => Promise<VoiceOption[]>;
  speak: (
    text: string,
    voiceId: string | undefined,
    rate: number,
    handlers?: SpeakHandlers
  ) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
}