import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.ianseo.net',
        pathname: '/TourData/**',
      },
    ],
  },
};

export default nextConfig;
