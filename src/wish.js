export const DEFAULT_WISH = '愿这个冬天有温暖的陪伴，愿新的一年好事如约而至。圣诞快乐！'

export function readWish(search) {
  const params = new URLSearchParams(search)
  return {
    name: (params.get('name') || '').slice(0, 30),
    wish: (params.get('wish') || DEFAULT_WISH).slice(0, 240),
  }
}

export function shareUrl(href, name, wish) {
  const url = new URL(href)
  url.search = ''
  url.hash = ''
  if (name.trim()) url.searchParams.set('name', name.trim().slice(0, 30))
  const text = wish.trim().slice(0, 240)
  if (text && text !== DEFAULT_WISH) url.searchParams.set('wish', text)
  return url.href
}
