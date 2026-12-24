/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  experimental: {
    serverActions: { bodySizeLimit: '4mb' },
  },
  images: { unoptimized: true },
  // Mail apps may load the brand fonts too.
  async headers() {
    return [{ source: '/fonts/:path*', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }, { key: 'Cache-Control', value: 'public, max-age=31536000' }] }];
  },
};

export default nextConfig;
