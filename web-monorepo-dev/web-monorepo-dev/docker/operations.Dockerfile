######## Base image for the nextjs app ########
FROM node:24-alpine AS base

RUN apk add --no-cache libc6-compat
RUN npm install pnpm@9.15.5 -g

######## Collect the files pnpm needs to resolve the workspace ########
FROM base AS manifests
WORKDIR /src
COPY . .
RUN set -eu; \
    find . \( -name node_modules -o -name .next -o -name .git -o -name .claude \) -prune \
      -o -name package.json -print \
    | while read -r manifest; do \
        mkdir -p "/manifests/$(dirname "$manifest")"; \
        cp "$manifest" "/manifests/$manifest"; \
      done; \
    cp pnpm-lock.yaml pnpm-workspace.yaml /manifests/

RUN apk add --no-cache libc6-compat
RUN npm install pnpm@9.15.5 -g

######## Collect the files pnpm needs to resolve the workspace ########
FROM base AS manifests
WORKDIR /src
COPY . .
RUN set -eu; \
    find . \( -name node_modules -o -name .next -o -name .git -o -name .claude \) -prune \
      -o -name package.json -print \
    | while read -r manifest; do \
        mkdir -p "/manifests/$(dirname "$manifest")"; \
        cp "$manifest" "/manifests/$manifest"; \
      done; \
    cp pnpm-lock.yaml pnpm-workspace.yaml /manifests/

######## Build the nextjs app ########
FROM base AS builder

ARG BUILD_ENV=production
ARG GITHUB_SHA

WORKDIR /monorepo

######## Install dependencies before any source is present ########
COPY --from=manifests /manifests/ ./

RUN --mount=type=secret,id=DOCKER_BUILDS_PAT,required \
    printf '@nclarityai:registry=https://npm.pkg.github.com/\nauto-install-peers=true\n//npm.pkg.github.com/:_authToken=%s\n' \
      "$(cat /run/secrets/DOCKER_BUILDS_PAT)" > .npmrc \
    && pnpm install --frozen-lockfile \
    && printf '@nclarityai:registry=https://npm.pkg.github.com/\nauto-install-peers=true\n' > .npmrc

######## Source last, so every layer above survives a source-only change ########
COPY . .
# Remove the other apps
RUN rm -rf /monorepo/apps/dashboard
RUN rm -rf /monorepo/apps/maintenance

COPY /apps/operations/.env.$BUILD_ENV /monorepo/apps/operations/.env
RUN rm -f /monorepo/apps/operations/.env.*

# Build the nextjs app
WORKDIR /monorepo/apps/operations
RUN pnpm run build

####### Production image, copy all the files and run next #######
FROM base AS runner
WORKDIR /monorepo

ENV NODE_ENV=production

# Create a non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
COPY --from=builder /monorepo/apps/operations/public ./apps/operations/public

# Set the correct permission for prerender cache
RUN mkdir -p ./apps/operations/.next
RUN chown nextjs:nodejs ./apps/operations/.next
# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /monorepo/apps/operations/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /monorepo/apps/operations/.next/static ./apps/operations/.next/static

USER nextjs
EXPOSE 8080
ENV PORT=8080
# set hostname to localhost
ENV HOSTNAME="0.0.0.0"

# server.js is created by next build from the standalone output
# https://nextjs.org/docs/pages/api-reference/next-config-js/output
CMD ["node", "apps/operations/server.js"]
