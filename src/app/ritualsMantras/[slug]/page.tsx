import { notFound } from 'next/navigation';
import { ritualsMantras, RitualData } from '@/data/ritualsMantras';
import { RitualClientContent } from './RitualClientContent';
import type { Metadata } from 'next';

export const revalidate = false; // 🔒 STATIC FOREVER

interface PageParams {
  slug: string;
}

function getRitualData(slug: string): RitualData | undefined {
  return ritualsMantras[slug as keyof typeof ritualsMantras];
}

export async function generateStaticParams() {
  return Object.keys(ritualsMantras).map((slug) => ({ slug }));
}

export async function generateMetadata(
  { params }: { params: PageParams }
): Promise<Metadata> {
  const ritual = getRitualData(params.slug);

  return {
    title: ritual ? ritual.title : 'Ritual Not Found',
  };
}

export default function RitualPage({ params }: { params: PageParams }) {
  const ritual = getRitualData(params.slug);

  if (!ritual) notFound();

  const ritualSlugs = Object.keys(ritualsMantras);
  const currentIndex = ritualSlugs.indexOf(params.slug);

  const prevSlug = currentIndex > 0 ? ritualSlugs[currentIndex - 1] : null;
  const nextSlug =
    currentIndex < ritualSlugs.length - 1
      ? ritualSlugs[currentIndex + 1]
      : null;

  return (
    <RitualClientContent
      ritual={ritual}
      prevSlug={prevSlug}
      nextSlug={nextSlug}
    />
  );
}
