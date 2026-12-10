import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // /mock-exams never existed as a route (the working route is /exams);
      // send anyone following an old link to the exam centre instead of a 404.
      { source: '/mock-exams', destination: '/exams', permanent: true },
      { source: '/mock-exams/:path*', destination: '/exams', permanent: true },
    ];
  },
};

export default nextConfig;
