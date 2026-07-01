# syntax=docker/dockerfile:1

# ---------- Étape 1 : build ----------
FROM node:22-alpine AS builder
WORKDIR /app

# URL de l'API injectée AU MOMENT DU BUILD : Vite fige les variables VITE_*
# directement dans le bundle JavaScript (il n'y a pas de variable au runtime).
# Pour cibler une autre API, reconstruire l'image avec --build-arg VITE_API_URL=...
ARG VITE_API_URL=http://localhost:3000
ENV VITE_API_URL=$VITE_API_URL

# Installe les dépendances à partir du lockfile.
COPY package*.json ./
RUN npm ci

# Compile l'application -> dist/ (fichiers statiques).
COPY . .
RUN npm run build

# ---------- Étape 2 : service statique via Nginx ----------
FROM nginx:1.27-alpine AS production

# Configuration Nginx : fallback SPA + compression.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Récupère uniquement les fichiers statiques compilés.
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
