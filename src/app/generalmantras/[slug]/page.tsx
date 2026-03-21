import { notFound } from "next/navigation";
import { shuklaYajurveda } from "@/data/veda/shuklayajurveda";
import { GenralMantraClientContent } from "./GenralClientContent";
import type { Metadata } from "next";

export const revalidate = false;

/* ===== Types ===== */
type Params = Promise<{ slug: string }>;

/* ===== Helper ===== */
function getMantraData(slug: string) {
  return shuklaYajurveda[slug as keyof typeof shuklaYajurveda];
}

/* ===== Static Params ===== */
export async function generateStaticParams() {
  return Object.keys(shuklaYajurveda).map((slug) => ({
    slug,
  }));
}

/* ===== Metadata ===== */
export async function generateMetadata(
  { params }: { params: Params }
): Promise<Metadata> {
  const { slug } = await params;

  const mantra = getMantraData(slug);

  return {
    title: mantra ? mantra.title : "Not Found",
  };
}

/* ===== Page ===== */
export default async function Page({
  params,
}: {
  params: Params;
}) {
  const { slug } = await params;

  const mantra = getMantraData(slug);

  if (!mantra) {
    notFound();
  }

  const slugs = Object.keys(shuklaYajurveda);
  const index = slugs.indexOf(slug);

  // ✅ safer fallback
  if (index === -1) notFound();

  const prevSlug = index > 0 ? slugs[index - 1] : null;

  const nextSlug =
    index < slugs.length - 1 ? slugs[index + 1] : null;

  return (
    <GenralMantraClientContent
      ritual={mantra}
      prevSlug={prevSlug}
      nextSlug={nextSlug}
      totalRitualsCount={slugs.length}
      currentIndex={index + 1}
    />
  );
}