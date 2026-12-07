import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'

type NavItem = { label: string; href: string; id: string }
type Ability = { index: string; name: string; jp: string; desc: string; icon: 'infinity' | 'eye' | 'burst' | 'domain' }
type GalleryItem = { src: string; alt: string; title: string; sub: string; span: string }
type StoryItem = { era: string; title: string; text: string }

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Abilities', href: '#abilities', id: 'abilities' },
  { label: 'Gallery', href: '#gallery', id: 'gallery' },
  { label: 'Story', href: '#story', id: 'story' },
]

const PROFILE = [
  { label: 'Full Name', value: 'Satoru Gojo' },
  { label: 'Alias', value: 'The Strongest, The Honored One', accent: true },
  { label: 'Anime', value: 'Jujutsu Kaisen' },
  { label: 'Age', value: '28' },
  { label: 'Height', value: "190 cm (6'3\")" },
  { label: 'Affiliation', value: 'Tokyo Jujutsu High' },
  { label: 'Grade', value: 'Special Grade', accent: true },
  { label: 'Born', value: 'December 7, 1989' },
]

const PERSONALITY = ['Charismatic', 'Fearless', 'Unconventional', 'Playful', 'Ruthless in Battle', 'Protective Mentor', 'Unapologetically Confident']

const ABILITIES: Ability[] = [
  { index: '01', name: 'Limitless', jp: '無下限呪術 / Mukagen', desc: 'An inherited technique that manipulates space at an atomic level. It brings the concept of infinity into reality, making direct attacks impossible to land.', icon: 'infinity' },
  { index: '02', name: 'Six Eyes', jp: '六眼 / Rikugan', desc: 'A rare ocular jujutsu that grants extraordinary perception and near-zero cursed energy consumption, allowing Gojo to operate at an impossible efficiency.', icon: 'eye' },
  { index: '03', name: 'Hollow Purple', jp: '虚式 茈 / Kyoshiki: Murasaki', desc: 'A secret technique that merges attraction and repulsion, creating an imaginary mass that erases everything in its path from existence.', icon: 'burst' },
  { index: '04', name: 'Unlimited Void', jp: '無量空処 / Muryokusho', desc: 'A domain expansion that floods the target with infinite information, paralyzing their mind and body by forcing them to perceive everything at once.', icon: 'domain' },
]

const STATS = [
  { name: 'Cursed Energy', value: 100 },
  { name: 'Combat Skill', value: 98 },
  { name: 'Speed & Reflexes', value: 99 },
  { name: 'Intelligence', value: 96 },
  { name: 'Domain Mastery', value: 100 },
]

const GALLERY: GalleryItem[] = [
  { src: '/gojo-visuals/gojo-01.jpeg', alt: 'Satoru Gojo portrait with intense blue eyes and a dark cinematic mood', title: 'The Honored One', sub: 'Limitless presence', span: 'span-hero' },
  { src: '/gojo-visuals/gojo-04.jpeg', alt: 'Satoru Gojo in a stylized close-up with icy tones', title: 'Six Eyes Unveiled', sub: 'Perception beyond reality', span: 'span-tall' },
  { src: '/gojo-visuals/gojo-06.jpeg', alt: 'Satoru Gojo standing with calm confidence', title: 'Limitless', sub: 'The space between', span: 'span-mid' },
  { src: '/gojo-visuals/gojo-08.jpeg', alt: 'Satoru Gojo profile portrait', title: 'The Strongest', sub: 'Calm before the storm', span: 'span-small' },
  { src: '/gojo-visuals/gojo-02.jpeg', alt: 'Satoru Gojo cinematic portrait with dramatic lighting', title: 'Hollow Purple', sub: 'Imaginary mass, real destruction', span: 'span-wide' },
  { src: '/gojo-visuals/gojo-03.jpeg', alt: 'Satoru Gojo in a cool-toned composition', title: 'Infinite Calm', sub: 'Power without effort', span: 'span-mid' },
  { src: '/gojo-visuals/gojo-07.jpeg', alt: 'Satoru Gojo with a sharp confident expression', title: 'Special Grade', sub: 'A class of his own', span: 'span-small' },
]

const STORY: StoryItem[] = [
  { era: 'Origin', title: 'Born With the Impossible', text: 'Satoru Gojo was born into the prestigious Gojo clan as the first person in four hundred years to inherit both the Limitless technique and the Six Eyes. His birth alone shifted the balance of the jujutsu world — curses grew weaker, and the underworld took notice. From the very beginning, he was not just gifted; he was a phenomenon.' },
  { era: 'Awakening', title: 'The Honored One', text: "During a near-fatal battle in his youth, Gojo pushed beyond his limits and awakened the true potential of his technique. In that moment of clarity, he understood the core of cursed energy and reversed it, achieving a state few sorcerers could even comprehend. It was then he embodied the words: \"Throughout Heaven and Earth, I alone am the honored one.\"" },
  { era: 'Philosophy', title: 'A Teacher Who Changes the World', text: 'Rather than ruling the jujutsu world through fear, Gojo chose to reform it from within. As a teacher at Tokyo Jujutsu High, he dedicated himself to raising a new generation of sorcerers who could stand beside him — not beneath him. His goal was never just to be the strongest, but to make strength unnecessary.' },
  { era: 'Legacy', title: 'The Burden of Being the Strongest', text: "Gojo's power made him a symbol, a shield, and a target. Allies relied on him. Enemies feared him. Yet behind the blindfold and the easy smile lived a man carrying the weight of an entire world. His legacy is not only defined by overwhelming power, but by the future he fought to protect." },
]

