# Stage 1: Build Stage
FROM node:22-alpine AS build
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy source and build the application
COPY . .
RUN npm run build

# Stage 2: Production Stage
FROM nginx:stable-alpine
# Copy the built files from Vite's default 'dist' folder to Nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Copy a custom nginx configuration (optional but recommended)
# COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]