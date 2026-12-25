import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
try {
  await server.listen()
  const { port } = server.httpServer.address()
  const page = await fetch(`http://127.0.0.1:${port}/`)
  assert.equal(page.status, 200)
  assert.match(await page.text(), /src\/main\.jsx/)
  const module = await fetch(`http://127.0.0.1:${port}/src/main.jsx`)
  assert.equal(module.status, 200)
  console.log('Vite HTTP smoke test passed')
} finally {
  await server.close()
}
