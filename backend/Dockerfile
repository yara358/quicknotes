# Backend Dockerfile
FROM node:20-alpine AS build
WORKDIR /app

# Copy only package files first to leverage Docker cache
COPY package.json ./
# If you have a lock file, uncomment the matching line:
# COPY package-lock.json ./
# COPY yarn.lock ./
# COPY pnpm-lock.yaml ./

RUN npm install

# Now copy the rest of the backend source code
COPY . .

RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

EXPOSE 3000
CMD ["node", "dist/main.js"]
