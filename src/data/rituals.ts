// src/data/rituals.ts

// మంత్రం మరియు దాని చర్య కోసం టైప్‌ను నిర్వచించండి
export type AchamanamInstruction = {
  mantra: string;
  action?: string;
  audioUrl?: string;
  recitation?: string;
  explanation?: string;
};

// ప్రాథమిక శ్లోకాల కోసం టైప్‌ను నిర్వచించండి
export type PreliminaryVerse = {
  verse: string;
  recitation?: string;
  action?: string; // This property is needed for the 'japaNivedanam' section
};

// మొత్తం ఆచార డేటా కోసం టైప్‌ను నిర్వచించండి
export type RitualData = {
  title: string;
  description?: string;
  preliminaryVerses?: PreliminaryVerse[];
  videoUrl?: string;
  explanation?: string;
  instructions: AchamanamInstruction[];
  imageUrl?: string;
};

// అన్ని ఆచారాలను కలిగి ఉన్న ప్రధాన డేటా ఆబ్జెక్ట్
export const rituals: { [key: string]: RitualData } = {
  yagnavalkyaPrarthana: {
    title: 'యాజ్ఞవల్క్య ప్రార్థన',
    description: 'ప్రాచీన వేదసారం గల యాజ్ఞవల్క్యుని ప్రార్థన, ఆధ్యాత్మిక చింతనకు ఆహ్వానం.',
    preliminaryVerses: [
      {
        verse: 'ఓం  వందేఽహం మంగళాత్మానం భాస్వంతం వేద విగ్రహమ్ | యజ్ఞవల్క్యం మునిశ్రేష్ఠం జిష్ణుం హరిహర ప్రభుమ్ ||',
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
      },
    ],
  }
  
};