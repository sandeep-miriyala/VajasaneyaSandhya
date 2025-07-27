/** @type {import('next').NextConfig} */
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true
});

const nextConfig = {
  output: 'standalone', // ✅ required for deployment with PWA
  reactStrictMode: true,
  experimental: {
    serverActions: {}
  }
};

module.exports = withPWA(nextConfig);
