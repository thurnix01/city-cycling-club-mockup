import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import {
  BENEFITS,
  BG_VIDEO,
  GALLERY,
  HERO_IMAGE,
  LOGO,
  MEMBERSHIP,
  PACE_GROUPS,
  SOCIALS,
  TIMELINE,
} from './data'

type PaceId = (typeof PACE_GROUPS)[number]['id']

function useNextRideLabel() {
  return useMemo(() => {
    const now = new Date()
    const day = now.getDay()
    // Next Sat/Sun/public-holiday stand-in: next Saturday or Sunday
    const daysUntilSat = (6 - day + 7) % 7 || 7
    const daysUntilSun = (0 - day + 7) % 7 || 7
    const days = Math.min(daysUntilSat, daysUntilSun)
    const next = new Date(now)
    next.setDate(now.getDate() + (day === 0 || day === 6 ? 0 : days))
    const label = next.toLocaleDateString('en-ZA', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    })
    const isToday = day === 0 || day === 6
    return { label, isToday }
  }, [])
}

export default function App() {
  const reduceMotion = useReducedMotion()
  const [menuOpen, setMenuOpen] = useState(false)
  const [pace, setPace] = useState<PaceId>('club')
  const [tier, setTier] = useState('family')
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [lightboxZoomed, setLightboxZoomed] = useState(false)
  const galleryRef = useRef<HTMLDivElement>(null)
  const galleryAnimRef = useRef<number | null>(null)
  const ride = useNextRideLabel()
  const activePace = PACE_GROUPS.find((g) => g.id === pace) ?? PACE_GROUPS[1]
  const activeShot = lightboxIndex === null ? null : GALLERY[lightboxIndex]

  const openLightbox = (index: number) => {
    setLightboxIndex(index)
    setLightboxZoomed(false)
  }

  const closeLightbox = () => {
    setLightboxIndex(null)
    setLightboxZoomed(false)
  }

  const stepLightbox = (direction: 1 | -1) => {
    setLightboxIndex((current) => {
      if (current === null) return current
      const next = (current + direction + GALLERY.length) % GALLERY.length
      return next
    })
    setLightboxZoomed(false)
  }

  const scrollGallery = (direction: 1 | -1) => {
    const track = galleryRef.current
    if (!track) return
    const card = track.querySelector<HTMLElement>('.gallery-item')
    const step = card ? card.offsetWidth + 16 : track.clientWidth * 0.75
    const max = track.scrollWidth - track.clientWidth
    const from = track.scrollLeft
    const to = Math.max(0, Math.min(max, from + direction * step))
    if (reduceMotion || Math.abs(to - from) < 1) {
      track.scrollLeft = to
      return
    }
    if (galleryAnimRef.current) cancelAnimationFrame(galleryAnimRef.current)
    const distance = to - from
    const duration = 780
    const start = performance.now()
    // Smooth ease-in-out for carousel travel
    const easeInOut = (t: number) =>
      t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      track.scrollLeft = from + distance * easeInOut(t)
      if (t < 1) {
        galleryAnimRef.current = requestAnimationFrame(tick)
      } else {
        galleryAnimRef.current = null
      }
    }
    galleryAnimRef.current = requestAnimationFrame(tick)
  }

  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 500], [0, reduceMotion ? 0 : 90])
  const heroScale = useTransform(scrollY, [0, 500], [1.04, reduceMotion ? 1.04 : 1.12])

  useEffect(() => {
    if (lightboxIndex === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox()
      if (e.key === 'ArrowLeft') stepLightbox(-1)
      if (e.key === 'ArrowRight') stepLightbox(1)
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        setLightboxZoomed((z) => !z)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxIndex])

  return (
    <>
      <div className="mock-banner">
        <span>Design mockup — not the live WordPress site.</span>
        <a href="https://citycyclingclub.co.za/" target="_blank" rel="noreferrer">
          View live site
        </a>
      </div>

      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="site-nav">
        <div className="container">
          <a className="brand" href="#top" aria-label="City Cycling Club home">
            <img src={LOGO} alt="" width={42} height={42} />
            <span className="brand-text">
              <strong>City Cycling Club</strong>
              <span>Cape Town · Est. 1891</span>
            </span>
          </a>

          <nav className="nav-links" aria-label="Primary">
            <a href="#rides">Rides</a>
            <a href="#join">Join</a>
            <a href="#gallery">Gallery</a>
            <a href="#history">History</a>
            <a href="#contact">Contact</a>
          </nav>

          <a className="btn btn-primary nav-cta" href="#join">
            Become a member
          </a>

          <button
            className={`menu-toggle ${menuOpen ? 'open' : ''}`}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Main menu'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
          <a href="#rides" onClick={() => setMenuOpen(false)}>
            Rides
          </a>
          <a href="#join" onClick={() => setMenuOpen(false)}>
            Join
          </a>
          <a href="#gallery" onClick={() => setMenuOpen(false)}>
            Gallery
          </a>
          <a href="#history" onClick={() => setMenuOpen(false)}>
            History
          </a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>
            Contact
          </a>
          <a className="btn btn-primary" href="#join" onClick={() => setMenuOpen(false)}>
            Become a member
          </a>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="top" aria-label="City Cycling Club">
          <motion.div className="hero-media" style={{ y: heroY }}>
            <motion.img
              src={HERO_IMAGE}
              alt="City Cycling Club members on the podium at Double Century"
              style={{ scale: heroScale }}
            />
          </motion.div>
          <div className="hero-shade" />

          <div className="hero-inner">
            <motion.div
              className="hero-brand"
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <img src={LOGO} alt="City Cycling Club crest" width={88} height={88} />
              <span className="eyebrow" style={{ margin: 0 }}>
                Est. 1891 · Edgemead, Cape Town
              </span>
            </motion.div>

            <motion.h1
              initial={reduceMotion ? false : { opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              City Cycling Club
            </motion.h1>

            <motion.p
              className="hero-lead"
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              Cape Town’s oldest cycling club. All disciplines, all paces — from the clubhouse
              behind Edgemead Community Centre.
            </motion.p>

            <motion.div
              className="hero-actions"
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <a className="btn btn-primary" href="#join">
                Member sign up
              </a>
              <a className="btn btn-ghost" href="#rides">
                This weekend’s ride
              </a>
            </motion.div>
          </div>

          <div className="hero-scroll" aria-hidden>
            Scroll
          </div>
        </section>

        <section className="section weekend" id="rides">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">This weekend</span>
              <h2>Ride with the club</h2>
              <p>
                Rides start and end at the clubhouse every Saturday, Sunday and public holiday.
                Helmets on. Rules of the road. Pick your pace.
              </p>
            </div>

            <div className="ride-panel">
              <div className="ride-meta">
                <h3>{ride.isToday ? 'Rolling today' : 'Next club ride'}</h3>
                <div className="ride-chips">
                  <span className="chip">
                    <strong>{ride.label}</strong>
                  </span>
                  <span className="chip">Depart 06:30</span>
                  <span className="chip">Edgemead clubhouse</span>
                </div>
                <p style={{ color: 'var(--muted)' }}>
                  Meet behind Edgemead Community Centre, by the soccer field. Choose a pace group
                  below — same start, different effort.
                </p>
                <div className="ride-actions">
                  <a
                    className="btn btn-primary"
                    href="https://maps.app.goo.gl/6bcMfPbUpMCuaVPZ7"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open meet point
                  </a>
                  <a className="btn btn-ghost" href="https://wa.me/" aria-disabled>
                    WhatsApp the club
                  </a>
                </div>
              </div>

              <div className="pace-tabs" role="tablist" aria-label="Pace groups">
                {PACE_GROUPS.map((group) => (
                  <button
                    key={group.id}
                    role="tab"
                    aria-selected={pace === group.id}
                    className={`pace-tab ${pace === group.id ? 'active' : ''}`}
                    onClick={() => setPace(group.id)}
                  >
                    <div className="label">
                      <span>{group.label}</span>
                      <span className="pace">{group.pace}</span>
                    </div>
                    <p>{group.id === pace ? activePace.copy : group.copy}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="video-break" aria-label="Club ride film">
          <div className="video-break-fixed" aria-hidden="true">
            <video
              className="video-break-media"
              src={BG_VIDEO}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
            />
            <div className="video-break-shade" />
          </div>
          <div className="video-break-content">
            <span className="eyebrow">On the road</span>
            <h2>Cape Town mornings. Club wheels.</h2>
            <p>
              From Edgemead out onto the Peninsula — the club film stays put while you pull the page up.
            </p>
            <a className="btn btn-primary" href="#join">
              Become a member
            </a>
          </div>
        </section>

        <section className="section benefits">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">Why join</span>
              <h2>Membership that gets you on the road</h2>
              <p>Annual membership. Clear benefits. A clubhouse to come back to.</p>
            </div>
            <ol className="benefit-list">
              {BENEFITS.map((item, i) => (
                <motion.li
                  key={item}
                  initial={reduceMotion ? false : { opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.45, delay: i * 0.06 }}
                >
                  <span className="num">0{i + 1}</span>
                  <span>{item}</span>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section membership" id="join">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">Membership</span>
              <h2>Choose your level</h2>
              <p>
                Renewable annually. Family membership is for the same household at the same
                address. Select a tier to continue.
              </p>
            </div>

            <div className="tier-grid">
              {MEMBERSHIP.map((plan) => (
                <button
                  key={plan.id}
                  className={`tier ${'featured' in plan && plan.featured ? 'featured' : ''} ${tier === plan.id ? 'selected' : ''}`}
                  onClick={() => setTier(plan.id)}
                  aria-pressed={tier === plan.id}
                >
                  <h3>{plan.name}</h3>
                  <div className="price">
                    <strong>{plan.price}</strong>
                    <span>{plan.period}</span>
                  </div>
                  <p>{plan.note}</p>
                  <span className="select-label">
                    {tier === plan.id ? 'Selected' : 'Select'}
                  </span>
                </button>
              ))}
            </div>

            <div style={{ marginTop: '1.5rem' }}>
              <a
                className="btn btn-primary"
                href="https://citycyclingclub.co.za/membership-levels/"
                target="_blank"
                rel="noreferrer"
              >
                Continue on live site
              </a>
            </div>
          </div>
        </section>

        <section className="section gallery" id="gallery">
          <div className="container gallery-head-row">
            <div className="section-head">
              <span className="eyebrow">Club life</span>
              <h2>Our happy members</h2>
              <p>Race days, club rides, and the people who keep the wheels turning.</p>
            </div>
            <div className="gallery-controls" aria-label="Gallery controls">
              <button type="button" className="gallery-nav" onClick={() => scrollGallery(-1)} aria-label="Previous images">
                ‹
              </button>
              <button type="button" className="gallery-nav" onClick={() => scrollGallery(1)} aria-label="Next images">
                ›
              </button>
            </div>
          </div>

          <div className="gallery-viewport">
            <div className="gallery-track" ref={galleryRef} tabIndex={0} aria-label="Member photo carousel">
              {GALLERY.map((shot, index) => (
                <button
                  key={shot.src}
                  className="gallery-item"
                  onClick={() => openLightbox(index)}
                  aria-label={`Open image: ${shot.alt}`}
                >
                  <img src={shot.src} alt={shot.alt} loading="lazy" />
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="section heritage" id="history">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">Heritage</span>
              <h2>How the club came to be</h2>
              <p>
                From 19th-century Cape Town athletics to a cycling club still rolling in Edgemead.
              </p>
            </div>

            <div className="timeline">
              {TIMELINE.map((item, i) => (
                <motion.div
                  key={item.year}
                  className="timeline-item"
                  initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.4, delay: i * 0.04 }}
                >
                  <div className="year">{item.year}</div>
                  <p>{item.text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="section contact" id="contact">
          <div className="container contact-grid">
            <div className="section-head" style={{ marginBottom: '1.25rem' }}>
              <span className="eyebrow">Contact</span>
              <h2>Find us in Edgemead</h2>
            </div>
            <div className="contact-details">
              <p className="contact-address">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M12 2.5A6.5 6.5 0 0 0 5.5 9c0 4.7 5.4 11.3 6.1 12.1a.5.5 0 0 0 .8 0C13.1 20.3 18.5 13.7 18.5 9A6.5 6.5 0 0 0 12 2.5zm0 8.7A2.2 2.2 0 1 1 12 6.8a2.2 2.2 0 0 1 0 4.4z"
                  />
                </svg>
                <a
                  href="https://maps.app.goo.gl/6bcMfPbUpMCuaVPZ7"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  83 Edgemead Dr, Edgemead, Cape Town, 7441
                </a>
              </p>
              <p>
                Clubhouse start point behind Edgemead Community Centre, by the soccer field.
              </p>
              <p>
                <a href="mailto:info@citycyclingclub.co.za" target="_blank" rel="noopener noreferrer">
                  info@citycyclingclub.co.za
                </a>
              </p>
            </div>
            <div className="contact-actions">
              <a
                className="btn btn-primary"
                href="mailto:info@citycyclingclub.co.za"
                target="_blank"
                rel="noopener noreferrer"
              >
                Email the club
              </a>
            </div>
            <div className="socials">
              <h3>Connect</h3>
              <ul>
                {SOCIALS.map((social) => (
                  <li key={social.name}>
                    <a
                      className={`social-link social-${social.tone}`}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.name}
                    >
                      {social.tone === 'facebook' && (
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M14.5 8.5V6.8c0-.8.5-1 1-1h1.6V3h-2.6C11.6 3 11 5.2 11 6.6v1.9H9v2.8h2V21h3.5v-9.7h2.6l.4-2.8h-3z"
                          />
                        </svg>
                      )}
                      {social.tone === 'strava' && (
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M10.2 3 5.4 12.4h3.1L10.2 9l1.7 3.4h3.1L10.2 3zm4.6 9.4-1.5 2.9-1.5-2.9H9.3l4 7.6 4-7.6h-2.5z"
                          />
                        </svg>
                      )}
                      {social.tone === 'instagram' && (
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm0 1.8A3.2 3.2 0 0 0 4.8 8v8A3.2 3.2 0 0 0 8 19.2h8A3.2 3.2 0 0 0 19.2 16V8A3.2 3.2 0 0 0 16 4.8H8zm8.35 1.35a1.05 1.05 0 1 1 0 2.1 1.05 1.05 0 0 1 0-2.1zM12 8.2A3.8 3.8 0 1 1 8.2 12 3.8 3.8 0 0 1 12 8.2zm0 1.8A2 2 0 1 0 14 12a2 2 0 0 0-2-2z"
                          />
                        </svg>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="container">
            <footer className="site-footer">
              <span>© {new Date().getFullYear()} City Cycling Club</span>
              <span>Homepage redesign mockup · React preview</span>
            </footer>
          </div>
        </section>
      </main>

      <AnimatePresence>
        {activeShot && lightboxIndex !== null && (
          <motion.div
            className={`lightbox ${lightboxZoomed ? 'is-zoomed' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label="Image preview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
          >
            <button className="lightbox-close" aria-label="Close" onClick={closeLightbox}>
              ×
            </button>
            <button
              type="button"
              className="lightbox-nav lightbox-prev"
              aria-label="Previous image"
              onClick={(e) => {
                e.stopPropagation()
                stepLightbox(-1)
              }}
            >
              ‹
            </button>
            <button
              type="button"
              className="lightbox-nav lightbox-next"
              aria-label="Next image"
              onClick={(e) => {
                e.stopPropagation()
                stepLightbox(1)
              }}
            >
              ›
            </button>

            <div className="lightbox-stage" onClick={(e) => e.stopPropagation()}>
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeShot.src}
                  src={activeShot.src}
                  alt={activeShot.alt}
                  className="lightbox-image"
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: lightboxZoomed ? 1.18 : 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setLightboxZoomed((z) => !z)}
                />
              </AnimatePresence>
              <div className="lightbox-toolbar">
                <p>{activeShot.alt}</p>
                <button
                  type="button"
                  className="lightbox-toggle"
                  aria-pressed={lightboxZoomed}
                  onClick={() => setLightboxZoomed((z) => !z)}
                >
                  {lightboxZoomed ? 'Fit image' : 'Zoom image'}
                </button>
                <span>
                  {lightboxIndex + 1} / {GALLERY.length}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
