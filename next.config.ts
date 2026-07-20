import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  output: "standalone",
  serverExternalPackages: ["sequelize", "mysql2"],
};

export default nextConfig;
