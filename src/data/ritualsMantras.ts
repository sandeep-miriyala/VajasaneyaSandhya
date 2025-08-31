export type Syllable = {
  char: string;
  pitch?: 'high' | 'low'; // 'high' shows mark above, 'low' below
};

export type AchamanamInstruction = {
  mantra: string | Syllable[][]; // changed to support multiple lines
  action?: string;
  audioUrl?: string;
  recitation?: string;
  explanation?: string;
};

export type PreliminaryVerse = {
  verse: string | Syllable[];
  recitation?: string;
  action?: string;
};

export type RitualData = {
  title: string;
  description?: string;
  preliminaryVerses?: PreliminaryVerse[];
  videoUrl?: string;
  explanation?: string;
  instructions?: AchamanamInstruction[];
  imageUrl?: string;
};

export const ritualsMantras: { [slug: string]: RitualData } = {
  arghyaPradanam: {
    title: 'అర్ఘ్య ప్రదానము',
    description: 'సూర్య భగవానునికి నీటిని సమర్పించే ఆచారం.',
    instructions: [
      {
        mantra: [
          [ // Line 1
            { char: "ఓ" },
            { char: "మ్"},
            { char: "ఇ", pitch: "low" },
            { char: "ద" },
            { char: "మా", pitch: "high" },
            { char: "పః", pitch: "low" },
            { char: "ప్ర" },
            { char: "వ", pitch: "high" },
            { char: "హ" },
            { char: "త", pitch: "low" },
            { char: " " },
            { char: "య" },
            { char: "త్కిం" },
            { char: "చ", pitch: "high" },
            { char: " " },
            { char: "దు" },
            { char: "రి", pitch: "low" },
            { char: "తం" },
            { char: "ము", pitch: "low" },
            { char: "యి", pitch: "high" },
            { char: "|" },
          ],
          [ // Line 2
            { char: "య" },
            { char: "ద్వా", pitch: "low" },
            { char: "హ" },
       
            { char: "మ",pitch:"high" },
            { char: "భి" },
            { char: " " },
            { char: "దు"  ,pitch:"low"},
            { char: "ద్రో" },
            { char: "హ" ,pitch:"low"},
            { char: " " },
            { char: "య" },
            { char: "ద్వా", pitch: "high" },
            { char: "శే", pitch: "low" },
            { char: "ప" },
            { char: " " },
            { char: "ఉ" ,pitch:"low"},
            { char: "తా" },
            { char: "నృ",pitch:"high" },
            { char: "త" },
            { char: " మ్" },
            { char: "॥" },
          ],
        ],
      },
    ],
  },
};
