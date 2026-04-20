/** @type {import('next').NextConfig} */
const nextConfig = {
  // 1. Core React Settings
  reactStrictMode: true,

  // 2. Package Transpilation
  // Required if yuktai-js is published as ESM or contains JSX/TS
  transpilePackages: ["@yuktishaalaa/yuktai"],

  // 3. Image Optimization
  // Essential for your character-based imagery and Telugu preservation projects
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Cross-Origin-Embedder-Policy",
            value: "require-corp",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          },
        ],
      },
      {
        source: "/wasm/:path*",
        headers: [
          {
            key: "Content-Type",
            value: "application/wasm",
          },
        ],
      },
    ];
  },

  // 5. Development & Experimental
  experimental: {
    // Allows mobile/dev network access for testing in Hyderabad local networks
    allowedRevisions: ["*"], 
  },
  
  // Next.js 16 uses Turbopack by default; keep it empty or remove unless customizing
  turbopack: {},
};

module.exports = nextConfig;