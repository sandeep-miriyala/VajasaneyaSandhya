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
  // యాజ్ఞవల్క్య ప్రార్థన
  sriGaneshayaNamah: {
    title: "యాజ్ఞవల్క్య ప్రార్థన",
    description: "యాజ్ఞవల్క్య ",
    instructions: [
      {
        mantra: [
          [
            { char: "ఓం" }, { char: " వందేహం" } ,{ char: " మంగళాత్మానం " },
            { char: "భాస్వంతం " }, { char: "వేద " }, { char: " విగ్రహమ్ " }, { char: "|" },
            { char: "యజ్ఞవల్క్యం" }, { char: "మునిశ్రేష్ఠం" }, { char: " జిష్ణుం " },
            { char: "హరిహర" }, { char: "ప్రభుమ్" }, { char: "||" },
          ],
          [
            { char: "జితేంద్రి యం  " }, { char: "జితక్రోధం" }, { char: "సదాధ్యాన" }, 
             { char: "పరాయణం" }, { char: "|" },
            { char: "ఆనందనిలయం" }, { char: "వందే" },  { char: "యోగానంద" }, 
            { char: "మునీశ్వరమ్" }, { char: "||" }
          ],
          [
            { char: "ఏవం" },  { char: "ద్వాదశ" }, { char: "నామాని" }, 
            { char: "త్రిసంధ్యా" }, { char: "యః" }, 
            { char: "పఠేన్నరః" }, { char: "|" }, { char: "యోగీశ్వర" }, 
            { char: "ప్రసాదేన" },
            { char: "విద్యావాన్" } 
            , { char: "ధనవాన్" },  { char: "భవేత్" }, { char: "||" }
          ],
          [
            { char: "ఓం" },{ char: "శ్రీ" },  { char: "యాజ్ఞవల్క్య" }, 
             { char: "గురుభ్యో" },
             { char: "నమః" }, { char: "|" },
            { char: "కణ్వకాత్యాయనాది" },
             { char: "మహర్షిభ్యో" },
          { char: "నమః" }, { char: "|" }
          ]
        ]
      }
    ]
  },

  ApavitrahPavitra: {
    title: "అపవిత్రః",
    description: "అపవిత్రః.",
    instructions: [
      {
        mantra: [
          [{ char: "అపవిత్రః" }, { char: "పవిత్రోవా" }, { char: "సర్వావస్థాం" }, { char: "గతోపివా" }],
          [{ char: "యస్స్మరేత్పుణ్డరీకాక్షం" }, { char: "సబాహ్యాభ్యన్తర" }, { char: "శ్శుచిః" }],
          [{ char: "గోవిన్దేతి" }, { char: "సదాస్నానం।" }],
          [{ char: "గోవిన్దేతి" }, { char: "సదా" }, { char: "జపం" }],
          [{ char: "గోవిన్దేతి" }, { char: "సదా" }, { char: "ధ్యానం।" }],
          [{ char: "సదా" }, { char: "గోవిన్ద" }, { char: "కీర్తనమ్॥" }],
          [{ char: "శ్రీ" }, { char: "పుండరీకాక్ష" }, { char: "పుండరీకాక్ష" }, { char: "పుండరీకాక్ష" }]
        ]
      },
      
    ]
  }




};
