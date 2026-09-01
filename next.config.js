/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@yuktishaalaa/yuktai"],
  images: {
    formats: ["image/avif", "image/webp"],
  },

  // 1. Force Vercel to bundle Markdown files for your Geeta API route
  outputFileTracingIncludes: {
    "/api/geeta/[chapter]": ["./src/data/Geeta/**/*"],
  },

  // 2. Prevent huge media assets from exceeding Vercel's 250MB limit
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