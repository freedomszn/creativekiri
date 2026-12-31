// Cloudflare Pages advanced-mode worker.
// Serves /api/* from D1 (binding: DB) and falls through to static assets.
//
// Identity without accounts: a persistent reader id kept in localStorage and
// a first-party cookie (ck-reader, 1 year). The worker prefers the cookie, so
// clearing localStorage alone does not reset identity. Reactions are also
// guarded by a hashed network fingerprint (SHA-256 of IP + user agent +
// article; raw IP is never stored): one counted reaction per person, even if
// they clear storage on the same phone/network. They can still switch or
// remove their reaction at any time.

const REACTIONS = ['like'];
const ARTICLE_RE = /^[a-z0-9][a-z0-9-]{0,79}$/;
const READER_RE = /^[A-Za-z0-9-]{8,64}$/;
const COOKIE_NAME = 'ck-reader';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function json(data, status = 200, setCookieId = null) {
  const headers = {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  };
  if (setCookieId) {
    headers['set-cookie'] =
      `${COOKIE_NAME}=${setCookieId}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax; Secure`;
  }
  return new Response(JSON.stringify(data), { status, headers });
}

function validArticle(v) { return typeof v === 'string' && ARTICLE_RE.test(v); }
function validReader(v) { return typeof v === 'string' && READER_RE.test(v); }

function cookieReader(request) {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === COOKIE_NAME) {
      const value = rest.join('=').trim();
      return validReader(value) ? value : null;
    }
  }
  return null;
}

// Resolve who this reader is. Cookie wins over anything the client sends.
function resolveReader(request, sentReader) {
  const fromCookie = cookieReader(request);
  if (fromCookie) return { reader: fromCookie, setCookieId: null };
  const reader = validReader(sentReader) ? sentReader : crypto.randomUUID();
  return { reader, setCookieId: reader };
}

