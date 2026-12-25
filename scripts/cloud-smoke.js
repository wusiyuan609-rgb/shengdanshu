import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

// Run after the cloud build and local D1 migration.
const child = spawn(process.execPath, [resolve('node_modules/wrangler/bin/wrangler.js'), 'dev', '--local', '--port', '8789'], {
  env: { ...process.env, CI: 'true', XDG_CONFIG_HOME: resolve('.wrangler/config') },
  stdio: ['ignore', 'pipe', 'pipe'],
})
let output = ''
child.stdout.on('data', chunk => { output += chunk })
child.stderr.on('data', chunk => { output += chunk })
try {
  let ready = false
  for (let i = 0; i < 60; i++) {
    if (child.exitCode !== null) break
    try {
      const res = await fetch('http://127.0.0.1:8789/api/wishes')
      if (res.ok) { ready = true; break }
    } catch { /* service is starting */ }
    await new Promise(resolve => setTimeout(resolve, 500))
  }
  if (!ready) throw new Error('本地 Worker 启动失败：' + output.slice(-3000))
  const body = JSON.stringify({ nickname: '测试', text: '本地验证心愿', client: randomUUID(), consent: true })
  const post = () => fetch('http://127.0.0.1:8789/api/wishes', { method: 'POST', headers: {'Content-Type':'application/json'}, body })
  assert.equal((await post()).status, 201)
  assert.equal((await post()).status, 429)
  assert.equal((await fetch('http://127.0.0.1:8789/')).status, 200)
  console.log('本地 Worker、D1 发布与间隔检查通过')
} finally {
  child.kill()
}
