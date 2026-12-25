import { validateWish } from '../src/wishes.js'

const COOLDOWN_MS = 60_000
const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname !== '/api/wishes') return env.ASSETS.fetch(request)
    if (!env.DB) return json({ error: '共享心愿墙尚未配置。' }, 503)
    try {
      if (request.method === 'GET') {
        const result = await env.DB.prepare(
          'SELECT id, nickname, text, created_at AS createdAt FROM wishes ORDER BY created_at DESC LIMIT 100'
        ).all()
        return json({ wishes: result.results })
      }
      if (request.method !== 'POST') return json({ error: '不支持的请求方式。' }, 405)
      const bodyText = await request.text()
      if (bodyText.length > 4096) return json({ error: '内容过长。' }, 413)
      let body
      try { body = JSON.parse(bodyText) } catch { return json({ error: '内容格式有误。' }, 400) }
      if (!body || body.consent !== true) return json({ error: '请确认公开发布。' }, 400)
      const checked = validateWish(body.nickname, body.text)
      if (!checked.value) return json({ error: checked.error }, 400)
      if (typeof body.client !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.client)) {
        return json({ error: '浏览器标识无效，请改用本机许愿。' }, 400)
      }
      const now = Date.now()
      const id = crypto.randomUUID()
      // One statement checks the posting interval and inserts the public wish.
      const result = await env.DB.prepare(
        'INSERT INTO wishes (id, nickname, text, created_at, client_id) SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM wishes WHERE client_id = ? AND created_at > ?)'
      ).bind(id, checked.value.nickname, checked.value.text, now, body.client, body.client, now - COOLDOWN_MS).run()
      if (!result.meta.changes) return json({ error: '请等待一分钟后再公开发布。' }, 429)
      return json({ wish: { id, ...checked.value, createdAt: now } }, 201)
    } catch {
      return json({ error: '心愿墙暂时不可用，请稍后重试。' }, 503)
    }
  },
}
