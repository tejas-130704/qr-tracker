/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ['mongoose', 'bcryptjs'],
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000', '*'], // Note: '*' might not be fully supported but we can try letting Next figure it out later, or just remove if unsupported
    }
  }
}

export default nextConfig
