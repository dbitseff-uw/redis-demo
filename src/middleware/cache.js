const { createClient } = require('redis');

const CACHE_TTL = 60; // seconds

const client = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379'
});

client.on('error', (err) => console.error('Redis Client Error:', err));
client.on('connect', () => console.log('Connected to Redis'));

// Connect once when the module is loaded
client.connect().catch(console.error);

/**
 * Express middleware that caches responses in Redis.
 * Uses the request URL as the cache key.
 * Returns cached data immediately if available; otherwise calls next()
 * and stores the response body before sending it.
 */
async function cacheMiddleware(req, res, next) {
    const key = `cache:${req.originalUrl}`;

    try {
        const cached = await client.get(key);
        if (cached) {
            console.log(`[Cache HIT] ${req.originalUrl}`);
            res.setHeader('X-Cache', 'HIT');
            return res.json(JSON.parse(cached));
        }
        console.log(`[Cache MISS] ${req.originalUrl}`);
        res.setHeader('X-Cache', 'MISS');
    } catch (err) {
        console.error('Redis read error:', err);
        // Cache failure should not block the request
    }

    // Intercept res.json to cache the response body before sending
    const originalJson = res.json.bind(res);
    res.json = async (body) => {
        try {
            await client.setEx(key, CACHE_TTL, JSON.stringify(body));
        } catch (err) {
            console.error('Redis write error:', err);
        }
        return originalJson(body);
    };

    next();
}

module.exports = cacheMiddleware;
