import type { GeetaSloka } from "@/types/geeta";

export interface ParsedGeetaChapter {
  scriptureTitle: string;
  chapterName: string;
  author?: string;
  intro?: string;
  slokas: GeetaSloka[];
}

export function parseGeetaMarkdown(markdown: string): ParsedGeetaChapter {
  const normalized = markdown.replace(/\r\n/g, "\n");

  const h1Match = normalized.match(/^#\s+(.+)$/m);
  const h2Match = normalized.match(/^##\s+(.+)$/m);

  const scriptureTitle = h1Match?.[1]?.trim() ?? "";
  const chapterName = h2Match?.[1]?.trim() ?? "";

  // Author: first non-empty, non-heading line after the H2 heading.
  let author: string | undefined;
  {
    const afterH2 = h2Match
      ? normalized.slice(normalized.indexOf(h2Match[0]) + h2Match[0].length)
      : normalized;

    const firstContentLine = afterH2
      .split("\n")
      .map((l) => l.trim())
      .find((l) => l.length > 0 && !l.startsWith("#"));

    author = firstContentLine || undefined;
  }

  // Intro: content of "### పరిచయం" section, if present.
  let intro: string | undefined;
  const introMatch = normalized.match(
    /###\s*పరిచయం\s*\n([\s\S]*?)(?=\n###\s|$)/
  );
  if (introMatch) intro = introMatch[1].trim() || undefined;

  // Split on "### శ్లోకం" headings.
  const sections = normalized.split(/###\s*శ్లోకం/).slice(1);

  const slokas: GeetaSloka[] = sections
    .map((section, idx) => {
      // Stop at the next H2 (defensive, shouldn't normally occur mid-file).
      const cleaned = section.split(/\n##\s/)[0];

      const parts = cleaned.split(/\*\*భావము:?\*\*/);
      const text = (parts[0] || "").replace(/^#+\s*/gm, "").trim();

      if (!text) return null;

      let rest = (parts[1] || "").trim();
      let bhavam = rest;
      let explanation: string | undefined;

      const explMatch = rest.match(/\*\*వివరణ:?\*\*([\s\S]*)/);
      if (explMatch) {
        bhavam = rest.slice(0, explMatch.index).trim();
        explanation = explMatch[1].trim() || undefined;
      }

      return {
        number: idx + 1,
        title: "శ్లోకం",
        text,
        bhavam,
        explanation,
      } as GeetaSloka;
    })
    .filter((s): s is GeetaSloka => s !== null);

  return { scriptureTitle, chapterName, author, intro, slokas };
}