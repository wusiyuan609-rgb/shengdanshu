import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_WISH, readWish, shareUrl } from '../src/wish.js'

test('默认祝福与空链接', () => {
  assert.deepEqual(readWish(''), { name: '', wish: DEFAULT_WISH })
  assert.equal(shareUrl('https://example.com/tree/?old=1#x', '', DEFAULT_WISH), 'https://example.com/tree/')
})
test('中文、特殊字符和部署子路径可以往返', () => {
  const url = new URL(shareUrl('https://example.com/tree/', ' 小雪 ', ' 圣诞快乐！A&B 🎄 '))
  assert.equal(url.pathname, '/tree/')
  assert.deepEqual(readWish(url.search), { name: '小雪', wish: '圣诞快乐！A&B 🎄' })
})
test('限制外部链接中的内容长度', () => {
  const params = new URLSearchParams({ name: '名'.repeat(50), wish: '福'.repeat(300) })
  const result = readWish(params)
  assert.equal(result.name.length, 30)
  assert.equal(result.wish.length, 240)
})
