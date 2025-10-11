/** @type {import('next').NextConfig} */
const nextConfig = {
  // Ensure we're not using static export (needed for API routes)
  // output: undefined, // This is the default - ensures serverless
}

module.exports = nextConfig
