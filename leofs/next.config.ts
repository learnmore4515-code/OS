import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/services/claims-automation",
        destination: "/services",
        permanent: true,
      },
      {
        source: "/services/insurance-renewal-automation",
        destination: "/services",
        permanent: true,
      },
      {
        source: "/services/underwriting-automation",
        destination: "/services",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;