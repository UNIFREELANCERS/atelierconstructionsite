import { Fragment, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import logoUrl from '../logo.png'
import contra1Url from '../contra1.jpg'
import constra2Url from '../constra2.jpg'
import constra3Url from '../constra3.jpg'
import proj1Url from '../proj1.jpg'
import proj2Url from '../proj2.jpg'
import proj4Url from '../proj4.jpg'
import proj5Url from '../proj5.jpg'
import storyImageUrl from '../constructor.png'
import collaborationUrl from '../contra1.jpg'
import workUrl from '../work.jpg'

gsap.registerPlugin(ScrollTrigger)

const frameModules = import.meta.glob('../videoframes/*.{png,jpg,jpeg,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
})
const mobileFrameModules = import.meta.glob('../videoframes/mobile/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

function naturalFrameName(path) {
  const name = path.split('/').pop() || ''
  const number = name.match(/\d+/)?.[0] || '0'
  return Number(number)
}

function getIntroProtractorRadius(width, height) {
  return Math.hypot(width / 2, height - 16) + 32
}

function getFrameUrls(modules) {
  return Object.entries(modules)
    .sort(([a], [b]) => naturalFrameName(a) - naturalFrameName(b))
    .map(([, url]) => url)
}

const frames = getFrameUrls(frameModules)
const mobileFrames = getFrameUrls(mobileFrameModules)

const scenes = [
  {
    eyebrow: 'ATELIER CONSTRUCTION',
    title: 'BUILDING VISIONS.',
    accent: 'CREATING LEGACIES.',
    text: 'We believe exceptional spaces begin with a clear vision and are brought to life through thoughtful planning, technical expertise and uncompromising attention to detail.',
  },
  {
    eyebrow: '01 — OUR STORY',
    title: 'BUILT BEYOND',
    accent: 'THE EXPECTED.',
    text: 'We transform ambitious ideas into exceptional spaces through the seamless integration of architecture, engineering and construction. Our approach combines creative vision, technical expertise and meticulous craftsmanship to deliver projects that balance aesthetic excellence with lasting functionality.',
    storyImage: storyImageUrl,
  },
  {
    eyebrow: '02 — OUR APPROACH',
    title: 'THOUGHTFUL DESIGN.',
    accent: 'BUILT TO LAST.',
    text: 'We bring architecture, engineering and construction together to create distinctive, functional spaces. From the first conversation through final delivery, creative vision, technical expertise and close collaboration help us shape environments made to perform and endure.',
    image: contra1Url,
    transition: 'slide',
  },
  {
    eyebrow: '03 — ARCHITECTURAL DESIGN',
    title: 'DESIGN THAT GIVES',
    accent: 'VISION A FORM.',
    text: 'We shape distinctive, practical designs around each client’s vision, the site and how a space will be used. By balancing light, materials, spatial flow and construction needs, we turn creative concepts into thoughtful places built for lasting value.',
    image: constra2Url,
    transition: 'scale',
  },
  {
    eyebrow: '04 — CONSTRUCTION EXCELLENCE',
    title: 'CRAFTED WITH CARE.',
    accent: 'DELIVERED WITH CONFIDENCE.',
    text: 'Professional coordination, skilled workmanship and quality control guide each stage from preparation through project handover.',
    image: constra3Url,
    transition: 'wipe',
  },
  {
    eyebrow: '05 — A POINT OF VIEW',
    title: 'WE SHAPE',
    accent: 'WHAT COMES NEXT.',
    text: 'We look ahead by designing for changing needs, sustainability and adaptability. Through thoughtful design and technical expertise, we aim to create purposeful places that bring lasting value to people, businesses and communities.',
  },
]

const projects = [
  { image: proj1Url, alt: 'Twin sculptural towers with twisting facades', number: '01', category: 'High-rise architecture', title: 'A new perspective', note: 'Vertical form / urban skyline' },
  { image: proj2Url, alt: 'Illuminated, sculptural tower at dusk', number: '02', category: 'Urban architecture', title: 'City after dark', note: 'Light / structure / movement' },
  { image: proj4Url, alt: 'Illuminated torus-shaped museum in a city at night', number: '03', category: 'Cultural architecture', title: 'The shape of ideas', note: 'Civic landmark / contemporary form' },
  { image: proj5Url, alt: 'Sculptural pale building with organic architectural forms', number: '04', category: 'Conceptual architecture', title: 'Nature in the making', note: 'Organic geometry / light' },
]

function CinematicExperience() {
  const sectionRef = useRef(null)
  const canvasRef = useRef(null)
  const [activeScene, setActiveScene] = useState(0)
  const [introActive, setIntroActive] = useState(true)
  const [protractorRadius, setProtractorRadius] = useState(() => (
    typeof window === 'undefined'
      ? 0
      : getIntroProtractorRadius(window.innerWidth, window.innerHeight)
  ))
  const protractorRef = useRef(null)
  const introBackdropRef = useRef(null)
  const introMessageRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    const isMobile = window.matchMedia('(max-width: 900px)').matches
    const activeFrames = isMobile ? mobileFrames : frames
    const images = new Array(activeFrames.length)
    const failedFrames = new Set()
    let frameIndex = 0
    let animationId = 0
    let lastFrameTime = 0
    let stopped = false
    let introTimeline
    const frameInterval = 72

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIntroActive(false)
    } else {
      const protractor = protractorRef.current
      const backdrop = introBackdropRef.current
      const message = introMessageRef.current

      if (protractor && backdrop && message) {
        introTimeline = gsap.timeline({
          onComplete: () => setIntroActive(false),
        })
        introTimeline
          .to(protractor, {
            rotationX: 360,
            transformOrigin: '50% 100%',
            duration: 2.6,
            ease: 'power2.inOut',
          }, 0)
          .set(backdrop, { opacity: 0 })
          .to(message, {
            autoAlpha: 1,
            duration: 0.35,
            ease: 'power1.out',
          })
          .to({}, { duration: 1.25 })
          .to(message, {
            autoAlpha: 0,
            duration: 0.3,
            ease: 'power1.in',
          })
          .to(protractor, {
            rotationX: 540,
            transformOrigin: '50% 100%',
            duration: 2.4,
            ease: 'power2.inOut',
          })
      } else {
        setIntroActive(false)
      }
    }

    const draw = (index = frameIndex) => {
      const image = images[index]
      if (!image?.complete) return

      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
      const drawWidth = image.naturalWidth * scale
      const drawHeight = image.naturalHeight * scale

      context.clearRect(0, 0, width, height)
      context.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight)
    }

    const loadFrame = (index) => {
      if (images[index] || failedFrames.has(index)) return

      const image = new Image()
      images[index] = image
      image.onload = () => {
        if (images[index] === image && index === frameIndex) draw(index)
      }
      image.onerror = () => {
        failedFrames.add(index)
        images[index] = undefined
        console.error(`Unable to load hero frame: ${activeFrames[index]}`)
      }
      image.src = activeFrames[index]
    }

    const prefetchMobileFrames = () => {
      const retainedFrames = new Set([frameIndex])
      loadFrame(frameIndex)
      for (let offset = 1; offset <= 2; offset += 1) {
        const index = (frameIndex + offset) % activeFrames.length
        retainedFrames.add(index)
        loadFrame(index)
      }

      images.forEach((image, index) => {
        if (!image || retainedFrames.has(index)) return
        image.onload = null
        image.onerror = null
        image.src = ''
        images[index] = undefined
      })
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      setProtractorRadius(getIntroProtractorRadius(canvas.clientWidth, canvas.clientHeight))
      draw()
    }

    if (isMobile) {
      prefetchMobileFrames()
    } else {
      activeFrames.forEach((src, index) => {
        const image = new Image()
        image.onload = () => {
          if (index === 0) draw(0)
        }
        image.onerror = () => console.error(`Unable to load hero frame: ${src}`)
        image.src = src
        images[index] = image
      })
    }

    const animate = (time) => {
      if (stopped) return
      if (time - lastFrameTime >= frameInterval) {
        const nextFrame = (frameIndex + 1) % activeFrames.length
        const nextImageReady = images[nextFrame]?.complete
        if (!isMobile || nextImageReady || failedFrames.has(nextFrame)) {
          frameIndex = nextFrame
          draw()
          lastFrameTime = time
          if (isMobile) prefetchMobileFrames()
        } else {
          loadFrame(nextFrame)
        }
      }
      animationId = window.requestAnimationFrame(animate)
    }

    window.addEventListener('resize', resize)
    resize()
    animationId = window.requestAnimationFrame(animate)

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        setActiveScene(Math.min(scenes.length - 1, Math.floor(self.progress * scenes.length)))
      },
    })

    return () => {
      stopped = true
      window.cancelAnimationFrame(animationId)
      trigger.kill()
      introTimeline?.kill()
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <section className={`experience ${introActive ? 'is-intro-animating' : ''}`} id="home" ref={sectionRef}>
      <div className="experience-pin">
        <canvas ref={canvasRef} aria-label="Animated luxury architectural project" />
        {scenes.map((scene, index) => scene.image && (
          <div
            className={`scene-image scene-image-${scene.transition} ${activeScene === index ? 'is-active' : ''}`}
            key={scene.image}
            aria-hidden="true"
          >
            <img src={scene.image} alt="" />
          </div>
        ))}
        <div className="experience-overlay" />
        {introActive && <div className="intro-backdrop" ref={introBackdropRef} aria-hidden="true" />}
        {introActive && (
          <div className="intro-message" ref={introMessageRef} aria-hidden="true">
            <span>THE ART OF IMAGINATION.</span>
            <span>THE SCIENCE OF BUILDING</span>
          </div>
        )}
        {introActive && (
          <div
            className="intro-protractor-origin"
            style={{ width: `${protractorRadius * 2}px`, height: `${protractorRadius}px` }}
            aria-hidden="true"
          >
            <svg className="intro-protractor" ref={protractorRef} viewBox="0 0 1000 500">
              <path d="M0 500 A500 500 0 0 1 1000 500 Z" fill="#090b0d" />
              <path d="M10 500 A490 490 0 0 1 990 500" fill="none" stroke="#c5a96f" strokeWidth="2" />
              <path d="M95 500 A405 405 0 0 1 905 500" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="1.5" />
              <path d="M175 500 A325 325 0 0 1 825 500" fill="none" stroke="rgba(197,169,111,.35)" strokeWidth="1" />
              {Array.from({ length: 181 }, (_, degree) => {
                const radians = (degree * Math.PI) / 180
                const major = degree % 10 === 0
                const medium = degree % 5 === 0
                const outerRadius = 488
                const innerRadius = outerRadius - (major ? 38 : medium ? 26 : 14)

                return (
                  <line
                    key={degree}
                    x1={500 + Math.cos(radians) * innerRadius}
                    y1={500 - Math.sin(radians) * innerRadius}
                    x2={500 + Math.cos(radians) * outerRadius}
                    y2={500 - Math.sin(radians) * outerRadius}
                    stroke={major ? '#d9c18e' : 'rgba(255,255,255,.78)'}
                    strokeWidth={major ? 2 : medium ? 1.4 : 0.8}
                  />
                )
              })}
              {Array.from({ length: 19 }, (_, index) => {
                const degree = index * 10
                const radians = (degree * Math.PI) / 180
                const labelRadius = 422

                return (
                  <text
                    key={degree}
                    x={500 + Math.cos(radians) * labelRadius}
                    y={500 - Math.sin(radians) * labelRadius}
                    fill="#d9c18e"
                    fontSize="12"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {degree}°
                  </text>
                )
              })}
            </svg>
          </div>
        )}

        <header className={`nav ${activeScene === 1 ? 'nav-story' : ''}`}>
          <a className="nav-logo" href="#home" aria-label="Atelier Construction home">
            <img src={logoUrl} alt="Atelier Construction" />
          </a>
          <nav aria-label="Primary navigation">
            <a href="#home">Home</a>
            <a href="#story">Our vision</a>
            <a href="#expertise">Expertise</a>
            <a href="#contact">Contact</a>
          </nav>
          <a className="nav-cta" href="#contact">Start a project <span>↗</span></a>
        </header>

        <div className="scene-stack" id="story">
          {scenes.map((scene, index) => (
            <article className={`scene ${index === 0 ? 'hero-scene' : ''} ${index === 1 ? 'story-scene' : ''} ${index === scenes.length - 1 ? 'project-invitation-scene' : ''} ${scene.image ? 'photo-scene' : ''} ${index === 2 || scene.title === 'THOUGHTFUL DESIGN.' || scene.title === 'CRAFTED WITH CARE.' ? 'centered-scene' : ''} ${activeScene === index ? 'is-active' : ''}`} key={scene.eyebrow}>
              <p className="scene-eyebrow">{scene.eyebrow}</p>
              {scene.storyImage ? (
                <div className="story-layout">
                  <div className="story-content">
                    <h1>
                      {[scene.title, scene.accent].map((line, lineIndex) => (
                        <span className={`heading-line ${lineIndex === 1 ? 'accent-line' : ''}`} key={line}>
                          {line.split(' ').map((word, wordIndex) => (
                            <span className="word-mask" key={`${word}-${wordIndex}`}>
                              <span style={{ '--word-delay': `${(lineIndex * 3 + wordIndex) * 90}ms` }}>{word}</span>
                            </span>
                          ))}
                        </span>
                      ))}
                    </h1>
                    <div className="story-copy">
                      <p className="story-lead">{scene.text}</p>
                    </div>
                  </div>
                  <figure className="story-image">
                    <img src={scene.storyImage} alt="Construction professional equipped with tools" />
                    <figcaption><span>DESIGN WITH INTENTION</span><span>ATELIER CONSTRUCTION</span></figcaption>
                  </figure>
                </div>
              ) : (
                <>
                  <h1>
                    {[scene.title, scene.accent].map((line, lineIndex) => (
                      <span className={`heading-line ${lineIndex === 1 ? 'accent-line' : ''}`} key={line}>
                        {line.split(' ').map((word, wordIndex) => (
                          <span className="word-mask" key={`${word}-${wordIndex}`}>
                            <span style={{ '--word-delay': `${(lineIndex * 3 + wordIndex) * 90}ms` }}>{word}</span>
                          </span>
                        ))}
                      </span>
                    ))}
                  </h1>
                  <p className="scene-text">{scene.text}</p>
                </>
              )}
              {index === 0 && (
                <a className="button" href="#expertise">Explore our expertise <b>↗</b></a>
              )}
            </article>
          ))}
        </div>

        <div className="experience-meta" aria-hidden="true">
          <span>{String(activeScene + 1).padStart(2, '0')}</span>
          <div className="experience-ruler">
            {Array.from({ length: 51 }, (_, tick) => (
              <span
                className={`ruler-tick ${tick % 5 === 0 ? 'is-major' : ''} ${tick / 50 <= (activeScene + 1) / scenes.length ? 'is-active' : ''}`}
                key={tick}
              />
            ))}
            <span className="ruler-progress" style={{ width: `${((activeScene + 1) / scenes.length) * 100}%` }} />
          </div>
          <span>{String(scenes.length).padStart(2, '0')}</span>
        </div>

      </div>

      <div className="experience-end" id="expertise" />
    </section>
  )
}

