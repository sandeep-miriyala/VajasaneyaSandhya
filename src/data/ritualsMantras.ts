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
sriGaneshayaNamah: {
    title: 'శ్రీ గణేశాయ నమః',
    description: 'శ్రీ గణపతి మరియు శ్రీ యాజ్ఞవల్క్య గురువుకి అంకితమైన మంత్రములు మరియు వందనలు.',
    instructions: [
      {
        mantra: [
          [
            { char: "శ్రీ" }, { char: " " }, { char: "గణేశాయ" }, { char: " " }, { char: "నమః" },
          ],
          [
            { char: "గజాననం" }, { char: " " }, { char: "భూతగణాధి" }, { char: " " }, { char: "సేవితం।" },
          ],
          [
            { char: "కపిత్థ" }, { char: " " }, { char: "జంబూఫల" }, { char: " " }, { char: "సార" }, { char: " " }, { char: "భక్షితం।" },
          ],
          [
            { char: "ఉమాసుతం" }, { char: " " }, { char: "శోకవినాశ" }, { char: " " }, { char: "కారణం" },
          ],
          [
            { char: "నమామి" }, { char: " " }, { char: "విఘ్నేశ్వర" }, { char: " " }, { char: "పాదపంకజం॥" },
          ],
          [
            { char: "శ్రీ" }, { char: " " }, { char: "యాజ్ఞవల్క్య" }, { char: " " }, { char: "గురు" }, { char: " " }, { char: "చరణారవిందాభ్యాం" }, { char: " ", },
            { char: "నమః" }
          ],
          [
            { char: "శ్రీ" }, { char: " " }, { char: "యాజ్ఞవల్క్య" }, { char: " " }, { char: "స్తుతిః" },
          ],
          [
            { char: "శ్లో" }, { char: " " },
            { char: "||" }, { char: " " },
            { char: "వందే" }, { char: " " }, { char: "హం" }, { char: " " }, { char: "మంగళాత్మానం" }, { char: " " }, { char: "భాస్వతం" }, { char: " " }, { char: "వేదవిగ్రహం।" },
          ],
          [
            { char: "యాజ్ఞవల్క్యం" }, { char: " " }, { char: "మునిశ్రేష్ఠం" }, { char: " " }, { char: "జిష్ణుం" }, { char: " " },
            { char: "హరిహర" }, { char: " " }, { char: "ప్రభం" }, { char: " " },
            { char: "జితేంద్రియం" }, { char: " " }, { char: "జితక్రోధం" }, { char: " " }, { char: "సదా" }, { char: " " },
            { char: "ధ్యాన" }, { char: " " }, { char: "పరాయణం।" },
          ],
          [
            { char: "ఆనంద" }, { char: " " }, { char: "నిలయం" }, { char: " " }, { char: "వందే" }, { char: " " }, { char: "యోగానందం" }, { char: " " }, { char: "మునీశ్వరం|"},
          ],
          [
            { char: "ఏవం" }, { char: " " }, { char: "ద్వాదశ" }, { char: " " }, { char: "నామాని" },
            { char: " " }, { char: "త్రికాలేయః" }, { char: " " }, { char: "పఠేన్నరః" }, { char: " " }, { char: "యోగీశ్వర" }, { char: " " }, { char: "ప్రసాదేన" },
          ],
          [
            { char: "విద్యావార్ధనవ" }, { char: " " }, { char: "భవేత్|" },
          ],
          [
            { char: "వేదాంతవేద్యం" }, { char: " " }, { char: "సకలాగమజ్జ్యం" }, { char: " " }, { char: "సదా" }, { char: " " }, { char: "దయాసింధు" }, { char: " " }, { char: "మనంతరూపం।" },
          ],
          [
            { char: "శ్రీయాజ్ఞవల్క్యం" }, { char: " " }, { char: "పరిపూర్ణచంద్రం" }, { char: " " }, { char: "శ్రీమద్గురుం" }, { char: " " }, { char: "నిత్య" }, { char: " " }, { char: "మహర్ణమామి।" },
          ],
        ],
      },
    ],
  },
