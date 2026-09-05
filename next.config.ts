import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.68.123'],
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
