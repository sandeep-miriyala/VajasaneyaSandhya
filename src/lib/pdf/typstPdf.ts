"use client";

// Typst (Rust → WebAssembly) తో నిజమైన తెలుగు text PDF.
// - Select / copy / search చేయగల అక్షరాలు, చిన్న file size
// - Compiler (≈28MB) jsDelivr నుంచి మొదటిసారి మాత్రమే; తర్వాత browser cache
// - ఏ సమస్య వచ్చినా (offline, పాత browser) caller పాత html2canvas PDF కి మారాలి

const COMPILER_WASM =
  "https://cdn.jsdelivr.net/npm/@myriaddreamin/typst-ts-web-compiler@0.7.0/pkg/typst_ts_web_compiler_bg.wasm";
const FONTS = ["/Fonts/Mandali-Regular.otf", "/Fonts/Mandali-Bold.otf"];

type Compiler = {
  addSource(path: string, src: string): void;
  compile(o: { mainFilePath: string; format: number }): Promise<{ result?: Uint8Array; diagnostics?: unknown[] }>;
};

/** visibleText లో ఉప శీర్షిక గుర్తు */
const HEAD = "\u0001";

let compilerPromise: Promise<Compiler> | null = null;

function getCompiler(): Promise<Compiler> {
  if (!compilerPromise) {
    compilerPromise = (async () => {
      const [{ createTypstCompiler }, { disableDefaultFontAssets, loadFonts }] = await Promise.all([
        import("@myriaddreamin/typst.ts/compiler"),
        import("@myriaddreamin/typst.ts/options.init"),
      ]);
      const c = createTypstCompiler();
      await c.init({
        getModule: () => COMPILER_WASM,
        beforeBuild: [disableDefaultFontAssets(), loadFonts(FONTS)],
      });
      return c as unknown as Compiler;
    })().catch((e) => {
      compilerPromise = null; // తర్వాత మళ్ళీ ప్రయత్నించేలా
      throw e;
    });
  }
  return compilerPromise;
}

