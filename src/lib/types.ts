export type Delivery =
  | "say_out_loud"
  | "say_quietly"
  | "before_stepping_in"
  | "after_stepping_out"
  | "say_in_reply";

export type PracticeMode = "listen_and_repeat" | "call_and_response";

export interface KeyLetter {
  letter: string;
  name: string;
  hint: string;
}

export interface GenderVariantOption {
  key: string;
  label: string;
  audience: string;
  arabic: string;
  transliteration: string;
}

export interface GenderVariants {
  prompt: string;
  default: string;
  options: GenderVariantOption[];
}

export interface CallPrompt {
  text: string;
  /** Optional wording for the practice box, e.g. for the athan instead of a greeting. */
  intro?: string;
  start_label?: string;
  arabic: string;
  transliteration: string;
}

/** A phrase that is itself Qur'an text, played from a real qārī recording (streamed from the Quran Foundation API). */
export interface RecitationRef {
  surah: number;
  ayah_from: number;
  ayah_to: number;
}

export interface Phrase {
  id: string;
  title: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  /** One line on why this phrase matters (English, for teacher review). */
  why_it_matters?: string;
  /** A short reflection prompt for the learner. */
  reflection?: string;
  source: string;
  key_letters: KeyLetter[];
  pronunciation_tip: string;
  delivery: Delivery;
  etiquette: { when: string; how: string };
  gender_variants: GenderVariants | null;
  call_prompt: CallPrompt | null;
  recitation?: RecitationRef | null;
  /** Only the Muslim (male) voice is offered, e.g. for the athan itself, which is called by men. */
  male_voice_only?: boolean;
  /** The Giving Well Du'a Library ID, for du'as that come from the library sheet. */
  dua_id?: string;
}

export interface Pack {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  practice_mode: PracticeMode;
  /** Optional short note shown at the top of the pack page (e.g. who a practice is for). */
  intro?: string;
  phrases: Phrase[];
}

export interface PackFile {
  schema_version: string;
  app: string;
  notes: string;
  packs: Pack[];
}

export type WordStatus = "good" | "polish" | "missing";

export interface WordFeedback {
  word: string;
  transliteration: string;
  status: WordStatus;
  note: string;
}

export interface CoachFeedback {
  encouragement: string;
  word_feedback: WordFeedback[];
  single_tip: string;
  focus_word: string;
}

/** What the client sends to /api/evaluate alongside the audio blob. */
export interface EvaluatePayload {
  phraseId: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  key_letters: KeyLetter[];
  pronunciation_tip: string;
}

export interface EvaluateResponse {
  feedback: CoachFeedback;
  mode: "mock" | "gemini" | "openai";
}
