# Stage 1: Build React client
FROM node:20-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ .
RUN npm run build

# Stage 2: Build Express server
FROM node:20-alpine AS server-build
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci
COPY server/prisma ./prisma/
RUN npx prisma generate
COPY server/ .
RUN npm run build

# Stage 3: Production image
FROM node:20-alpine
WORKDIR /app
COPY server/package*.json ./server/
WORKDIR /app/server
RUN npm ci --omit=dev && npm install tsx
COPY --from=server-build /app/server/prisma ./prisma/
COPY --from=server-build /app/server/src/utils ./src/utils/
RUN npx prisma generate
COPY --from=server-build /app/server/dist ./dist/
COPY --from=client-build /app/client/dist ../client/dist/
COPY server/start.sh ./start.sh
RUN chmod +x start.sh

EXPOSE 3001
CMD ["sh", "start.sh"]