vibhutiDharanaVidhi: {
    title: 'విభూతి ధారణవిధి',
    description: 'విభూతి ధారణ చేయుటకు సంబంధించిన మంత్రములు, సంకల్పం మరియు ప్రార్థనలు.',
    instructions: [
      {
        mantra: [
          [
            { char: "ఓం" }, { char: " " }, { char: "ఆచம్య" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "కేశవాయ" }, { char: " " }, { char: "స్వాహా" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "నారాయణాయ" }, { char: " " }, { char: "స్వాహా" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "మాధవాయ" }, { char: " " }, { char: "స్వాహా" }, { char: " " }, { char: "(ఇతి" }, { char: " " }, { char: "త్రిరాచమ్య)" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "గోవిందాయ" }, { char: " " }, { char: "నమః" }, { char: " " }, { char: "(పాణీ" }, { char: " " }, { char: "మార్జయిత్వా)" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "విష్ణవే" }, { char: " " }, { char: "నమః" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "మధుసూదనాయ" }, { char: " " }, { char: "నమః" }, { char: " " }, { char: "(ఓష్ఠౌ" }, { char: " " }, { char: "మార్జయిత్వా)" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "త్రివిక్రమాయ" }, { char: " " }, { char: "నమః" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "వామనాయ" }, { char: " " }, { char: "నమః" }, { char: " " }, { char: "(శిరసి" }, { char: " " }, { char: "జలం" }, { char: " " }, { char: "ప్రోక్ష్య)" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "శ్రీధరాయ" }, { char: " " }, { char: "నమః" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "హృషీకేశాయ" }, { char: " " }, { char: "నమః" }, { char: " " }, { char: "(వామహస్తె" }, { char: " " }, { char: "జలం" }, { char: " " }, { char: "ప్రోక్ష్య)" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "పద్మనాభాయ" }, { char: " " }, { char: "నమః" }, { char: " " }, { char: "(పాదయోః" }, { char: " " }, { char: "జలం" }, { char: " " }, { char: "ప్రోక్ష్య)" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "దామోదరాయ" }, { char: " " }, { char: "నమః" }, { char: " " }, { char: "(శిరసి" }, { char: " " }, { char: "జలం" }, { char: " " }, { char: "ప్రోక్ష్య)" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "సంకర్షణాయ" }, { char: " " }, { char: "నమః" }, { char: " " }, { char: "(అంగుళిభిశ్చిబుకం" }, { char: " " }, { char: "జలం" }, { char: " " }, { char: "ప్రోక్ష్య)" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "వాసుదేవాయ" }, { char: " " }, { char: "నమః" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "ప్రద్యుమ్నాయ" }, { char: " " }, { char: "నమః" }, { char: " " }, { char: "(నాసికాం" }, { char: " " }, { char: "స్పర్శ్త్వా)" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "అనిరుద్ధాయ" }, { char: " " }, { char: "నమః" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "పురుషోత్తమాయ" }, { char: " " }, { char: "నమః" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "అధోక్షజాయ" }, { char: " " }, { char: "నమః" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "నారసింహాయ" }, { char: " " }, { char: "నమః" }, { char: " " }, { char: "(నేత్రే" }, { char: " " }, { char: "శ్రోత్రే" }, { char: " " }, { char: "చ" }, { char: " " }, { char: "స్పర్శ్త్వా)" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "అచ్యుతాయ" }, { char: " " }, { char: "నమః" }, { char: " " }, { char: "(నాభిం" }, { char: " " }, { char: "స్పర్శ్త్వా)" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "జనార్ధనాయ" }, { char: " " }, { char: "నమః" }, { char: " " }, { char: "(హృదయం" }, { char: " " }, { char: "స్పర్శ్త్వా)" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "ఉపేంద్రాయ" }, { char: " " }, { char: "నమః" }, { char: " " }, { char: "(హస్తం" }, { char: " " }, { char: "శిరసి" }, { char: " " }, { char: "నిక్షిప్య)" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "హరయే" }, { char: " " }, { char: "నమః" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "శ్రీకృష్ణాయ" }, { char: " " }, { char: "నమః" }, { char: " " }, { char: "(అంసౌ" }, { char: " " }, { char: "స్పర్శ్త్వా)" }
          ],
          [
            { char: "ఓం" }, { char: " " }, { char: "శ్రీకృష్ణ" }, { char: " " }, { char: "పరబ్రహ్మణే" }, { char: " " }, { char: "నమొ" }, { char: " " }, { char: "నమః" }
          ],
          [
            { char: "సంకల్పం:" }
          ],
          [
            { char: "మమ" }, { char: " " }, { char: "ఉపాత్త" }, { char: " " }, { char: "సమస్త" }, { char: " " }, { char: "దురిత" }, { char: " " }, { char: "క్షయద్వారా" }, { char: " " },
              { char: "శ్రీ" }, { char: " " }, { char: "పరమేశ్వరముద్దిశ్య" }, { char: " " }, { char: "శ్రీపరమేశ్వర" }, { char: " " }, { char: "ప్రీత్యర్థం" }
          ],
          [
            { char: "శుభేశోభన" }, { char: " " }, { char: "ముహూర్తే" }, { char: " " }, { char: "శ్రీ" }, { char: " " }, { char: "మహావిష్ణోరాజ్ఞయ" }, { char: " " }, { char: "ప్రవర్తమానస్య" }
          ],
          [
            { char: "ఆద్యబ్రహ్మణే" }, { char: " " }, { char: "ద్వితీయ" }, { char: " " }, { char: "పరార్ధే" }, { char: " " }, { char: "శ్వేతవరాహ" }, { char: " " }, { char: "కల్పేవైవస్వత" }, { char: " " }, { char: "మన్వంతరే" }
          ],
          [
            { char: "అష్టా" }, { char: " " }, { char: "వింశన్మహాయగె" }, { char: "/" }, { char: "కలియుగె" }, { char: " " }, { char: "ప్రథమ" }, { char: " " }, { char: "పాదే" }
          ],
          [
            { char: "జంబూ" }, { char: " " }, { char: "ద్వీపే" }, { char: " " }, { char: "భరత" }, { char: " " }, { char: "వర్షే" }, { char: " " }, { char: "భరత ఖండే" }, { char: " " },
              { char: "(భారతేశానికి)" }
          ],
          [
            { char: "మేరూహ" }, { char: " " }, { char: "దక్షిణ" }, { char: " " }, { char: "దిగ్భాగే" }, { char: " " }, { char: "(ఆంధ్ర" }, { char: " " }, { char: "ప్రదేశ్కు)" }
          ],
          [
            { char: "శ్రీశైల" }, { char: " " }, { char: "ఈశాన్య" }, { char: " " }, { char: "ప్రదేశే" }, { char: " " }, { char: "ఆగ్నేయ" }, { char: " " }, { char: "కోణే" }, { char: " " },
              { char: "ఆంధ్రదేశే" }
          ],
          [
            { char: "అస్మిన్" }, { char: " " }, { char: "వర్తమాన" }, { char: " " }, { char: "వ్యవహారిక" }, { char: " " }, { char: "చాన్ద్ర" }, { char: " " }, { char: "మానేన.....సంవత్సరే" }, { char: "....." }
          ],
          [
            { char: ".....ఆయనే" }, { char: "....." }, { char: "........ఋతౌ" }, { char: "....." }, { char: ".......మాసే" }, { char: "....." }, { char: ".........పక్షే" }, { char: "..." }
          ],
          [
            { char: "తిధౌ" }, { char: "...." }, { char: "వాసరే" }, { char: " " }, { char: "శుభ" }, { char: " " }, { char: "నక్షత్రే" }, { char: " " }, { char: "శుభ" }, { char: " " }, { char: "యోగే" }, { char: " " }, { char: "శుభకరణే" }
          ],
          [
            { char: "ఏవంగుణ" }, { char: " " }, { char: "విషేషణ" }, { char: " " }, { char: "విశిష్ఠాయాం" }, { char: " " }, { char: "శుభతిధౌ" }
          ],
          [
            { char: "శ్రీమాన్" }, { char: " " }, { char: "గోత్రస్య" }, { char: "........." }
          ],
          [
            { char: "నామధేయస్య" }, { char: " " }, { char: "ధర్మ" }, { char: " " }, { char: "పత్నీ" }, { char: " " }, { char: "సమేతస్య" }
          ],
          [
            { char: "శ్రీమతః" }, { char: " " }, { char: "....గోత్రః...." }, { char: " " }, { char: "నామధేయః" }, { char: " " }, { char: "ధర్మ" }, { char: " " }, { char: "పత్నీ" }, { char: " " }, { char: "సమేతః" }
          ],
          [
            { char: "మమ" }, { char: " " }, { char: "ఉపాత్" }, { char: " " }, { char: "సమస్త" }, { char: " " }, { char: "దురితక్షయ" }, { char: " " }, { char: "ద్వారా" }
          ],
          [
            { char: "తత్సତ్పరమేశ్వర" }, { char: " " }, { char: "ముద్దిశ్య" }, { char: " " }, { char: "తత్సత్పరమేశ్వప్రీత్యర్ధం" }
          ],
          [
            { char: "ప్రాతఃసంధ్యా" }, { char: "/" }, { char: "మాధ్యాహ్నిక" }, { char: " " }, { char: "సంధ్యా" }, { char: "/" }, { char: "సాయంసంధ్యా" },
            { char: " " }, { char: "ఉపాసిష్యే" }
          ],
          [
            { char: "భస్మప్రార్థన :-" }
          ],
          [
            { char: "భస్మజ్యోతి" }, { char: " " }, { char: "స్వరూపాయ" }, { char: " " }, { char: "శివాయ" }, { char: " " }, { char: "పరమాత్మనే।" }
          ],
          [
            { char: "షట్రింశ" }, { char: " " }, { char: "త్తత్వరూపాయ" }, { char: " " }, { char: "నమశ్శాంతాయ" }, { char: " " }, { char: "తేజసే" }, { char: " " }, { char: "పునాతీదం" }
          ],
          [
            { char: "జగత్సర్వం" }, { char: " " }, { char: "త్రిపుండ్రాత్మ" }, { char: " " }, { char: "సదాశివం।" }
          ],
          [
            { char: "ఐశ్వర్యప్రాప్తి" }, { char: " " }, { char: "రూపాయ" }, { char: " " }, { char: "తస్మైశ్రీ" }, { char: " " }, { char: "భస్మనే" }, { char: " " }, { char: "నమఃః" }
          ],
          [
            { char: "భూతిర్భూతికరీ" }, { char: " " }, { char: "పవిత్రజననీ" }, { char: " " }, { char: "పాపౌఘ" }, { char: " " }, { char: "విధ్వంసినీ।" }
          ],
          [
            { char: "సర్వోపద్రవ" }, { char: " " }, { char: "నాశినీ" }, { char: " " }, { char: "ప్రియకరీ" }, { char: " " }, { char: "సర్వార్థ" }, { char: " " }, { char: "సంపత్కరీ॥" }
          ],
          [
            { char: "భూతప్రేత" }, { char: " " }, { char: "పిశాచ" }, { char: " " }, { char: "రాక్షసగణారిష్టోప" }, { char: " " }, { char: "సంహారిణీı" }
          ],
          [
            { char: "తేజోరాజ్య" }, { char: " " }, { char: "విభూతి" }, { char: " " }, { char: "మోక్షణకరీ" }, { char: " " }, { char: "భూతిస్సదా" }, { char: " " }, { char: "ధార్యతాం॥" }
          ],
          [
            { char: "త్ర్యంబక!" }, { char: " " }, { char: "మహాదేవ!" }, { char: " " }, { char: "త్రాహిమాం" }, { char: " " }, { char: "శరణాగతం!" }
          ],
          [
            { char: "జన్మమృత్యు" }, { char: " " }, { char: "జరారోగైః" }, { char: " " }, { char: "పీడితం" }, { char: " " }, { char: "కర్మబంధనైః।" }
          ],
          [
            { char: "తావక" }, { char: " " }, { char: "స్వర్గతప్రాణ" }, { char: " " }, { char: "స్వచ్చిత్తో" }, { char: " " }, { char: "హం" }, { char: " " }, { char: "సదామృడ।" }
          ],
          [
            { char: "ఇతివిజ్ఞాప్య" }, { char: " " }, { char: "దేవేశం" }, { char: " " }, { char: "జపేన్మంత్రం" }, { char: " " }, { char: "త్రియంబకం॥" }
          ],
         
        ],
      },
      
    ],
  },
  
