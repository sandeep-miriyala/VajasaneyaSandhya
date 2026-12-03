import type { Metadata } from "next";
import Link from "next/link";
import { Typography } from "@yuktishaalaa/yuktai/ui";

export const metadata: Metadata = {
  title: "సాంకేతికత",
  description:
    "వాజసనేయీ సంధ్యావందనం వెనుక ఉన్న సాంకేతికత: Next.js, YuktAI, సొంత పంచాంగ లెక్కలు, PWA, Rust/WebAssembly పంచాంగం, TanStack, Typst PDF.",
};

type Row = { name: string; what: string };
type Group = { title: string; rows: Row[] };

/* ఇప్పుడు నడుస్తున్నవి (package.json, api/ నుంచి సరిచూసినవి) */
const NOW: Group[] = [
  {
    title: "పునాది",
    rows: [
      { name: "Next.js 16 · React 19", what: "పేజీలు, routing, server నుంచే తయారైన HTML" },
      { name: "TypeScript", what: "ప్రతి file లో types, తప్పులు ముందే దొరుకుతాయి" },
      { name: "Vercel", what: "Hosting, ప్రతి push కి కొత్త deploy" },
    ],
  },
  {
    title: "రూపం (UI)",
    rows: [
      { name: "YuktAI 6", what: "సొంత framework: UI components, 163 icons, Smart Grid, accessibility" },
      { name: "YuktAI Grid", what: "నామావళి పట్టికలు, వెతకడం, PDF / Excel / CSV డౌన్‌లోడ్" },
      { name: "Tailwind CSS", what: "Layout, spacing" },
      { name: "ఆలయ రంగుల tokens", what: "ఒకే చోట రంగులు; light / dark; చదివేవారే menu రంగు ఎంచుకోవచ్చు" },
      { name: "51 తెలుగు ఫాంట్లు", what: "చదివేవారి ఇష్టం ప్రకారం ఫాంట్, అక్షర పరిమాణం" },
    ],
  },
  {
    title: "పంచాంగం",
    rows: [
      { name: "Rust → WebAssembly engine", what: "సూర్య, చంద్ర స్థానాలు, తిథి, నక్షత్రం, యోగం, అమావాస్యలు — 19KB, ఫోన్‌లోనే; తెలిసిన తేదీలతో Rust tests" },
      { name: "సొంత ఖగోళ లెక్కలు (TypeScript)", what: "WASM లోడ్ కాకపోతే అవే ఫలితాలతో వెనుక నుంచి" },
      { name: "10 సంవత్సరాల క్యాలెండర్", what: "2026–2035 ప్రతి రోజు తిథి, నక్షత్రం — అదే Rust engine తో, ఫోన్‌లోనే" },
      { name: "మన తిథులు", what: "జన్మ, వివాహ తిథులు (సూర్యోదయ నియమం), పెద్దల స్మరణ (అపరాహ్ణ నియమం) — ఏ సంవత్సరానికైనా; ఫోన్ calendar (.ics), backup / restore file" },
      { name: "కాల నియమాలు", what: "ఉదయ, మధ్యాహ్న, అపరాహ్ణ, ప్రదోష, చంద్రోదయ, నిశీథ తిథి నియమాలు" },
    ],
  },
  {
    title: "ఆఫ్‌లైన్, ఫోన్",
    rows: [
      { name: "PWA · Service Worker", what: "హోమ్ స్క్రీన్‌పై app లాగా, ఇంటర్నెట్ లేకున్నా" },
      { name: "Android APK (TWA)", what: "Google Play లేకుండా నేరుగా ఇన్‌స్టాల్" },
      { name: "TanStack Query", what: "నేటి శ్లోకం, గ్రంథాలయ జాబితా: cache, retry, offline లో నిన్నటి data" },
      { name: "TanStack Store", what: "ఫాంట్, అక్షర పరిమాణం, menu రంగు — ఒకే చోట; పంచాంగ తేదీ link లో (?date=)" },
      { name: "Local Storage", what: "ప్రవర, అనుష్ఠానం, సెట్టింగ్స్ — మీ పరికరంలోనే" },
    ],
  },
  {
    title: "పంచుకోవడం, ఫైళ్ళు",
    rows: [
      { name: "Typst (Rust → WebAssembly)", what: "Select చేయగల నిజమైన తెలుగు text PDF, Mandali ఫాంట్‌తో" },
      { name: "jsPDF · html2canvas", what: "Offline లో / స్వర చిహ్నాల పేజీలకు చిత్ర PDF, పోస్టర్ చిత్రాలు" },
      { name: "JSZip · file-saver", what: "ఒకేసారి చాలా files డౌన్‌లోడ్" },
      { name: "WhatsApp / Telegram links", what: "ఒక్క నొక్కుతో పంచుకోవడం" },
    ],
  },
  {
    title: "AI, server",
    rows: [
      { name: "YuktAI ask-page", what: "పేజీ గురించి ప్రశ్నలు అడిగే సహాయకుడు" },
      { name: "Python API (Vercel)", what: "తెలుగు వాయిస్ (TTS), గ్రంథాలయం, RAG ప్రశ్న-జవాబు" },
      { name: "Firebase", what: "కుటుంబ chat rooms" },
    ],
  },
  {
    title: "నాణ్యత",
    rows: [
      { name: "Playwright", what: "Browser లో ఆటోమేటిక్ పరీక్షలు (పంచాంగం, పేజీలు, ఆచారాలు)" },
      { name: "Vitest", what: "Unit tests" },
      { name: "axe-core", what: "WCAG accessibility పరీక్ష (menu రంగులన్నీ పాస్)" },
    ],
  },
];

