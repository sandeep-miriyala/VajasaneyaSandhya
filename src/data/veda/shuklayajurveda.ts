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
srishivarakshastotram: {
  title: "శ్రీ శివ రక్షా స్తోత్రం",
  description: "శ్రీ శివ రక్షా స్తోత్రం ",
  instructions: [
    {
      subheading: "శ్రీ శివ రక్షా స్తోత్రం",
      mantra: [
        [
          {
        
            char: "అస్య శ్రీ శివరక్షాస్తోత్రమంత్రస్య యాజ్ఞవల్క్య ఋషిః | శ్రీ సదాశివో దేవతా | అనుష్టుప్ ఛందః | శ్రీ సదాశివప్రీత్యర్థం శివరక్షాస్తోత్రజపే వినియోగః ||"
          }
        ],

        [
          { char: "చరితం దేవదేవస్య మహాదేవస్య పావనమ్ | అపారం పరమోదారం చతుర్వర్గస్య సాధనమ్ || " }
        ],

        [
          { char: "గౌరీవినాయకోపేతం పంచవక్త్రం త్రినేత్రకమ్ | శివం ధ్యాత్వా దశభుజం శివరక్షాం పఠేన్నరః ||" }
        ],

        [
          { char: "గంగాధరః శిరః పాతు ఫాలమర్ధేందుశేఖరః | నయనే మదనధ్వంసీ కర్ణా సర్పవిభూషణః ||" }
        ],

        [
          { char: "ఘ్రాణం పాతు పురారాతిః ముఖం పాతు జగత్పతిః | జిహ్వాం వాగీశ్వరః పాతు కంధరాం శితికంధరః ||" }
        ],

        [
          { char: "శ్రీకంఠః పాతు మే కంఠం స్కంధౌ విశ్వధురంధరః | భుజౌ భూభారసంహర్తా కరౌ పాతు పినాకధృక్ ||" }
        ],

        [
          { char: "హృదయం శంకరః పాతు జఠరం గిరిజాపతిః | నాభిం మృత్యుంజయః పాతు కటిం వ్యాఘ్రాజినాంబరః ||" }
        ],

        [
          { char: "సక్తినీ పాతు దీనార్తశరణాగతవత్సలః | ఊరూ మహేశ్వరః పాతు జానునీ జగదీశ్వరః ||" }
        ],

        [
          { char: "జంఘే పాతు జగత్కర్తా గుల్ఫౌ పాతు గణాధిపః | చరణా కరుణాసింధుః సర్వాంగాని సదాశివః ||" }
        ],

        [
          { char: "ఏతాం శివబలోపేతాం రక్షాం యః సుకృతీ పఠేత్ | స భుక్త్వా సకలాన్ కామాన్ శివసాయుజ్యమాప్నుయాత్ || " }
        ],

        [
          { char: "గ్రహభూతపిశాచాద్యాః త్రైలోక్యే విచరంతి యే | దూరాదాశు పలాయంతే శివనామాభిరక్షణాత్ ||" }
        ],

        [
          { char: "అభయంకరనామేదం కవచం పార్వతీపతేః | భక్త్యా బిభర్తి యః కంఠే తస్య వశ్యం జగత్ప్రయమ్ || " }
        ],

        [
          { char: "ఇమాం నారాయణః స్వప్నే శివరక్షాం యథాఒదిశత్ | ప్రాతరుత్థాయ యోగీంద్రో యాజ్ఞవల్క్యః తథాఒలిఖత్ ||" }
        ],

        [
          { char: "ఇతి శ్రీయాజ్ఞవల్క్యప్రోక్తం శివరక్షాస్తోత్రమ్ ||" }
        ]
      ]
    }
  ]
}

};

