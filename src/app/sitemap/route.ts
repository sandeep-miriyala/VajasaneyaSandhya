import { ritualsMantras } from "@/data/ritualsMantras";

export const dynamic = "force-static";

export async function GET() {
  const baseUrl = "https://vajasaneyasandhya.vercel.app";

  const staticRoutes = [
    "",
    "/pravarform",
    "/practicetracker",
    "/kshetrasankalpa",
    "/selftest",
    "/quiz",
    "/techstack",
    "/calendar",
    "/panchangam",
    "/tithulu",
  ];

  const ritualKeys = Object.keys(ritualsMantras);

  const urls = [
    ...staticRoutes.map(route => `${baseUrl}${route}`),
    ...ritualKeys.map(key => `${baseUrl}/ritualsMantras/${key}`)
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `
  <url>
    <loc>${url}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </url>
`).join("")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml",
    },
  });
}
