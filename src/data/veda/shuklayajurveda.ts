// =========================
// Core Syllable Type
// =========================
export type Syllable = {
  char: string;
  pitch?: 'high' | 'low'; // 'high' shows mark above, 'low' below
};


// =========================
// Achamanam Instruction
// =========================
export type AchamanamInstruction = {
  subheading?: string;
  mantra: string | Syllable[][]; // supports multi-line structured chanting
  action?: string;
  audioUrl?: string;
  recitation?: string;
  explanation?: string;
};


// =========================
// Preliminary Verse
// =========================
export type PreliminaryVerse = {
  subheading?: string;
  verse: string | Syllable[];
  recitation?: string;
  action?: string;
};


// =========================
// Ritual Data Structure
// =========================
export type RitualData = {
  title: string;
  veda?: string;
  description?: string;
  preliminaryVerses?: PreliminaryVerse[];
  videoUrl?: string;
  explanation?: string;
  instructions?: AchamanamInstruction[];
  imageUrl?: string;
};


// =========================
// Shukla Yajurveda Collection
// =========================

export const shuklaYajurveda: Record<string, RitualData> = {
  achamanam: {
    title: "Āchamanam",
    veda: "Shukla Yajurveda",
    description: "Purificatory ritual performed before Sandhyavandanam.",
    instructions: [
      {
        subheading: "First Sip",
        mantra: "Om Keshavaya Swaha",
        action: "Take water in right palm and sip.",
      },
      {
        subheading: "Second Sip",
        mantra: "Om Narayanaya Swaha",
        action: "Take water and sip again.",
      }
    ]
  }
};