Bhasma: {
    title: 'భస్మధారణ మంత్రం',
    description: 'విభూతి ధారణ చేయుటకు సంబంధించిన మంత్రములు, సంకల్పం మరియు ప్రార్థనలు.',
    instructions: [
      {
        mantra: [
          // భస్మధారణ మంత్రం: ఓం త్ర్యంబకం యజామహే సుగంధిం పుష్టివర్ధనం॥ ఉర్వారుకమివ బంధనాన్మృత్యోర్ముక్షీయ మామృతాత్॥
          [
            { char: "ఓం" }, // Om
            { char: " " },
            { char: "త్ర్యం", pitch: "high" }, // trya(m)
      
            { char: "బ" },
            { char: "కం" },
            { char: " " },
            { char: "య" },
            { char: "జా" },
            { char: "మ" },
            { char: "హే" },
          ],
          [
            { char: "సు" },
            { char: "గం",pitch:"low" },
            { char: "ధిం" },
            { char: " " },
            { char: "పు",pitch:"high" },
            { char: "ష్టి" },
            { char: "వి" },
            { char: "ర్ధ",pitch:"high" },
            { char: "నం" },
            { char: "॥" },
          ],
          [
            { char: "ఉ" ,pitch:"low" },
            { char: "ర్వా",pitch:"low" },
            { char: "రు" ,pitch:"low"},
            { char: "క" },
            { char: "మి",pitch:"high" },
            { char: "వ",pitch:"low" },
            { char: " " },
            { char: "బం" },
            { char: "ధ",pitch:"high" },
            { char: "నా" },
            { char: "న్మృ" ,pitch:"low"},
            { char: "మృ" },
            { char: "త్యో" },
            { char: "ర్ము",pitch:"high" },
            { char: "క్షీ" },
            { char: "య",pitch:"low" },
            { char: " " },
            { char: "మా" },
            { char: "మృ" },
            { char: "తా",pitch:"high" },
            { char: "త్" },
            { char: "॥" },
          ],
        ],
      },
 
    ],
  },


  ApavitrahPavitra : {
     title: 'ప్రార్థన',
    description: 'ప్రార్థన.',

  instructions: [
    {
      mantra: [
        [ { char: "అపవిత్రః" }, { char: "పవిత్రోవా" }, { char: "సర్వావస్థాం" }, { char: "గతోపివా" } ],
        [ { char: "యస్స్మరేత్పుణ్డరీకాక్షం" }, { char: "సబాహ్యాభ్యన్తర" }, { char: "శ్శుచిః" } ],
        [ { char: "గోవిన్దేతి" }, { char: "సదాస్నానం।" } ],
        [ { char: "గోవిన్దేతి" }, { char: "సదా" }, { char: "జపం" } ],
        [ { char: "గోవిన్దేతి" }, { char: "సదా" }, { char: "ధ్యానం।" } ],
        [ { char: "సదా" }, { char: "గోవిన్ద" }, { char: "కీర్తనమ్॥" } ],
        [ { char: "శ్రీ" }, { char: "పుండరీకాక్ష" }, { char: "పుండరీకాక్ష" }, { char: "పుండరీకాక్ష" } ],
      ],
    },
  ],
},PranavyaMantram: {
  title: ' మంత్రం',
  description: 'మంత్రం ',
  instructions: [
    {
      mantra: [
        [ { char: "ఓం" }, { char: "పృధ్విత్యస్య" }, { char: "మేరుపృష్ఠ" }, { char: "ఋషిః।" } ],
        [ { char: "కూర్మో" }, { char: "దేవతా।" } ],
        [ { char: "సుతలం" }, { char: " ఛందః।" } ],
        [ { char: "ఆసనే" }, { char: "వినియోగః" } ],
        [ { char: "ఓం" }, { char: "పృధ్వీత్వయా" }, { char: "ధృతాలోకా" }, { char: "దేవిత్వం" }, { char: "విష్ణునాధృతా।" } ],
        [ { char: "త్వం" }, { char: "చ" }, { char: "ధారయ" }, { char: "మాం" }, { char: "దేవి" }, { char: "పవిత్రం" }, { char: "కురుచాసనమ్।" } ],
        [ { char: "ప్రణవస్య" }, { char: "పరబ్రహ్మ" }, { char: "ఋషిః" }, { char: "పరమాత్మా" }, { char: "దేవతా।" } ],
        [ { char: "దైవీ" }, { char: "గాయత్రీ" }, { char: "ఛందః|" } ],
        [ { char: "సప్తానాం" }, { char: "వ్యాహృతీనాం" }, { char: "ప్రజాపతి" }, { char: "ఋషిః," } ],
        [ { char: "అగ్ని" }, { char: "వాయు" }, { char: "సూర్య" }, { char: "బృహస్పతి" }, { char: "వరుణేన్ద్ర" } ],
        [ { char: "విశ్వేదేవా" }, { char: "దేవతాః।" } ],
        [ { char: "గాయత్ర్యుష్టిగనుష్టు" }, { char: "బృహతీ" }, { char: "పంక్తీ" }, { char: "త్రిష్టుబ్జగత్యశ్ఛన్దాంశి।" } ],
        [ { char: "తత్సవితురిత్యస్య" }, { char: "విశ్వామిత్ర" }, { char: "ఋషిః।" } ],
        [ { char: "సవితా" }, { char: "దేవతా।" } ],
        [ { char: "గాయత్రీ" }, { char: "ఛన్దః।" } ],
        [ { char: "శిరోమన్తస్య" }, { char: "ప్రజాపతిఋషిః।" } ],
        [ { char: "బ్రహ్మాగ్ని" }, { char: "వాయు" }, { char: "సూర్యా" }, { char: "దేవతాః।" } ],
        [ { char: "యజుశ్ఛన్దః" }, { char: "సర్వేషాం" }, { char: "ప్రాణాయామే" }, { char: "వినియోగః॥" } ],
      ],
    },
  ],
},

