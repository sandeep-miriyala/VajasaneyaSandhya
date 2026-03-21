const withPWA = require("next-pwa")({
  dest: "public",
  register: true,
  skipWaiting: true,

  disable: process.env.NODE_ENV === "development", // 🔥 important

  buildExcludes: [/middleware-manifest\.json$/],

  runtimeCaching: [
    {
      urlPattern: /^https?.*/,
      handler: "NetworkFirst",
      options: {
        cacheName: "offline-cache",
        expiration: {
          maxEntries: 200,
        },
      },
    },
  ],
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },

  allowedDevOrigins: ["*"],
};

module.exports = withPWA(nextConfig);