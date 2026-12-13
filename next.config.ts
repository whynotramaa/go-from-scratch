import type { NextConfig } from "next";

const config: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
};

export default config;
