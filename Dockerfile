# Stage 1: Build Frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Stage 2: Setup Backend
FROM node:20-alpine
WORKDIR /app

# Copy root package.json for backend dependencies
COPY package*.json ./
RUN npm install --production

# Copy backend source
COPY backend/ ./backend/

# Copy built frontend
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist

# Environment variables
ENV NODE_ENV=production
ENV PORT=8080

EXPOSE 8080

# Run from the backend directory so relative paths work
WORKDIR /app/backend
CMD ["node", "server.js"]
