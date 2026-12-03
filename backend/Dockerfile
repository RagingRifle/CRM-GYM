FROM node:24-alpine

# Set working directory
WORKDIR /app

# Copy dependency manifests
COPY package*.json ./
COPY prisma ./prisma/
COPY prisma.config.ts ./

# Install dependencies
RUN npm ci --legacy-peer-deps --no-audit --no-fund

# Copy source files
COPY . .

# Expose API port
EXPOSE 5000

# Set production env
ENV NODE_ENV=production
USER node

# Start command
CMD ["npm", "start"]
