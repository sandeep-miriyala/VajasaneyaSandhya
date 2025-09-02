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
    description: "యాజ్ఞవల్క్య ప్రార్థన",
    instructions: [
      {
        mantra: [
          [
            { char: "ఓం" }, { char: "వందేహం" } ,{ char: "మంగళాత్మానం" },
            { char: "భాస్వంతం" }, { char: "వేద" }, { char: "విగ్రహమ్" }, { char: "|" },
            { char: "యజ్ఞవల్క్యం" }, { char: "మునిశ్రేష్ఠं" }, { char: "జిష్ణుం" },
            { char: "హరిహర" }, { char: "ప్రభుమ్" }, { char: "||" },
          ],
          [
            { char: "జితేంద్రియం" }, { char: "జితక్రోధం" }, { char: "సదాధ్యాన" },  { char: "పరాయణం" }, { char: "|" },
            { char: "ఆనందనిలయం" }, { char: "వందే" },  { char: "యోగానంద" }, 
            { char: "మునీశ్వరమ్" }, { char: "||" }
          ],
          [
            { char: "ఏవం" },  { char: "ద్వాదశ" }, { char: "నామాని" }, 
            { char: "త్రిసంధ్యా" }, { char: "యః" }, 
            { char: "పఠేన్నరః" }, { char: "|" }, { char: "యోగీశ్వర" }, 
            { char: "ప్రసాదేన" },
            { char: "విద్యావాన్" } 
            , { char: "ధనవాన్" },  { char: "భవేడ్" }, { char: "||" }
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
  },
AchmanamMantras:{
  title: " ఆచమన మంత్రం",
  description: "  ఆచమన మంత్రం",
  instructions: [
    {
      mantra: [ [ { char: "ఓం" }, { char: "కేశవాయ" }, { char: "స్వాహా" } ] ],
      /* action: "గోకర్ణాకృతిగా కుడి అరచేతితో ముమ్మారు" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "నారాయణాయ" }, { char: "స్వాహా" } ] ],
      /* action: "చేతులు కడుగుకొనవలెను" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "మాధవాయ" }, { char: "స్వాహా" } ] ],
/*       action: "పేదవులు తుడుచుకొనవలెను" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "గోవిందాయ" }, { char: "నమః" } ] ],
    /*   action: "మార్జనము చేసికొనవలెను" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "విష్ణవే" }, { char: "నమః" } ] ],
    /*   action: "వామహస్తమును కడుగుకొనవలెను" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "మధుసూదనాయ" }, { char: "నమః" } ] ],
     /*  action: "పాదములు కడుగుకొనవలెను" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "త్రివిక్రమాయ" }, { char: "నమః" } ] ],
     /*  action: "మూర్ధము స్పృశించవలెను" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "వామనాయ" }, { char: "నమః" } ] ],
/*       action: "సర్వాంగుళీ మూలముతో చుబుకమును స్పృశింపవలెను" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "శ్రీధరాయ" }, { char: "నమః" } ] ],
    /*   action: "తర్జన్యంగుష్ఠ యోగముచే నాసికను స్పృశించవలెను" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "హృషీకేశాయ" }, { char: "నమః" } ] ],
    /*   action: "స్పృశించవలెను" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "పద్మనాభాయ" }, { char: "నమః" } ] ],
     /*  action: "అంగుష్ఠ అనామిక యోగముచే స్పృశించవలెను" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "దామోదరాయ" }, { char: "నమః" } ] ],
      /* action: "నేత్రములను స్పృశించవలెను" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "సంకర్శణాయ" }, { char: "నమః" } ] ],
 /*      action: "కనిష్టానామికా యోగముచే స్పృశించవలెను" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "వాసుదేవాయ" }, { char: "నమః" } ] ],
     /*  action: "శ్రోత్రములను స్పృశించవలెను" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "ప్రద్యుమ్నాయ" }, { char: "నమః" } ] ],
    /*   action: "కర మధ్యమును హృదయమునందు స్థాపించవలెను" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "అనిరుద్ధాయ" }, { char: "నమః" } ] ],
    /*   action: "కరాగ్రమును శిరస్సు నందుంచవలెను" */
    },
    {
      mantra: [ [ { char: "ఓం" }, { char: "పురుషోత్తమాయ" }, { char: "నమః" } ] ],
     /*  action: "ముకుల హస్తముచేత బాహు మూలములను స్పృశించవలెను" */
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
    },
  
  ],
},
  BrahmaKarma: {
    title: "బ్రహ్మ కర్మ భూమి ప్రార్థనము",
    description: "బ్రహ్మ కర్మ భూమి ప్రార్థనము",
    instructions: [
      {
         mantra: " ఉగ్రభూతపిశాచాస్తే ఇత్యేతే భూమి భారకాః | భూతానామవిరోధేన బ్రహ్మ కర్మ సమారభే ॥"
      },
       { mantra: "ఓం పృధ్విత్యస్య మేరుపృష్ఠ ఋషిః। కూర్మో దేవతా। సుతలం ఛందః। ఆసనే వినియోగః ||"
    },
    {
      mantra: "ఓం పృధ్వీ త్వయా ధృతా లోకా దేవిత్వం విష్ణునాధృతా। త్వం చ ధారయ మాం దేవి పవిత్రం కురుచాసనమ్।"      }
  
    ],
  },

   Pranayama: {
  title: "ప్రాణాయామము",
  description: "ప్రాణాయామము",
  instructions: [
    {
      mantra:
        "ప్రణవస్య:పరబ్రహ్మ ఋషిః | దైవీగాయత్రీఛన్దః | పరమాత్మా దేవతా |  సప్తానాం వ్యాహృతీనాం క్రమేణ విశ్వామిత్ర జమదగ్ని భరద్వాజ గౌతమ అత్రి  వశిష్ఠ కశ్యపాః ఋషయః | ",
    },
    {
      mantra:
        "గాయత్రి ఉష్ణక్ అనుష్టుప್ బృహతీ పంక్తి | త్రిష్టుప్ జగత్యః ఛన్దాంసి | అగ్ని వాయు సూర్య బృహస్పతి వరుణేన్ద విశ్వేదేవా దేవాతాః | తత్సవితురిత్యస్య : విశ్వామిత్రఋషిః | గాయత్రీఛ న్దః | సవితా దేవతా |",
    },
   
    {
      mantra:
        "శిరోమన్తస్య : ప్రజాపతిరృషిః | యజుశ్ఛన్దః। బ్రహ్మ-అగ్ని-వాయు-సూర్యా దేవతాః । సర్వేషాం ప్రాణాయామే వినియోగః||",
    },
    {
      mantra:
        "ఓమ్. భూః | ఓమ్ భువః | ఓగ్స్ స్స్వః | ఓం మహః | ఓం జనః | ఓం తపః | ఓగ్గాఁ సత్యమ్ |",
    },
   
    {
      mantra: [
       
        [ 
          { char: "ఓం త " },
          { char: " త్స ", pitch: "high" },
          { char: " వి ",pitch: "low" },
          { char: "తు ర్వ" },
          {char : "రే", pitch:"high"},
          { char: "ణ్యం " , pitch: "low" },
          {char:"।"},
          {char : "భ"},
          { char: " ర్గో ", pitch: "high" },
          { char: " దే", pitch: "low" },
          { char: "వ" },
          {char:"స్య",pitch:"high"},
          { char: "ధీమహి | " },
          {char:"ధి"},
          { char: "యో ", pitch: "low" },
          { char: "యో "},
          {char:" నః ", pitch:"high"},
          {char:" చో ", pitch:"low"},
            {char:" ద ", pitch:"low"},
          { char: " యా ",pitch:"high" },
          {char:" త్। "}
        ],
        [ // Line 6
          { char: "ఓం ఆ " },
          { char: "పో ", pitch:"low" },
          {char:"జ్యో"},
          {char:"తీ ", pitch:"low"},
          {char:"ర"},
          { char: " సో ",pitch:"low" },
          {char:" మృ"},
          {char:" తం ",pitch:"low"},
          { char: "బ్ర" },
          {char:" హ్మ ", pitch:"low"},
          { char: "భూర్భువస్స్వరోమ్ ॥" },
        ],
      ],
    },
  ],
}

};
