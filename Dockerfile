# ── Build ──
FROM node:22-alpine AS builder

WORKDIR /app

# package.json first: node_modules stays cached until dependencies change
COPY package*.json ./
RUN npm install --no-audit --no-fund

COPY . .
RUN npm run build

# ── Runtime ──
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html

EXPOSE 80