/** Typst లో ప్రత్యేక అర్థం ఉన్న అక్షరాలను escape చేయడం */
export function typstEscape(s: string): string {
  return s.replace(/[\\#*_`$@<>\[\]~=\-+/"']/g, (ch) => "\\" + ch);
}

/** స్వర చిహ్నాలు (ఉదాత్త, అనుదాత్త, వైదిక) ఉన్న text — ఈ ఫాంట్ లో సరిగా రావు */
export const hasVedicMarks = (s: string) => /[॑-॔᳐-᳿꣠-ꣿ]/.test(s);

const PREAMBLE = `
#set document(author: "సందీప్ మిరియాల")
#set page(paper: "a4", margin: (x: 2cm, y: 2cm),
  footer: context [#set text(size: 9pt, fill: rgb("#6b6b6b")); వాజసనేయీ సంధ్యావందనం #h(1fr) #counter(page).display()])
#set text(font: "Mandali", size: 12pt, lang: "te")
#set par(leading: 0.75em)
#show heading.where(level: 1): set text(size: 20pt, fill: rgb("#5c1a1b"))
#show heading.where(level: 2): set text(size: 15pt, fill: rgb("#20204f"))
`;

async function compileToBlob(body: string): Promise<Blob> {
  const c = await getCompiler();
  c.addSource("/main.typ", PREAMBLE + body);
  const r = await c.compile({ mainFilePath: "/main.typ", format: 1 });
  if (!r.result || r.result.length < 100) {
    throw new Error("Typst compile failed: " + JSON.stringify(r.diagnostics ?? []).slice(0, 300));
  }
  return new Blob([r.result as BlobPart], { type: "application/pdf" });
}

function save(blob: Blob, fileName: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = fileName.endsWith(".pdf") ? fileName : fileName + ".pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export type PdfSection = { heading?: string; paragraphs: string[] };

/** శీర్షిక + విభాగాలు → text PDF */
export async function typstSectionsPdf(title: string, sections: PdfSection[], fileName: string) {
  let src = `= ${typstEscape(title)}\n\n`;
  for (const s of sections) {
    if (s.heading) src += `== ${typstEscape(s.heading)}\n\n`;
    for (const p of s.paragraphs) {
      const t = p.trim();
      if (!t || t === title.trim()) continue; // శీర్షిక మళ్ళీ రాకుండా
      if (t.startsWith(HEAD)) {
        src += `== ${typstEscape(t.slice(1).trim())}\n\n`;
        continue;
      }
      src += t.split(/\n+/).map(typstEscape).join(" \\\n") + "\n\n";
    }
  }
  save(await compileToBlob(src), fileName);
}

export type NamaRow = { no: number; nama: string; artham: string };

/** నామావళి → పట్టిక PDF */
export async function typstNamavaliPdf(
  title: string,
  groups: { heading: string; rows: NamaRow[] }[],
  fileName: string,
) {
  let src = `= ${typstEscape(title)}\n\n`;
  for (const g of groups) {
    src += `== ${typstEscape(g.heading)}\n\n`;
    src += `#table(columns: (auto, 1fr, 1.2fr), inset: 6pt, stroke: 0.5pt + rgb("#c9c3b5"),
  fill: (_, y) => if y == 0 { rgb("#20204f") } else if calc.even(y) { rgb("#faf6ee") },
  table.header(..([సంఖ్య], [నామం], [అర్థం]).map(c => text(fill: white, weight: "bold", c))),
`;
    for (const r of g.rows) {
      src += `  [${r.no}], [*${typstEscape(r.nama)}*], [${typstEscape(r.artham)}],\n`;
    }
    src += `)\n\n`;
  }
  save(await compileToBlob(src), fileName);
}

/** శ్రీ యాజ్ఞవల్క్య నామావళి (12 + 108) → text PDF */
export async function yajnavalkyaNamavaliPdf() {
  const { YOGISHWARA_DWADASHA_NAMANI, YAJNAVALKYA_ASHTOTTARA_NAMAVALI } = await import(
    "@/data/veda/shuklayajurveda"
  );
  const rows = (list: typeof YOGISHWARA_DWADASHA_NAMANI): NamaRow[] =>
    list.map((n) => ({
      no: n.no,
      nama: n.pathantaram ? `${n.nama} (పాఠాంతరం: ${n.pathantaram})` : n.nama,
      artham: n.artham,
    }));
  await typstNamavaliPdf(
    "శ్రీ యాజ్ఞవల్క్య నామావళి",
    [
      { heading: "శ్రీ యోగీశ్వర ద్వాదశ నామాని", rows: rows(YOGISHWARA_DWADASHA_NAMANI) },
      { heading: "శ్రీ యాజ్ఞవల్క్య అష్టోత్తర శతనామావళి", rows: rows(YAJNAVALKYA_ASHTOTTARA_NAMAVALI) },
    ],
    "yajnavalkya-namavali.pdf",
  );
}

/** ఒక block లోని కనిపించే text: block-level elements మధ్య ఖాళీ పంక్తి */
function visibleText(root: HTMLElement): string {
  let out = "";
  const walk = (n: Node) => {
    if (n.nodeType === Node.TEXT_NODE) {
      out += (n.textContent || "").replace(/\s+/g, " ");
      return;
    }
    if (!(n instanceof HTMLElement)) return;
    if (n.matches("button,video,audio,svg,script,style,[data-pdf-ignore],[hidden]")) return;
    const cs = getComputedStyle(n);
    if (cs.display === "none" || cs.visibility === "hidden") return;
    const block = !cs.display.startsWith("inline");
    if (n.tagName === "BR") out += "\n";
    if (block) out += "\n\n";
    if (/^H[2-6]$/.test(n.tagName)) out += HEAD; // ఉప శీర్షిక గుర్తు
    n.childNodes.forEach(walk);
    if (block) out += "\n\n";
  };
  walk(root);
  return out.replace(/[ \t]*\n[ \t]*/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** ఫైల్ పేరు ఇంగ్లీష్ అక్షరాలలో (తెలుగు పేర్లను కొన్ని browsers "download" గా మార్చేస్తాయి) */
function asciiName(t: string) {
  const ascii = (x: string) => x.replace(/\.pdf$/i, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const fromUrl = ascii(decodeURIComponent(location.pathname.split("/").filter(Boolean).pop() || ""));
  return (ascii(t) || fromUrl || "vajasaneya-sandhya") + ".pdf";
}

/** పేజీ blocks లోని text → PDF. స్వర చిహ్నాలు ఉంటే false (caller చిత్ర PDF వాడాలి). */
export async function blocksTextPdf(blocks: HTMLElement[], title: string): Promise<boolean> {
  const sections: PdfSection[] = blocks
    .map((b) => ({ paragraphs: visibleText(b).split(/\n{2,}/) }))
    .filter((s) => s.paragraphs.join("").trim());
  const all = sections.flatMap((s) => s.paragraphs).join("\n");
  if (!all.trim() || hasVedicMarks(all)) return false;
  await typstSectionsPdf(title, sections, asciiName(title));
  return true;
}
