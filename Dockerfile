FROM node:20-alpine AS builder

WORKDIR /app

# Build frontend
COPY frontend/package*.json ./frontend/
RUN npm --prefix frontend install
COPY frontend/ ./frontend/
RUN npm --prefix frontend run build

# Build backend
COPY backend/package*.json ./backend/
RUN npm --prefix backend install --ignore-scripts
COPY backend/ ./backend/
RUN npm --prefix backend run build

FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder /app/backend/package*.json ./backend/
RUN npm --prefix backend install --omit=dev --ignore-scripts

COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/backend/data ./backend/data
COPY --from=builder /app/frontend/dist ./frontend/dist

EXPOSE 3000

CMD ["node", "backend/dist/index.js"]
