import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import worker from '../worker/index.js'

function database() {
  const db = new DatabaseSync(':memory:')
  db.exec(readFileSync(new URL('../worker/migrations/0001_wishes.sql', import.meta.url), 'utf8'))
  return { close: () => db.close(), prepare(sql) {
    const stmt = db.prepare(sql)
    return {
      all: async () => ({ results: stmt.all() }),
      bind(...args) { return { run: async () => ({ meta: stmt.run(...args) }) } },
    }
  } }
}
test('共享墙发布确认、读取与间隔', async () => {
  const DB = database()
  const post = body => worker.fetch(new Request('https://example.com/api/wishes', {
    method: 'POST', body: JSON.stringify(body), headers: {'Content-Type': 'application/json'},
  }), { DB })
  const body = { nickname: '小雪', text: '愿大家平安', client: '12345678-1234-1234-1234-123456789abc', consent: true }
  try {
    assert.equal((await post({...body, consent: false})).status, 400)
    assert.equal((await post({...body, text: ' '})).status, 400)
    assert.equal((await post(body)).status, 201)
    assert.equal((await post(body)).status, 429)
    const response = await worker.fetch(new Request('https://example.com/api/wishes'), { DB })
    const { wishes } = await response.json()
    assert.equal(wishes.length, 1)
    assert.equal(wishes[0].text, body.text)
    assert.equal('client_id' in wishes[0], false)
  } finally { DB.close() }
})
