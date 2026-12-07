import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Make sure the coach prompt file ships with the /api/evaluate function when deployed.
  outputFileTracingIncludes: {
    "/api/evaluate": ["./prompts/**/*"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
