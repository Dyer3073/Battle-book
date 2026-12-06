# Battle Book — standalone deployment image.
#
# Bun is required, not optional: the app's server actions run on Bun
# APIs (and the client bundle is produced by the SDK's Bun build), and
# package.json pins bun@1.4.4 as its packageManager. Node cannot run
# this app as-is.
FROM oven/bun:1.4.4
WORKDIR /app

# Dependencies first (better layer caching). The @hatch/space-sdk
# dependency is vendored at vendor/space-sdk.tgz — see README. The
# tarball is stored base64-encoded (vendor/space-sdk.tgz.b64) so it can
# be updated through text-only channels; decode-vendor.ts restores it
# before install.
COPY package.json bun.lock bunfig.toml decode-vendor.ts ./
COPY vendor ./vendor
RUN bun run decode-vendor.ts
RUN bun install --frozen-lockfile

# App source + the standalone host (standalone/) and migrations (drizzle/).
COPY client ./client
COPY server ./server
COPY drizzle ./drizzle
COPY standalone ./standalone
COPY tsconfig.base.json space.json icon.webp ./

# Builds the client bundle into client/dist (and bundles the server
# actions as a compile check; the host runs server/src directly).
RUN bun run build

ENV NODE_ENV=production
# SQLite lives here unless DATABASE_PATH overrides it. On Render's free
# tier this directory is ephemeral — data resets on redeploy/restart.
ENV DATABASE_PATH=/app/data/app.db
EXPOSE 3000

# Migrate (idempotent) then serve on $PORT (host.ts reads PORT).
CMD ["sh", "-c", "bun run migrate && bun run start"]