pranavyaMantram1: {
  title: ' మంత్రం',
  description: 'మంత్రం',
  instructions: [
    {
      mantra: [
        [ // Line 1
          { char: "ఓం" },
          { char: "భూః" },
          { char: "ఓం" },
          { char: "భువః" },
          { char: "ఓగ్ం" },
          { char: "సువః" },
          { char: "ఓం" },
          { char: "మహః" },
          { char: "ఓం" },
          { char: "జనః|" }
        ],
        [ // Line 2
          { char: "ఓం" },
          { char: "తపః|" },
          { char: "ఓగ్స్" },
          { char: "సత్యం।" }
        ],
        [ // Line 3
          { char: "ఓం" },
          { char: "త్స", pitch: "high" },
          { char: "వితు" },
          { char: "ర్వరే", pitch: "high" },
          { char: "ణ్యం।" }
        ],
        [ // Line 4
          { char: "ర్భగో", pitch: "high" },
          { char: "దే", pitch: "low" },
          { char: "వస్య" },
          { char: "ధీమహి," }
        ],
        [ // Line 5
          { char: "ధీయో", pitch: "low" },
          { char: "యో", pitch: "low" },
          { char: "ప్రచోదయాత్।" }
        ],
        [ // Line 6
          { char: "ఓం" },
          { char: "ఆపోజ్యోతి" },
          { char: "రసోమృతం" }
        ],
        [ // Line 7
          { char: "బ్రహ్మ" },
          { char: "భూర్భువస్స్వరోం।" }
        ],
      ],
    },
  ],
},
marjanamuMantram: {
  title: 'త్రికాలములందును మార్జనము',
  description: 'మార్జన విధానం మరియు మంత్రం.',
  instructions: [
    {
      mantra: [
        [
          { char: "ఆపోహిష్టేతి" },
          { char: "తిసృణాం।" },
          { char: "సింధుద్వీప" },
          { char: "ఋషిః|" },
          { char: "ఆపో" },
          { char: "దేవతాః" },
          { char: "గాయత్రీ" },
          { char: "ఛందః।" },
          { char: "మార్జనే" },
          { char: "వినియోగః।" }
        ],
        [
          { char: "ఓం" },
          { char: "ఆపోహిష్టా" , pitch: "low" },
          { char: "మయోభువస్తాన" },
          { char: "ఊర్జే" , pitch: "low" },
          { char: "దధాతనఁ" },
          { char: "మహేరణాయ" , pitch: "high" },
          { char: "చక్షసే।" }
        ],
        [
          { char: "యో" , pitch: "low" },
          { char: "వశ్శివ" , pitch: "high" },
          { char: "తమోరస" },
          { char: "స్తస్యభాజయతేహనఃః", pitch: "high" }
        ],
        [
          { char: "ఉశతీరీవ" },
          { char: "మాతరః॥" , pitch: "low" }
        ],
        [
          { char: "తస్మా" , pitch: "low" },
          { char: "అరంగ" },
          { char: "మామవోయస్య" , pitch: "low" },
          { char: "క్షయాయ" , pitch: "high" },
          { char: "జిన్వధః" },
          { char: "ఆపో" , pitch: "high" },
          { char: "జ" , pitch: "low" },
          { char: "న" , pitch: "low" },
          { char: "యథాచనః。" }
        ],
      ],
    },
  ],
},

