/** @type {import('next').NextConfig} */
const nextConfig = {
  // Core React Settings
  reactStrictMode: true,
  transpilePackages: ["@yuktishaalaa/yuktai"],
  images: {
    formats: ["image/avif", "image/webp"],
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