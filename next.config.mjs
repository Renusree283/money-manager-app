/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  // Hides the Next.js dev indicator widget (N logo with Preferences/Route info/Turbopack panels)
  devIndicators: false,
  images: {
    unoptimized: true,
  },
}

export default nextConfig
