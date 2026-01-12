FROM node:18-slim AS backend_deps
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm install --omit=dev

FROM node:18-slim AS frontend_build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

FROM node:18-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=backend_deps /app/backend/node_modules ./backend/node_modules
COPY backend/ ./backend/
COPY --from=frontend_build /app/frontend/dist ./frontend/dist
EXPOSE 3000
CMD ["node", "backend/src/server.js"]
