FROM node:22-alpine AS build

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install --global "$(node -p 'require("./package.json").packageManager')" \
    && pnpm fetch

COPY . .
RUN pnpm install --offline --frozen-lockfile \
    && pnpm --filter @aichatslate/docs build

FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/packages/docs/.vitepress/dist/ /usr/share/nginx/html/

ARG DOCS_REVISION=local
LABEL org.opencontainers.image.revision=${DOCS_REVISION}
RUN printf '%s\n' "$DOCS_REVISION" > /usr/share/nginx/html/__deploy.txt

EXPOSE 80
