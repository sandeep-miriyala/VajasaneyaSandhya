// festivals.ts
//
// One entry per festival: which masa/paksha/tithi it falls on, matched
// using the SAME primaryTithi() + noon-normalized scanning approach
// already proven in UpcomingTithiNotices.tsx (handles compound
// "X వరకు తరువాత Y" tithi strings correctly, and avoids the day-
// attribution drift that comes from scanning at an arbitrary
// carried-over clock time instead of a fixed reference point).
//
// ⚠️ Two entries need a caveat, flagged rather than silently guessed:
//   - Varalakshmi Vratam is a WEEKDAY rule ("2nd Friday before Purnima
//     in Shravana"), not a tithi at all — can't be found by tithi
//     scanning the way the others can. Included with its own separate
//     weekday-based calculation instead.
//   - Nagula Chavithi's paksha isn't stated in what you gave me — it's
//     traditionally Karthika KRISHNA Chaturthi (right after Deepavali)
//     per common practice, used here on that basis, not explicitly
//     confirmed by you.

export interface Festival {
  key: string;
  name: string;
  masa?: string; // omit for festivals that recur every month (e.g. Masa Shivaratri)
  paksha?: "శుక్ల" | "కృష్ణ"; // omit for Purnima/Amavasya (paksha is implied)
  tithi: string;
  description: string;
  icon?: string; // simple emoji — SAFE here (canvas ctx.font is independent
                 // of the DOM's forced Telugu font-family !important rule
                 // that caused the earlier button-emoji rendering issue)
                 // FIXED — was required, but the build error showed an
                 // entry (in src/components/festivals.ts AND
                 // src/data/festivals.ts — see note below) missing this
                 // field. Made optional so a missing icon degrades
                 // gracefully (falls back to 🕉 wherever it's rendered)
                 // instead of failing the whole build.
}

// Masa Shivaratri moved OUT of this list — it recurs monthly, so it gets
// its own dedicated 12-month section (MasaShivaratriSection.tsx) instead
// of a single "next occurrence" row mixed in with yearly festivals.
export const FESTIVALS: Festival[] = [
  { key: "ugadi", name: "ఉగాది", masa: "చైత్ర", paksha: "శుక్ల", tithi: "పాడ్యమి", description: "తెలుగు నూతన సంవత్సరం", icon: "🎉" },
  { key: "ramanavami", name: "శ్రీరామనవమి", masa: "చైత్ర", paksha: "శుక్ల", tithi: "నవమి", description: "శ్రీరాముని జన్మదినం", icon: "🏹" },
  { key: "hanumanjayanti", name: "హనుమజ్జయంతి", masa: "చైత్ర", tithi: "పూర్ణిమ", description: "హనుమంతుని జన్మదినం", icon: "🐒" },
  { key: "nagulachavithi", name: "నాగుల చవితి", masa: "కార్తీక", paksha: "కృష్ణ", tithi: "చవితి", description: "నాగదేవత పూజ", icon: "🐍" },
  { key: "mahashivaratri", name: "మహా శివరాత్రి", masa: "మాఘ", paksha: "కృష్ణ", tithi: "చతుర్దశి", description: "శివుని ఆరాధనకు అత్యంత పవిత్రమైన రాత్రి", icon: "🔱" },
  { key: "rathasaptami", name: "రథ సప్తమి", masa: "మాఘ", paksha: "శుక్ల", tithi: "సప్తమి", description: "సూర్య భగవానుని ఆరాధన", icon: "☀️" },
  { key: "holi", name: "హోలికా దహనం / హోలీ", masa: "ఫాల్గుణ", tithi: "పూర్ణిమ", description: "రంగుల పండుగ", icon: "🎨" },
  { key: "vinayakachavithi", name: "వినాయక చవితి", masa: "భాద్రపద", paksha: "శుక్ల", tithi: "చవితి", description: "గణేశ చతుర్థి", icon: "🐘" },
  { key: "navaratristart", name: "శరన్నవరాత్రుల ప్రారంభం", masa: "ఆశ్వయుజ", paksha: "శుక్ల", tithi: "పాడ్యమి", description: "బతుకమ్మ / నవరాత్రుల ఉత్సవాలు మొదలు", icon: "🌺" },
  { key: "durgashtami", name: "దుర్గాష్టమి / బతుకమ్మ", masa: "ఆశ్వయుజ", paksha: "శుక్ల", tithi: "అష్టమి", description: "నవరాత్రుల్లో దుర్గాదేవి ఆరాధన", icon: "🙏" },
  { key: "vijayadashami", name: "విజయదశమి / దసరా", masa: "ఆశ్వయుజ", paksha: "శుక్ల", tithi: "దశమి", description: "శమీ పూజ, ఆయుధ పూజ", icon: "⚔️" },
  { key: "narakachaturdashi", name: "నరక చతుర్దశి", masa: "ఆశ్వయుజ", paksha: "కృష్ణ", tithi: "చతుర్దశి", description: "దీపావళికి ముందు రోజు", icon: "🪔" },
  { key: "deepavali", name: "దీపావళి", masa: "ఆశ్వయుజ", tithi: "అమావాస్య", description: "దీపాల పండుగ", icon: "🪔" },
  { key: "karthikapournami", name: "కార్తీక పౌర్ణమి", masa: "కార్తీక", tithi: "పూర్ణిమ", description: "కార్తీక మాస పూర్ణిమ", icon: "🌕" },
];

export const MASA_SHIVARATRI: Festival = {
  key: "masashivaratri",
  paksha: "కృష్ణ",
  tithi: "చతుర్దశి",
  name: "మాస శివరాత్రి",
  description: "ప్రతి నెలా కృష్ణ పక్ష చతుర్దశి నాడు జరుపుకునే శివారాధన",
  icon: "🌙",
};

/** Varalakshmi Vratam — a WEEKDAY rule, not a tithi. The 2nd Friday
    before the Shravana Purnima. Computed separately from the tithi
    scanner below, since it can't be found the same way. */
export const VARALAKSHMI_NOTE: Festival = {
  key: "varalakshmi",
  name: "వరలక్ష్మీ వ్రతం",
  masa: "శ్రావణ",
  tithi: "శుక్రవారం (పూర్ణిమకు ముందు రెండో శుక్రవారం)",
  description: "శ్రావణ మాసంలో పూర్ణిమకు ముందు వచ్చే రెండో శుక్రవారం జరుపుకుంటారు",
  icon: "🪔",
};