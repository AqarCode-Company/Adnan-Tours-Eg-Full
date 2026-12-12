FROM node:22-alpine AS base
RUN corepack enable

FROM base AS build
WORKDIR /repo
COPY pnpm-workspace.yaml package.json turbo.json ./
COPY packages ./packages
COPY apps/website ./apps/website
RUN pnpm install --filter @adnan-tours/website...
RUN pnpm --filter @adnan-tours/website build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /repo/apps/website/.next/standalone ./
COPY --from=build /repo/apps/website/.next/static ./apps/website/.next/static
EXPOSE 3001
CMD ["node", "apps/website/server.js"]