function WordReveal({ lines }) {
  return (
    <span className="motion-lines">
      {lines.map((line) => (
        <span className="motion-line" key={line}>
          {line.split(' ').map((word, index, words) => (
            <Fragment key={`${word}-${index}`}>
              <span className="motion-word-mask">
                <span className="motion-word">{word}</span>
              </span>
              {index < words.length - 1 ? ' ' : null}
            </Fragment>
          ))}
        </span>
      ))}
    </span>
  )
}

function ProjectImage({ project }) {
  return (
    <div className="portfolio-image" data-motion="image">
      <div className="portfolio-parallax" data-motion="parallax">
        <img src={project.image} alt={project.alt} loading="lazy" />
      </div>
    </div>
  )
}

function ProjectCaption({ project, compact = false }) {
  return (
    <figcaption className={`portfolio-caption ${compact ? 'portfolio-caption-compact' : ''}`}>
      <span className="portfolio-index">{project.number} &nbsp; / &nbsp; {project.category}</span>
      <h3>{project.title}</h3>
      <p>{project.note}</p>
    </figcaption>
  )
}

function handleContactSubmit(event) {
  event.preventDefault()

  const formData = new FormData(event.currentTarget)
  const name = formData.get('name')
  const email = formData.get('email')
  const message = formData.get('message')
  const body = `Name: ${name}\nEmail: ${email}\n\nProject details:\n${message}`
  const subject = `Project inquiry from ${name}`

  window.location.href = `mailto:hello@atelier.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

function App() {
  const contentRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const context = gsap.context(() => {
      gsap.utils.toArray('[data-motion="rise"]').forEach((element) => {
        gsap.fromTo(element, {
          autoAlpha: 0,
          y: 38,
        }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 86%',
            toggleActions: 'play none none reverse',
          },
        })
      })

      gsap.utils.toArray('[data-motion="image"]').forEach((element) => {
        gsap.fromTo(element, {
          clipPath: 'inset(0 0 0 100%)',
          scale: 1.035,
        }, {
          clipPath: 'inset(0 0 0 0)',
          scale: 1,
          duration: 1.05,
          ease: 'power3.inOut',
          scrollTrigger: {
            trigger: element,
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        })
      })

      gsap.utils.toArray('[data-motion="parallax"]').forEach((element) => {
        gsap.fromTo(element, {
          yPercent: -4,
        }, {
          yPercent: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: element,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        })
      })

      gsap.utils.toArray('[data-motion="words"]').forEach((element) => {
        const words = element.querySelectorAll('.motion-word')
        gsap.fromTo(words, {
          yPercent: 112,
          autoAlpha: 0,
        }, {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.8,
          stagger: 0.075,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 78%',
            toggleActions: 'play none none reverse',
          },
        })
      })
    }, contentRef)

    return () => context.revert()
  }, [])

  return (
    <main ref={contentRef}>
      <CinematicExperience />

      <section className="portfolio-section" aria-labelledby="portfolio-title">
        <header className="portfolio-header">
          <div data-motion="rise">
            <p className="portfolio-kicker">02 &nbsp; / &nbsp; ARCHITECTURAL REFERENCES</p>
            <h2 id="portfolio-title">A closer look<span>.</span></h2>
          </div>
          <p className="portfolio-intro" data-motion="rise">
            Form, light and structure — a selection of architectural references chosen for their imagination and craft.
          </p>
        </header>

        <div className="portfolio-stage">
          <figure className="portfolio-feature" data-motion="rise">
            <ProjectImage project={projects[0]} />
            <ProjectCaption project={projects[0]} />
          </figure>

          <div className="portfolio-side">
            <figure className="portfolio-side-item portfolio-side-tower" data-motion="rise">
              <ProjectImage project={projects[1]} />
              <ProjectCaption project={projects[1]} compact />
            </figure>
            <figure className="portfolio-side-item portfolio-side-museum" data-motion="rise">
              <ProjectImage project={projects[2]} />
              <ProjectCaption project={projects[2]} compact />
            </figure>
          </div>

          <figure className="portfolio-endpiece" data-motion="rise">
            <ProjectImage project={projects[3]} />
            <ProjectCaption project={projects[3]} />
          </figure>
        </div>
        <p className="portfolio-note" data-motion="rise">
          Visual references only &nbsp; / &nbsp; not a record of completed Atelier projects
        </p>
      </section>

      <section className="statement-section" aria-labelledby="statement-title">
        <img className="statement-image" src={proj4Url} alt="" data-motion="parallax" />
        <div className="statement-shade" />
        <div className="statement-content">
          <p className="statement-kicker" data-motion="rise">03 &nbsp; / &nbsp; A POINT OF VIEW</p>
          <h2 id="statement-title" data-motion="words">
            <WordReveal lines={[
              'WE DON’T JUST BUILD',
              'STRUCTURES.',
              'WE SHAPE WHAT COMES NEXT.',
            ]} />
          </h2>
          <p className="statement-signoff" data-motion="rise">DESIGNED WITH INTENTION. BUILT FOR WHAT’S NEXT.</p>
        </div>
      </section>

      <section className="project-cta-section" aria-labelledby="project-cta-title">
        <img className="project-cta-image" src={workUrl} alt="" data-motion="parallax" />
        <div className="project-cta-shade" />
        <div className="project-cta-content">
          <p className="project-cta-kicker" data-motion="rise">04 &nbsp; / &nbsp; START A PROJECT</p>
          <h2 id="project-cta-title" data-motion="words">
            <WordReveal lines={[
              'YOUR VISION',
              'DESERVES A TEAM',
              'COMMITTED TO',
              'BRINGING IT TO LIFE.',
            ]} />
          </h2>
          <a className="project-cta-link" href="#contact">
            <span>Start your project</span><b aria-hidden="true">↗</b>
          </a>
        </div>
      </section>

      <footer className="site-footer" id="contact" aria-labelledby="footer-title">
        <img className="site-footer-image" src={collaborationUrl} alt="" />
        <div className="site-footer-shade" />
        <div className="site-footer-content">
          <div className="site-footer-top">
            <a className="site-footer-brand" href="#home" aria-label="Atelier Construction — back to top">
              <img src={logoUrl} alt="Atelier Construction" />
            </a>
            <p>ARCHITECTURE <i>/</i> CONSTRUCTION <i>/</i> ENGINEERING</p>
          </div>

          <div className="site-footer-main">
            <div className="site-footer-statement" data-motion="rise">
              <p className="site-footer-kicker">05 &nbsp; / &nbsp; THE NEXT CHAPTER</p>
              <h2 id="footer-title">LET’S MAKE<br /><span>IT REMARKABLE.</span></h2>
            </div>
            <div className="site-footer-contact" data-motion="rise">
              <form className="site-contact-form" onSubmit={handleContactSubmit}>
                <label>
                  Your name
                  <input name="name" type="text" autoComplete="name" required />
                </label>
                <label>
                  Email address
                  <input name="email" type="email" autoComplete="email" required />
                </label>
                <label>
                  Tell us about your project
                  <textarea name="message" rows="4" required />
                </label>
                <button className="site-contact-submit" type="submit">
                  <span>Send your inquiry</span><b aria-hidden="true">↗</b>
                </button>
                <p className="site-contact-note">Submitting opens your email app with your message ready to send.</p>
              </form>
            </div>
          </div>

          <div className="site-footer-bottom">
            <a href="#home">Back to top <span aria-hidden="true">↑</span></a>
            <p>© {new Date().getFullYear()} ATELIER CONSTRUCTION</p>
            <p>SPACES SHAPED WITH INTENTION.</p>
          </div>
        </div>
      </footer>
    </main>
  )
}

export default App
