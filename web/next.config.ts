import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Repo kökünde başka bir package-lock.json olduğu için proje kökünü açıkça belirt.
  turbopack: { root: process.cwd() },
  serverExternalPackages: ["@electric-sql/pglite"],
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
};

export default nextConfig;
