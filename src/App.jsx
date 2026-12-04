import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'

const HINT = 'Вареник немного замерз... Поможешь его согреть?'
const FINAL = 'Зимой теплее, когда ты рядом ❤️'
const HEARTS = ['❤️', '💗', '💖', '🧡', '💕']

const CARE = [
  { id: 'plaid', emoji: '🧶', label: 'Плед' },
  { id: 'cocoa', emoji: '☕', label: 'Какао' },
  { id: 'garland', emoji: '✨', label: 'Гирлянда' },
]

const rnd = (a, b) => a + Math.random() * (b - a)
const vibrate = (p) => {
  try {
    navigator.vibrate?.(p)
  } catch {
    /* не поддерживается */
  }
}

/* ---------- данные для частиц (генерируются один раз) ---------- */
const FLAKES = Array.from({ length: 26 }, () => ({
  l: rnd(0, 100), s: rnd(7, 18), d: rnd(9, 18), dl: -rnd(0, 16), dr: rnd(-50, 50),
}))
const LIGHTS = Array.from({ length: 20 }, () => ({
  l: rnd(0, 100), s: rnd(4, 9), d: rnd(8, 15), dl: -rnd(0, 14), dr: rnd(-40, 40),
}))
const FLOAT_HEARTS = Array.from({ length: 9 }, () => ({
  l: rnd(5, 95), s: rnd(12, 22), d: rnd(9, 16), dl: -rnd(0, 14), dr: rnd(-30, 30),
}))
const pv = (p) => ({
  '--l': `${p.l}%`, '--s': `${p.s}px`, '--d': `${p.d}s`, '--dl': `${p.dl}s`, '--dr': `${p.dr}px`,
})

/* ---------- гирлянда: провисающая нить + лампочки ---------- */
const SWAGS = 4
const sag = (t) => 6 + 34 * Math.sin(Math.PI * ((t * SWAGS) % 1))
const WIRE = Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'}${i * 10} ${sag(i / 100)}`).join(' ')
const BULB_COLORS = ['#FFD27A', '#FFB38A', '#FF9DB0', '#FFE9A8']
const BULBS = []
for (let s = 0; s < SWAGS; s++) {
  ;[0.2, 0.5, 0.8].forEach((f, k) => {
    const t = (s + f) / SWAGS
    BULBS.push({ left: t * 100, top: sag(t), color: BULB_COLORS[(s * 3 + k) % 4], delay: (s * 3 + k) * 0.23 })
  })
}

function Garland({ on }) {
  return (
    <div className={`garland${on ? ' on' : ''}`} aria-hidden>
      <svg viewBox="0 0 1000 70" preserveAspectRatio="none">
        <path d={WIRE} fill="none" stroke="#8A6F67" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      {BULBS.map((b, i) => (
        <i key={i} className="bulb" style={{ left: `${b.left}%`, top: b.top, '--c': b.color, animationDelay: `${b.delay}s` }} />
      ))}
    </div>
  )
}