const HERO_IMAGE = '/gojo-visuals/gojo-04.jpeg'
const HERO_FALLBACK = '/gojo-visuals/gojo-01.jpeg'
const ABOUT_IMAGE = '/gojo-visuals/gojo-02.jpeg'
const ABOUT_FALLBACK = '/gojo-visuals/gojo-06.jpeg'
const STORY_IMAGE = '/gojo-visuals/gojo-03.jpeg'
const STORY_FALLBACK = '/gojo-visuals/gojo-07.jpeg'

function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const nav = document.querySelector('.site-nav') as HTMLElement | null
  const offset = (nav?.offsetHeight || 78) + 14
  const top = el.getBoundingClientRect().top + window.scrollY - offset
  window.scrollTo({ top: Math.max(top, 0), behavior: prefersReduced ? 'auto' : 'smooth' })
}

function useIsDesktopPointer() {
  const [isDesktop, setIsDesktop] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine) and (hover: hover)')
    const update = () => setIsDesktop(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return isDesktop
}

function Icon({ name }: { name: string }) {
  const common = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  switch (name) {
    case 'infinity': return <svg {...common}><path d="M18.178 8c-2.297 0-4.178 2.239-6.178 4 2 1.761 3.881 4 6.178 4 2.11 0 3.822-1.79 3.822-4s-1.712-4-3.822-4z" /><path d="M5.822 8C8.12 8 10 10.239 12 12c-2 1.761-3.88 4-6.178 4-2.11 0-3.822-1.79-3.822-4s1.712-4 3.822-4z" /></svg>
    case 'eye': return <svg {...common}><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" /><circle cx="12" cy="12" r="2.8" /><circle cx="12" cy="12" r="0.8" fill="currentColor" stroke="none" /></svg>
    case 'burst': return <svg {...common}><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" /><circle cx="12" cy="12" r="3" /></svg>
    case 'domain': return <svg {...common}><circle cx="12" cy="12" r="8" /><ellipse cx="12" cy="12" rx="8" ry="3.2" /><path d="M12 4v16M4.5 9.5c2 .8 4.7 1.3 7.5 1.3s5.5-.5 7.5-1.3M4.5 14.5c2-.8 4.7-1.3 7.5-1.3s5.5.5 7.5 1.3" /></svg>
    case 'arrow': return <svg {...common}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    case 'play': return <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="6,4 20,12 6,20" /></svg>
    case 'close': return <svg {...common}><path d="M6 6l12 12M18 6 6 18" /></svg>
    case 'chevLeft': return <svg {...common}><path d="M15 18l-6-6 6-6" /></svg>
    case 'chevRight': return <svg {...common}><path d="M9 6l6 6-6 6" /></svg>
    case 'up': return <svg {...common}><path d="M12 19V5M6 11l6-6 6 6" /></svg>
    case 'expand': return <svg {...common}><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
    default: return null
  }
}

function Reveal({ children, delay = 0, y = 28, className = '', style }: { children: React.ReactNode; delay?: number; y?: number; className?: string; style?: React.CSSProperties }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement | null>(null)
  const inView = useInView(ref, { once: true, margin: '-10% 0px -8% 0px' })
  return (
    <motion.div ref={ref} className={className} style={style}
      initial={reduce ? false : { opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : (reduce ? {} : { opacity: 0, y })}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] as const, delay }}>
      {children}
    </motion.div>
  )
}

function MagneticButton({ children, className = '', onClick, ariaLabel }: { children: React.ReactNode; className?: string; onClick?: () => void; ariaLabel?: string }) {
  const reduce = useReducedMotion()
  const isDesktop = useIsDesktopPointer()
  const ref = useRef<HTMLButtonElement | null>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const onMove = (e: React.MouseEvent) => {
    if (reduce || !isDesktop || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    setOffset({ x: (e.clientX - (rect.left + rect.width / 2)) * 0.25, y: (e.clientY - (rect.top + rect.height / 2)) * 0.25 })
  }
  const reset = () => setOffset({ x: 0, y: 0 })
  return (
    <button ref={ref} type="button" className={className} aria-label={ariaLabel} onClick={onClick} onMouseMove={onMove} onMouseLeave={reset} onBlur={reset} style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}>
      {children}
    </button>
  )
}

