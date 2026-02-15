import { notFound } from 'next/navigation';
import { shuklaYajurveda } from '@/data/veda/shuklayajurveda';
import { GenralMantraClientContent } from './GenralClientContent';
import type { Metadata } from 'next';

export const revalidate = false;

interface PageParams {
  slug: string;
}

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
  { params }: { params: PageParams }
): Promise<Metadata> {
  const mantra = getMantraData(params.slug);

  return {
    title: mantra ? mantra.title : 'Not Found',
  };
}

/* ===== Page ===== */
export default function Page({
  params,
}: {
  params: PageParams;
}) {
  const mantra = getMantraData(params.slug);

  if (!mantra) {
    notFound();
  }

  const slugs = Object.keys(shuklaYajurveda);
  const index = slugs.indexOf(params.slug);

  const prevSlug =
    index > 0 ? slugs[index - 1] : null;

  const nextSlug =
    index < slugs.length - 1
      ? slugs[index + 1]
      : null;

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
