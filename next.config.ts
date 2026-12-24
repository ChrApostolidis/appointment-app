import type { NextConfig } from "next";

const { AWS_BUCKET_NAME, AWS_REGION } = process.env;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Uploaded provider logos.
      ...(AWS_BUCKET_NAME && AWS_REGION
        ? [
            {
              protocol: "https" as const,
              hostname: `${AWS_BUCKET_NAME}.s3.${AWS_REGION}.amazonaws.com`,
            },
          ]
        : []),
      {
        protocol: "https",
        hostname: "cdn.brandfetch.io",
      }
    ],
  },
};

export default nextConfig;
