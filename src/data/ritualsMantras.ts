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
    description: "ప్రాచీన వేదసారం గల యాజ్ఞవల్క్యుని ప్రార్థన, ఆధ్యాత్మిక చింతనకు ఆహ్వానం.",
    instructions: [
      {
        mantra: [
          [
            { char: "ఓం" }, { char: " " }, { char: "వందే'హం" }, { char: " " }, { char: "మంగళాత్మానం" }, { char: " " },
            { char: "భాస్వంతం" }, { char: " " }, { char: "వేద" }, { char: " " }, { char: "విగ్రహమ్" }, { char: "|" },
            { char: "యజ్ఞవల్క్యం" }, { char: " " }, { char: "మునిశ్రేష్ఠं" }, { char: " " }, { char: "జిష్ణుం" }, { char: " " },
            { char: "హరిహర" }, { char: " " }, { char: "ప్రభుమ్" }, { char: "||" },
          ],
          [
            { char: "జితేంద్రియం" }, { char: " " }, { char: "జితక్రోధం" }, { char: " " }, { char: "సదాధ్యాన" }, { char: " " }, { char: "పరాయణం" }, { char: "|" },
            { char: "ఆనందనిలయం" }, { char: " " }, { char: "వందే" }, { char: " " }, { char: "యోగానంద" }, { char: " " }, { char: "మునీశ్వరమ్" }, { char: "||" }
          ],
          [
            { char: "ఏవం" }, { char: " " }, { char: "ద్వాదశ" }, { char: " " }, { char: "నామాని" }, { char: " " }, { char: "త్రిసంధ్యా" }, { char: " " }, { char: "యః" }, { char: " " },
            { char: "పఠేన్నరః" }, { char: "|" }, { char: "యోగీశ్వర" }, { char: " " }, { char: "ప్రసాదేన" }, { char: " " },
            { char: "విద్యావాన్" }, { char: " " }, { char: "ధనవాన్" }, { char: " " }, { char: "భవేడ్" }, { char: "||" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "శ్రీ" }, { char: " " }, { char: "యాజ్ఞవల్క్య" }, { char: " " }, { char: "గురుభ్యో" }, { char: " " }, { char: "నమః" }, { char: "|" },
            { char: "కణ్వకాత్యాయనాది" }, { char: " " }, { char: "మహర్షిభ్యో" }, { char: " " }, { char: "నమః" }, { char: "|" }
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
  },


AchmanamMantras:{
  title: " ఆచమన మంత్రం",
  description: "  ఆచమన మంత్రం",
  instructions: [
    {
      mantra: [ [ { char: "ఓం" }, { char: "కేశవాయ" }, { char: "స్వాహా" } ] ],
      action: "గోకర్ణాకృతిగా కుడి అరచేతితో ముమ్మారు"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "నారాయణాయ" }, { char: "స్వాహా" } ] ],
      action: "చేతులు కడుగుకొనవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "మాధవాయ" }, { char: "స్వాహా" } ] ],
      action: "పేదవులు తుడుచుకొనవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "గోవిందాయ" }, { char: "నమః" } ] ],
      action: "మార్జనము చేసికొనవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "విష్ణవే" }, { char: "నమః" } ] ],
      action: "వామహస్తమును కడుగుకొనవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "మధుసూదనాయ" }, { char: "నమః" } ] ],
      action: "పాదములు కడుగుకొనవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "త్రివిక్రమాయ" }, { char: "నమః" } ] ],
      action: "మూర్ధము స్పృశించవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "వామనాయ" }, { char: "నమః" } ] ],
      action: "సర్వాంగుళీ మూలముతో చుబుకమును స్పృశింపవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "శ్రీధరాయ" }, { char: "నమః" } ] ],
      action: "తర్జన్యంగుష్ఠ యోగముచే నాసికను స్పృశించవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "హృషీకేశాయ" }, { char: "నమః" } ] ],
      action: "స్పృశించవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "పద్మనాభాయ" }, { char: "నమః" } ] ],
      action: "అంగుష్ఠ అనామిక యోగముచే స్పృశించవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "దామోదరాయ" }, { char: "నమః" } ] ],
      action: "నేత్రములను స్పృశించవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "సంకర్శణాయ" }, { char: "నమః" } ] ],
      action: "కనిష్టానామికా యోగముచే స్పృశించవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "వాసుదేవాయ" }, { char: "నమః" } ] ],
      action: "శ్రోత్రములను స్పృశించవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "ప్రద్యుమ్నాయ" }, { char: "నమః" } ] ],
      action: "కర మధ్యమును హృదయమునందు స్థాపించవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "అనిరుద్ధాయ" }, { char: "నమః" } ] ],
      action: "కరాగ్రమును శిరస్సు నందుంచవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "పురుషోత్తమాయ" }, { char: "నమః" } ] ],
      action: "ముకుల హస్తముచేత బాహు మూలములను స్పృశించవలెను"
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "అచ్యుతాయ" }, { char: "నమః" } ] ]
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "జనార్ధనాయ" }, { char: "నమః" } ] ]
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "ఉపేంద్రాయ" }, { char: "నమః" } ] ]
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "హరివే" }, { char: "నమః" } ] ]
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "శ్రీకృష్ణాయ" }, { char: "నమః" } ] ]
    }
  ],
},


  PranavyaMantram: {
    title: "మంత్రం",
    description: "మంత్రం",
    instructions: [
      {
        mantra: [
          [{ char: "ఓం" }, { char: "పృధ్విత్యస్య" }, { char: "మేరుపృష్ఠ" }, { char: "ఋషిః।" }],
          [{ char: "కూర్మో" }, { char: "దేవతా।" }],
          [{ char: "సుతలం" }, { char: " ఛందః।" }],
          [{ char: "ఆసనే" }, { char: "వినియోగః" }],
          [{ char: "ఓం" }, { char: "పృధ్వీత్వయా" }, { char: "ధృతాలోకా" }, { char: "దేవిత్వం" }, { char: "విష్ణునాధృతా।" }],
          [{ char: "త్వం" }, { char: "చ" }, { char: "ధారయ" }, { char: "మాం" }, { char: "దేవి" }, { char: "పవిత్రం" }, { char: "కురుచాసనమ్।" }],
          [{ char: "ప్రణవస్య" }, { char: "పరబ్రహ్మ" }, { char: "ఋషిః" }, { char: "పరమాత్మా" }, { char: "దేవతా।" }],
          [{ char: "దైవీ" }, { char: "గాయత్రీ" }, { char: "ఛందః|" }],
          [{ char: "సప్తానాం" }, { char: "వ్యాహృతీనాం" }, { char: "ప్రజాపతి" }, { char: "ఋషిః," }],
          [{ char: "అగ్ని" }, { char: "వాయు" }, { char: "సూర్య" }, { char: "బృహస్పతి" }, { char: "వరుణేంద్ర" }],
          [{ char: "విశ్వేదేవా" }, { char: "దేవతాః।" }],
          [{ char: "గాయత్ర్యుష్టిగనుష్టు" }, { char: "బృహతీ" }, { char: "పంక్తీ" }, { char: "త్రిష్టుబ్జగత్యశ్ఛందాంశి।" }],
          [{ char: "తత్సవితురిత్యస్య" }, { char: "విశ్వామిత్ర" }, { char: "ఋషిః।" }],
          [{ char: "సవితా" }, { char: "దేవతా।" }],
          [{ char: "గాయత్రీ" }, { char: "ఛందః।" }],
          [{ char: "శిరోమన్తస్య" }, { char: "ప్రజాపతిఋషిః।" }],
          [{ char: "బ్రహ్మాగ్ని" }, { char: "వాయు" }, { char: "సూర్యా" }, { char: "దేవతాః।" }],
          [{ char: "యజుశ్ఛందః" }, { char: "సర్వేషాం" }, { char: "ప్రాణాయామే" }, { char: "వినియోగః॥" }]
        ]
      }
    ]
  }
};
