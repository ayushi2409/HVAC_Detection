import { z } from "zod";

/**
 * Specify your server-side environment variables schema here.
 * This way you can ensure the app isn't built with invalid env vars.
 */
export const server = z.object({});

/**
 * Specify your client-side environment variables schema here.
 * This way you can ensure the app isn't built with invalid env vars.
 * To expose them to the client, prefix them with `NEXT_PUBLIC_`.
 */
export const client = z.object({
  NEXT_PUBLIC_API_URL: z.string().url(),
  NEXT_PUBLIC_AZURE_MAPS_KEY: z.string(),
  NEXT_PUBLIC_APPINSIGHTS_INSTRUMENTATIONKEY: z.string().nonempty(),
  NEXT_PUBLIC_APPLICATIONINSIGHTS_CONNECTION_STRING: z.string().nonempty(),
  NEXT_PUBLIC_MODE: z.string().nonempty().default("development"),
  NEXT_PUBLIC_COOKIE_DOMAIN: z.string().nonempty(),
  NEXT_PUBLIC_POSTHOG_KEY: z.string().nonempty(),
  NEXT_PUBLIC_POSTHOG_HOST: z
    .string()
    .min(1)
    .url()
    .default("https://us.i.posthog.com"),
  NEXT_PUBLIC_LOGROCKET_KEY: z.string().nonempty(),
});

/**
 * You can't destruct `process.env` as a regular object in the Next.js
 * edge runtimes (e.g. middlewares) or client-side so we need to destruct manually.
 */
const processEnv: Record<
  keyof z.infer<typeof server> | keyof z.infer<typeof client>,
  string | undefined
> = {
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_AZURE_MAPS_KEY: process.env.NEXT_PUBLIC_AZURE_MAPS_KEY,
  NEXT_PUBLIC_APPINSIGHTS_INSTRUMENTATIONKEY:
    process.env.NEXT_PUBLIC_APPINSIGHTS_INSTRUMENTATIONKEY,
  NEXT_PUBLIC_APPLICATIONINSIGHTS_CONNECTION_STRING:
    process.env.NEXT_PUBLIC_APPLICATIONINSIGHTS_CONNECTION_STRING,
  NEXT_PUBLIC_MODE: process.env.NEXT_PUBLIC_MODE,
  NEXT_PUBLIC_COOKIE_DOMAIN: process.env.NEXT_PUBLIC_COOKIE_DOMAIN,
  NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
  NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  NEXT_PUBLIC_LOGROCKET_KEY: process.env.NEXT_PUBLIC_LOGROCKET_KEY,
};

/**********************************/
/*                                */
/*     DO NOT EDIT BELOW HERE     */
/*                                */
/**********************************/

const merged = server.merge(client);

type Env = z.infer<typeof merged>;

function getEnv(): Env {
  const isServer = typeof window === "undefined";

  const parsed = isServer
    ? merged.safeParse(processEnv)
    : client.safeParse(processEnv);

  if (parsed.success === false) {
    console.error(
      "❌ Invalid environment variables:\n",
      parsed.error.flatten(),
    );
    throw new Error("Invalid environment variables");
  }

  return new Proxy(parsed.data, {
    get(target, prop) {
      if (
        typeof prop !== "string" ||
        (typeof prop === "string" && !(prop in target))
      )
        return undefined;
      // Throw a descriptive error if a server-side env var is accessed on the client
      // Otherwise it would just be returning `undefined` and be annoying to debug
      if (!isServer && !prop.startsWith("NEXT_PUBLIC_"))
        throw new Error(
          `❌ Attempted to access server-side environment variable '${prop}' on the client`,
        );

      return target[prop as keyof typeof target];
    },
  }) as z.infer<typeof merged>;
}

export const env = getEnv();
