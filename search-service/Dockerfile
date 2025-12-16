# 1. Base Image
FROM node:18-alpine

# 2. Working Directory
WORKDIR /use/src/app

# 3. Copy package files and install dependencies
COPY package*.json ./
RUN npm ci --only=production

# 4. Copy application source code
COPY . .

# 5. Expose the application port
EXPOSE 3004

# 6. Define the startup command
CMD ["node", "src/server.js"]

