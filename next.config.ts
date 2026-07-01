import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // La status page es independiente; no expone datos sensibles del API de Aleluya.
  // La URL del API de Aleluya se consume solo desde el servidor (auth/health checks).
}

export default nextConfig