function CustomCursor() {
  const isDesktop = useIsDesktopPointer()
  const ringRef = useRef<HTMLDivElement | null>(null)
  const dotRef = useRef<HTMLDivElement | null>(null)
  const pos = useRef({ x: 0, y: 0 })
  const ringPos = useRef({ x: 0, y: 0 })
  const [hovering, setHovering] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!isDesktop) return
    document.body.classList.add('has-custom-cursor')
    let raf = 0
    const onMove = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY }
      setVisible(true)
      if (dotRef.current) dotRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
    }
    const onOver = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null
      setHovering(!!t?.closest('a,button,[role="button"],.gallery-item,input,textarea'))
    }
    const onLeave = () => setVisible(false)
    const onEnter = () => setVisible(true)
    const loop = () => {
      ringPos.current.x += (pos.current.x - ringPos.current.x) * 0.18
      ringPos.current.y += (pos.current.y - ringPos.current.y) * 0.18
      if (ringRef.current) ringRef.current.style.transform = `translate(${ringPos.current.x}px, ${ringPos.current.y}px)`
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseover', onOver)
    document.addEventListener('mouseleave', onLeave)
    document.addEventListener('mouseenter', onEnter)
    raf = requestAnimationFrame(loop)
    return () => {
      document.body.classList.remove('has-custom-cursor')
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseover', onOver)
      document.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('mouseenter', onEnter)
      cancelAnimationFrame(raf)
    }
  }, [isDesktop])

  if (!isDesktop) return null
  return (
    <>
      <div ref={ringRef} className={`custom-cursor ${visible ? 'visible' : ''} ${hovering ? 'hovering' : ''}`} aria-hidden="true" />
      <div ref={dotRef} className={`cursor-dot ${visible ? 'visible' : ''} ${hovering ? 'hovering' : ''}`} aria-hidden="true" />
    </>
  )
}

