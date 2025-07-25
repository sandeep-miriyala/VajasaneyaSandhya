// src/app/[slug]/page.tsx

// Import necessary functions from your utility file and Next.js
import { getAllSlugs, getPage } from '@/lib/pages';
import { notFound } from 'next/navigation';

/**
 * generateStaticParams is a Next.js function required for Static Site Generation (SSG)
 * with dynamic routes (like [slug]).
 * It tells Next.js which specific paths (slugs) should be pre-rendered at build time.
 *
 * @returns {Promise<Array<{ slug: string }>>} An array of objects, where each object
 * contains a 'slug' property corresponding to a page to be generated.
 */
export async function generateStaticParams() {
  // Call your utility function to get all available slugs.
  const slugs = getAllSlugs();

  // Map the slugs into the format Next.js expects for static params.
  // For example, if slugs is ['about', 'contact'], this will return
  // [{ slug: 'about' }, { slug: 'contact' }].
  return slugs.map((slug) => ({ slug }));
}

/**
 * Defines the props interface for the Page component.
 * It expects 'params' which will contain the 'slug' from the dynamic route.
 */
interface PageProps {
  params: {
    slug: string;
  };
}

/**
 * The default asynchronous React component for rendering a dynamic page.
 * This component will be pre-rendered at build time for each slug returned by generateStaticParams.
 *
 * @param {PageProps} { params } The props object containing route parameters.
 * @returns {JSX.Element} The JSX to render the page content.
 */
export default async function Page({ params }: PageProps) {
  try {
    // Attempt to fetch the page data using the slug from the URL parameters.
    const page = await getPage(params.slug);

    // If the page data is successfully fetched, render it.
    return (
      <div className="max-w-3xl mx-auto p-4">
        {/* Page Title */}
        <h1 className="text-3xl font-bold text-center text-blue-900 dark:text-white mb-6">
          {page.title}
        </h1>
        {/* Page Content - rendered as raw HTML */}
        <div
          className="prose dark:prose-invert max-w-none"
          // dangerouslySetInnerHTML is used to render HTML content directly.
          // Be cautious with this as it can expose you to XSS attacks if the content is not trusted.
          // Ensure that 'page.content' is sanitized before being passed here.
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
      </div>
    );
  } catch (error) {
    // If an error occurs during page fetching (e.g., page not found),
    // trigger Next.js's notFound() function to display a 404 page.
    return notFound();
  }
}
