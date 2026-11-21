import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // A self-contained server build (used by the Dockerfile).
  output: 'standalone',
  poweredByHeader: false,
  serverExternalPackages: ['sharp'],
  // The library lives on a volume next to the server, never inside the build.
  outputFileTracingExcludes: { '*': ['./data/**', './scripts/**'] },
  // On serverless hosts the read-only library snapshot ships with every server route.
  outputFileTracingIncludes: { '/*': ['./library/kaleido.db'], '/**': ['./library/kaleido.db'] },
  async headers() {
    return [
      {
        // The desktop and Android apps call the API from their own origins.
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Expose-Headers', value: 'Content-Disposition, Content-Length' },
        ],
      },
    ];
  },
};

export default nextConfig;