pratahKalam: {
  title: 'ప్రాతః కాలము',
  description: 'ప్రాతః కాల మంత్రం .',
  instructions: [
    {
      mantra: [
        [
          { char: "సూర్యస్యేతి" },
          { char: "మంత్రస్య" },
          { char: "|" },
          { char: "యాజ్ఞవల్క్య" },
          { char: "ఉపనిషత్" },
          { char: "ఋషిః।" },
        ],
        [
          { char: "సూర్యోదేవతా" },
          { char: "అనుష్టుప్ఛందః" },
          { char: "ఉదకప్రాశనే" },
          { char: "వినియోగః" },
          { char: "|" },
        ],
        [
          { char: "ఓం" },
          { char: "సూర్యశ్చ" },
          { char: "మామన్యుశ్చమన్యు" },
          { char: "పత" },
          { char: "యశ్చ" },
          { char: "మన్యుకృతేభ్యః" },
          { char: "పాపేభ్యో" },
          { char: "రక్షన్తాం" },
        ],
        [
          { char: "యద్రాత్ర్యా" },
          { char: "పాపమకార్షం" },
          { char: "మనసా" },
          { char: "వాచా" },
          { char: "హస్తాభ్యాంపద్భ్యా" },
          { char: "ముదరేణ" },
          { char: "శిశ్నా" },
          { char: "రాత్రిస్తద" },
          { char: "వలంపతు।" },
        ],
        [
          { char: "యత్కించ" },
          { char: "దురితంమయి" },
          { char: "ఇదమహం" },
          { char: "మామమృత" },
          { char: "యోగ్నౌ।" },
        ],
        [
          { char: "సూర్యో" },
          { char: "జ్యోతిషి" },
          { char: "జుహేఉమి" },
          { char: "స్వాహా॥" },
        ],
      ],
    },
  ],
},

