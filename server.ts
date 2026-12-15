import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '64kb' }));

// Optional lightweight URL shortener proxy (is.gd -> TinyURL) with zero API keys required
app.post('/api/shorten-url', async (req, res) => {
  const targetUrl =
    typeof req.body?.url === 'string' ? req.body.url.trim() : '';

  if (!targetUrl || !/^https?:\/\//i.test(targetUrl) || targetUrl.length > 2048) {
    res.status(400).json({ error: 'Invalid URL to shorten.' });
    return;
  }

  // 1. Primary: is.gd JSON API
  try {
    const isgdRes = await fetch(
      `https://is.gd/create.php?format=json&url=${encodeURIComponent(targetUrl)}`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (isgdRes.ok) {
      const data = (await isgdRes.json()) as { shorturl?: string };
      if (data.shorturl && /^https?:\/\//i.test(data.shorturl)) {
        res.json({ shortUrl: data.shorturl, provider: 'is.gd' });
        return;
      }
    }
  } catch {
    // Fall through to TinyURL
  }

  // 2. Fallback: TinyURL API
  try {
    const tinyRes = await fetch(
      `https://tinyurl.com/api-create.php?url=${encodeURIComponent(targetUrl)}`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (tinyRes.ok) {
      const text = (await tinyRes.text()).trim();
      if (/^https?:\/\/tinyurl\.com\//i.test(text)) {
        res.json({ shortUrl: text, provider: 'tinyurl' });
        return;
      }
    }
  } catch {
    // Fall through
  }

  res.status(502).json({ error: 'URL shortener services are currently unreachable.' });
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Noel Atelier server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
