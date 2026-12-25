export const STORAGE_KEY = 'xingxue-wishes-v1'
export const MAX_WISHES = 24

export function validateWish(nickname, text) {
  const name = typeof nickname === 'string' ? nickname.trim() : ''
  const wish = typeof text === 'string' ? text.trim() : ''
  if (name.length > 20) return { error: '昵称最多 20 字。' }
  if (!wish) return { error: '请先写下你的心愿。' }
  if (wish.length > 200) return { error: '心愿最多 200 字。' }
  return { value: { nickname: name, text: wish } }
}

export function readWishes(storage) {
  try {
    const data = JSON.parse(storage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(data)) return []
    const slots = new Set()
    const ids = new Set()
    return data.filter(item => {
      if (!item || typeof item.id !== 'string' || ids.has(item.id) ||
          !Number.isInteger(item.slot) || item.slot < 0 || item.slot >= MAX_WISHES ||
          slots.has(item.slot) || !validateWish(item.nickname, item.text).value) return false
      slots.add(item.slot)
      ids.add(item.id)
      return true
    }).slice(0, MAX_WISHES)
  } catch { return [] }
}

export function writeWishes(storage, wishes) {
  try { storage.setItem(STORAGE_KEY, JSON.stringify(wishes)); return true } catch { return false }
}

export function addWish(wishes, value, id, now = Date.now()) {
  const checked = validateWish(value.nickname, value.text)
  if (!checked.value) return { error: checked.error }
  const used = new Set(wishes.map(w => w.slot))
  const slot = Array.from({length: MAX_WISHES}, (_, i) => i).find(i => !used.has(i))
  if (slot === undefined) return { error: '星空已满，请先在「我的心愿」中删除一颗星星。' }
  return { value: { ...checked.value, id, slot, createdAt: now } }
}

// Fixed grid with a small deterministic offset gives each slot a stable position.
export function starPosition(slot) {
  return { left: (6 + (slot % 8) * 12.4 + ((slot * 7) % 5) * .5) + '%',
    top: (19 + Math.floor(slot / 8) * 30 + ((slot * 3) % 5) * 1.5) + '%' }
}
