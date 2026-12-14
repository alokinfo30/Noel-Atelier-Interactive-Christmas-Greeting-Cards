function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed. Use POST.' }, 405);
  }

  const body = (await req.json().catch(() => ({}))) as { url?: unknown };
  const targetUrl = typeof body.url === 'string' ? body.url.trim() : '';

  if (!targetUrl || !/^https?:\/\//i.test(targetUrl) || targetUrl.length > 2048) {
    return jsonResponse({ error: 'Invalid URL to shorten.' }, 400);
  }

  // 1. is.gd JSON API
  try {
    const isgdRes = await fetch(
      `https://is.gd/create.php?format=json&url=${encodeURIComponent(targetUrl)}`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (isgdRes.ok) {
      const data = (await isgdRes.json()) as { shorturl?: string };
      if (data.shorturl && /^https?:\/\//i.test(data.shorturl)) {
        return jsonResponse({ shortUrl: data.shorturl, provider: 'is.gd' }, 200);
      }
    }
  } catch {
    // Fall through to TinyURL
  }

  // 2. TinyURL fallback
  try {
    const tinyRes = await fetch(
      `https://tinyurl.com/api-create.php?url=${encodeURIComponent(targetUrl)}`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (tinyRes.ok) {
      const text = (await tinyRes.text()).trim();
      if (/^https?:\/\/tinyurl\.com\//i.test(text)) {
        return jsonResponse({ shortUrl: text, provider: 'tinyurl' }, 200);
      }
    }
  } catch {
    // Fall through
  }

  return jsonResponse(
    { error: 'URL shortener services are currently unreachable.' },
    502
  );
}
