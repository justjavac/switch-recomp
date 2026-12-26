import type { NextConfig } from "next";

// 详情页数据随构建更新，按路径在 EdgeOne CDN 边缘缓存，避免每次请求都执行云函数
const PAGE_CACHE_CONTROL =
  "public, max-age=600, s-maxage=86400, stale-while-revalidate=604800";

const nextConfig: NextConfig = {
  experimental: { serverSourceMaps: false },
  poweredByHeader: false,
  outputFileTracingExcludes: {
    "next-server": [
      "**/node_modules/next/dist/server/capsize-font-metrics.json",
    ],
  },
  images: {
    // 封面原图统一为 640×360，限制最大档位避免无意义的放大变体与冗长 srcSet
    deviceSizes: [640],
    imageSizes: [64, 128, 256],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      ...[
        "/games/:slug",
        "/series/:slug",
        "/platforms/:id",
        "/go/:id",
      ].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: PAGE_CACHE_CONTROL }],
      })),
      {
        source: "/covers/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
