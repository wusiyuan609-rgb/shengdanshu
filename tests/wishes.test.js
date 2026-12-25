import test from 'node:test'
import assert from 'node:assert/strict'
import { addWish, MAX_WISHES, readWishes, starPosition, STORAGE_KEY, validateWish, writeWishes } from '../src/wishes.js'

function storage() {
  const values = new Map()
  return { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) }
}
test('心愿校验并去除首尾空白', () => {
  assert.ok(validateWish('', '   ').error)
  assert.ok(validateWish('名'.repeat(21), '愿望').error)
  assert.ok(validateWish('', '愿'.repeat(201)).error)
  assert.deepEqual(validateWish(' 小雪 ', ' 平安 ').value, { nickname: '小雪', text: '平安' })
})
test('保存、恢复与稳定星位', () => {
  const store = storage()
  const first = addWish([], { nickname: '', text: '平安' }, 'one', 123).value
  const second = addWish([first], { nickname: '小雪', text: '快乐' }, 'two', 124).value
  assert.equal(writeWishes(store, [first, second]), true)
  assert.deepEqual(readWishes(store), [first, second])
  assert.deepEqual(starPosition(readWishes(store)[1].slot), starPosition(second.slot))
  assert.equal(addWish([second], { nickname: '', text: '新愿' }, 'three').value.slot, 0)
})
test('损坏存储和满星空处理', () => {
  const store = storage()
  store.setItem(STORAGE_KEY, '{broken')
  assert.deepEqual(readWishes(store), [])
  const full = Array.from({length: MAX_WISHES}, (_, slot) => ({ slot }))
  assert.ok(addWish(full, {nickname: '', text: '愿望'}, 'extra').error)
  assert.equal(writeWishes({setItem() { throw new Error() }}, []), false)
})
