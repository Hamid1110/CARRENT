import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The old Deals page is now part of Road Trips.
      { source: "/deals", destination: "/road-trips#passes", permanent: true },
      // My bookings and Saved cars moved into the logged-in dashboard.
      { source: "/bookings", destination: "/dashboard/bookings", permanent: false },
      { source: "/saved", destination: "/dashboard/saved", permanent: false },
    ];
  },
  images: {
    // Car photos come from Unsplash.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
