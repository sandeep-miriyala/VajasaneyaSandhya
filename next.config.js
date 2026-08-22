/** @type {import('next').NextConfig} */
const nextConfig = {
  // Core React Settings
  reactStrictMode: true,

  // Package Transpilation — required for yuktai
  transpilePackages: ["@yuktishaalaa/yuktai"],

  // Keep Next.js responsive image optimization enabled.
  images: {
    formats: ["image/avif", "image/webp"],
  },

  // Headers — WASM only, removed COEP/COOP which blocked yuktai
  async headers() {
    return [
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

  turbopack: {},
};

module.exports = nextConfig;