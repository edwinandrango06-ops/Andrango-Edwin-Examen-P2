FROM node:22-alpine
WORKDIR /app/backend
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
EXPOSE 3000
CMD ["node","src/server.js"]
