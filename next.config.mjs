import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  cacheOnFrontendNav: true,
  aggressiveFrontEndNavCaching: true
});

/** @type {import("next").NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        pathname: "/t/p/**"
      }
    ]
  },
  allowedDevOrigins: [
    "10.81.101.79",
    "localhost",
    "127.0.0.1"
  ]
};

export default withPWA(nextConfig);
