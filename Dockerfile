FROM node:22-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app

FROM base AS build
COPY . .
RUN npm ci --no-audit --no-fund \
    && npm run build \
    && npm prune --omit=dev --no-audit --no-fund \
    && mkdir /release \
    && mv node_modules dist dist-server prisma prisma.config.ts package*.json /release/ \
    && npm cache clean --force

FROM base AS runtime
ENV NODE_ENV=production
COPY --from=build --chown=node:node /release/ ./
USER node
EXPOSE 3000
CMD ["sh", "-c", "npm run db:deploy && exec node dist-server/server/index.js"]
