// src/app/rituals/[slug]/page.tsx

import { notFound } from 'next/navigation';
import { rituals, RitualData } from '@/data/rituals';
import { RitualClientContent } from './RitualClientContent';
import type { Metadata } from 'next';

// Type for params object
interface PageParams {
  slug: string;
}

// Get ritual data from slug
function getRitualData(slug: string): RitualData | undefined {
  return rituals[slug as keyof typeof rituals];
}

// Static params for build
export async function generateStaticParams() {
  return Object.keys(rituals).map(slug => ({
    slug,
  }));
}

// ✅ Await the params object here
export async function generateMetadata(
  { params }: { params: Promise<PageParams> }
): Promise<Metadata> {
  const { slug } = await params;
  const ritual = getRitualData(slug);

  if (!ritual) {
    return {
      title: 'Ritual Not Found',
      description: 'This ritual could not be found.',
    };
  }

  return {
    title: ritual.title
  };
}

// ✅ Await the params object here as well
export default async function RitualPage(
  { params }: { params: Promise<PageParams> }
) {
  const { slug } = await params;
  const ritual = getRitualData(slug);
  const ritualLinks = Object.keys(rituals);

  if (!ritual) {
    notFound();
  }

  // Calculate previous and next slugs
  const currentIndex = ritualLinks.indexOf(slug);
  const prevSlug = currentIndex > 0 ? ritualLinks[currentIndex - 1] : null;
  const nextSlug = currentIndex < ritualLinks.length - 1 ? ritualLinks[currentIndex + 1] : null;

  return (
    <RitualClientContent ritual={ritual} prevSlug={prevSlug} nextSlug={nextSlug} />
  );
}