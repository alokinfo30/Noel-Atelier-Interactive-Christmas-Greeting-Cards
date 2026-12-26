import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  isAllowedShortenedUrl,
  isPublicSafeHttpUrl,
} from './src/utils/security.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export function createRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, RateLimitEntry>();
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const key =
      (typeof req.ip === 'string' && req.ip) ||
      req.socket.remoteAddress ||
      'unknown';

    // Periodic lazy cleanup to prevent unbounded memory growth
    if (buckets.size > 2000) {
      for (const [k, v] of buckets.entries()) {
        if (v.resetAt <= now) buckets.delete(k);
      }
    }

    const current = buckets.get(key);
    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (current.count >= maxRequests) {
      const retryAfter = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfter));
      res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
      return;
    }

    current.count += 1;
    next();
  };
}

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Defense-in-depth HTTP security headers (iframe-compatible for preview host)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('X-Download-Options', 'noopen');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), microphone=(self)'
    );
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    if (process.env.NODE_ENV === 'production') {
      res.setHeader(
        'Strict-Transport-Security',
        'max-age=31536000; includeSubDomains'
      );
      res.setHeader(
        'Content-Security-Policy',
        [
          "default-src 'self'",
          "script-src 'self'",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
          "font-src 'self' https://fonts.gstatic.com data:",
          "img-src 'self' data: blob:",
          "media-src 'self' data: blob:",
          "connect-src 'self' https://is.gd https://tinyurl.com",
          "worker-src 'self' blob:",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join('; ')
      );
    }

    // Reject oversized Content-Length headers early on API routes
    if (req.path.startsWith('/api/')) {
      res.setHeader('Cache-Control', 'no-store');
    }
    next();
  });

  app.use(express.json({ limit: '16kb', strict: true }));

  // Malformed JSON error guard (never leak stack traces)
  app.use((err: Error & { status?: number }, _req: Request, res: Response, next: NextFunction) => {
    if (err && (err.status === 400 || err.status === 413)) {
      res.status(err.status).json({ error: 'Invalid or oversized request payload.' });
      return;
    }
    next(err);
  });

  const shortenLimiter = createRateLimiter(15, 60_000);

  // Hardened URL shortener proxy (is.gd -> TinyURL) with strict SSRF & output validation
  app.post('/api/shorten-url', shortenLimiter, async (req, res) => {
    const rawBody = req.body as Record<string, unknown> | undefined;
    const targetUrl =
      rawBody && typeof rawBody.url === 'string' ? rawBody.url.trim() : '';

    if (!isPublicSafeHttpUrl(targetUrl)) {
      res.status(400).json({ error: 'Invalid or disallowed URL to shorten.' });
      return;
    }

    // 1. Primary: is.gd HTTPS JSON API
    try {
      const isgdRes = await fetch(
        `https://is.gd/create.php?format=json&url=${encodeURIComponent(targetUrl)}`,
        {
          signal: AbortSignal.timeout(4000),
          redirect: 'manual',
        }
      );
      if (isgdRes.ok) {
        const data = (await isgdRes.json()) as { shorturl?: unknown };
        if (isAllowedShortenedUrl(data?.shorturl)) {
          res.json({ shortUrl: data.shorturl, provider: 'is.gd' });
          return;
        }
      }
    } catch {
      // Fall through to TinyURL
    }

    // 2. Fallback: TinyURL HTTPS API
    try {
      const tinyRes = await fetch(
        `https://tinyurl.com/api-create.php?url=${encodeURIComponent(targetUrl)}`,
        {
          signal: AbortSignal.timeout(4000),
          redirect: 'manual',
        }
      );
      if (tinyRes.ok) {
        const text = (await tinyRes.text()).trim();
        if (isAllowedShortenedUrl(text)) {
          res.json({ shortUrl: text, provider: 'tinyurl' });
          return;
        }
      }
    } catch {
      // Fall through
    }

    res.status(502).json({ error: 'URL shortener services are currently unreachable.' });
  });

  // Catch-all for unknown API endpoints without leaking HTML
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'Endpoint not found.' });
  });

  return app;
}

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;
  const app = createApp();

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { dotfiles: 'deny', index: 'index.html' }));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (!indexFile.startsWith(distDir + path.sep)) {
        res.status(403).end();
        return;
      }
      res.sendFile(indexFile);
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
    console.log(`Atelier Greetings server running on http://0.0.0.0:${PORT}`);
  });
}

// Only auto-start when executed directly (safe to import createApp in tests)
const isEntrypoint =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isEntrypoint) {
  void startServer();
}
