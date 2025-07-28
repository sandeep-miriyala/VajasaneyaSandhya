// src/data/rituals.ts

// మంత్రం మరియు దాని చర్య కోసం టైప్‌ను నిర్వచించండి
export type AchamanamInstruction = {
  mantra: string;
  action?: string;
  audioUrl?: string; // ఆడియో URL ఐచ్ఛికం
};

// ప్రాథమిక శ్లోకాల కోసం టైప్‌ను నిర్వచించండి
export type PreliminaryVerse = {
  verse: string;
  recitation?: string;
};

// మొత్తం ఆచార డేటా కోసం టైప్‌ను నిర్వచించండి
export type RitualData = {
  title: string;
  description?: string;
  preliminaryVerses?: PreliminaryVerse[];
  videoUrl?: string; // మొత్తం ఆచారం కోసం వీడియో URL
  explanation?: string;
  instructions: AchamanamInstruction[];
  imageUrl?: string; // Image URL for the ritual
};

// అన్ని ఆచారాలను కలిగి ఉన్న ప్రధాన డేటా ఆబ్జెక్ట్
export const rituals: { [key: string]: RitualData } = {
  yagnavalkyaPrarthana: {
title: 'యాజ్ఞవల్క్య ప్రార్థన',
description: 'ప్రాచీన వేదసారం గల యాజ్ఞవల్క్యుని ప్రార్థన, ఆధ్యాత్మిక చింతనకు ఆహ్వానం.',

    preliminaryVerses: [
      {
        verse: 'ఓం వందేఽహం మంగళాత్మానం భాస్వంతం వేద విగ్రహమ్ | యజ్ఞవల్క్యం మునిశ్రేష్ఠం జిష్ణుం హరిహర ప్రభుమ్ ||',
      },
      {
        verse: 'జితేంద్రియం జితక్రోధం సదాధ్యాన పరాయణమ్ | ఆనందనిలయం వందే యోగానంద మునీశ్వరమ్ ||',
      },
      {
        verse: 'ఏవం ద్వాదశ నామాని త్రిసంధ్యా యః పఠేన్నరః | యోగీశ్వర ప్రసాదేన విద్యావాన్ ధనవాన్ భవేత్ ||',
      },
      {
        verse: 'ఓం శ్రీ యాజ్ఞవల్క్య గురుభ్యో నమః | కణ్వకాత్యాయనాది మహర్షిభ్యో నమః|',
      }
    ],
    instructions: [
      {
        mantra: "ఓం వందేఽహం మంగళాత్మానం భాస్వంతం వేద విగ్రహమ్ |",
        action: "ప్రారంభ ప్రార్థన చేయవలయును.",
        audioUrl: "/audios/yajnavalkya_shloka.mp3",
      }
    ],
  },
  manasaSnanam: {
    title: 'మానస స్నానము',
    description: 'మానస స్నానం అనేది అంతర్గత శుద్ధీకరణకు సంబంధించిన ఒక ముఖ్యమైన వైదిక ఆచారం.',
    preliminaryVerses: [
      {
        verse: 'శ్లోకం  అపవిత్రః పవిత్రో వా సర్వావస్థాం గతోపి వా యః స్మరేత్ పుండరీకాక్షం స బాహ్యాభ్యంతర శ్శుచిః ॥',
        recitation: 'పుండరీకాక్ష ! పుండరీకాక్ష !! పుండరీకాక్ష !!!',
      },
      {
        verse: 'శ్లోకం ॥ గోవిందేతి సదా స్నానం గోవిందేతి సదా జపః గోవిందేతి సదా ధ్యానం సదా గోవిందకీర్తనం ॥',
      },
    ],
    explanation: 'కర్మేంద్రియములు 5, జ్ఞానేంద్రియములు - 5, తన్మాత్రలు - 5, ప్రాణములు - 5, అంతఃకరణము - 4, జీవునకు కలిగిన యీ 24 ప్రతిబంధకములు నివారణార్ధము 24 నమస్కారములు',
    instructions: [
      {
        mantra: "ఓం కేశవాయ స్వాహా",

        audioUrl: "/audios/manasa-snana-audio/1.mp3",
      },
      {
        mantra: "ఓం నారాయణాయ స్వాహా",
     
        audioUrl: "/audios/manasa-snana-audio/2.mp3",
      },
      {
        mantra: "ఓం మాధవాయ స్వాహా",
   
        audioUrl: "/audios/manasa-snana-audio/3.mp3",
      },
      {
        mantra: "ఓం గోవిందాయ నమః",
       
        audioUrl: "/audios/manasa-snana-audio/4.mp3",
      },
      {
        mantra: "ఓం విష్ణవే నమః",
      
        audioUrl: "/audios/manasa-snana-audio/5.mp3",
      },
      {
        mantra: "ఓం మధుసూదనాయ నమః",
     
        audioUrl: "/audios/manasa-snana-audio/6.mp3",
      },
      {
        mantra: "ఓం త్రివిక్రమాయ నమః",
     
        audioUrl: "/audios/manasa-snana-audio/7.mp3",
      },
      {
        mantra: "ఓం వామనాయ నమః",

        audioUrl: "/audios/manasa-snana-audio/8.mp3",
      },
      {
        mantra: "ఓం శ్రీధరాయ నమః",
      
        audioUrl: "/audios/manasa-snana-audio/9.mp3",
      },
      {
        mantra: "ఓం హృషీకేశాయ నమః",
        
        audioUrl: "/audios/manasa-snana-audio/10.mp3",
      },
      {
        mantra: "ఓం పద్మనాభాయ నమః",
 
        audioUrl: "/audios/manasa-snana-audio/11.mp3",
      },
      {
        mantra: "ఓం దామోదరాయ నమః",
       
        audioUrl: "/audios/manasa-snana-audio/12.mp3",
      },
      {
        mantra: "ఓం సంకర్షణాయ నమః",
  
        audioUrl: "/audios/manasa-snana-audio/13.mp3",
      },
      {
        mantra: "ఓం వాసుదేవాయ నమః",
 
        audioUrl: "/audios/manasa-snana-audio/14.mp3",
      },
      {
        mantra: "ఓం ప్రద్యుమ్నాయ నమః",
   
        audioUrl: "/audios/manasa-snana-audio/15.mp3",
      },
      {
        mantra: "ఓం అనిరుద్ధాయ నమః",
       
        audioUrl: "/audios/manasa-snana-audio/16.mp3",
      },
      {
        mantra: "ఓం పురుషోత్తమాయ నమః",
    
        audioUrl: "/audios/manasa-snana-audio/17.mp3",
      },
      {
        mantra: "ఓం అచ్యుతాయ నమః",
     
        audioUrl: "/audios/manasa-snana-audio/18.mp3",
      },
      {
        mantra: "ఓం జనార్ధనాయ నమః",
      
        audioUrl: "/audios/manasa-snana-audio/19.mp3",
      },
      {
        mantra: "ఓం ఉపేంద్రాయ నమః",
  
        audioUrl: "/audios/manasa-snana-audio/20.mp3",
      },
      {
        mantra: "ఓం హరివే నమః",
      
        audioUrl: "/audios/manasa-snana-audio/21.mp3",
      },
      {
        mantra: "ఓం శ్రీకృష్ణాయ నమః",
   
        audioUrl: "/audios/manasa-snana-audio/22.mp3",
      }
    ],
    
  },
   bhumiPrarthana: {
    title: "భూమి ప్రార్థనము",
    description: "భూమిని ప్రార్థిస్తూ ఆసనంలో స్థిరంగా కూర్చోవడాన్ని సూచించే శ్లోకాలు.",
    preliminaryVerses: [
      {
        verse: "పృధ్వీత్యస్య : మేరు పృష్ఠ ఋషిః । కూర్మోదేవతా । సుతలం ఛందః । ఆసనే వినియోగః |"
      },
      {
        verse: "ఓం పృధ్వి! త్వయా ధృతాలోకా । దేవి | త్వం విష్ణునాధృతా । త్వం చ ధారయ మాం దేవి | పవిత్రం కురు చాసనమ్ ॥",
   
      }
    ],
    instructions: [
      {
        mantra: "ఓం పృధ్వి! త్వయా ధృతాలోకా । దేవి...",
   
          audioUrl: "/audios/bhumiPrarthana.mp3",
      }
    ]
  }
///
};