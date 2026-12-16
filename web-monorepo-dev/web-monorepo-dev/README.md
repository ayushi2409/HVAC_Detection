# nClarity Web Monorepo

Official Web Monorepo

## What's inside?

This monorepo includes the following packages and apps:

### Apps

- `dashboard`: Next.js Application for the customer facing operations
- `operations`: Next.js Application for the internal management operations

### Packages

- `@nclarity/ui`: a stub component & utility library shared by all web apps
- `tsconfig`: `tsconfig.json`s used throughout the monorepo
- `@nclarity/shared`: Shared components that are not UI-based that can be used in both @nclarity/operations and @nclarity/dashboard

Each package and app is using [TypeScript](https://www.typescriptlang.org/).

## Development Environment Setup

#### Configure your hosts file

Edit your local machine's `hosts` file to include the following entries:

```hosts
127.0.0.1 dashboard.local.nclarity.com
127.0.0.1 operations.local.nclarity.com
```

After changing the hosts file, you might need to flush your operating system's DNS cache for the change to take effect.

In MacOS you can run:

```sh
sudo dscacheutil -flushcache
```

#### Generate an SSL certificate and make your machine trust it

We use HTTPS, so we need to generate a self-signed SSL certificate for our local application to use. Since that certificate is self-signed, we need to make our machine trust it or the browser will be angry.
Run `./generate-cert` to generate a certificate, and then following the instructions below for your operating system:

##### Windows

1. Navigate to <https://dashboard.local.nclarity.com>, click the lock icon in the address bar, click on connection, click on view certificate, go to the details tab, and click `Copy to File...` to open the Certificate Import Wizard. Save the cert somewhere.
2. Double click the cert to open it, then in the General tab, click `Install Certificate`, select `Place all certificates in the following store`, and browse to `Trusted Root Certificate Authorities`.

##### MacOS

Run the following from within the project directory:

```bash
sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain ./nginx/etc/ssl/certs/nclarity-wildcard.crt
```

##### Linux

Run the following from within the project directory:

```bash
sudo ln -s "./nginx/etc/ssl/certs/nclarity-wildcard.crt" /usr/local/share/ca-certificates/nclarity-wildcard.crt
sudo update-ca-certificates
```

#### Install dependencies (GitHub Package Registry auth)

This monorepo consumes `@nclarityai/contracts` from the **GitHub Package Registry** (private, owned by the `nClarityAI` org). `pnpm install` will fail with a `401`/`403` unless your shell has a token that can read that package.

`.npmrc` reads the token from the `PAT_TOKEN` environment variable:

```ini
//npm.pkg.github.com/:_authToken=${PAT_TOKEN}
@nclarityai:registry=https://npm.pkg.github.com/
```

1. Create a **classic** Personal Access Token at <https://github.com/settings/tokens> → _Tokens (classic)_ → _Generate new token (classic)_ with the **`read:packages`** scope.
   - Use a **classic** token — fine-grained PATs are not supported by the npm GitHub Packages registry.
   - If the `nClarityAI` org enforces SAML SSO, click **Configure SSO** next to the token and **authorize** it for `nClarityAI`, or it will still `401`.
2. Export it in your shell (add to `~/.zshrc` / `~/.bashrc` to persist):

   ```bash
   export PAT_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
   ```

3. Install:

   ```bash
   pnpm install
   ```

> CI uses the workflow's built-in `GITHUB_TOKEN` for the same registry (it has repo-level read access to the package), so no extra secret is required there.

#### Environment variables for local development (.env.local)

For auth and cookies to work when using the local gateway URLs, each app must set the cookie domain to the **local** host you use in the browser. If this is missing or wrong, login may fail or sessions won’t persist.

**Dashboard**

1. In `apps/dashboard/`, create a file named `.env.local` (it overrides `.env.development` and is gitignored).
2. Set the cookie domain to the local dashboard host:

   ```bash
   NEXT_PUBLIC_COOKIE_DOMAIN=dashboard.local.nclarity.com
   ```

   Copy any other variables you need from `apps/dashboard/.env.development` (e.g. `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_MODE`, etc.). For local development against the **dev** API, use dev credentials and `NEXT_PUBLIC_API_URL` pointing to the dev API (e.g. `https://api.dev.nclarity.com`), not staging.

**Operations**

1. In `apps/operations/`, create `.env.local`.
2. Set the cookie domain to the local operations host:

   ```bash
   NEXT_PUBLIC_COOKIE_DOMAIN=operations.local.nclarity.com
   ```

   Copy other required variables from `apps/operations/.env.development` as needed. Use **dev** API URL and credentials for local development, not staging.

Without the correct `NEXT_PUBLIC_COOKIE_DOMAIN` for each app, the auth cookie may be set for the wrong domain and login will not work when using `https://dashboard.local.nclarity.com` or `https://operations.local.nclarity.com`.

#### Starting the gateway

Once above is ready, start the gateway to reverse-proxy the local domains to the apps running on localhost:

```sh
docker compose up -d
```

#### Local login URLs and credentials

After the gateway is running and `.env.local` is configured (including cookie domain), use these URLs to log in:

| App            | Login URL                                          |
| -------------- | -------------------------------------------------- |
| **Dashboard**  | <https://dashboard.local.nclarity.com/login>       |
| **Operations** | <https://operations.local.nclarity.com/auth/login> |

- **Dashboard** login path is `/login` (not `/auth/login`).
- **Operations** login path is `/auth/login`.
- Use **dev** environment credentials for local development. Staging credentials are for the deployed staging environment; if you only have staging creds, request dev access from your team.

#### Running the apps

With the gateway running, start the apps from the repo root so they listen on the ports the gateway expects:

```sh
pnpm dev
```

This runs both Dashboard (port 2200) and Operations (port 2100). Then open:

- <https://dashboard.local.nclarity.com/login>
- <https://operations.local.nclarity.com/auth/login>

If you only need one app: `pnpm --filter @nclarity/dashboard dev` or `pnpm --filter @nclarity/operations dev`.

#### Local setup checklist

1. **Hosts:** Add `127.0.0.1 dashboard.local.nclarity.com` and `127.0.0.1 operations.local.nclarity.com` to your hosts file; flush DNS cache if needed.
2. **SSL:** Run `./generate-cert` and install/trust the certificate for your OS.
3. **Dependencies:** Set `PAT_TOKEN` (classic PAT with `read:packages`, SSO-authorized for `nClarityAI`) and run `pnpm install`.
4. **Env:** Create `apps/dashboard/.env.local` with `NEXT_PUBLIC_COOKIE_DOMAIN=dashboard.local.nclarity.com` (and other vars from `.env.development`). Create `apps/operations/.env.local` with `NEXT_PUBLIC_COOKIE_DOMAIN=operations.local.nclarity.com` (and other vars as needed). Use **dev** API URL and credentials.
5. **Gateway:** Run `docker compose up -d`.
6. **Apps:** Run `pnpm dev` from the repo root, then use the login URLs above.