madhyahnamu: {
  title: 'మధ్యాహ్నము',
  description: 'ఆపః పునంత్వితి .',
  instructions: [
    {
      mantra: [
        [
          { char: "ఆపః" },
          { char: "పునంత్వితి" },
          { char: "మంత్రస్య" },
          { char: "నారాయణ" },
          { char: "ఋషిః॥" },
        ],
        [
          { char: "ఆపోదేవతా।" },
          { char: "గాయత్రీ" },
          { char: "ఛందః।" },
          { char: "ఉదకప్రాశనే" },
          { char: "వినియోగః" },
        ],
        [
          { char: "ఓం" },
          { char: "ఆపః" },
          { char: "పునంతు" },
          { char: "పృధ్వీం" },
          { char: "పృథ్వీపూతా" },
          { char: "పునాతుమామ్" },
        ],
        [
          { char: "పునంతు" },
          { char: "బ్రహ్మణ" },
          { char: "స్పతిర్" },
          { char: "బహ్మ" },
          { char: "పూతా" },
          { char: "పునాతుమామ్।" },
        ],
        [
          { char: "యదుచ్చిష్టమ" },
          { char: "భోజ్యంచ" },
          { char: "యద్వాదుశ్చరితం" },
          { char: "మమ" },
          { char: "॥" },
        ],
        [
          { char: "సర్వంపునంతు" },
          { char: "మామాపో" },
          { char: "సతాం" },
          { char: "చ" },
          { char: "ప్రతిగ్రహగ్" },
          { char: "స్వాహా॥" },
        ],
      ],
    },
  ],
},
sayankalamu: {
  title: 'సాయంకాలము',
  description: 'సాయంకాల .',
  instructions: [
    {
      mantra: [
        [
          { char: "అగ్నిశ్చేతి" },
          { char: "మంత్రస్య" },
          { char: "యాజ్ఞ" },
          { char: " వల్క్య" },
          { char: "ఉపనిషదృష్టిః" },
          { char: "అగ్నిర్దేవతా।" }
        ],
        [
          { char: "అనుష్టు" },
          { char: "ప్ఛందః|" },
          { char: "ఉదకప్రాశనే" },
          { char: "వినియోగః।" }
        ],
        [
          { char: "ఓం" },
          { char: "అగ్నిశ్చ" },
          { char: "మామన్యుశ్చ" },
          { char: "మన్యు" },
          { char: "పతయశ్చ" },
          { char: "మన్యు" },
          { char: "కృతేభ్యః" },
          { char: "పాపేభ్యో" },
          { char: "రక్షనాం" }
        ],
        [
          { char: "యదహ్నా" },
          { char: "పాపమకార్షం" },
          { char: "మనసావాచా" },
          { char: "హస్తాభ్యాం" },
          { char: "పద్భ్యాముదరేణ" },
          { char: "శిశ్నా" }
        ],
        [
          { char: "అహస్తదవలుమ్పతు" },
          { char: "యత్కించ" },
          { char: "దురితంమయి" },
          { char: "ఇదమహం" },
          { char: "మామమృత" },
          { char: "యోగ్నౌ" }
        ],
        [
          { char: "సత్యేజ్యోతిషి" },
          { char: "జుహేఉమి" },
          { char: "స్వాహా!" }
        ],
      ],
    },
  ],
},


  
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

