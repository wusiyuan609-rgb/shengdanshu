import React, { memo } from 'react'

// A seeded generator keeps the illustration stable across renders.
function random(seed) {
  let n = seed
  return () => ((n = (n * 1664525 + 1013904223) >>> 0) / 4294967296)
}

const rand = random(4125)
const greens = ['#0b352e', '#104639', '#155540', '#1e6349', '#287454', '#398260', '#589678']
const tiers = Array.from({ length: 9 }, (_, i) => ({
  top: 61 + i * 39,
  bottom: 143 + i * 38,
  width: 39 + i * 18,
}))
const boughs = tiers.flatMap((tier, index) => {
  const { top, bottom, width } = tier
  const branches = []
  for (let side of [-1, 1]) {
    for (let j = 1; j <= 5; j++) {
      const x1 = 300 + side * width * (j - 1) / 7
      const y1 = top + (bottom - top) * (j - 1) / 7 + 14
      const x2 = 300 + side * width * (j / 5) * (0.95 + rand() * .08)
      const y2 = top + (bottom - top) * (.66 + j * .065)
      const needles = []
      for (let k = 0; k < 15; k++) {
        const t = k / 15
        const x = x1 + (x2 - x1) * t
        const y = y1 + (y2 - y1) * t
        for (let d of [-1, 1]) {
          const len = (7 + rand() * 13) * (1 - t * .35)
          needles.push({ x, y, ex: x + side * len * .75, ey: y + d * len * .72, color: greens[Math.floor(rand() * greens.length)] })
        }
      }
      branches.push({ x1, y1, x2, y2, needles })
    }
  }
  const foliage = greens.map(color => ({
    color,
    d: branches.flatMap(b => b.needles.filter(n => n.color === color)
      .map(n => `M${n.x.toFixed(1)} ${n.y.toFixed(1)}L${n.ex.toFixed(1)} ${n.ey.toFixed(1)}`)).join(''),
  }))
  return [{ ...tier, branches, foliage, index }]
})

const colors = ['#ffbc50', '#f76862', '#64e8d1', '#8caaff', '#ffe3a0']
const ornaments = [
  [285,126,5,1],[316,145,5,0],[269,177,7,0],[332,190,7,1],
  [296,205,6,2],[249,224,7,1],[347,235,7,0],[277,252,8,0],
  [320,265,7,1],[225,276,7,2],[370,287,8,1],[258,302,8,1],
  [340,314,8,0],[203,332,8,0],[300,339,9,2],[388,342,8,2],
  [240,365,9,0],[359,377,9,1],[194,390,9,1],[282,395,8,1],
  [411,405,9,0],[328,416,9,0],[225,428,8,2],
]
const lights = Array.from({length: 77}, (_, i) => {
  const y = 103 + rand() * 330
  const spread = (y - 58) * .47
  return { x: 300 + (rand() * 2 - 1) * spread, y, color: colors[i % colors.length], delay: -(rand() * 4).toFixed(2) }
})
const garlands = [
  'M273 151 Q300 175 327 160', 'M251 204 Q292 230 350 209',
  'M226 258 Q285 286 372 263', 'M204 312 Q279 349 393 316',
  'M182 370 Q270 407 414 373', 'M170 412 Q270 451 432 420',
]

