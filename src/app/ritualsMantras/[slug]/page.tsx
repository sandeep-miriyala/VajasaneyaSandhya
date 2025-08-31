import { notFound } from 'next/navigation';
import { ritualsMantras, RitualData } from '@/data/ritualsMantras';
import { RitualClientContent } from './RitualClientContent';

import type { Metadata } from 'next';

interface PageParams {
  slug: string;
}

function getRitualData(slug: string): RitualData | undefined {
  return ritualsMantras[slug as keyof typeof ritualsMantras];
}

export async function generateStaticParams() {
  return Object.keys(ritualsMantras).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<PageParams> }): Promise<Metadata> {
  const { slug } = await params;
  const ritual = getRitualData(slug);

  if (!ritual) {
    return {
      title: 'Ritual Not Found',
    };
  }

  return {
    title: ritual.title,
  };
}

export default async function RitualPage({ params }: { params: Promise<PageParams> }) {
  const { slug } = await params;
  const ritual = getRitualData(slug);

  if (!ritual) {
    notFound();
  }

  const ritualSlugs = Object.keys(ritualsMantras);
  const currentIndex = ritualSlugs.indexOf(slug);
  const prevSlug = currentIndex > 0 ? ritualSlugs[currentIndex - 1] : null;
  const nextSlug = currentIndex < ritualSlugs.length - 1 ? ritualSlugs[currentIndex + 1] : null;

  return (
    <RitualClientContent ritual={ritual} prevSlug={prevSlug} nextSlug={nextSlug} />
  );
}
