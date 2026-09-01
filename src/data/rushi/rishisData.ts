export interface RishiItem {
  id: string;
  rishiTelugu: string;
  rishiEnglish: string;
  mantraOpening: string;
  ritualTitle: string;
  purpose: string;
  category: 'pratah' | 'madhyahna' | 'sayam' | 'general';
}

// RECHECKED against the actual ritualsMantras.ts source and ARRANGED
// to follow the real sandhyavandanam sequence (matching that file's
// own ritual key order) instead of the previous ad-hoc ordering.
//
// 5 real gaps found and filled -- see the "ADDED" comments below.
// Every addition is backed by an exact quote from the source file,
// not guessed. Everything else here was already correct.

export const RISHIS_LIST: RishiItem[] = [
  // -- యాజ్ఞవల్క్య ప్రార్థన --
  // NOTE: unlike every other entry, I could not independently confirm
  // these two against an explicit "ఋషిః" vinियोगam line in the source
  // (this ritual is a prayer TO Yajnavalkya, not a viniyogam-attributed
  // mantra) -- kept as-is from the original data, just not verified
  // the same way the rest of this list was.
  {
    id: "yajnavalkya",
    rishiTelugu: "యాజ్ఞవల్క్య",
    rishiEnglish: "Yajnavalkya",
    mantraOpening: "యాజ్ఞవల్క్య ప్రార్థన",
    ritualTitle: "యాజ్ఞవల్క్య ప్రార్థన",
    purpose: "గురు వందనము / ప్రార్థన",
    category: "general"
  },
  {
    id: "kanva",
    rishiTelugu: "కణ్వ ఋషి",
    rishiEnglish: "Kanva Rishi",
    mantraOpening: "యాజ్ఞవల్క్య ప్రార్థన",
    ritualTitle: "యాజ్ఞవల్క్య ప్రార్థన",
    purpose: "గురు వందనము / ప్రార్థన",
    category: "general"
  },

  // -- భూమి ప్రార్థనము --
  {
    id: "meruprishta",
    rishiTelugu: "మేరుపృష్ఠ ఋషి",
    rishiEnglish: "Meruprishta Rishi",
    mantraOpening: "పృథ్వీత్యస్య",
    ritualTitle: "భూమి ప్రార్థనము",
    purpose: "ఆసనే వినియోగః",
    category: "general"
  },

  // -- మార్జనము / మంత్రాచమనము --
  {
    id: "sindhudweepa",
    rishiTelugu: "సింధు ద్వీప ఋషి",
    rishiEnglish: "Sindhu Dweepa Rishi",
    mantraOpening: "ఆపోహిష్టేతి తిసృణాం",
    ritualTitle: "మార్జనము",
    purpose: "మార్జనే వినియోగః",
    category: "general"
  },
  {
    id: "narayana-pratah",
    rishiTelugu: "నారాయణ ఋషి",
    rishiEnglish: "Narayana Rishi",
    mantraOpening: "సూర్యశ్చేతి",
    ritualTitle: "మంత్రాచమనము (ప్రాతఃకాలము)",
    purpose: "ఉదకప్రాశనే వినియోగః",
    category: "pratah"
  },
  {
    id: "narayana-madhyahna",
    rishiTelugu: "నారాయణ ఋషి",
    rishiEnglish: "Narayana Rishi",
    mantraOpening: "ఆపః పునంత్వితి",
    ritualTitle: "మంత్రాచమనము (మధ్యాహ్నకాలము)",
    purpose: "ఉదకప్రాశనే వినియోగః",
    category: "madhyahna"
  },
  {
    id: "narayana-sayam",
    rishiTelugu: "నారాయణ ఋషి",
    rishiEnglish: "Narayana Rishi",
    mantraOpening: "అగ్నిశ్చేతి",
    ritualTitle: "మంత్రాచమనము (సాయంకాలము)",
    purpose: "ఉదకప్రాశనే వినియోగః",
    category: "sayam"
  },

  // -- శత్రుక్షయార్థ / అఘమర్షణము --
  {
    id: "prajapati-sumitriyana",
    rishiTelugu: "ప్రజాపతి ఋషి",
    rishiEnglish: "Prajapati Rishi",
    mantraOpening: "సుమిత్ర్యాన ద్రుపదాదివ",
    ritualTitle: "శత్రుక్షయార్థ",
    purpose: "శత్రుక్షయార్థే, అఘమర్షణే వినియోగః",
    category: "general"
  },
  {
    id: "kokilarajaputra",
    rishiTelugu: "కోకిలరాజపుత్ర ఋషి",
    rishiEnglish: "Kokilarajaputra Rishi",
    mantraOpening: "సుమిత్ర్యాన ద్రుపదాదివ",
    ritualTitle: "శత్రుక్షయార్థ",
    purpose: "శత్రుక్షయార్థే, అఘమర్షణే వినియోగః",
    category: "general"
  },
  {
    id: "uchakshya",
    rishiTelugu: "ఉచక్ష్య ఋషి",
    rishiEnglish: "Uchakshya Rishi",
    mantraOpening: "ఇదమాప",
    ritualTitle: "శత్రుక్షయార్థ (పాపక్షయార్థ మార్జనమ్)",
    purpose: "దురితక్షయార్థ మార్జనే వినియోగః",
    category: "general"
  },

  // -- సంధ్యా తర్పణమ్ --
  {
    id: "vyasa-pratah",
    rishiTelugu: "వ్యాస ఋషి",
    rishiEnglish: "Vyasa Rishi",
    mantraOpening: "గాయత్ర్యా",
    ritualTitle: "సంధ్యా తర్పణమ్ (ప్రాతఃకాలము)",
    purpose: "ప్రాతః సంధ్యా తర్పణే వినియోగః",
    category: "pratah"
  },
  {
    id: "kashyapa",
    rishiTelugu: "కశ్యప ఋషి",
    rishiEnglish: "Kashyapa Rishi",
    mantraOpening: "సావిత్ర్యాః",
    ritualTitle: "సంధ్యా తర్పణమ్ (మధ్యాహ్నకాలము)",
    purpose: "మాధ్యాహ్నిక సంధ్యా తర్పణే వినియోగః",
    category: "madhyahna"
  },
  {
    id: "vashistha",
    rishiTelugu: "వశిష్ఠ ఋషి",
    rishiEnglish: "Vashistha Rishi",
    mantraOpening: "సరస్వత్యా",
    ritualTitle: "సంధ్యా తర్పణమ్ (సాయంత్రకాలము)",
    purpose: "సాయం సంధ్యా తర్పణే వినియోగః",
    category: "sayam"
  },

  // -- అర్ఘ్యప్రదానము --
  {
    id: "parameshthi-prajapati",
    rishiTelugu: "పరమేష్ఠీ ప్రజాపతి",
    rishiEnglish: "Parameshthi Prajapati",
    mantraOpening: "మహావ్యాహృతీనాం",
    ritualTitle: "అర్ఘ్యప్రదానము",
    purpose: "అర్ఘ్యప్రదానే వినియోగః",
    category: "general"
  },
  {
    id: "vishwamitra-arghya",
    rishiTelugu: "విశ్వామిత్ర ఋషి",
    rishiEnglish: "Vishwamitra Rishi",
    mantraOpening: "తత్సవితురిత్యస్య",
    ritualTitle: "అర్ఘ్యప్రదానము",
    purpose: "అర్ఘ్యప్రదానే వినియోగః",
    category: "general"
  },
  {
    id: "gautama",
    rishiTelugu: "గౌతమ ఋషి",
    rishiEnglish: "Gautama Rishi",
    mantraOpening: "ఉదప్తస్త",
    ritualTitle: "అర్ఘ్యప్రదానము (ప్రాతఃకాల ప్రాయశ్చిత్తార్ఘ్యం)",
    purpose: "ప్రాయశ్చిత్తార్ఘ్య ప్రదానే వినియోగః",
    category: "pratah"
  },
  {
    id: "hiranyastupa",
    rishiTelugu: "హిరణ్యస్తూప ఋషి",
    rishiEnglish: "Hiranyastupa Rishi",
    mantraOpening: "ఆకృష్ణేన",
    ritualTitle: "అర్ఘ్యప్రదానము (మధ్యాహ్నకాల ప్రాయశ్చిత్తార్ఘ్యం)",
    purpose: "ప్రాయశ్చిత్తార్ఘ్య ప్రదానే వినియోగః",
    category: "madhyahna"
  },
  {
    id: "kashipa-bharadwaja",
    rishiTelugu: "కశిపా భరద్వాజ దుహితా ఋషి",
    rishiEnglish: "Kashipa Bharadwaja Duhita Rishi",
    mantraOpening: "ఆరాత్రి",
    ritualTitle: "అర్ఘ్యప్రదానము (సాయంత్రకాల ప్రాయశ్చిత్తార్ఘ్యం)",
    purpose: "ప్రాయశ్చిత్తార్ఘ్య ప్రదానే వినియోగః",
    category: "sayam"
  },

  // -- సూర్యోపస్థానము --
  {
    id: "praskanwa-udutyam",
    rishiTelugu: "ప్రస్కణ్వ ఋషి",
    rishiEnglish: "Praskanwa Rishi",
    mantraOpening: "ఉదుత్యమ్",
    ritualTitle: "సూర్యోపస్థానము",
    purpose: "సూర్యోపస్థానే వినియోగః",
    category: "general"
  },
  {
    id: "kutsa",
    rishiTelugu: "కుత్స ఆఙ్గీరసః ఋషి",
    rishiEnglish: "Kutsa Angirasa Rishi",
    mantraOpening: "చిత్రం దేవానామ్",
    ritualTitle: "సూర్యోపస్థానము",
    purpose: "సూర్యోపస్థానే వినియోగః",
    category: "general"
  },
  {
    id: "vishwamitra-suryopasthana",
    rishiTelugu: "విశ్వామిత్ర ఋషి",
    rishiEnglish: "Vishwamitra Rishi",
    mantraOpening: "మిత్రస్యేత్యాది చతుర్ణాం",
    ritualTitle: "సూర్యోపస్థానము (ప్రాతః కాలము)",
    purpose: "సూర్యోపస్థానే వినియోగః",
    category: "pratah"
  },
  {
    // ADDED -- confirmed at source line 1124: "ఉద్వయమాదిత్యస్స నంఓఓమ్
    // :- ప్రస్కణ్వఋషిః ... సూర్యోపస్థానే వినియోగః". This second
    // Praskanva citation (Suryopasthanam మధ్యాహ్న కాలము) was entirely
    // missing -- only his "ఉదుత్యమ్" citation existed before.
    id: "praskanwa-udvayam",
    rishiTelugu: "ప్రస్కణ్వ ఋషి",
    rishiEnglish: "Praskanwa Rishi",
    mantraOpening: "ఉద్వయమాదిత్యస్స",
    ritualTitle: "సూర్యోపస్థానము (మధ్యాహ్న కాలము)",
    purpose: "సూర్యోపస్థానే వినియోగః",
    category: "madhyahna"
  },
  {
    // ADDED -- confirmed at the same source line 1124, co-cited with
    // Praskanva: "తచ్చక్షురిత్యస్య సంఓఓమ్ :- దధ్యఙ్ఙాథర్వణఋషిః ...
    // సూర్యోపస్థానే వినియోగః". This rishi did not exist ANYWHERE in
    // the previous data at all.
    id: "dadhyancharvana",
    rishiTelugu: "దధ్యఙ్ఙాథర్వణ ఋషి",
    rishiEnglish: "Dadhyanch Atharvana Rishi",
    mantraOpening: "తచ్చక్షురిత్యస్య",
    ritualTitle: "సూర్యోపస్థానము (మధ్యాహ్న కాలము)",
    purpose: "సూర్యోపస్థానే వినియోగః",
    category: "madhyahna"
  },
  {
    id: "sunahshepa",
    rishiTelugu: "శునశ్శేప ఋషి",
    rishiEnglish: "Sunahshepa Rishi",
    mantraOpening: "ఇమం మే వరుణ / తత్త్వా యామి",
    ritualTitle: "సూర్యోపస్థానము (సాయంకాలము)",
    purpose: "సూర్యోపస్థానే వినియోగః",
    category: "sayam"
  },

  // -- గాయత్ర్యావాహనే --
  {
    // ADDED -- confirmed at source line 1324: "తేజోఽసీత్యస్య
    // మంత్రస్య, ప్రజాపతి ఋషిః ... గాయత్ర్యావాహనే వినియోగః". Distinct
    // citation from the "ప్రజాపతి" already listed for the
    // సుమిత్ర్యాన mantra -- same rishi name, different mantra/ritual,
    // so kept as its own entry with its own id rather than merged.
    id: "prajapati-gayatrivahana",
    rishiTelugu: "ప్రజాపతి ఋషి",
    rishiEnglish: "Prajapati Rishi",
    mantraOpening: "తేజోఽసి",
    ritualTitle: "గాయత్ర్యావాహనే",
    purpose: "గాయత్ర్యావాహనే వినియోగః",
    category: "general"
  },

  // -- త్రిః కాల గాయత్రీ ధ్యానమ్ --
  {
    id: "parabrahma",
    rishiTelugu: "పరబ్రహ్మ ఋషి",
    rishiEnglish: "Parabrahma Rishi",
    mantraOpening: "ప్రణవస్య",
    ritualTitle: "త్రిః కాల గాయత్రీ ధ్యానమ్",
    purpose: "సర్వేషాం జపే వినియోగః",
    category: "general"
  },
  {
    // ADDED -- confirmed at source line 1482: "గాయత్రీ, ఉష్టిక్,
    // అనుష్టుప్ ఛందాంసి ... గాయత్ర్యాః – విశ్వామిత్ర ఋషిః ...
    // సర్వేషాం జపే వినియోగః". Entirely missing before -- this is a
    // separate citation from his Arghyapradanam/Suryopasthana ones.
    id: "vishwamitra-trikaladhyanam",
    rishiTelugu: "విశ్వామిత్ర ఋషి",
    rishiEnglish: "Vishwamitra Rishi",
    mantraOpening: "గాయత్ర్యాః",
    ritualTitle: "త్రిః కాల గాయత్రీ ధ్యానమ్",
    purpose: "సర్వేషాం జపే వినియోగః",
    category: "general"
  },

  // -- గాయత్రీజప (the Gayatri Mahamantra itself) --
  {
    // ADDED -- confirmed at source line 1568: "అస్య శ్రీ గాయత్రీ
    // మహామంత్రస్య | విశ్వామిత్ర ఋషిః ... మమ జప ఉపసంహారణే వినియోగః".
    // This is arguably Vishwamitra's MOST significant citation in the
    // whole text -- he is traditionally THE rishi of the Gayatri
    // Mahamantra itself -- and it was entirely absent from the data.
    id: "vishwamitra-gayatrimahamantra",
    rishiTelugu: "విశ్వామిత్ర ఋషి",
    rishiEnglish: "Vishwamitra Rishi",
    mantraOpening: "అస్య శ్రీ గాయత్రీ మహామంత్రస్య",
    ritualTitle: "గాయత్రీజప",
    purpose: "మమ జప ఉపసంహారణే వినియోగః",
    category: "general"
  },

  // -- జప నివేదనము --
  {
    id: "manasaspata",
    rishiTelugu: "మనసస్పత ఋషి",
    rishiEnglish: "Manasaspata Rishi",
    mantraOpening: "దేవాగాతువిద",
    ritualTitle: "జప నివేదనము",
    purpose: "జపనివేదనే వినియోగః",
    category: "general"
  },
  {
    id: "vamadeva",
    rishiTelugu: "వామదేవ ఋషి",
    rishiEnglish: "Vamadeva Rishi",
    mantraOpening: "ఉత్తమేత్యస్య",
    ritualTitle: "జప నివేదనము (ఉద్వాసనము)",
    purpose: "ఉద్వాసనే వినియోగః",
    category: "general"
  }
];