declare module 'next-pwa' {
  import type { NextConfig } from 'next'

  interface PWAOptions {
    dest: string
    disable?: boolean
    register?: boolean
    skipWaiting?: boolean
    scope?: string
    sw?: string
    buildExcludes?: string[]
    runtimeCaching?: any[]
    publicExcludes?: string[]
    fallbacks?: {
      image?: string
      document?: string
      font?: string
    }
    [key: string]: any
  }

  function withPWA(options: PWAOptions): (nextConfig: NextConfig) => NextConfig

  export default withPWA
}
