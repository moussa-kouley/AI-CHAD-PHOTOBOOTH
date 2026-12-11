import type { NextConfig } from "next";
import os from "os";

function lanDevOrigins() {
  const hosts = new Set(["127.0.0.1", "localhost", "192.168.1.184", "192.168.1.216"]);
  try {
    for (const addrs of Object.values(os.networkInterfaces())) {
      for (const addr of addrs || []) {
        const family = String(addr.family);
        if ((family === "IPv4" || family === "4") && !addr.internal) hosts.add(addr.address);
      }
    }
  } catch {
    /* os.networkInterfaces() is unavailable in some build sandboxes */
  }
  return [...hosts];
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  outputFileTracingRoot: process.cwd(),
  /** Keep poster TTFs + Dary crest in the serverless bundle (Sharp SVG text). */
  outputFileTracingIncludes: {
    "/*": ["./assets/fonts/**/*", "./public/brand/dary-festival.jpg"],
    "/api/**/*": ["./assets/fonts/**/*", "./public/brand/dary-festival.jpg"],
  },
  allowedDevOrigins: lanDevOrigins(),
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.aliyuncs.com" },
      { protocol: "https", hostname: "**.alicdn.com" },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "24mb",
    },
  },
  headers: async () => [
    {
      source: "/brand/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    },
    {
      source: "/assets/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    },
    {
      source: "/themes/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    },
    {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
        {
          key: "Content-Security-Policy",
          value: [
            "default-src 'self'",
            "img-src 'self' blob: data: https:",
            "media-src 'self' blob: https:",
            "style-src 'self' 'unsafe-inline'",
            "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
            "connect-src 'self' https: stun: stun.l.google.com:19302",
            "worker-src 'self'",
            "frame-ancestors 'none'",
          ].join("; "),
        },
      ],
    },
  ],
};

export default nextConfig;
