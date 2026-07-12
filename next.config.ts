import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        // Supabase Storage — imagens de produtos e categorias
        protocol: 'https',
        hostname: '*.supabase.co',
        port:     '',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },

  // Garante que o build falhe se houver erros de TypeScript
  typescript: {
    ignoreBuildErrors: false,
  },

  // Garante que o build falhe se houver erros de ESLint
  eslint: {
    ignoreDuringBuilds: false,
  },

  // Server Actions: adiciona o domínio de produção junto ao localhost
  experimental: {
    serverActions: {
      allowedOrigins: [
        'localhost:3000',
        // A Vercel injeta automaticamente VERCEL_URL — lemos via env
        ...(process.env.VERCEL_URL ? [process.env.VERCEL_URL] : []),
        // Domínio personalizado (se houver)
        ...(process.env.NEXT_PUBLIC_APP_DOMAIN ? [process.env.NEXT_PUBLIC_APP_DOMAIN] : []),
      ],
    },
  },
}

export default nextConfig
