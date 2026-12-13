// Next.js settings: a static export to out/, one index.html per route so S3 and CloudFront need no rewrites.
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // Stop `next dev` writing AGENTS.md (its copy would fail the em dash gate).
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
