import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const jiti = createJiti(fileURLToPath(import.meta.url));

jiti.esmResolve("./src/env/client");

const prodConfig = {
  output: "standalone",
};

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.NODE_ENV === "production" ? prodConfig : {}),
  poweredByHeader: false,
  devIndicators: {
    buildActivity: true,
  },
  logging: {
    fetches: {
      fullUrl: true,
    },
  },

  /** Enables hot reloading for local packages without a build step */
  transpilePackages: ["@nclarity/ui", "@nclarity/shared"],

  /** We already do linting and typechecking as separate tasks in CI */
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },

  redirects: async () => {
    return [
      {
        source: "/",
        destination: "/equipment",
        permanent: true,
      },
      {
        source: "/helpcenter",
        destination: "/users",
        permanent: true,
      },
      {
        source: "/settings",
        destination: "/users",
        permanent: true,
      },
      {
        source: "/myprofile",
        destination: "/profile",
        permanent: true,
      },
      {
        source: "/maintenance",
        destination: "/equipment",
        permanent: false,
      },
      {
        source: "/pulses",
        destination: "/devices",
        permanent: true,
      },
    ];
  },

  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://us-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://us.i.posthog.com/:path*",
      },
      {
        source: "/ingest/decide",
        destination: "https://us.i.posthog.com/decide",
      },
    ];
  },
  // This is required to support PostHog trailing slash API requests
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
