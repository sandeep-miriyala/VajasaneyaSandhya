/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@yuktishaalaa/yuktai"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // REMOVED -- outputFileTracingExcludes for public/books, public/audio,
  // public/video. This was the prime suspect for "only images download,
  // audio/video/books are stripped": excluding these paths from Next's
  // file tracing can mean they never get copied into the deployed
  // output on some build/deploy modes, even though it's meant to only
  // affect serverless FUNCTION bundle size, not static asset
  // availability. Removing it is low-risk either way -- worst case is
  // a slightly larger function trace, not a functional problem -- so
  // this is the safe first thing to try.
  //
  // If audio/video/books still don't download after this + a fresh
  // deploy, this setting wasn't the actual cause, and the direct-URL
  // test (visiting a real /audio/filename.mp3 URL straight in the
  // browser) becomes the next step to narrow it down further.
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