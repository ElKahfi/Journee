import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // CV uploads go through a server action (max 4 MB file, see app/actions/cv.ts).
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
};

export default nextConfig;