export const Tree = memo(function Tree() {
  return <svg className="tree-art" viewBox="0 0 600 510" role="img" aria-label="装饰着彩灯、金色花环和彩球的圣诞树">
    <defs>
      <radialGradient id="tree-halo"><stop stopColor="#40b68c" stopOpacity=".24"/><stop offset="1" stopColor="#40b68c" stopOpacity="0"/></radialGradient>
      <linearGradient id="pine" x2=".8" y2="1"><stop stopColor="#296b51"/><stop offset=".45" stopColor="#123f33"/><stop offset="1" stopColor="#082a25"/></linearGradient>
      <linearGradient id="gold" x2=".8" y2="1"><stop stopColor="#fff4b8"/><stop offset=".45" stopColor="#ffce69"/><stop offset="1" stopColor="#a96322"/></linearGradient>
      <filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <radialGradient id="bauble" cx=".3" cy=".25"><stop stopColor="#fff6d9"/><stop offset=".25" stopColor="currentColor"/><stop offset="1" stopColor="currentColor" stopOpacity=".6"/></radialGradient>
    </defs>
    <ellipse cx="300" cy="275" rx="260" ry="250" fill="url(#tree-halo)"/>
    <path d="M286 409 L283 474 Q300 480 318 474 L314 409Z" fill="#5e3c29"/>
    {[...boughs].reverse().map(({top,bottom,width,branches,foliage,index}) => <g key={index}>
      <path d={`M300 ${top} Q${300-width*.35} ${bottom-24} ${300-width} ${bottom-7} Q${300-width*.65} ${bottom-12} ${300-width*.48} ${bottom+2} Q300 ${bottom-8} ${300+width*.48} ${bottom+2} Q${300+width*.65} ${bottom-12} ${300+width} ${bottom-7} Q${300+width*.35} ${bottom-24} 300 ${top}Z`} fill="url(#pine)"/>
      {branches.map((b,i) => <g key={i}>
        <path d={`M${b.x1} ${b.y1} L${b.x2} ${b.y2}`} stroke="#24664b" strokeWidth="2" strokeLinecap="round"/>
      </g>)}
      {foliage.map(f => <path key={f.color} d={f.d} fill="none" stroke={f.color} strokeWidth="1.35" strokeLinecap="round"/>)}
    </g>)}
    {garlands.map((d,i) => <g key={i}><path d={d} fill="none" stroke="#ad732a" strokeWidth="3" opacity=".8"/><path d={d} fill="none" stroke="#f5cf79" strokeWidth="1.5" strokeDasharray="2 4"/></g>)}
    {ornaments.map(([x,y,r,c],i) => <g key={i}>
      <path d={`M${x} ${y-r-7} v7`} stroke="#bfa367" strokeWidth="1"/>
      <rect x={x-2.5} y={y-r-2} width="5" height="4" rx="1" fill="#d3ae62"/>
      <circle cx={x} cy={y} r={r} fill={['#d59b37','#d64a4e','#36a897'][c]} stroke="#f3d299" strokeOpacity=".5" strokeWidth=".8"/>
      <ellipse cx={x-r*.32} cy={y-r*.38} rx={r*.25} ry={r*.16} fill="#fff4d6" opacity=".8" transform={`rotate(-35 ${x-r*.32} ${y-r*.38})`}/>
    </g>)}
    {lights.map((l,i) => <g key={i} className="tree-light" style={{animationDelay: `${l.delay}s`}}>
      <circle cx={l.x} cy={l.y} r="5" fill={l.color} opacity=".25"/>
      <circle cx={l.x} cy={l.y} r="2.6" fill={l.color} filter="url(#glow)"/>
      <circle cx={l.x-.5} cy={l.y-.6} r="1" fill="#fff8df"/>
    </g>)}
    <g className="top-star">
      <path d="M300 14 L306 31 L324 32 L310 43 L315 60 L300 50 L285 60 L290 43 L276 32 L294 31Z" fill="#ffd274" opacity=".5" filter="url(#glow)"/>
      <path d="M300 14 L306 31 L324 32 L310 43 L315 60 L300 50 L285 60 L290 43 L276 32 L294 31Z" fill="url(#gold)" stroke="#ffe5a4" strokeWidth="1.2"/>
      <path d="M300 14 V39 L324 32 M300 39 L315 60 M300 39 L285 60 M300 39 L276 32" stroke="#fff3b4" strokeWidth=".9" opacity=".8"/>
    </g>
  </svg>
})

const skyRand = random(982)
const stars = Array.from({length: 140}, () => ({x:skyRand()*100,y:skyRand()*100,s:skyRand()*2+0.5,delay:skyRand()*5}))
const snow = Array.from({length: 48}, () => ({x:skyRand()*100,s:skyRand()*3+1,d:skyRand()*12+9,delay:skyRand()*-20}))
export const Sky = memo(function Sky() {
  return <div className="sky" aria-hidden="true">
    {stars.map((s,i) => <i key={'s'+i} className="sky-star" style={{left:s.x+'%',top:s.y+'%',width:s.s,height:s.s,animationDelay:-s.delay+'s'}}/>)}
    {snow.map((s,i) => <i key={'n'+i} className="snowflake" style={{left:s.x+'%',width:s.s,height:s.s,animationDuration:s.d+'s',animationDelay:s.delay+'s'}}/>)}
  </div>
})

export function Gift({ variant = 0 }) {
  const palettes = [['#a62d3c','#e95b62','#ffd27b'],['#17645e','#299b88','#f5ca72'],['#b98035','#e3b45e','#fff0af']]
  const [dark,light,ribbon] = palettes[variant]
  return <svg viewBox="0 0 100 88" aria-hidden="true" className="gift-art">
    <path d="M16 35 L51 44 L84 34 L84 71 L51 83 L16 73Z" fill={dark}/>
    <path d="M51 44 L84 34 V71 L51 83Z" fill={light}/>
    <path d="M29 39 L38 41 V79 L29 77Z M63 40 L72 37 V75 L63 79Z" fill={ribbon}/>
    <path d="M12 28 L47 20 L88 28 L52 40Z" fill={light}/>
    <path d="M12 28 L52 38 L52 49 L12 39Z" fill={dark}/>
    <path d="M52 38 L88 28 V39 L52 49Z" fill={light}/>
    <path d="M30 24 L40 22 L75 32 L65 35Z M35 34 L26 32 L61 22 L71 24Z M30 33 L40 36 V45 L30 43Z M63 35 L72 32 V43 L63 46Z" fill={ribbon}/>
    <g fill="none" stroke={ribbon} strokeWidth="4" strokeLinejoin="round">
      <path d="M49 27 C22 24 28 6 38 12 Q46 16 49 27Z"/>
      <path d="M49 27 C52 9 70 5 68 17 Q65 25 49 27Z"/>
    </g>
    <ellipse cx="49" cy="27" rx="5" ry="4" fill={ribbon}/>
  </svg>
}
