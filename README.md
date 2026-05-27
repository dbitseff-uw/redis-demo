# Redis Demo

A simple Express app demonstrating Redis as a caching layer for slow local computations and external API calls.

---

## What is Redis?

Redis (Remote Dictionary Server) is an open-source, in-memory data store used as a cache, message broker, and database. Data is stored entirely in RAM, making reads and writes dramatically faster than a traditional disk-based database.

### Benefits of Redis

- **Speed** — sub-millisecond response times; benchmarks routinely exceed 100,000 ops/sec on a single node
- **Reduces backend load** — repeated requests are served from cache, sparing your database and external APIs
- **TTL support** — every key can have an expiry time, so stale data evicts itself automatically
- **Versatile data structures** — strings, hashes, lists, sets, sorted sets, streams, and more
- **Atomic operations** — commands execute atomically, making counters and rate-limiters simple to implement

---

## Getting Redis Running with Docker Desktop

### 1. Install Docker Desktop

1. Go to <https://www.docker.com/products/docker-desktop/>
2. Download the installer for your OS (Windows, macOS, or Linux)
3. Run the installer and follow the prompts
4. After installation, launch **Docker Desktop** and wait for the engine to start (the whale icon in the taskbar turns steady)

> **Windows users:** Docker Desktop requires WSL 2. The installer will prompt you to enable it if it isn't already active.

### 2. Pull and Run the Redis Image

Open a terminal and run:

```bash
docker run -d --name redis-demo -p 6379:6379 redis
```

| Flag | Purpose |
|------|---------|
| `-d` | Run in the background (detached) |
| `--name redis-demo` | Give the container a friendly name |
| `-p 6379:6379` | Map container port 6379 to your machine's port 6379 |

### 3. Verify Redis is Running

```bash
docker exec -it redis-demo redis-cli ping
# Expected output: PONG
```

You can also check the **Containers** tab in the Docker Desktop GUI — the `redis-demo` container should show as **Running**.

### 4. Stop / Start the Container

```bash
docker stop redis-demo   # stop
docker start redis-demo  # start again later
```

---

## Redis Commands Used in This Demo

All caching logic lives in `src/middleware/cache.js`. It uses three Redis operations:

### `client.get(key)`
Checks whether a cached response exists for the current request URL.
```js
const cached = await client.get(key);
if (cached) {
    return res.json(JSON.parse(cached));
}
```
Returns the stored string value, or `null` if the key doesn't exist or has expired.

### `client.setEx(key, ttl, value)`
Stores the response body in Redis with an automatic expiry time.
```js
await client.setEx(key, CACHE_TTL, JSON.stringify(body));
```
`CACHE_TTL` is set to `60` seconds — after that Redis evicts the key automatically and the next request will call through to the real source again.

### `client.connect()`
Opens the connection to Redis once when the module is first loaded.
```js
client.connect().catch(console.error);
```
The client is reused across all requests rather than reconnecting per request.

---

## Running This Demo

### Prerequisites

- Node.js 18+
- Docker Desktop running the Redis container (see above)

### Install dependencies

```bash
npm install
```

### Start the server

```bash
npm start
```

The server starts at `http://localhost:3000`.

### Endpoints

| Endpoint | What it demos |
|----------|--------------|
| `GET /api/slow-local` | 2-second simulated delay — first hit is slow, subsequent hits return instantly from cache |
| `GET /api/github/:username` | Live GitHub API call — cached for 60 seconds after the first fetch |

Try hitting the same URL twice in quick succession and observe the `X-Cache: HIT` response header on the second request.

### node-redis guide
`https://redis.io/docs/latest/develop/clients/nodejs/`
