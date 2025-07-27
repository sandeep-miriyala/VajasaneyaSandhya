/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV === 'development';

const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: isDev, // ✅ prevents dev caching & warnings
});

const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
};

module.exports = withPWA(nextConfig);
