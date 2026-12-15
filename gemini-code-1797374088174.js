const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = 3000;

// Enable CORS so frontend apps can make requests through this proxy
app.use(cors());

// Dynamic proxy route: /proxy?url=https://example.com
app.use('/proxy', (req, res, next) => {
  const targetUrl = req.query.url;

  if (!targetUrl) {
    return res.status(400).json({ error: 'Missing "url" query parameter.' });
  }

  try {
    // Validate the URL format
    new URL(targetUrl);
  } catch (err) {
    return res.status(400).json({ error: 'Invalid URL provided.' });
  }

  // Create and execute the proxy middleware dynamically
  return createProxyMiddleware({
    target: targetUrl,
    changeOrigin: true,
    pathRewrite: (path, req) => '', // Strip the /proxy path
    onError: (err, req, res) => {
      res.status(502).json({ error: 'Proxy error', details: err.message });
    },
  })(req, res, next);
});

app.listen(PORT, () => {
  console.log(`Proxy server running on http://localhost:${PORT}`);
});