function Loader() {
  const reduce = useReducedMotion()
  const [progress, setProgress] = useState(0)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    if (reduce) { setProgress(100); const t = setTimeout(() => setHidden(true), 50); return () => clearTimeout(t) }
    let p = 0
    let timeout = 0
    const tick = () => {
      p += Math.random() * 18
      if (p > 100) p = 100
      setProgress(p)
      if (p < 100) timeout = window.setTimeout(tick, 120 + Math.random() * 160)
      else timeout = window.setTimeout(() => setHidden(true), 350)
    }
    timeout = window.setTimeout(tick, 100)
    return () => window.clearTimeout(timeout)
  }, [reduce])

  return (
    <div className={`loader ${hidden ? 'hidden' : ''}`} aria-hidden="true">
      <div className="loader-inner">
        <p className="loader-jp">無下限呪術</p>
        <div className="loader-bar"><div className="loader-bar-fill" style={{ width: `${progress}%` }} /></div>
        <p className="loader-name">SATORU GOJO</p>
      </div>
    </div>
  )
}
function Navbar({ active }: { active: string }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => { const onScroll = () => setScrolled(window.scrollY > 40); onScroll(); window.addEventListener('scroll', onScroll, { passive: true }); return () => window.removeEventListener('scroll', onScroll) }, [])
  useEffect(() => { if (!menuOpen) return; const onResize = () => { if (window.innerWidth >= 901) setMenuOpen(false) }; const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false) }; window.addEventListener('resize', onResize); window.addEventListener('keydown', onKey); return () => { window.removeEventListener('resize', onResize); window.removeEventListener('keydown', onKey) } }, [menuOpen])
  const handleNav = (e: React.MouseEvent, id: string) => { e.preventDefault(); setMenuOpen(false); setTimeout(() => scrollToId(id), 80) }
  return (
    <header className={`site-nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-inner">
        <a className="nav-brand" href="#home" onClick={(e) => handleNav(e, 'home')} aria-label="Go to top"><span className="nav-brand-mark">五</span><span className="nav-brand-name">GOJO <span>SATORU</span></span></a>
        <nav className="nav-desktop" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => <a key={item.id} href={item.href} className={`nav-link ${active === item.id ? 'active' : ''}`} onClick={(e) => handleNav(e, item.id)}>{item.label}</a>)}
        </nav>
        <div className="nav-right">
          <span className="nav-tag">Special Grade</span>
          <button className={`nav-toggle ${menuOpen ? 'open' : ''}`} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="mobile-nav" onClick={() => setMenuOpen(v => !v)}><span></span><span></span></button>
        </div>
      </div>
      <div id="mobile-nav" className={`nav-mobile ${menuOpen ? 'open' : ''}`}>
        <nav className="nav-mobile-inner" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item, i) => <a key={item.id} href={item.href} className="nav-mobile-link" onClick={(e) => handleNav(e, item.id)}><span className="nav-mobile-num">0{i + 1}</span><span className="nav-mobile-label">{item.label}</span></a>)}
          <div className="nav-mobile-foot"><span>呪術廻戦</span><span>Tokyo Jujutsu High</span></div>
        </nav>
      </div>
    </header>
  )
}

function Hero({ onWatchTrailer }: { onWatchTrailer: () => void }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement | null>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const yImage = useTransform(scrollYProgress, [0, 1], [0, 120])
  const yText = useTransform(scrollYProgress, [0, 1], [0, 60])
  const opacityHero = useTransform(scrollYProgress, [0, 0.75], [1, 0.15])
  const scaleImage = useTransform(scrollYProgress, [0, 1], [1, 1.06])
  const particles = useMemo(() => Array.from({ length: 26 }).map((_, i) => ({ id: i, left: Math.random() * 100, top: 20 + Math.random() * 80, size: 2 + Math.random() * 4, duration: 10 + Math.random() * 18, delay: Math.random() * 12, driftX: (Math.random() - 0.5) * 80, driftY: 120 + Math.random() * 220 })), [])
  const container = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.45 } } }
  const item = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const } } }
  const nameItem = { hidden: { opacity: 0, y: 60 }, show: { opacity: 1, y: 0, transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] as const } } }
  return (
    <section className="hero" id="home" ref={ref}>
      <div className="hero-bg" aria-hidden="true">
        <img className="hero-bg-image" src="/gojo-visuals/gojo-05.jpeg" alt="" decoding="async" loading="eager" />
        <div className="hero-bg-image-secondary" aria-hidden="true"></div>
        <div className="hero-gradient-overlay"></div>
        <div className="fog fog-1"></div><div className="fog fog-2"></div>
        <div className="particle-field">{particles.map((p) => <span key={p.id} className="particle" style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.size, height: p.size, animationDuration: `${p.duration}s`, animationDelay: `${p.delay}s`, ['--drift-x' as string]: `${p.driftX}px`, ['--drift-y' as string]: `${p.driftY}px` }} />)}</div>
        <div className="hero-vignette"></div>
      </div>
      <motion.div className="hero-content" style={reduce ? {} : { opacity: opacityHero }}>
        <motion.div className="hero-copy" style={reduce ? {} : { y: yText }} variants={container} initial="hidden" animate="show">
          <motion.div className="hero-kicker" variants={item}><span className="hero-kicker-line"></span><span className="hero-kicker-text">Jujutsu Kaisen</span><span className="hero-kicker-tag">Special Grade Jujutsu Sorcerer</span></motion.div>
          <motion.p variants={item} style={{ fontFamily: '"Noto Sans JP", sans-serif', fontSize: 'clamp(14px, 1.8vw, 20px)', letterSpacing: '0.45em', color: '#9ab3c9', margin: '0 0 14px 4px', fontWeight: 500 }}>五条 悟</motion.p>
          <div className="hero-name" aria-label="Satoru Gojo"><motion.span className="hero-name-first" variants={nameItem}>SATORU</motion.span><motion.span className="hero-name-last" variants={nameItem}>GOJO</motion.span></div>
          <motion.div className="hero-quote" variants={item}><p>"Throughout Heaven and Earth, I alone am the honored one."</p><span>天上天下唯我独尊 — The Honored One</span></motion.div>
          <motion.p className="hero-description" variants={item}>The strongest jujutsu sorcerer of the modern era. A man who bends space itself, Gojo stands at the pinnacle of the jujutsu world — a teacher, a protector, and an untouchable force of nature.</motion.p>
          <motion.div className="hero-actions" variants={item}>
            <MagneticButton className="btn-primary" onClick={() => scrollToId('about')} ariaLabel="Explore character profile"><span>Explore Character</span><span className="btn-arrow" aria-hidden="true"><Icon name="arrow" /></span></MagneticButton>
            <MagneticButton className="btn-ghost" onClick={onWatchTrailer} ariaLabel="Watch trailer"><span className="play-icon" aria-hidden="true"><Icon name="play" /></span><span>Watch Trailer</span></MagneticButton>
          </motion.div>
          <motion.div className="hero-meta" variants={item}>
            <div className="hero-meta-item"><span className="hero-meta-label">Affiliation</span><span className="hero-meta-value">Tokyo Jujutsu High</span></div>
            <div className="hero-meta-item"><span className="hero-meta-label">Technique</span><span className="hero-meta-value">Limitless + Six Eyes</span></div>
            <div className="hero-meta-item"><span className="hero-meta-label">Status</span><span className="hero-meta-value">The Strongest</span></div>
          </motion.div>
        </motion.div>
        <motion.div className="hero-visual" style={reduce ? {} : { y: yImage, scale: scaleImage }}>
          <div className="hero-character-glow" aria-hidden="true"></div><div className="hero-character-ring" aria-hidden="true"></div><div className="hero-character-frame" aria-hidden="true"></div>
          <motion.div className="hero-character-media" initial={reduce ? false : { opacity: 0, y: 40, scale: 1.02 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] as const, delay: 0.25 }}>
            <img src={HERO_IMAGE} alt="Satoru Gojo in a cinematic pose with piercing blue eyes" className="hero-character-img" {...({ fetchpriority: 'high' } as Record<string, string>)} decoding="async" onError={(e) => { const t = e.currentTarget; if (t.src !== HERO_FALLBACK) t.src = HERO_FALLBACK }} />
            <div className="hero-character-media-overlay" aria-hidden="true"></div>
          </motion.div>
          <motion.div className="hero-floating-tag tag-status" initial={reduce ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, delay: 1.1, ease: [0.22, 1, 0.36, 1] as const }}><span className="tag-label">Power Status</span><span className="tag-value">Limitless<small>âˆž</small></span></motion.div>
          <motion.div className="hero-floating-tag tag-domain" initial={reduce ? false : { opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, delay: 1.25, ease: [0.22, 1, 0.36, 1] as const }}><span className="tag-label">Domain Expansion</span><span className="tag-value">Unlimited Void</span></motion.div>
          <div className="hero-vertical-text" aria-hidden="true"><span className="line"></span><span className="jp-vertical">無下限呪術</span></div>
        </motion.div>
      </motion.div>
      <div className="hero-scroll" aria-hidden="true"><span className="hero-scroll-line"></span><span>Scroll</span></div>
      <div className="hero-index" aria-hidden="true"><span>01</span><span className="hero-index-line"></span><span>05</span></div>
    </section>
  )
}

function Marquee() {
  const items = ['Limitless', 'Six Eyes', 'Hollow Purple', 'Unlimited Void', 'Special Grade', 'Tokyo Jujutsu High', 'The Honored One']
  const doubled = [...items, ...items, ...items, ...items]
  return (<div className="marquee-wrap" aria-hidden="true"><div className="marquee-track">{doubled.map((text, i) => (<span className="marquee-item" key={i}><span className="star">✦</span><strong>{text}</strong></span>))}</div></div>)
}
function About() {
  return (
    <section className="about-section" id="about" aria-labelledby="about-heading">
      <div className="about-grid">
        <Reveal className="about-visual">
          <div className="about-image-wrap">
            <img className="about-image" src={ABOUT_IMAGE} alt="Satoru Gojo with an intense gaze in cinematic lighting" loading="lazy" decoding="async" onError={(e) => { const t = e.currentTarget; if (t.src !== ABOUT_FALLBACK) t.src = ABOUT_FALLBACK }} />
            <div className="about-image-overlay"></div><div className="about-image-frame" aria-hidden="true"></div>
            <div className="about-image-caption"><span className="cap-jp">最強の呪術師</span><span className="cap-en">The Strongest Sorcerer</span></div>
          </div>
          <div className="about-stamp" aria-hidden="true"><div className="about-stamp-inner"><span className="stamp-big">SPECIAL</span><span className="stamp-small">Grade<br />Sorcerer</span></div></div>
        </Reveal>
        <div className="about-content">
          <Reveal><span className="section-label">02 / Character Profile</span></Reveal>
          <Reveal delay={0.05}><div className="about-heading"><h2 className="section-title" id="about-heading">THE MAN BEHIND<br /><span className="stroke">THE BLINDFOLD</span></h2></div></Reveal>
          <Reveal delay={0.1}><p className="about-lead">Satoru Gojo is the defining force of the modern jujutsu world. Born with a once-in-centuries combination of power, he carries the weight of being untouchable — and chooses to use that power to reshape the future.</p></Reveal>
          <Reveal delay={0.15}><p className="about-body">Beneath his playful arrogance lies a sharp mind and an unshakable will. Gojo is a mentor who believes in his students, a sorcerer who dismantles tradition, and a warrior whose presence alone changes the balance of every battle. He is not just strong — he is the standard.</p></Reveal>
          <Reveal delay={0.2}><div className="profile-grid" aria-label="Character details">{PROFILE.map((p) => (<div className="profile-item" key={p.label}><span className="profile-label">{p.label}</span><span className={`profile-value ${p.accent ? 'accent' : ''}`}>{p.value}</span></div>))}</div></Reveal>
          <Reveal delay={0.25}><div className="personality-block"><span className="personality-label">Personality</span><div className="personality-tags">{PERSONALITY.map((t) => <span className="personality-tag" key={t}>{t}</span>)}</div></div></Reveal>
        </div>
      </div>
    </section>
  )
}

function VisualStrip() {
  const images = ['/gojo-visuals/gojo-09.jpeg', '/gojo-visuals/gojo-05.jpeg', '/gojo-visuals/gojo-01.jpeg']
  return (
    <section className="visual-strip" aria-label="Cinematic visuals">
      <div className="visual-strip-inner">
        {images.map((src, i) => (
          <Reveal key={src} delay={i * 0.08} className={`visual-strip-panel panel-${i + 1}`}>
            <div className="visual-strip-media">
              <img src={src} alt="Satoru Gojo cinematic visual" loading="lazy" decoding="async" />
              <div className="visual-strip-overlay"></div>
              <div className="visual-strip-caption">
                <span className="index">0{i + 1}</span>
                <span className="text">{['The Gaze', 'The Calm', 'The Power'][i]}</span>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
function StatBar({ name, value, delay }: { name: string; value: number; delay: number }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement | null>(null)
  const inView = useInView(ref, { once: true, margin: '-10% 0px' })
  return (
    <div className="stat-row" ref={ref}>
      <div className="stat-row-top"><span className="stat-name">{name}</span><span className="stat-val">{value}</span></div>
      <div className="stat-track" aria-hidden="true"><motion.div className="stat-fill" initial={reduce ? false : { width: 0 }} animate={inView ? { width: `${value}%` } : (reduce ? { width: `${value}%` } : { width: 0 })} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] as const, delay }} /></div>
    </div>
  )
}
function Abilities() {
  return (
    <section className="abilities-section" id="abilities" aria-labelledby="abilities-heading">
      <div className="abilities-bg-text" aria-hidden="true">無限</div>
      <div className="abilities-inner">
        <div className="abilities-header">
          <div className="abilities-header-left"><Reveal><span className="section-label">03 / Powers & Abilities</span></Reveal><Reveal delay={0.05}><h2 className="section-title" id="abilities-heading">CURSED<br /><span className="accent">TECHNIQUE</span></h2></Reveal></div>
          <Reveal delay={0.1} className="abilities-header-right"><p>A rare convergence of inherited technique and divine perception. Gojo's abilities don't just overpower opponents — they redefine what power means.</p></Reveal>
        </div>
        <div className="abilities-layout">
          <div className="ability-cards">{ABILITIES.map((a, i) => (<Reveal key={a.name} delay={i * 0.08}><article className="ability-card"><div className="ability-card-glow" aria-hidden="true"></div><div className="ability-card-top"><div className="ability-icon" aria-hidden="true"><Icon name={a.icon} /></div><span className="ability-index">{a.index}</span></div><h3 className="ability-name">{a.name}</h3><p className="ability-jp">{a.jp}</p><p className="ability-desc">{a.desc}</p></article></Reveal>))}</div>
          <Reveal delay={0.15}><div className="power-stats"><div className="power-stats-header"><div><p className="power-stats-title">Power Analysis</p><p className="power-stats-sub">Combat profile / Special Grade assessment</p></div><div className="power-overall"><span className="power-overall-label">Overall Rating</span><div className="power-overall-value">SSS<span>/SSS</span></div></div></div><div className="stat-list">{STATS.map((s, i) => <StatBar key={s.name} name={s.name} value={s.value} delay={0.1 + i * 0.08} />)}</div><div className="power-note"><span className="power-note-mark">呪</span><p><strong>Domain Expansion:</strong> Unlimited Void traps targets in a realm of infinite stimuli, rendering them immobile while Gojo moves freely within his own absolute space.</p></div></div></Reveal>
        </div>
      </div>
    </section>
  )
}
function Gallery() {
  const [lightboxIndex, setLightboxIndex] = useState(-1)
  const close = useCallback(() => setLightboxIndex(-1), [])
  const prev = useCallback(() => setLightboxIndex((i) => (i <= 0 ? GALLERY.length - 1 : i - 1)), [])
  const next = useCallback(() => setLightboxIndex((i) => (i >= GALLERY.length - 1 ? 0 : i + 1)), [])
  useEffect(() => {
    if (lightboxIndex < 0) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') prev(); if (e.key === 'ArrowRight') next() }
    const scrollY = window.scrollY
    const body = document.body
    body.style.position = 'fixed'
    body.style.top = `-${scrollY}px`
    body.style.left = '0'
    body.style.right = '0'
    body.style.width = '100%'
    body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      body.style.position = ''
      body.style.top = ''
      body.style.left = ''
      body.style.right = ''
      body.style.width = ''
      body.style.overflow = ''
      window.scrollTo(0, scrollY)
      window.removeEventListener('keydown', onKey)
    }
  }, [lightboxIndex, close, prev, next])
  return (
    <section className="gallery-section" id="gallery" aria-labelledby="gallery-heading">
      <div className="gallery-inner">
        <div className="gallery-header"><div className="gallery-header-left"><Reveal><span className="section-label">04 / Visual Archive</span></Reveal><Reveal delay={0.05}><h2 className="section-title" id="gallery-heading">THE FACE OF<br /><span className="stroke">INFINITY</span></h2></Reveal></div><Reveal delay={0.1} className="gallery-header-right"><p>Moments, moods, and manifestations of the strongest sorcerer. A visual record of power, calm, and absolute control.</p></Reveal></div>
        <div className="gallery-grid">{GALLERY.map((item, i) => (<Reveal key={item.title} delay={i * 0.06} className={`gallery-item ${item.span}`} style={{ padding: 0 }}><button type="button" className="gallery-item-inner" onClick={() => setLightboxIndex(i)} aria-label={`Open image: ${item.title}`} style={{ all: 'unset', display: 'block', width: '100%', height: '100%', cursor: 'pointer', position: 'relative' }}><img className="gallery-img" src={item.src} alt={item.alt} loading="lazy" decoding="async" /><div className="gallery-overlay"><span className="gallery-caption-index">0{i + 1} / Archive</span><p className="gallery-caption-title">{item.title}</p><span className="gallery-caption-sub">{item.sub}</span></div><span className="gallery-expand" aria-hidden="true"><Icon name="expand" /></span></button></Reveal>))}</div>
      </div>
      <div className={`lightbox ${lightboxIndex >= 0 ? 'open' : ''}`} role="dialog" aria-modal="true" aria-label="Image viewer" aria-hidden={lightboxIndex < 0} onClick={(e) => { if (e.target === e.currentTarget) close() }}>
        {lightboxIndex >= 0 && (<div className="lightbox-content" onClick={(e) => e.stopPropagation()}><button className="lightbox-close" onClick={close} aria-label="Close lightbox"><Icon name="close" /></button><button className="lightbox-nav lightbox-prev" onClick={prev} aria-label="Previous image"><Icon name="chevLeft" /></button><button className="lightbox-nav lightbox-next" onClick={next} aria-label="Next image"><Icon name="chevRight" /></button><figure className="lightbox-figure"><img className="lightbox-img" src={GALLERY[lightboxIndex].src} alt={GALLERY[lightboxIndex].alt} /><figcaption className="lightbox-caption"><p className="lightbox-title">{GALLERY[lightboxIndex].title}</p><p className="lightbox-sub">{GALLERY[lightboxIndex].sub} — {lightboxIndex + 1} / {GALLERY.length}</p></figcaption></figure></div>)}
      </div>
    </section>
  )
}
function StorySection() {
  return (
    <section className="story-section" id="story" aria-labelledby="story-heading">
      <div className="story-inner">
        <div className="story-header"><div><Reveal><span className="section-label">05 / Story & Legacy</span></Reveal><Reveal delay={0.05}><h2 className="section-title" id="story-heading">ORIGIN OF<br /><span className="stroke">THE STRONGEST</span></h2></Reveal></div><Reveal delay={0.1}><p className="story-header-lead">Every legend has a beginning. Gojo's story is one of inherited destiny, awakened power, and a choice to protect the future — even when standing alone at the top.</p></Reveal></div>
        <div className="story-layout">
          <Reveal className="story-visual"><div className="story-visual-wrap"><img className="story-visual-img" src={STORY_IMAGE} alt="Satoru Gojo in a dramatic cinematic composition" loading="lazy" decoding="async" onError={(e) => { const t = e.currentTarget; if (t.src !== STORY_FALLBACK) t.src = STORY_FALLBACK }} /><div className="story-visual-overlay"></div><div className="story-visual-line" aria-hidden="true"></div><div className="story-visual-content"><p className="story-visual-quote">"Love is the most <span>twisted</span> curse of all."</p><span className="story-visual-attr">Satoru Gojo / Jujutsu Kaisen</span></div></div></Reveal>
          <div className="timeline">{STORY.map((item, i) => (<Reveal key={item.title} delay={i * 0.08}><article className="timeline-item"><span className="timeline-marker" aria-hidden="true"></span><span className="timeline-era">{item.era}</span><h3 className="timeline-title">{item.title}</h3><p className="timeline-text">{item.text}</p></article></Reveal>))}</div>
        </div>
      </div>
    </section>
  )
}
function RevealMoment() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const inView = useInView(ref, { margin: '-20% 0px -20% 0px' })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [60, -60])
  const scale = useTransform(scrollYProgress, [0, 1], [1.06, 1])
  const opacity = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [0.25, 1, 1, 0.45])

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (reduce) {
      v.pause()
      return
    }
    if (inView) {
      const p = v.play()
      if (p && typeof p.catch === 'function') p.catch(() => {})
    } else {
      v.pause()
    }
  }, [inView, reduce])

  return (
    <section className="reveal-moment" ref={ref} aria-label="Cinematic reveal">
      <motion.div className="reveal-moment-media" style={reduce ? {} : { y, scale }}>
        <video
          ref={videoRef}
          className="reveal-moment-video"
          src="/gojo-visuals/gojo-mask.mp4"
          muted
          loop
          playsInline
          preload="metadata"
          poster="/gojo-visuals/gojo-05.jpeg"
          aria-label="Cinematic video of Satoru Gojo removing his blindfold"
        />
        <div className="reveal-moment-overlay" aria-hidden="true"></div>
      </motion.div>
      <motion.div className="reveal-moment-content" style={reduce ? {} : { opacity }}>
        <Reveal>
          <span className="section-label">The Reveal</span>
        </Reveal>
        <Reveal delay={0.05}>
          <p className="reveal-moment-kicker">When the blindfold falls</p>
          <h2 className="reveal-moment-title">THE SIX EYES<br /><span className="stroke">OPEN</span></h2>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="reveal-moment-text">
            In a world ruled by curses, there is a moment when calm becomes absolute. The moment Gojo looks back — and reality remembers who stands above it.
          </p>
        </Reveal>
        <Reveal delay={0.18}>
          <div className="reveal-moment-meta">
            <div className="reveal-moment-meta-item"><span className="label">Technique</span><span className="value">Six Eyes</span></div>
            <div className="reveal-moment-meta-item"><span className="label">State</span><span className="value">Awakened</span></div>
            <div className="reveal-moment-meta-item"><span className="label">Presence</span><span className="value">Untouchable</span></div>
          </div>
        </Reveal>
      </motion.div>
      <div className="reveal-moment-scroll" aria-hidden="true">
        <span className="line"></span>
        <span>Scroll</span>
      </div>
    </section>
  )
}

function QuoteBanner() {
  return (<section className="quote-banner" aria-label="Quote"><div className="quote-banner-bg" aria-hidden="true"></div><div className="quote-banner-inner"><Reveal><span className="quote-mark" aria-hidden="true">"</span></Reveal><Reveal delay={0.05}><h2 className="quote-banner-text">WHEN YOU DIE,<br />YOU'LL BE <span className="highlight">ALONE.</span></h2></Reveal><Reveal delay={0.1}><p className="quote-banner-sub"><span className="jp">「死ぬときは一人だよ」</span>A reminder from the strongest: power can isolate, but purpose gives it meaning. Gojo fights not for glory — but for a world where the next generation can stand on their own.</p></Reveal></div></section>)
}
function Footer() {
  const handleNav = (e: React.MouseEvent, id: string) => { e.preventDefault(); scrollToId(id) }
  return (<footer className="footer" role="contentinfo"><div className="footer-inner"><div className="footer-brand"><p className="footer-brand-name">SATORU <span>GOJO</span></p><p className="footer-brand-jp">五条 悟 — 無下限呪術</p><p className="footer-brand-tag">A cinematic character tribute experience inspired by Jujutsu Kaisen.</p></div><nav className="footer-nav" aria-label="Footer navigation">{NAV_ITEMS.map((item) => <a key={item.id} href={item.href} onClick={(e) => handleNav(e, item.id)}>{item.label}</a>)}</nav></div><div className="footer-bottom"><p className="footer-copy">© 2026 Character Showcase. Fan-made tribute. Jujutsu Kaisen and its characters belong to Gege Akutami / Shueisha / MAPPA.</p><p className="footer-note">Designed with reverence for the strongest.</p></div></footer>)
}
function BackToTop() {
  const [visible, setVisible] = useState(false)
  useEffect(() => { const onScroll = () => setVisible(window.scrollY > 700); onScroll(); window.addEventListener('scroll', onScroll, { passive: true }); return () => window.removeEventListener('scroll', onScroll) }, [])
  return <button className={`back-to-top ${visible ? 'visible' : ''}`} aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}><Icon name="up" /></button>
}
function TrailerModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    const scrollY = window.scrollY
    const body = document.body
    body.style.position = 'fixed'
    body.style.top = `-${scrollY}px`
    body.style.left = '0'
    body.style.right = '0'
    body.style.width = '100%'
    body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      body.style.position = ''
      body.style.top = ''
      body.style.left = ''
      body.style.right = ''
      body.style.width = ''
      body.style.overflow = ''
      window.scrollTo(0, scrollY)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])
  return (<div className={`modal ${open ? 'open' : ''}`} role="dialog" aria-modal="true" aria-label="Trailer" aria-hidden={!open} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>{open && <div className="modal-panel" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={onClose} aria-label="Close trailer"><Icon name="close" /></button><iframe className="modal-video" src="https://www.youtube.com/embed/ynr6gnyu9NE?autoplay=1&rel=0&modestbranding=1&color=white" title="Jujutsu Kaisen Official Trailer" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /><div className="modal-note"><span>Jujutsu Kaisen — Official Trailer (Crunchyroll Collection)</span><a href="https://www.youtube.com/watch?v=ynr6gnyu9NE" target="_blank" rel="noopener noreferrer">Open on YouTube</a></div></div>}</div>)
}
export default function App() {
  const [active, setActive] = useState('home')
  const [trailerOpen, setTrailerOpen] = useState(false)
  useEffect(() => { const ids = NAV_ITEMS.map((n) => n.id); const observers: IntersectionObserver[] = []; ids.forEach((id) => { const el = document.getElementById(id); if (!el) return; const obs = new IntersectionObserver((entries) => { entries.forEach((entry) => { if (entry.isIntersecting) setActive(id) }) }, { rootMargin: '-30% 0px -55% 0px', threshold: 0 }); obs.observe(el); observers.push(obs) }); return () => observers.forEach((o) => o.disconnect()) }, [])
  return (<div className="app"><Loader /><CustomCursor /><Navbar active={active} /><main><Hero onWatchTrailer={() => setTrailerOpen(true)} /><Marquee /><About /><VisualStrip /><Abilities /><RevealMoment /><Gallery /><StorySection /><QuoteBanner /></main><Footer /><BackToTop /><TrailerModal open={trailerOpen} onClose={() => setTrailerOpen(false)} /><div className="noise" aria-hidden="true" /></div>)
}
