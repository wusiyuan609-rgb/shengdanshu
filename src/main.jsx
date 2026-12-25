import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Gift, Sky, Tree } from './scene'
import { DEFAULT_WISH, readWish, shareUrl } from './wish'
import { Modal } from './ui'
import WishFeatures from './WishFeatures'
import './style.css'

const gifts = [
  { title: '冬日暖意', en: 'WINTER WARMTH', icon: '✦' },
  { title: '新年心愿', en: 'NEW YEAR WISH', icon: '✧' },
  { title: '星光祝福', en: 'STARRY WISH', icon: '✷' },
]

function readSharedWish() {
  return readWish(window.location.search)
}

function Icon({ name, size = 20 }) {
  const paths = {
    sparkle: <><path d="m12 2 2.3 7.2L22 12l-7.7 2.8L12 22l-2.3-7.2L2 12l7.7-2.8Z"/></>,
    share: <><path d="M12 16V3m-5 5 5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></>,
    snow: <><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M3.5 10l4-1-1-4M20.5 14l-4 1 1 4M3.5 14l4 1-1 4M20.5 10l-4-1 1-4"/></>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Particles() {
  return <div className="burst" aria-hidden="true">{Array.from({length: 32}, (_, i) => {
    const angle = i * Math.PI * 2 / 32
    const distance = 85 + (i % 5) * 24
    return <i key={i} style={{'--dx': Math.cos(angle)*distance+'px', '--dy': Math.sin(angle)*distance+'px', '--hue': [40, 350, 170, 210][i%4], '--delay': (i%4)*.035+'s'}}/>
  })}</div>
}

function App() {
  const [shared] = useState(readSharedWish)
  const [name, setName] = useState(shared.name)
  const [wish, setWish] = useState(shared.wish)
  const [motion, setMotion] = useState(() => {
    try { return localStorage.getItem('christmas-motion') !== 'off' } catch { return true }
  })
  const [systemReduced, setSystemReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [modal, setModal] = useState(null)
  const [giftIndex, setGiftIndex] = useState(0)
  const [copied, setCopied] = useState(false)
  const linkRef = useRef(null)
  const reduced = !motion || systemReduced
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setSystemReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    try { localStorage.setItem('christmas-motion', motion ? 'on' : 'off') } catch { /* storage may be unavailable */ }
  }, [motion])
  const url = shareUrl(window.location.href, name, wish)
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      linkRef.current?.focus()
      linkRef.current?.select()
      setCopied(false)
    }
  }
  function openGift(i) { setGiftIndex(i); setModal('gift') }
  function closeModal() { setModal(null); setCopied(false) }
  return <div className={'app' + (reduced ? ' reduced' : '')}>
    <Sky/>
    <header className="site-header">
      <a className="brand" href={window.location.pathname} aria-label="星雪圣诞首页">
        <span className="brand-mark"><Icon name="sparkle" size={25}/></span>
        <span>星雪圣诞 <small>CHRISTMAS WISHES</small></span>
      </a>
      <div className="header-actions">
        <button className="motion-button" onClick={() => setMotion(!motion)} aria-pressed={motion}
          aria-label={systemReduced ? '系统已减少动态效果' : motion ? '关闭动态效果' : '开启动态效果'}
          disabled={systemReduced} title={systemReduced ? '系统已启用减少动态效果' : '切换动态效果'}>
          <Icon name="snow" size={18}/><span>{systemReduced ? '系统已减少动态' : motion ? '动态开启' : '动态关闭'}</span>
        </button>
        <button className="share-button" onClick={() => setModal('share')}><Icon name="share" size={17}/><span>分享祝福</span></button>
      </div>
    </header>
    <main>
      <section className="intro">
        <div className="eyebrow"><span/> CHRISTMAS WISHES <span/></div>
        <h1>圣诞快乐<span className="title-dot"> ✦</span></h1>
        <p>在星雪之间，送你一份冬日祝福</p>
      </section>
      <section className="scene" aria-label="圣诞树与礼物">
        <div className="scene-note note-left"><span className="note-line"/><span>DECEMBER<br/><b>25</b></span></div>
        <div className="scene-note note-right"><span className="note-line"/><span>✧<br/>冬日限定</span></div>
        <div className="tree-wrap">
          <Tree/>
          <div className="snow-ground"/>
          <div className="gifts">
            {gifts.map((g,i) => <button key={g.en} className={'gift gift-'+i} onClick={() => openGift(i)} aria-label={'打开礼物 '+(i+1)+'，'+g.title}>
              <Gift variant={i}/><span className="gift-index">0{i+1}</span>
            </button>)}
          </div>
        </div>
      </section>
      <div className="gift-hint"><span className="hint-line"/><Icon name="sparkle" size={15}/><span>点击礼物盒，开启圣诞祝福</span><span className="hint-line"/></div>
      <WishFeatures/>
    </main>
    <footer><span>✦</span> MADE WITH WARMTH <span>✦</span></footer>
    {modal === 'gift' && <Modal onClose={closeModal} label="圣诞祝福卡" className="wish-modal">
      <Particles/>
      <div className="card-icon"><Gift variant={giftIndex}/></div>
      <div className="modal-eyebrow">{gifts[giftIndex].en}</div>
      <h2>{name.trim() ? '致 ' + name.trim() : gifts[giftIndex].title}</h2>
      <p className="wish-text">{wish.trim() || DEFAULT_WISH}</p>
      <div className="card-divider">✦</div>
      <button className="primary-button" onClick={closeModal}>收下祝福</button>
    </Modal>}
    {modal === 'share' && <Modal onClose={closeModal} label="制作分享链接">
      <div className="modal-eyebrow">SEND A WISH</div>
      <h2>分享圣诞祝福</h2>
      <p className="form-intro">写下专属祝福，生成链接送给朋友。</p>
      <label>朋友的名字 <small>选填</small><input value={name} maxLength={30} onChange={e => {setName(e.target.value); setCopied(false)}} placeholder="输入朋友的名字"/></label>
      <label>祝福语<textarea value={wish} maxLength={240} rows={4} onChange={e => {setWish(e.target.value); setCopied(false)}}/><small className="counter">{wish.length}/240</small></label>
      <label>分享链接<input ref={linkRef} readOnly value={url} onFocus={e => e.target.select()}/></label>
      <button className="primary-button" onClick={copyLink}><Icon name="share" size={17}/>{copied ? '链接已复制' : '复制分享链接'}</button>
      <p className="copy-status" aria-live="polite">{copied ? '可以粘贴给你的朋友了。' : '也可以选中链接手动复制。'}</p>
    </Modal>}
  </div>
}

createRoot(document.getElementById('root')).render(<App/>)
