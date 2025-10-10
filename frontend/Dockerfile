# Use latest LTS with better native module support
FROM node:22-slim

# Set working directory
WORKDIR /app

# Install dependencies first (cached unless package*.json changes)
COPY package*.json ./
RUN npm ci

# Copy only the rest of the app
COPY public ./public
COPY src ./src

# Expose Vite dev server port
EXPOSE 5173

# Start Vite dev server
CMD ["npm", "run", "dev"]
