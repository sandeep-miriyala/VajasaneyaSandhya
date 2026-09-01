export interface RishiItem {
  id: string;
  rishiTelugu: string;
  rishiEnglish: string;
  mantraOpening: string;
  ritualTitle: string;
  purpose: string;
  category: 'pratah' | 'madhyahna' | 'sayam' | 'general';
}

export const RISHIS_LIST: RishiItem[] = [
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
  {
    id: "meruprishta",
    rishiTelugu: "మేరుపృష్ఠ ఋషి",
    rishiEnglish: "Meruprishta Rishi",
    mantraOpening: "పృథ్వీత్యస్య",
    ritualTitle: "భూమి ప్రార్థనము",
    purpose: "ఆసనే వినియోగః",
    category: "general"
  },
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
  {
    id: "prajapati",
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
  {
    id: "parameshthi-prajapati",
    rishiTelugu: "పరమేష్ఠీ ప్రజాపతి",
    rishiEnglish: "Parameshthi Prajapati",
    mantraOpening: "మహావ్యాహృతీనాం",
    ritualTitle: "అర్ఘ్యప్రదానము / ధ్యానమ్",
    purpose: "అర్ఘ్యప్రదానే / జపే వినియోగః",
    category: "general"
  },
  {
    id: "vishwamitra",
    rishiTelugu: "విశ్వామిత్ర ఋషి",
    rishiEnglish: "Vishwamitra Rishi",
    mantraOpening: "తత్సవితురిత్యస్య / మిత్రస్యేత్యాది",
    ritualTitle: "అర్ఘ్యప్రదానము / సూర్యోపస్థానము",
    purpose: "అర్ఘ్యప్రదానే / సూర్యోపస్థానే / జపే వినియోగః",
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
  {
    id: "praskanwa",
    rishiTelugu: "ప్రస్కణ్వ ఋషి",
    rishiEnglish: "Praskanwa Rishi",
    mantraOpening: "ఉదుత్యమ్",
    ritualTitle: "సూర్యోపస్థానము (మాధ్యాహ్నికమ్)",
    purpose: "సూర్యోపస్థానే వినియోగః",
    category: "madhyahna"
  },
  {
    id: "kutsa",
    rishiTelugu: "కుత్స ఆఙ్గీరసః ఋషి",
    rishiEnglish: "Kutsa Angirasa Rishi",
    mantraOpening: "చిత్రం దేవానామ్",
    ritualTitle: "సూర్యోపస్థానము (మాధ్యాహ్నికమ్)",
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