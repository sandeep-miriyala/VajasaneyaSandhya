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
}
};