/* రాబోయే ప్రణాళిక */
const NEXT: Group[] = [
  {
    title: "దశ 1 · నమ్మకం",
    rows: [
      { name: "ఒకే పండుగ నియమాల పట్టిక", what: "ఇప్పుడు 4 చోట్ల ఉన్న నియమాలు ఒకే చోటుకి" },
      { name: "10 సంవత్సరాల పండుగ తేదీలు", what: "కాల నియమాలతో పండుగలు కూడా క్యాలెండర్‌లోకి" },
    ],
  },
  {
    title: "దశ 2 · రోజువారీ వాడకం",
    rows: [
      { name: "TanStack Query (మిగతా API లు)", what: "వాతావరణం, AI పంచాంగం, books; skeleton loading" },
      { name: "'నా సెట్టింగ్స్' పేజీ", what: "theme, ప్రాంతం కూడా అదే Store లోకి" },
      { name: "Wake Lock · Media Session", what: "పారాయణలో screen ఆరిపోదు; lock screen నుంచే audio" },
    ],
  },
  {
    title: "దశ 3 · కుటుంబం",
    rows: [
      { name: "నెల క్యాలెండర్ PDF", what: "గోడకు అతికించే A4 పేజీ, తెలుగు text తో" },
    ],
  },
  {
    title: "దశ 4 · శుభ్రత, గోప్యత",
    rows: [
      { name: "TanStack Virtual · Form", what: "పొడవైన జాబితాలు వేగంగా; forms లో తెలుగు సందేశాలు" },
      { name: "Cookie లేని analytics", what: "Google Analytics బదులు" },
      { name: "Lighthouse CI · axe", what: "ప్రతి push లో వేగం, WCAG పరీక్ష" },
    ],
  },
];

function Table({ group, planned }: { group: Group; planned?: boolean }) {
  return (
    <section className="ts-group" aria-labelledby={`ts-${group.title}`}>
      <Typography id={`ts-${group.title}`} component="h3" variant="h6" className="ts-group-title">
        {group.title}
        {planned && <span className="ts-tag">ప్రణాళిక</span>}
      </Typography>
      <dl className="ts-list">
        {group.rows.map((r) => (
          <div key={r.name} className="ts-row">
            <dt>{r.name}</dt>
            <dd>{r.what}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function TechStackPage() {
  return (
    <div className="ts-page">
      <Typography component="h1" variant="h4" className="ts-title">
        సాంకేతికత
      </Typography>
      <p className="ts-lead">
        ఈ app వెనుక ఏమి ఉంది, ఇకపై ఏమి రాబోతోంది. అంతా ఉచితం; మీ వ్యక్తిగత వివరాలు మీ పరికరంలోనే.
      </p>

      <Typography component="h2" variant="h5" className="ts-h2">
        ఇప్పుడు నడుస్తున్నవి
      </Typography>
      <div className="ts-grid">
        {NOW.map((g) => (
          <Table key={g.title} group={g} />
        ))}
      </div>

      <Typography component="h2" variant="h5" className="ts-h2">
        రాబోయేవి
      </Typography>
      <div className="ts-grid">
        {NEXT.map((g) => (
          <Table key={g.title} group={g} planned />
        ))}
      </div>

      <p className="ts-foot">
        సూచనలు, తప్పులు:{" "}
        <a href="https://forms.gle/HmmAGobm4QVBED6X9" target="_blank" rel="noopener noreferrer">
          అభిప్రాయం పంపండి
        </a>
        {" · "}
        <Link href="/">ఆరంభం</Link>
      </p>
    </div>
  );
}
