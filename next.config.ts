import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  allowedDevOrigins: ['10.64.37.176', '192.168.100.184'],
  images: {
    qualities: [75, 90, 100],
  },
};

export default nextConfig;
