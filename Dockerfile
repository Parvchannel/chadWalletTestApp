FROM node:20-alpine

WORKDIR /app

RUN corepack enable && npm install -g serve
COPY attached_assets/ ./attached_assets/

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc tsconfig.base.json ./
COPY lib/ ./lib/
COPY artifacts/chadwallet/ ./artifacts/chadwallet/

RUN corepack prepare pnpm@9.15.9 --activate
RUN pnpm install --no-frozen-lockfile

ARG VITE_PRIVY_APP_ID
ARG VITE_BIRDEYE_API_KEY

ENV VITE_PRIVY_APP_ID=$VITE_PRIVY_APP_ID
ENV VITE_BIRDEYE_API_KEY=$VITE_BIRDEYE_API_KEY

RUN PORT=3000 BASE_PATH=/ pnpm --filter @workspace/chadwallet run build

EXPOSE 3000

CMD ["serve", "-s", "artifacts/chadwallet/dist/public", "-l", "3000"]