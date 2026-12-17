import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Repo kökünde başka bir package-lock.json olduğu için proje kökünü açıkça belirt.
  turbopack: { root: process.cwd() },
  serverExternalPackages: ["@electric-sql/pglite"],
  // Bildirim servis çalışanı her zaman taze gelsin
  async headers() {
    return [{ source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Service-Worker-Allowed", value: "/" }] }];
  },
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  // Görseller /_next/image üzerinden küçültülür ve AVIF/WebP'ye çevrilir (bkz. lib/gorsel.ts)
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 828, 1080, 1200, 1920],
    imageSizes: [96, 256, 384],
    qualities: [60, 75],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
      { protocol: "https", hostname: "*.b-cdn.net" },
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
};

export default nextConfig;
