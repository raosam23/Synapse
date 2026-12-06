FROM oven/bun:1

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends npm \
    && rm -rf /var/lib/apt/lists/*

COPY package.json bun.lock ./

RUN bun install --frozen-lockfile

COPY . .

RUN chmod +x /app/docker-entrypoint.sh

# Browser talks to the host-mapped API port, not the Compose service name.
ENV NEXT_PUBLIC_API_URL=http://localhost:8000
ENV NEXT_PUBLIC_API_BASE_URL=http://localhost:8000

EXPOSE 3000

ENTRYPOINT ["/app/docker-entrypoint.sh"]
