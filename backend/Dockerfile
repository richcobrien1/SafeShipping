FROM node:20-slim AS runner

WORKDIR /app

# Copy only what's needed for install first
COPY package.json package-lock.json ./
COPY apps/backend/package.json ./apps/backend/
COPY packages/*/package.json ./packages/*/

# Install deps for backend + shared packages
RUN npm install --global npm@latest \
    && npm install --workspace apps/backend

# Copy the rest of the source
COPY . .

# Build backend
RUN npm run build --workspace apps/backend

EXPOSE 3000
CMD ["npm", "start", "--workspace", "apps/backend"]
