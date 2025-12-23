/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow images from uploads folder
  images: {
    domains: ['localhost'],
    unoptimized: true, // For VPS deployment
  },
  // Output configuration for VPS
  output: 'standalone',
  // Note: API routes in Next.js 14 don't need bodyParser config
  // File upload size limits are handled in the API route itself
}

module.exports = nextConfig

