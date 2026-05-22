/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    // We check types separately; don't block builds on older Node
    ignoreBuildErrors: false,
  },
};

module.exports = nextConfig;
