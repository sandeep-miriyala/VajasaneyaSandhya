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
  YajnavalkyaPrarthana: {
    title: "యాజ్ఞవల్క్య ప్రార్థన",
    description: "యాజ్ఞవల్క్య ",
    instructions: [
      {
        mantra: [
          [
            { char: "ఓం   వందేహం  మంగళాత్మానం భాస్వంతం  వేద విగ్రహమ్  | "  },   
            {char: " యజ్ఞవల్క్యం మునిశ్రేష్ఠం జిష్ణుం  హరిహర ప్రభుమ్ ||"  }      
          ],
          [
            { char: " జితేంద్రియం  జితక్రోధం సదాధ్యాన  పరాయణం | "  },
            {char: " ఆనందనిలయం  వందే యోగానంద మునీశ్వరమ్ ||"  }
  
          ],
          [
            { char: "ఏవం ద్వాదశ నామాని త్రిసంధ్యా యః పఠేన్నరః |" }, 
            { char: "యోగీశ్వర ప్రసాదేన విద్యావాన్ ధనవాన్ భవేత్ ||" } 
        
          ],
          [
            { char: "ఓం శ్రీ  యాజ్ఞవల్క్య గురుభ్యో నమః | " },
            { char: "కణ్వ కాత్యాయనాది మహర్షిభ్యో నమః||" }
         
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
          [
    { char: "అపవిత్రః పవిత్రో వా | సర్వావస్థాం గతో ఽ పి వా |" }, 
    { char: "యః  స్మరేత్పుండరీకాక్షం  | స బాహ్యాభ్యన్తర శ్శుచిః॥" }
    
  ],
  [   { char: "పుండరీకాక్ష| పుండరీకాక్ష | పుండరీకాక్షాయ నమః ॥" }],
  [   { char: " గోవిందేతి సదా స్నానం | గోవిందేతి సదా జపః |" },
      { char: " గోవిందేతి సదా ధ్యానం | సదా గోవింద కీర్తనమ్  ॥" } ]
      ]
      }
    ]    
},
PuranaAchamanam: {
  title: "పురాణ ఆచమనము",
  description: "పురాణ ఆచమనము.",
  instructions: [
    {
      mantra: [
        [ { char: "ఓమ్ కేశవాయ స్వాహా" } ],
        [ { char: "ఓమ్ నారాయణాయ స్వాహా" } ],
        [ { char: "ఓమ్ మాధవాయ స్వాహా" } ],

        [ { char: "ఓమ్ గోవిందాయ నమః" } ],
        [ { char: "ఓమ్ విష్ణవే నమః" } ],

        [ { char: "ఓమ్ మధుసూదనాయ నమః" } ],
        [ { char: "ఓమ్ త్రివిక్రమాయ నమః" } ],
        [ { char: "ఓమ్ వామనాయ నమః" } ],

        [ { char: "ఓమ్ శ్రీధరాయ నమః" } ],
        [ { char: "ఓమ్ హృషీకేశాయ నమః" } ],
        [ { char: "ఓమ్ పద్మనాభాయ నమః" } ],

        [ { char: "ఓమ్ దామోదరాయ నమః" } ],

        [ { char: "ఓమ్ సంకర్షణాయ నమః" } ],
        [ { char: "ఓమ్ వాసుదేవాయ నమః" } ],
        [ { char: "ఓమ్ ప్రద్యుమ్నాయ నమః" } ],
        [ { char: "ఓమ్ అనిరుద్ధాయ నమః" } ],

        [ { char: "ఓమ్ పురుషోత్తమాయ నమః" } ],
        [ { char: "ఓమ్ అధోక్షజాయ నమః" } ],
        [ { char: "ఓమ్ నారసింహాయ నమః" } ],

        [ { char: "ఓమ్ అచ్యుతాయ నమః" } ],
        [ { char: "ఓమ్ జనార్ధనాయ నమః" } ],
        [ { char: "ఓమ్ ఉపేంద్రాయ నమః" } ],
        [ { char: "ఓమ్ హరయే నమః" } ],
        [ { char: "ఓమ్ శ్రీ కృష్ణాయ నమః" } ]
      ]
    }
  ]
}

};
