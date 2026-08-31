/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@yuktishaalaa/yuktai"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // RESTORED -- this was removed as a test for a different, unconfirmed
  // issue ("audio/video/books not downloading"). Turns out that removal
  // was the wrong move: it let Next.js's file-tracing sweep every file
  // in these three folders into the api/library serverless function's
  // bundle (even though that route almost certainly only lists
  // filenames, never reads file contents) -- ballooning it to 296.92mb,
  // past Vercel's 250mb function size limit, and breaking deployment
  // entirely. There was never confirmed evidence this setting caused
  // the original download issue in the first place (Vercel normally
  // serves public/ via its CDN, separate from function bundling) --
  // so restoring it fixes a REAL, confirmed problem without reopening
  // one that was never actually proven to exist.
  outputFileTracingExcludes: {
    '*': [
      './public/books/**/*',
      './public/audio/**/*',
      './public/video/**/*',
    ],
  },
  async headers() {
    return [
      {  
        source: "/wasm/:path*",
        headers: [
          { key: "Content-Type", value: "application/wasm" },
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
  turbopack: {},
};

module.exports = nextConfig;