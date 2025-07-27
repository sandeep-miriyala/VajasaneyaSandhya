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

// ✅ Await the Promise for params in metadata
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

// ✅ ALSO await Promise<PageParams> in main component!
export default async function RitualPage(
  { params }: { params: Promise<PageParams> }  
) {
  const { slug } = await params;            
  const ritual = getRitualData(slug);

  if (!ritual) {
    notFound();
  }

  return <RitualClientContent ritual={ritual} />;
}
