/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    // Pages from the old free-download site
    return [
      { source: '/community', destination: '/', permanent: true },
      { source: '/support', destination: '/', permanent: true },
      { source: '/profile', destination: '/', permanent: true },
      { source: '/auth/:path*', destination: '/', permanent: true },
    ]
  },
}

export default nextConfig
