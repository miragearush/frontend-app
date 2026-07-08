FROM node:22-alpine AS build

WORKDIR /app
ENV NODE_OPTIONS=--max-old-space-size=384
COPY package*.json ./
RUN npm ci --no-audit --no-fund \
    && rm -rf /root/.npm
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.25-alpine3.18-slim

COPY --from=build /app/dist/ /usr/share/nginx/html/
COPY default.conf /etc/nginx/conf.d/

CMD ["nginx", "-g", "daemon off;"]
