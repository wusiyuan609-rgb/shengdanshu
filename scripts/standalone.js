import { readFile, writeFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'

const dist = resolve('dist')
let html = await readFile(join(dist, 'index.html'), 'utf8')
const script = html.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/)
const style = html.match(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/)
if (!script || !style) throw new Error('未找到构建后的 JS 或 CSS，请先运行 npm run build。')
const js = await readFile(resolve(dist, script[1]), 'utf8')
const css = await readFile(resolve(dist, style[1]), 'utf8')
html = html.replace(script[0], () => '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script>')
html = html.replace(style[0], () => '<style>' + css + '</style>')
await writeFile(join(dist, 'preview.html'), html)
console.log('离线预览已生成 dist/preview.html')
