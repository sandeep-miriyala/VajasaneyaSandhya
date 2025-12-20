/** @type {import('next').NextConfig} */
module.exports = {
  output: "export",
  images: {
    unoptimized: true, // 🔑 critical for offline
  },
  srcDir: "src",
};
