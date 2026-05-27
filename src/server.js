// src/server.js
const express = require('express');
const axios = require('axios');
const cacheMiddleware = require('./middleware/cache');

const app = express();
const PORT = 3000;

/**
 * DEMO 1: Simulated Slow Local Service
 * Represents a complex database query or a heavy computation.
 */
app.get('/api/slow-local', cacheMiddleware, async (req, res) => {
    console.log("--- Executing heavy local logic ---");
    await new Promise(resolve => setTimeout(resolve, 2000)); // 2-second delay
    
    res.json({
        source: "Local Simulation",
        message: "This response was 'heavy' to generate.",
        timestamp: new Date().toLocaleTimeString()
    });
});

/**
 * DEMO 2: External Service Call (GitHub API)
 * Fetches public repository count for a given user.
 */
app.get('/api/github/:username', cacheMiddleware, async (req, res) => {
    const { username } = req.params;
    console.log(`--- Calling External GitHub API for ${username} ---`);
    
    try {
        // Real external network call
        const response = await axios.get(`https://api.github.com/users/${username}`);
        
        res.json({
            source: "GitHub API",
            user: response.data.login,
            public_repos: response.data.public_repos,
            followers: response.data.followers,
            cached_at: new Date().toLocaleTimeString()
        });
    } catch (error) {
        res.status(error.response?.status || 500).json({ error: "Failed to fetch GitHub data" });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Demo server running at http://localhost:${PORT}`);
    console.log(`👉 Try local: http://localhost:${PORT}/api/slow-local`);
    console.log(`👉 Try external: http://localhost:${PORT}/api/github/octocat`);
});