/* ---------- Пушин ---------- */
function Cat({ plaid, cocoa, cold, shut }) {
  const fur = '#F4D3B0'
  const shade = '#E5B88C'
  return (
    <svg className="cat" viewBox="0 0 300 300" role="img" aria-label="Кот Вареник">
      <defs>
        <pattern id="plaidPattern" width="26" height="26" patternUnits="userSpaceOnUse">
          <rect width="26" height="26" fill="#F7CBD5" />
          <rect y="4" width="26" height="9" fill="#FFF4EA" />
          <rect x="0" y="18" width="26" height="3" fill="#EFA9B8" opacity=".7" />
        </pattern>
      </defs>

      {/* подушка */}
      <ellipse cx="150" cy="270" rx="112" ry="24" fill="#E3A0AE" />
      <ellipse cx="150" cy="262" rx="104" ry="20" fill="#F3BCC6" />
      <ellipse cx="150" cy="256" rx="70" ry="9" fill="#F9D3DA" opacity=".7" />

      {/* хвост */}
      <path d="M212 238 q52 -8 46 -62 q-3 -24 -24 -20" fill="none" stroke={fur} strokeWidth="19" strokeLinecap="round" />
      <path d="M241 158 q-6 -3 -10 -2" fill="none" stroke={shade} strokeWidth="19" strokeLinecap="round" />

      {/* тело */}
      <ellipse cx="150" cy="212" rx="74" ry="58" fill={fur} />
      <ellipse cx="150" cy="226" rx="42" ry="34" fill="#FFF1E0" />

      {/* плед */}
      <g className={`plaid${plaid ? ' on' : ''}`}>
        <path d="M84 184 Q150 160 216 184 L230 254 Q150 280 70 254 Z" fill="url(#plaidPattern)" />
        <path d="M84 184 Q150 160 216 184" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
        <path d="M120 176 q8 40 -4 84" fill="none" stroke="#C97C90" strokeOpacity=".25" strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* кружка с маршмэллоу */}
      <g className={`mug${cocoa ? ' on' : ''}`}>
        <path d="M168 224 q16 0 16 11 q0 11 -16 11" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        <rect x="130" y="214" width="40" height="36" rx="9" fill="#FFFDF8" />
        <rect x="130" y="228" width="40" height="8" fill="#F7A8B8" opacity=".8" />
        <ellipse cx="150" cy="216" rx="19" ry="5.5" fill="#7A4B3A" />
        <rect x="136" y="207" width="12" height="9" rx="4" fill="#fff" />
        <rect x="150" y="209" width="11" height="8" rx="4" fill="#FFF3F5" />
        <text x="150" y="246" fontSize="11" textAnchor="middle" fill="#F58FA5">♥</text>
      </g>
      {cocoa && (
        <g aria-hidden>
          <text className="steam s1" x="140" y="204" fontSize="13" fill="#F58FA5">♥</text>
          <text className="steam s2" x="152" y="204" fontSize="11" fill="#F7A8B8" style={{ '--sx': '9px' }}>♥</text>
          <text className="steam s3" x="162" y="204" fontSize="12" fill="#F58FA5" style={{ '--sx': '-6px' }}>♥</text>
        </g>
      )}

      {/* лапки */}
      <ellipse cx="127" cy="248" rx="15" ry="11" fill={fur} />
      <ellipse cx="173" cy="248" rx="15" ry="11" fill={fur} />
      <path d="M121 252 v-4 M127 253 v-5 M133 252 v-4" stroke={shade} strokeWidth="2" strokeLinecap="round" />
      <path d="M167 252 v-4 M173 253 v-5 M179 252 v-4" stroke={shade} strokeWidth="2" strokeLinecap="round" />

      {/* уши */}
      <g className={`ear ear-l${plaid ? ' relaxed' : ''}`}>
        <path d="M98 104 L104 54 L142 84 Z" fill={fur} stroke={fur} strokeWidth="8" strokeLinejoin="round" />
        <path d="M110 92 L112 68 L132 84 Z" fill="#F6A9B7" stroke="#F6A9B7" strokeWidth="4" strokeLinejoin="round" />
      </g>
      <g className={`ear ear-r${plaid ? ' relaxed' : ''}`}>
        <path d="M202 104 L196 54 L158 84 Z" fill={fur} stroke={fur} strokeWidth="8" strokeLinejoin="round" />
        <path d="M190 92 L188 68 L168 84 Z" fill="#F6A9B7" stroke="#F6A9B7" strokeWidth="4" strokeLinejoin="round" />
      </g>

      {/* голова */}
      <circle cx="150" cy="130" r="56" fill={fur} />
      <path d="M150 78 v13 M137 80 l3 11 M163 80 l-3 11" stroke={shade} strokeWidth="3" strokeLinecap="round" />

      {/* румянец */}
      <ellipse cx="110" cy="148" rx="12" ry="7.5" fill="#FF8FA6" opacity={cocoa ? 0.7 : 0.22} style={{ transition: 'opacity 1s' }} />
      <ellipse cx="190" cy="148" rx="12" ry="7.5" fill="#FF8FA6" opacity={cocoa ? 0.7 : 0.22} style={{ transition: 'opacity 1s' }} />

      {/* глаза */}
      {shut ? (
        <g fill="none" stroke="#4A3B40" strokeWidth="3.6" strokeLinecap="round">
          <path d="M116 131 q12 -12 24 0" />
          <path d="M160 131 q12 -12 24 0" />
        </g>
      ) : (
        <g className="eyes">
          <ellipse cx="128" cy="128" rx="7.5" ry="9" fill="#4A3B40" />
          <ellipse cx="172" cy="128" rx="7.5" ry="9" fill="#4A3B40" />
          <circle cx="130.5" cy="124.5" r="2.6" fill="#fff" />
          <circle cx="174.5" cy="124.5" r="2.6" fill="#fff" />
        </g>
      )}

      {/* мордочка */}
      <ellipse cx="150" cy="149" rx="22" ry="15" fill="#FFF3E4" />
      <path
        d="M144 141 h12 l-6 7 z"
        fill={cold ? '#FF8C9E' : '#F4A6B5'}
        stroke={cold ? '#FF8C9E' : '#F4A6B5'}
        strokeWidth="3"
        strokeLinejoin="round"
        style={{ transition: 'fill .9s, stroke .9s' }}
      />
      <path d="M150 148 v3 M150 151 q-5 6 -11 2 M150 151 q5 6 11 2" fill="none" stroke="#8A6F67" strokeWidth="2.2" strokeLinecap="round" />
      <g stroke="#C9A07E" strokeWidth="2" strokeLinecap="round" opacity=".85">
        <path d="M124 148 L90 141 M124 153 L90 158" />
        <path d="M176 148 L210 141 M176 153 L210 158" />
      </g>

      {/* облачко пара */}
      {cold && (
        <g className="puff" fill="#fff" fillOpacity=".85" stroke="#A9C0D6" strokeOpacity=".5">
          <circle cx="172" cy="158" r="5" />
          <circle cx="182" cy="154" r="7" />
          <circle cx="195" cy="150" r="9" />
        </g>
      )}
    </svg>
  )
}

