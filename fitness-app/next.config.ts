import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Progress photos come straight from a phone camera - the 1MB default
      // is too small for those uploads (see src/actions/photos.ts).
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