async function fingerprint(request, article) {
  const ip = request.headers.get('cf-connecting-ip')
    || (request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  if (!ip) return null;
  const ua = request.headers.get('user-agent') || '';
  const data = new TextEncoder().encode(`${ip}|${ua}|${article}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function isFingerprintColumnError(err) {
  return /fingerprint|no such column/i.test(String(err && err.message ? err.message : err));
}

async function state(env, article, reader, fp) {
  const counts = {};
  for (const r of REACTIONS) counts[r] = 0;
  const rows = await env.DB
    .prepare('SELECT reaction, COUNT(*) AS n FROM reactions WHERE article_id = ? GROUP BY reaction')
    .bind(article).all();
  for (const row of rows.results) if (row.reaction in counts) counts[row.reaction] = row.n;

  let mine = null;
  if (validReader(reader)) {
    let row = null;
    if (fp) {
      try {
        row = await env.DB
          .prepare('SELECT reaction FROM reactions WHERE article_id = ? AND (reader_id = ? OR fingerprint = ?) LIMIT 1')
          .bind(article, reader, fp).first();
      } catch (err) {
        if (!isFingerprintColumnError(err)) throw err;
      }
    }
    if (!row) {
      row = await env.DB
        .prepare('SELECT reaction FROM reactions WHERE article_id = ? AND reader_id = ?')
        .bind(article, reader).first();
    }
    mine = row ? row.reaction : null;
  }

  const comments = await env.DB
    .prepare('SELECT id, name, body, created_at FROM comments WHERE article_id = ? ORDER BY id ASC LIMIT 200')
    .bind(article).all();

  const readStats = await env.DB
    .prepare(`SELECT COUNT(*) AS views,
                     SUM(CASE WHEN finished = 1 THEN 1 ELSE 0 END) AS finished
              FROM reads WHERE article_id = ?`)
    .bind(article).first();

  return {
    counts,
    mine,
    comments: comments.results,
    views: readStats ? readStats.views : 0,
    finished: readStats && readStats.finished ? readStats.finished : 0,
    reader,
  };
}

async function setReaction(env, article, reader, reaction, fp) {
  if (!fp) {
    await env.DB.prepare(
      `INSERT INTO reactions (article_id, reader_id, reaction) VALUES (?, ?, ?)
       ON CONFLICT(article_id, reader_id) DO UPDATE SET reaction = excluded.reaction, created_at = datetime('now')`,
    ).bind(article, reader, reaction).run();
    return;
  }
  try {
    const existing = await env.DB
      .prepare('SELECT reader_id FROM reactions WHERE article_id = ? AND fingerprint = ?')
      .bind(article, fp).first();
    if (existing) {
      // Same person, possibly a fresh reader id after clearing storage:
      // move their one reaction instead of counting a second.
      if (existing.reader_id !== reader) {
        await env.DB.prepare('DELETE FROM reactions WHERE article_id = ? AND reader_id = ?')
          .bind(article, reader).run();
      }
      await env.DB.prepare(
        `UPDATE reactions SET reader_id = ?, reaction = ?, created_at = datetime('now')
         WHERE article_id = ? AND fingerprint = ?`,
      ).bind(reader, reaction, article, fp).run();
      return;
    }
    await env.DB.prepare(
      `INSERT INTO reactions (article_id, reader_id, reaction, fingerprint) VALUES (?, ?, ?, ?)
       ON CONFLICT(article_id, reader_id) DO UPDATE SET
         reaction = excluded.reaction, fingerprint = excluded.fingerprint, created_at = datetime('now')`,
    ).bind(article, reader, reaction, fp).run();
  } catch (err) {
    if (isFingerprintColumnError(err)) {
      // Migration not run yet: fall back to reader-id-only enforcement.
      await env.DB.prepare(
        `INSERT INTO reactions (article_id, reader_id, reaction) VALUES (?, ?, ?)
         ON CONFLICT(article_id, reader_id) DO UPDATE SET reaction = excluded.reaction, created_at = datetime('now')`,
      ).bind(article, reader, reaction).run();
      return;
    }
    if (/unique|constraint/i.test(String(err && err.message ? err.message : err))) {
      // Lost a race on the fingerprint unique index: update the winning row.
      await env.DB.prepare('DELETE FROM reactions WHERE article_id = ? AND reader_id = ? AND (fingerprint IS NULL OR fingerprint != ?)')
        .bind(article, reader, fp).run();
      await env.DB.prepare(
        `UPDATE reactions SET reader_id = ?, reaction = ?, created_at = datetime('now')
         WHERE article_id = ? AND fingerprint = ?`,
      ).bind(reader, reaction, article, fp).run();
      return;
    }
    throw err;
  }
}

async function deleteReaction(env, article, reader, fp) {
  if (fp) {
    try {
      await env.DB.prepare('DELETE FROM reactions WHERE article_id = ? AND (reader_id = ? OR fingerprint = ?)')
        .bind(article, reader, fp).run();
      return;
    } catch (err) {
      if (!isFingerprintColumnError(err)) throw err;
    }
  }
  await env.DB.prepare('DELETE FROM reactions WHERE article_id = ? AND reader_id = ?')
    .bind(article, reader).run();
}

async function handleApi(request, env, url) {
  if (!env.DB) return json({ error: 'database not bound' }, 503);

  if (url.pathname === '/api/state' && request.method === 'GET') {
    const article = url.searchParams.get('article');
    if (!validArticle(article)) return json({ error: 'bad article' }, 400);
    const { reader, setCookieId } = resolveReader(request, url.searchParams.get('reader'));
    const fp = await fingerprint(request, article);
    return json(await state(env, article, reader, fp), 200, setCookieId);
  }

  if (request.method !== 'POST') return json({ error: 'not found' }, 404);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'bad json' }, 400); }
  if (!body || typeof body !== 'object') return json({ error: 'bad body' }, 400);
  const { article } = body;
  if (!validArticle(article)) return json({ error: 'bad article' }, 400);
  const { reader, setCookieId } = resolveReader(request, body.reader);
  const fp = await fingerprint(request, article);

  if (url.pathname === '/api/react') {
    const reaction = body.reaction;
    if (reaction === null || reaction === undefined) {
      await deleteReaction(env, article, reader, fp);
    } else {
      if (!REACTIONS.includes(reaction)) return json({ error: 'bad reaction' }, 400);
      await setReaction(env, article, reader, reaction, fp);
    }
    return json(await state(env, article, reader, fp), 200, setCookieId);
  }

  if (url.pathname === '/api/comment') {
    const text = typeof body.body === 'string' ? body.body.trim() : '';
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 40) : '';
    if (text.length < 1 || text.length > 1000) return json({ error: 'comment must be 1-1000 characters' }, 400);
    const links = (text.match(/https?:\/\/|www\./gi) || []).length;
    if (links > 1) return json({ error: 'too many links' }, 400);
    const res = await env.DB.prepare('INSERT INTO comments (article_id, name, body) VALUES (?, ?, ?)')
      .bind(article, name || null, text).run();
    const id = res.meta && res.meta.last_row_id;
    const comment = await env.DB.prepare('SELECT id, name, body, created_at FROM comments WHERE id = ?')
      .bind(id).first();
    return json({ comment, reader }, 201, setCookieId);
  }

  if (url.pathname === '/api/read') {
    const depth = Math.min(1, Math.max(0, Number(body.depth) || 0));
    const seconds = Math.min(86400, Math.max(0, Math.floor(Number(body.seconds) || 0)));
    const finished = body.finished ? 1 : 0;
    // A row is created the moment the article is opened, so views count
    // distinct readers even if they leave early.
    await env.DB.prepare(
      `INSERT INTO reads (article_id, reader_id, finished, max_depth, seconds) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(article_id, reader_id) DO UPDATE SET
         finished = MAX(finished, excluded.finished),
         max_depth = MAX(max_depth, excluded.max_depth),
         seconds = MAX(seconds, excluded.seconds),
         updated_at = datetime('now')`,
    ).bind(article, reader, finished, depth, seconds).run();
    const row = await env.DB.prepare(
      `SELECT COUNT(*) AS views,
              SUM(CASE WHEN finished = 1 THEN 1 ELSE 0 END) AS finished
       FROM reads WHERE article_id = ?`,
    ).bind(article).first();
    return json({
      views: row ? row.views : 0,
      finished: row && row.finished ? row.finished : 0,
      reader,
    }, 200, setCookieId);
  }

  return json({ error: 'not found' }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, env, url);
      } catch (err) {
        return json({ error: 'server error' }, 500);
      }
    }
    // Clean article URL: /article is a client-side view, so serve the
    // prerendered article page there (direct load / refresh; full text
    // and article meta in the HTML for crawlers). Everything else,
    // including /robots.txt and /sitemap.xml, passes through to static
    // assets untouched.
    if (url.pathname === '/article' || url.pathname === '/article/') {
      // Stored as .txt because Pages pretty-URL handling would
      // 308-redirect an /article.html asset fetch back to /article.
      const shell = new URL('/_article-prerender.txt', url);
      const res = await env.ASSETS.fetch(new Request(shell, request));
      const headers = new Headers(res.headers);
      headers.set('content-type', 'text/html; charset=utf-8');
      return new Response(res.body, { status: res.status, headers });
    }
    if (url.pathname === '/_article-prerender.txt') {
      return new Response('not found', { status: 404 });
    }
    return env.ASSETS.fetch(request);
  },
};
