import type { NextConfig } from "next";

const pages = process.env.GITHUB_PAGES === "true";

const config: NextConfig = {
  env: { NEXT_PUBLIC_BASE_PATH: pages ? "/go-from-scratch" : "" },
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
  ...(pages && {
    output: "export",
    basePath: "/go-from-scratch",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};

export default config;
