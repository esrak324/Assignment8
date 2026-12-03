import type { NextConfig } from "next";

const serverPort = process.env.SERVER_PORT || "5000";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `http://127.0.0.1:${serverPort}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