/* ---------- звук: треск камина + музыкальная шкатулка в финале ---------- */
function useAmbient(on, finale) {
  const finaleRef = useRef(finale)
  finaleRef.current = finale

  useEffect(() => {
    if (!on) return undefined
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return undefined
    const ctx = new AC()
    ctx.resume?.()
    const master = ctx.createGain()
    master.gain.value = 0.8
    master.connect(ctx.destination)

    const len = ctx.sampleRate * 2
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = buf.getChannelData(0)
    let last = 0
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
      data[i] = Math.max(-1, Math.min(1, last * 3.5))
    }

    const hum = ctx.createBufferSource()
    hum.buffer = buf
    hum.loop = true
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 420
    const hg = ctx.createGain()
    hg.gain.value = 0.45
    hum.connect(lp)
    lp.connect(hg)
    hg.connect(master)
    hum.start()

    const timers = new Set()
    const later = (fn, ms) => {
      const t = setTimeout(() => {
        timers.delete(t)
        fn()
      }, ms)
      timers.add(t)
    }

    const crackle = () => {
      const t = ctx.currentTime
      const s = ctx.createBufferSource()
      s.buffer = buf
      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 1800
      const g = ctx.createGain()
      g.gain.setValueAtTime(rnd(0.5, 1.2), t)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.045)
      s.connect(hp)
      hp.connect(g)
      g.connect(master)
      s.start(t, rnd(0, 1.8), 0.06)
      later(crackle, rnd(120, 900))
    }

    const NOTES = [659.25, 783.99, 880, 783.99, 659.25, 523.25, 587.33, 659.25, 587.33, 523.25, 440, 523.25]
    let n = 0
    const bell = () => {
      if (finaleRef.current) {
        const t = ctx.currentTime
        const f = NOTES[n++ % NOTES.length]
        ;[[f, 0.07], [f * 2, 0.02]].forEach(([freq, vol]) => {
          const o = ctx.createOscillator()
          o.type = 'sine'
          o.frequency.value = freq
          const g = ctx.createGain()
          g.gain.setValueAtTime(vol, t)
          g.gain.exponentialRampToValueAtTime(0.0005, t + 1.4)
          o.connect(g)
          g.connect(master)
          o.start(t)
          o.stop(t + 1.5)
        })
      }
      later(bell, 620)
    }

    crackle()
    bell()

    return () => {
      timers.forEach(clearTimeout)
      try {
        hum.stop()
      } catch {
        /* уже остановлен */
      }
      ctx.close()
    }
  }, [on])
}

