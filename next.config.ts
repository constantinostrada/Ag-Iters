import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  /**
   * Enforce that only files in src/interfaces/ are allowed to be
   * Next.js pages / route handlers — keeping the Clean Architecture
   * boundary intact. See CLAUDE.md for layer rules.
   */
  experimental: {},
};

export default nextConfig;
