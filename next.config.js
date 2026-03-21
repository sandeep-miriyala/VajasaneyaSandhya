/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },

  // allow mobile/dev network access
  allowedDevOrigins: ["*"],

  // (optional but safe for Next.js 16)
  turbopack: {},
};

module.exports = nextConfig;