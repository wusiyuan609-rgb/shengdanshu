import React, { useEffect, useState } from 'react'
import { Modal, WishStar } from './ui'
import { addWish, readWishes, starPosition, validateWish, writeWishes } from './wishes'
import './wishes.css'

const CLOUD = import.meta.env.MODE === 'cloud'

function newId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  // Local record identifiers do not grant access to an account.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const n = Math.floor(Math.random() * 16)
    return (c === 'x' ? n : (n & 3) | 8).toString(16)
  })
}

function loadLocal() {
  try { return readWishes(window.localStorage) } catch { return [] }
}

function clientId() {
  try {
    let id = localStorage.getItem('xingxue-client')
    if (!id) {
      id = newId()
      localStorage.setItem('xingxue-client', id)
    }
    return id
  } catch { return '' }
}

export default function WishFeatures() {
  const [local, setLocal] = useState(loadLocal)
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)
  const [nickname, setNickname] = useState('')
  const [text, setText] = useState('')
  const [publicWish, setPublicWish] = useState(false)
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [flight, setFlight] = useState(0)
  const [wall, setWall] = useState([])
  const [wallState, setWallState] = useState('idle')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const sync = () => setLocal(loadLocal())
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => { setNotice(''); setFlight(0) }, 3800)
    return () => clearTimeout(timer)
  }, [notice, flight])

  function openForm() {
    setError(''); setConsent(false); setPublicWish(false); setModal('form')
  }
  function close() { setModal(null); setError('') }
  function saveLocal(next) {
    try {
      if (!writeWishes(localStorage, next)) throw new Error()
      setLocal(next)
      return true
    } catch { setError('浏览器无法保存心愿，请检查本机存储是否可用。'); return false }
  }
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const checked = validateWish(nickname, text)
    if (!checked.value) { setError(checked.error); return }
    if (publicWish && !consent) { setError('请确认心愿将公开展示。'); return }
    setError('')
    if (publicWish && CLOUD) {
      const client = clientId()
      if (!client) { setError('公开发布需要浏览器本机存储，请改用本机许愿。'); return }
      setBusy(true)
      try {
        const response = await fetch('/api/wishes', { method: 'POST', headers: {'Content-Type':'application/json'},
          body: JSON.stringify({...checked.value, client, consent: true}) })
        const result = await response.json()
        if (!response.ok) { setError(result.error || '发布失败，请稍后重试。'); return }
      } catch { setError('心愿墙暂时无法连接，请稍后重试或选择本机许愿。'); return }
      finally { setBusy(false) }
    } else {
      const added = addWish(local, checked.value, newId())
      if (added.error) { setError(added.error); return }
      if (!saveLocal([...local, added.value])) return
    }
    setNickname(''); setText(''); setConsent(false)
    setModal(null)
    setFlight(Date.now())
    setNotice(publicWish ? '你的心愿已点亮共享星空' : '你的心愿已点亮这片星空')
  }
  async function openWall() {
    setModal('wall'); setWallState('loading')
    try {
      const response = await fetch('/api/wishes')
      if (!response.ok) throw new Error()
      const result = await response.json()
      setWall(Array.isArray(result.wishes) ? result.wishes : [])
      setWallState('ready')
    } catch { setWallState('error') }
  }
  function showWish(wish) { setSelected(wish); setError(''); setModal('detail') }
  function remove(id) {
    if (saveLocal(local.filter(w => w.id !== id))) { setError(''); setModal('mine') }
  }
  return <section className="wish-features" aria-label="圣诞许愿">
    <div className="wish-actions">
      <button className="wish-action" onClick={openForm}><WishStar size={18}/>向星空许愿</button>
      <button className="quiet-action" onClick={() => {setError(''); setModal('mine')}}>我的心愿</button>
      {CLOUD && <button className="quiet-action" onClick={openWall}>共享心愿墙</button>}
    </div>
    {local.length > 0 && <div className="constellation" aria-label="本机心愿星空">
      <div className="constellation-label">我的心愿星空</div>
      {local.map((w, i) => <button key={w.id} className="wish-star" style={starPosition(w.slot)}
        aria-label={'查看心愿 ' + (i+1)} title="查看心愿" onClick={() => showWish(w)}><WishStar size={23}/></button>)}
    </div>}
    <p className="storage-note">本机心愿保存在当前浏览器中{CLOUD ? '，也可选择公开发布' : ''}</p>
    {notice && <div className="wish-notice" role="status">{notice}</div>}
    {flight !== 0 && <div key={flight} className="wish-flight" aria-hidden="true">
      <WishStar size={36}/>
      {Array.from({length: 12}, (_, i) => <i key={i} style={{'--angle': (i * 30) + 'deg'}}/>)}
    </div>}
    {modal === 'form' && <Modal onClose={close} label="把心愿交给星空" className="wish-form-modal">
      <div className="modal-eyebrow">MAKE A WISH</div>
      <h2>把心愿交给星空</h2>
      <p className="form-intro">写下此刻的愿望，点亮一颗圣诞星星。</p>
      <form onSubmit={submit}>
        <label>昵称 <small>选填</small><input value={nickname} maxLength={20} onChange={e => setNickname(e.target.value)} placeholder="你的昵称"/></label>
        <label>心愿<textarea value={text} maxLength={200} rows={4} required onChange={e => setText(e.target.value)} placeholder="我希望……"/><small className="counter">{text.length}/200</small></label>
        {CLOUD && <fieldset className="publish-options"><legend>保存方式</legend>
          <label><input type="radio" checked={!publicWish} onChange={() => {setPublicWish(false); setConsent(false)}}/> 仅保存在本机</label>
          <label><input type="radio" checked={publicWish} onChange={() => setPublicWish(true)}/> 公开到共享心愿墙</label>
          {publicWish && <label><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)}/> 我同意昵称和心愿向所有访客公开</label>}
        </fieldset>}
        {!CLOUD && <p className="storage-note">心愿仅保存在当前浏览器。</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button" disabled={busy} type="submit"><WishStar size={17}/>{busy ? '正在点亮…' : '点亮我的心愿'}</button>
      </form>
    </Modal>}
    {modal === 'mine' && <Modal onClose={close} label="我的心愿">
      <div className="modal-eyebrow">MY WISHES</div><h2>我的心愿</h2>
      <p className="form-intro">这些心愿保存在当前浏览器中。</p>
      {local.length === 0 ? <p className="empty-wishes">星空还在等待你的第一颗心愿星。</p> :
        <ul className="wish-list">{local.map(w => <li key={w.id}>
          <button className="list-wish" onClick={() => showWish(w)}><WishStar size={17}/><span>{w.text}</span></button>
          <button className="delete-wish" onClick={() => {setSelected(w); setModal('delete')}}>删除</button>
        </li>)}</ul>}
      {error && <p role="alert" className="form-error">{error}</p>}
      <button className="primary-button" onClick={openForm}>写下心愿</button>
    </Modal>}
    {modal === 'detail' && selected && <Modal onClose={close} label="心愿星">
      <div className="modal-eyebrow">WISH STAR</div><h2><WishStar/> {selected.nickname || '一颗心愿星'}</h2>
      <p className="wish-text">{selected.text}</p><button className="primary-button" onClick={() => setModal('mine')}>查看我的心愿</button>
    </Modal>}
    {modal === 'delete' && selected && <Modal onClose={() => setModal('mine')} label="删除心愿">
      <h2>删除这颗心愿星？</h2><p className="wish-text">{selected.text}</p>
      <button className="primary-button" onClick={() => remove(selected.id)}>确认删除</button>
      <button className="quiet-action" onClick={() => setModal('mine')}>取消</button>
      {error && <p role="alert">{error}</p>}
    </Modal>}
    {modal === 'wall' && <Modal onClose={close} label="共享心愿墙">
      <div className="modal-eyebrow">SHARED WISHES</div><h2>共享心愿墙</h2>
      <p className="form-intro">这里展示访客主动公开的心愿。</p>
      {wallState === 'loading' && <p role="status">正在寻找星光…</p>}
      {wallState === 'error' && <p role="alert">心愿墙暂时无法加载。<button className="quiet-action" onClick={openWall}>重试</button></p>}
      {wallState === 'ready' && (wall.length ? <ul className="wish-list">{wall.map(w => <li key={w.id}><div><strong>{w.nickname || '匿名访客'}</strong><p className="wish-text">{w.text}</p></div></li>)}</ul> : <p>还没有公开心愿。</p>)}
      <button className="primary-button" onClick={openForm}>写下心愿</button>
    </Modal>}
  </section>
}
