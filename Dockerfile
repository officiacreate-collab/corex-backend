FROM node:20-slim

RUN apt-get update && apt-get install -y \
    python3 \
    python-is-python3 \
    curl \
    ffmpeg \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp \
    -o /usr/local/bin/yt-dlp && chmod a+rx /usr/local/bin/yt-dlp

WORKDIR /app

COPY package*.json ./
RUN npm install express cors yt-dlp-exec --no-package-lock --legacy-peer-deps --ignore-scripts

COPY . .

EXPOSE 3000
CMD ["node", "server.js"]
