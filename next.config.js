/** @type {import('next').NextConfig} */
const nextConfig = {
  // 1. Enable standalone output ONLY for non-Vercel environments (e.g., Docker / local)
  output: process.env.VERCEL ? undefined : "standalone",

  reactStrictMode: true,
  transpilePackages: ["@yuktishaalaa/yuktai"],
  images: {
    formats: ["image/avif", "image/webp"],
  },

  // Ensure Vercel includes local markdown & JSON files inside Serverless Functions
  outputFileTracingIncludes: {
    "/api/geeta/**/*": ["./src/data/Geeta/**/*"],
    "/api/content/**/*": ["./src/data/**/*"],
  },

  // Prevent large static assets from bloating the serverless bundle beyond 250MB
  outputFileTracingExcludes: {
    "*": [
      "./public/books/**/*",
      "./public/audio/**/*",
      "./public/video/**/*",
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