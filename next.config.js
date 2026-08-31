/** @type {import('next').NextConfig} */
const nextConfig = {
  // Core React Settings
  reactStrictMode: true,
  transpilePackages: ["@yuktishaalaa/yuktai"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // Exclude heavy public media folders from Vercel Serverless Function bundling
  outputFileTracingExcludes: {
    '*': [
      './public/books/**/*',
      './public/audio/**/*',
      './public/wallpapers/**/*',
      './public/video/**/*',
      './public/posters/**/*',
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