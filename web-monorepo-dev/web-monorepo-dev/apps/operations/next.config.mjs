import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const jiti = createJiti(fileURLToPath(import.meta.url));

jiti.esmResolve("./src/env/client");

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  output: "standalone",

  /** Enables hot reloading for local packages without a build step */
  transpilePackages: ["@nclarity/ui", "@nclarity/shared"],

  /** We already do linting and typechecking as separate tasks in CI */
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },

  logging: {
    fetches: {
      fullUrl: true,
    },
  },

  redirects: async () => {
    return [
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
        source: "/userprofile",
        destination: "/profile",
        permanent: true,
      },
      {
        source: "/myprofile",
        destination: "/profile",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
