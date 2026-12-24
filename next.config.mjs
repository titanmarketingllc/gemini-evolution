/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    // Leftover pages from the old free-download template
    return [
      { source: '/music', destination: '/releases/made-to-rise', permanent: false },
      { source: '/music/:slug*', destination: '/releases/made-to-rise', permanent: false },
      { source: '/community', destination: '/', permanent: false },
      { source: '/support', destination: '/', permanent: false },
      { source: '/profile', destination: '/', permanent: false },
    ]
  },
}

export default nextConfig
