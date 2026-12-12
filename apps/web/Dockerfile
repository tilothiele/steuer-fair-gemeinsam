FROM node:20-alpine AS base
WORKDIR /app

FROM base AS build
RUN apk add --no-cache libc6-compat

COPY packages/shared/package.json packages/shared/package-lock.json /app/packages/shared/
WORKDIR /app/packages/shared
RUN npm ci
COPY packages/shared/ /app/packages/shared/
RUN npm run build && rm -rf node_modules

WORKDIR /app/apps/web
COPY apps/web/package.json apps/web/package-lock.json ./
RUN npm ci \
	&& rm -rf node_modules/@steuer-fair/shared \
	&& mkdir -p node_modules/@steuer-fair/shared \
	&& cp -a /app/packages/shared/package.json /app/packages/shared/dist node_modules/@steuer-fair/shared/

COPY apps/web/next.config.mjs apps/web/tsconfig.json apps/web/postcss.config.js apps/web/tailwind.config.js ./
COPY apps/web/src ./src
COPY apps/web/public ./public
COPY apps/web/migrations ./migrations
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
WORKDIR /app

RUN addgroup --system --gid 1001 nodejs \
	&& adduser --system --uid 1001 --ingroup nodejs nextjs

COPY --from=build --chown=nextjs:nodejs /app/apps/web/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=nextjs:nodejs /app/apps/web/public ./apps/web/public
COPY --from=build --chown=nextjs:nodejs /app/apps/web/migrations ./apps/web/migrations

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
WORKDIR /app/apps/web
CMD ["node", "server.js"]
