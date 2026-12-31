FROM node:20-slim

RUN apt-get update && apt-get install -y \
    python3 \
    curl \
    ffmpeg \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && ln -sf /usr/bin/python3 /usr/bin/python

RUN curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp \
    -o /usr/local/bin/yt-dlp && chmod a+rx /usr/local/bin/yt-dlp

WORKDIR /app

COPY package*.json ./

RUN npm install express cors yt-dlp-exec --no-package-lock --legacy-peer-deps --ignore-scripts \
    && mkdir -p node_modules/yt-dlp-exec/bin \
    && ln -sf /usr/local/bin/yt-dlp node_modules/yt-dlp-exec/bin/yt-dlp

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
