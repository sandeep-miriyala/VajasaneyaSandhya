import { notFound } from 'next/navigation';
import { ritualsMantras, RitualData } from '@/data/ritualsMantras';
import { RitualClientContent } from './RitualClientContent';
import type { Metadata } from 'next';

export const revalidate = false; // 🔒 STATIC FOREVER

interface PageParams {
  slug: string;
}

/* ===== Helper ===== */
function getRitualData(slug: string): RitualData | undefined {
  return ritualsMantras[slug as keyof typeof ritualsMantras];
}

/* ===== Static Params ===== */
export async function generateStaticParams() {
  return Object.keys(ritualsMantras).map((slug) => ({ slug }));
}

/* ===== Metadata ===== */
export async function generateMetadata(
  { params }: { params: PageParams }
): Promise<Metadata> {
  const ritual = getRitualData(params.slug);

  return {
    title: ritual ? ritual.title : 'Ritual Not Found',
  };
}

/* ===== Page ===== */
export default function RitualPage({ params }: { params: PageParams }) {
  const ritual = getRitualData(params.slug);

  if (!ritual) notFound();

  const ritualSlugs = Object.keys(ritualsMantras);
  const totalRitualsCount = ritualSlugs.length;

  const zeroBasedIndex = ritualSlugs.indexOf(params.slug);
  const currentIndex = zeroBasedIndex + 1; // ✅ 1-based for UI

  const prevSlug =
    zeroBasedIndex > 0 ? ritualSlugs[zeroBasedIndex - 1] : null;

  const nextSlug =
    zeroBasedIndex < ritualSlugs.length - 1
      ? ritualSlugs[zeroBasedIndex + 1]
      : null;

  const nextRitualPreview = nextSlug
    ? ritualsMantras[nextSlug as keyof typeof ritualsMantras]
    : null;

  return (
    <RitualClientContent
      ritual={ritual}
      prevSlug={prevSlug}
      nextSlug={nextSlug}
      totalRitualsCount={totalRitualsCount}
      currentIndex={currentIndex}
      nextRitualPreview={nextRitualPreview}
    />
  );
}