/* ---------- приложение ---------- */
export default function App() {
  const [done, setDone] = useState({ plaid: false, cocoa: false, garland: false })
  const [finale, setFinale] = useState(false)
  const [petting, setPetting] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const [bursts, setBursts] = useState([])
  const idRef = useRef(0)
  const lastPet = useRef(0)
  const petTimer = useRef(null)

  const count = Object.values(done).filter(Boolean).length
  const warm = finale ? 1 : Math.min(1, count * 0.2 + (done.garland ? 0.4 : 0))

  useAmbient(soundOn, finale)

  const spawn = useCallback((items) => {
    const stamped = items.map((it) => ({ ...it, id: ++idRef.current }))
    setBursts((b) => [...b, ...stamped])
    setTimeout(() => setBursts((b) => b.filter((x) => !stamped.some((s) => s.id === x.id))), 1400)
  }, [])

  const press = (id) => {
    setDone((d) => ({ ...d, [id]: true }))
    vibrate(15)
  }

  // все три нажаты → короткая пауза → финал
  useEffect(() => {
    if (count !== 3 || finale) return undefined
    const t = setTimeout(() => setFinale(true), 700)
    return () => clearTimeout(t)
  }, [count, finale])

  // «мурчание» вибрацией
  useEffect(() => {
    if (!finale) return undefined
    vibrate([60, 40, 60])
    const t = setInterval(() => vibrate([30, 50, 30, 50, 30]), 1600)
    return () => {
      clearInterval(t)
      vibrate(0)
    }
  }, [finale])

  useEffect(() => () => clearTimeout(petTimer.current), [])

  const onPet = (e) => {
    const now = performance.now()
    if (now - lastPet.current < 140) return
    lastPet.current = now
    setPetting(true)
    clearTimeout(petTimer.current)
    petTimer.current = setTimeout(() => setPetting(false), 700)
    spawn([{
      h: HEARTS[Math.floor(Math.random() * HEARTS.length)],
      x: e.clientX + rnd(-16, 16), y: e.clientY - 10, dx: rnd(-20, 20), dy: -rnd(70, 120), s: rnd(0.7, 1.2),
    }])
    vibrate(8)
  }

  const onRootClick = (e) => {
    if (!finale || e.target.closest('button')) return
    const n = 9
    spawn(
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + rnd(0, 0.5)
        const r = rnd(70, 130)
        return {
          h: HEARTS[Math.floor(Math.random() * HEARTS.length)],
          x: e.clientX, y: e.clientY, dx: Math.cos(a) * r, dy: Math.sin(a) * r - 20, s: rnd(0.7, 1.4),
        }
      }),
    )
    vibrate(12)
  }

  const reset = () => {
    setDone({ plaid: false, cocoa: false, garland: false })
    setFinale(false)
    setBursts([])
  }

  const cold = !done.plaid && !finale
  const catClass = finale ? 'sway' : cold ? 'shiver' : 'breathe'

  return (
    <div className={`app${finale ? ' is-finale' : ''}`} style={{ '--warm': warm }} onClick={onRootClick}>
      <div className="bg bg-cold" />
      <div className="bg bg-warm" />

      <div className="particles snow" aria-hidden>
        {FLAKES.map((p, i) => <span key={i} className="flake" style={pv(p)} />)}
      </div>
      <div className="particles glow" aria-hidden>
        {LIGHTS.map((p, i) => <span key={i} className="light" style={pv(p)} />)}
        {FLOAT_HEARTS.map((p, i) => <span key={i} className="fheart" style={pv(p)}>♥</span>)}
      </div>

      <div className={`bokeh${done.garland ? ' on' : ''}`} aria-hidden>
        <span /><span /><span /><span />
      </div>
      <Garland on={done.garland} />

      <button
        className={`sound${soundOn ? ' on' : ''}`}
        onClick={() => setSoundOn((v) => !v)}
        aria-label={soundOn ? 'Выключить звук' : 'Включить звук'}
      >
        ♪
      </button>

      <header className="top">
        <p className={`hint${finale ? ' hide' : ''}`}>{HINT}</p>
        <h1 className={`final${finale ? ' show' : ''}`}>{FINAL}</h1>
      </header>

      <main className="stage">
        <div className="island" />
        <div className={`cat-wrap ${catClass}`} onPointerMove={onPet}>
          <Cat plaid={done.plaid} cocoa={done.cocoa} cold={count < 2 && !finale} shut={petting || finale} />
        </div>
      </main>

      <footer className={`care${finale ? ' gone' : ''}`}>
        {CARE.map((c) => (
          <button
            key={c.id}
            className={`care-btn${done[c.id] ? ' done' : ''}`}
            onClick={() => press(c.id)}
            disabled={done[c.id]}
            aria-label={c.label}
          >
            <span className="bubble">{c.emoji}</span>
            <span className="cap">{c.label}</span>
          </button>
        ))}
      </footer>

      <button className={`replay${finale ? ' show' : ''}`} onClick={reset} aria-label="Сыграть ещё раз">
        ↻
      </button>

      {bursts.map((b) => (
        <span
          key={b.id}
          className="burst"
          style={{ left: b.x, top: b.y, '--dx': `${b.dx}px`, '--dy': `${b.dy}px`, '--sc': b.s }}
        >
          {b.h}
        </span>
      ))}
    </div>
  )
}
