import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { PRESCRIPTION_VIDEO_URL } from '../config/media';
import { DEMO_PRESCRIPTIONS } from '../data/picmedData';
import { DigitalPrescriptionCard } from './DigitalPrescriptionCard';

gsap.registerPlugin(ScrollTrigger);

const STAGES = [
  { id: 'paper', label: '01 Paper' },
  { id: 'ink', label: '02 Ink' },
  { id: 'exit', label: '03 Exit' },
  { id: 'parse', label: '04 Structure' },
  { id: 'card', label: '05 Clarity' },
];

export function HeroTransformation() {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const videoRef = useRef(null);
  const introRef = useRef(null);
  const ch2Ref = useRef(null);
  const ch3Ref = useRef(null);
  const ch4TitleRef = useRef(null);
  const paperStageRef = useRef(null);
  const ruledAreaRef = useRef(null);
  const handPenRef = useRef(null);
  const scanBeamRef = useRef(null);
  const cardRevealRef = useRef(null);
  const strokesRef = useRef([]);

  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [activeStage, setActiveStage] = useState(() => (reducedMotion ? 4 : 0));

  const useVideo = Boolean(PRESCRIPTION_VIDEO_URL) && !videoFailed;
  const heroPrescription = DEMO_PRESCRIPTIONS[0];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setActiveStage(4);
      return undefined;
    }

    let rafId = null;
    let targetVideoTime = 0;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 768px)',
          isMobile: '(max-width: 767px)',
        },
        (context) => {
          const { isDesktop } = context.conditions;
          const scrollEnd = isDesktop ? '+=340%' : '+=210%';

          const strokePaths = strokesRef.current.filter(Boolean);
          strokePaths.forEach((pathEl) => {
            const len = pathEl.getTotalLength();
            gsap.set(pathEl, { strokeDasharray: len, strokeDashoffset: len, opacity: 0 });
          });

          gsap.set(introRef.current, { opacity: 1, y: 0 });
          gsap.set(ch2Ref.current, { opacity: 0, y: 28 });
          gsap.set(ch3Ref.current, { opacity: 0, y: 28 });
          gsap.set(ch4TitleRef.current, { opacity: 0, y: 36 });
          gsap.set(cardRevealRef.current, { opacity: 0, scale: 0.93, y: 20 });

          if (!useVideo) {
            gsap.set(paperStageRef.current, { opacity: 1, scale: isDesktop ? 1 : 0.96, rotation: -1.2 });
            gsap.set(handPenRef.current, { x: 460, y: -240, rotation: 22, scale: 1.16, opacity: 0 });
            gsap.set(scanBeamRef.current, { top: '0%', opacity: 0 });
          }

          const syncVideoFrame = () => {
            rafId = null;
            const video = videoRef.current;
            if (!video || !video.duration || Number.isNaN(video.duration)) return;
            if (!video.seeking && Math.abs(video.currentTime - targetVideoTime) > 0.02) {
              video.currentTime = targetVideoTime;
            }
          };

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: sectionRef.current,
              pin: pinRef.current,
              start: 'top top',
              end: scrollEnd,
              scrub: 0.55,
              anticipatePin: 1,
              onUpdate: (self) => {
                const p = self.progress;
                if (p < 0.16) setActiveStage(0);
                else if (p < 0.54) setActiveStage(1);
                else if (p < 0.68) setActiveStage(2);
                else if (p < 0.84) setActiveStage(3);
                else setActiveStage(4);

                if (useVideo && videoRef.current && videoReady && videoRef.current.duration) {
                  const videoProgress = Math.min(1, Math.max(0, p / 0.84));
                  targetVideoTime = videoProgress * videoRef.current.duration;
                  if (!rafId) {
                    rafId = requestAnimationFrame(syncVideoFrame);
                  }
                }
              },
            },
          });

          // Chapter 1 -> Chapter 2 transition
          tl.to(introRef.current, { opacity: 0, y: -36, duration: 0.14, ease: 'power2.in' }, 0.06)
            .to(ch2Ref.current, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.18)
            .to(ch2Ref.current, { opacity: 0, y: -24, duration: 0.1, ease: 'power2.in' }, 0.46)
            .to(ch3Ref.current, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.54)
            .to(ch3Ref.current, { opacity: 0, y: -24, duration: 0.09, ease: 'power2.in' }, 0.76)
            .to(ch4TitleRef.current, { opacity: 1, y: 0, duration: 0.16, ease: 'power2.out' }, 0.80);

          if (useVideo) {
            tl.to('.hero-video-shell', { scale: 0.94, opacity: 0.1, duration: 0.18, ease: 'power2.inOut' }, 0.80)
              .to(cardRevealRef.current, { opacity: 1, scale: 1, y: 0, duration: 0.2, ease: 'power2.out' }, 0.82);
          } else {
            const getRuledPoint = (pathEl, progress) => {
              if (!pathEl || !ruledAreaRef.current) return { x: 0, y: 0 };
              const len = pathEl.getTotalLength();
              const pt = pathEl.getPointAtLength(Math.min(1, Math.max(0, progress)) * len);
              const w = ruledAreaRef.current.clientWidth || 480;
              const h = ruledAreaRef.current.clientHeight || 195;
              return {
                x: (pt.x / 480) * w,
                y: (pt.y / 195) * h,
              };
            };

            const firstPt = getRuledPoint(strokePaths[0], 0);
            const lastPt = getRuledPoint(strokePaths[strokePaths.length - 1], 1);

            // Paper straightens gently & luxury fountain pen sweeps smoothly onto first ink point
            tl.to(paperStageRef.current, { rotation: 0, scale: isDesktop ? 1.03 : 1, duration: 0.12, ease: 'power1.out' }, 0.08)
              .fromTo(
                handPenRef.current,
                { x: firstPt.x + 360, y: firstPt.y - 240, rotation: 22, scale: 1.16, opacity: 0 },
                { x: firstPt.x, y: firstPt.y, rotation: 0, scale: 1, opacity: 1, duration: 0.11, ease: 'power3.out' },
                0.10
              );

            // Lock the pen nib tip directly to each handwritten SVG stroke path
            const lineSegments = [
              { idx: 0, start: 0.21, dur: 0.13 },
              { idx: 1, start: 0.35, dur: 0.13 },
              { idx: 2, start: 0.49, dur: 0.09 },
              { idx: 3, start: 0.59, dur: 0.07 },
            ];

            lineSegments.forEach(({ idx, start, dur }, segPos) => {
              const pathEl = strokePaths[idx];
              if (!pathEl) return;

              // Smooth pen hop from end of previous line to start of current line
              if (segPos > 0) {
                const prevPath = strokePaths[lineSegments[segPos - 1].idx];
                const prevEnd = getRuledPoint(prevPath, 1);
                const nextStart = getRuledPoint(pathEl, 0);
                const hopStart = start - 0.015;
                tl.fromTo(
                  handPenRef.current,
                  { x: prevEnd.x, y: prevEnd.y, scale: 1 },
                  {
                    x: nextStart.x,
                    y: nextStart.y,
                    scale: 1,
                    rotation: -3,
                    duration: 0.015,
                    ease: 'sine.inOut',
                  },
                  hopStart
                );
              }

              const proxy = { t: 0 };
              tl.to(pathEl, { opacity: 1, duration: 0.003 }, start - 0.002)
                .to(pathEl, { strokeDashoffset: 0, duration: dur, ease: 'none' }, start)
                .to(
                  proxy,
                  {
                    t: 1,
                    duration: dur,
                    ease: 'none',
                    onUpdate: () => {
                      const pt = getRuledPoint(pathEl, proxy.t);
                      const wristAngle = Math.sin(proxy.t * Math.PI * 8) * 2.2;
                      gsap.set(handPenRef.current, {
                        x: pt.x,
                        y: pt.y,
                        rotation: wristAngle,
                        scale: 1,
                        opacity: 1,
                      });
                    },
                  },
                  start
                );
            });

            // Pen lifts gracefully and flows smoothly out of the screen
            tl.fromTo(
              handPenRef.current,
              { x: lastPt.x, y: lastPt.y, rotation: 0, scale: 1, opacity: 1 },
              { x: lastPt.x + 480, y: lastPt.y - 290, rotation: 26, scale: 1.18, opacity: 0, duration: 0.12, ease: 'power2.in' },
              0.665
            );

            // Sage optical scan sweeps across handwritten pad
            tl.to(scanBeamRef.current, { opacity: 1, duration: 0.03 }, 0.72)
              .to(scanBeamRef.current, { top: '100%', duration: 0.13, ease: 'power1.inOut' }, 0.73)
              .to(scanBeamRef.current, { opacity: 0, duration: 0.04 }, 0.85)
              .to(paperStageRef.current, { opacity: 0, scale: 0.94, y: -12, duration: 0.15, ease: 'power2.inOut' }, 0.81);

            // Digital Prescription Card locks in cleanly
            tl.to(cardRevealRef.current, { opacity: 1, scale: 1, y: 0, duration: 0.19, ease: 'power2.out' }, 0.84);
          }
        }
      );
    }, sectionRef);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [reducedMotion, useVideo, videoReady]);

  const cardVisible = reducedMotion || activeStage >= 4;

  return (
    <section id="top" ref={sectionRef} className="home-int">
      <div ref={pinRef} className="hero-pin-wrapper">
        {/* Subtle atmospheric texture motion */}
        {!reducedMotion && (
          <video
            className="hero-ambient-fog"
            src="/assets/videos/video-3.mp4"
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
          />
        )}
        <div className="hero-vignette" aria-hidden="true" />

        {/* Chapter 1: Monolith-scale intro */}
        <div ref={introRef} className="hero-chapter-intro">
          <h1 className="hero-giant-title">picmed</h1>
          <div className="hero-intro-bottom">
            <div className="hero-micro-caption">
              PICMED, Handwritten Prescription Clarity — From Confusing Ink to Organized Schedule
            </div>
            <div className="hero-keep-scrolling">
              <span>Keep scrolling</span>
              <ArrowDown size={13} strokeWidth={2} />
            </div>
          </div>
        </div>

        {/* Chapter 2: Editorial statement + Sidenote */}
        <div ref={ch2Ref} className="hero-chapter-overlay" aria-hidden={activeStage !== 1}>
          <div className="hero-chapter-card-left">
            <div className="hero-tag">The Problem</div>
            <div className="hero-editorial-copy">
              Prescriptions were written for <em>clinic speed</em>—not for patients reading
              dosages at the kitchen table.
            </div>
          </div>
          <aside className="sidenote-box sidenote-box--right">
            <div className="sidenote-head">
              <span>Sidenote</span>
              <span className="sidenote-dot" />
            </div>
            <div className="sidenote-text">
              Rushed cursive, Latin shorthand like p.c. and q.h.s., and cramped pill counts leave
              people guessing at home.
            </div>
          </aside>
        </div>

        {/* Chapter 3: Shift editorial statement + Sidenote */}
        <div ref={ch3Ref} className="hero-chapter-overlay" aria-hidden={activeStage < 2 || activeStage > 3}>
          <div className="hero-chapter-card-right">
            <div className="hero-tag">The Shift</div>
            <div className="hero-editorial-copy">
              Every line of messy ink resolved into <em>morning, afternoon, and night</em> clarity.
            </div>
          </div>
          <aside className="sidenote-box">
            <div className="sidenote-head">
              <span>Sidenote</span>
              <span className="sidenote-dot" />
            </div>
            <div className="sidenote-text">
              Medicine name, pills per dose, treatment duration, and total tablets—organized before
              your first dose.
            </div>
          </aside>
        </div>

        {/* Chapter 4: Monolith-inspired giant stacked background display */}
        <div ref={ch4TitleRef} className="hero-chapter-finale-title" aria-hidden="true">
          <h2 className="hero-finale-h2">
            from
            <br />
            messy ink
            <br />
            to clarity
          </h2>
        </div>

        {/* Centerpiece: Configurable Flow Video OR Fallback Rx Paper + Doctor Hand/Pen */}
        <div className="hero-desk-center">
          {useVideo ? (
            <div className="hero-video-shell">
              <video
                ref={videoRef}
                className="hero-flow-video"
                src={PRESCRIPTION_VIDEO_URL}
                muted
                playsInline
                preload="metadata"
                onLoadedMetadata={() => setVideoReady(true)}
                onError={() => setVideoFailed(true)}
              />
            </div>
          ) : (
            !reducedMotion && (
              <div ref={paperStageRef} className="rx-paper-stage" aria-hidden={cardVisible}>
                <div className="rx-paper-sheet">
                  <div className="rx-paper-fx-clip">
                    <div ref={scanBeamRef} className="rx-scan-beam" />
                  </div>
                  <div className="rx-paper-top">
                    <div>
                      <div className="rx-clinic-name">{heroPrescription.rawHandwriting.clinic}</div>
                      <div className="rx-clinic-sub">
                        {heroPrescription.rawHandwriting.date} ·{' '}
                        {heroPrescription.rawHandwriting.patient}
                      </div>
                    </div>
                    <div className="rx-symbol">Rx</div>
                  </div>

                  <div ref={ruledAreaRef} className="rx-ruled-area">
                    <svg
                      viewBox="0 0 480 195"
                      className="rx-handwriting-svg"
                      role="img"
                      aria-label="Handwritten prescription note turning into an organized digital medicine card"
                    >
                      <path
                        ref={(el) => { strokesRef.current[0] = el; }}
                        className="hw-stroke"
                        strokeWidth="2.5"
                        d="M 12 38 C 20 8, 30 12, 33 38 C 36 28, 44 22, 51 35 C 55 24, 64 25, 68 36 C 75 27, 84 26, 89 35 C 97 26, 108 36, 120 29 C 128 24, 134 36, 144 35 C 154 34, 160 20, 170 21 C 178 22, 178 36, 167 36 C 175 28, 185 21, 194 21 C 203 21, 204 36, 194 36 C 204 28, 214 23, 216 35 C 225 25, 234 27, 234 42 C 234 49, 222 49, 225 41 C 232 33, 254 27, 274 31 C 288 34, 304 26, 324 31"
                      />
                      <path
                        ref={(el) => { strokesRef.current[1] = el; }}
                        className="hw-stroke"
                        strokeWidth="2.3"
                        d="M 16 76 C 10 72, 10 87, 21 87 C 29 87, 28 73, 19 77 C 28 77, 36 79, 36 87 C 44 80, 52 76, 52 88 C 66 80, 82 70, 87 86 C 96 79, 114 79, 124 79 C 134 71, 145 70, 146 87 C 135 87, 135 71, 145 71 C 156 79, 176 79, 188 79 C 198 70, 206 68, 209 86 C 222 86, 232 73, 232 88 C 232 74, 241 72, 240 82 C 250 83, 260 75, 264 84 C 276 74, 290 85, 294 73 C 284 85, 296 86, 314 70 L 330 69 L 320 88 C 330 87, 344 66, 346 87 C 338 86, 337 76, 346 77"
                      />
                      <path
                        ref={(el) => { strokesRef.current[2] = el; }}
                        className="hw-stroke"
                        strokeWidth="2.2"
                        d="M 16 118 L 12 137 M 25 118 L 21 137 M 9 124 L 30 124 M 8 131 L 29 131 M 44 118 L 46 136 M 60 117 L 57 128 L 71 128 M 69 117 L 69 137 M 90 116 L 90 136 M 84 124 L 98 123 C 106 125, 108 134, 116 131 C 122 128, 125 117, 129 117 L 129 134 C 136 135, 143 127, 148 132 C 156 128, 166 125, 178 130"
                      />
                      <path
                        ref={(el) => { strokesRef.current[3] = el; }}
                        className="hw-stroke"
                        strokeWidth="2.0"
                        d="M 280 166 C 290 144, 304 148, 295 170 C 306 155, 320 156, 324 167 C 334 152, 348 168, 366 158 C 384 150, 404 166, 444 156"
                      />
                    </svg>

                    {/* Luxury Precision Fountain Pen (origin 0,0 = iridium nib tip) */}
                    <div ref={handPenRef} className="pen-nib-anchor" aria-hidden="true">
                      <svg viewBox="0 0 240 240" className="luxury-pen-svg">
                        <defs>
                          <linearGradient id="lacquerBarrel" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#141513" />
                            <stop offset="32%" stopColor="#2c2e2a" />
                            <stop offset="62%" stopColor="#171815" />
                            <stop offset="100%" stopColor="#0d0e0c" />
                          </linearGradient>
                          <linearGradient id="brassTrim" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#9e875c" />
                            <stop offset="42%" stopColor="#ead6aa" />
                            <stop offset="75%" stopColor="#b89d6b" />
                            <stop offset="100%" stopColor="#7a643d" />
                          </linearGradient>
                          <linearGradient id="goldNib" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#f2dfb4" />
                            <stop offset="50%" stopColor="#cbb17b" />
                            <stop offset="100%" stopColor="#8d7446" />
                          </linearGradient>
                          <linearGradient id="gripSection" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#1c1e1b" />
                            <stop offset="45%" stopColor="#383b36" />
                            <stop offset="100%" stopColor="#121311" />
                          </linearGradient>
                        </defs>

                        {/* Rotate around nib tip (0, 0) so the pen leans naturally to upper-right */}
                        <g transform="rotate(34)">
                          {/* Iridium nib point right at (0, 0) */}
                          <circle cx="0" cy="-1" r="1.7" fill="#182538" />
                          {/* Engraved gold fountain nib */}
                          <path
                            d="M 0 -2 L -8.5 -24 C -9.5 -30, -7 -36, -6 -39 L 6 -39 C 7 -36, 9.5 -30, 8.5 -24 Z"
                            fill="url(#goldNib)"
                            stroke="#776139"
                            strokeWidth="0.6"
                          />
                          {/* Nib slit & breather hole */}
                          <line x1="0" y1="-3" x2="0" y2="-23" stroke="#3c2f1a" strokeWidth="0.7" />
                          <circle cx="0" cy="-24" r="1.4" fill="#3c2f1a" />
                          {/* Inner rhodium nib filigree accent */}
                          <path
                            d="M -3.5 -22 L 0 -10 L 3.5 -22"
                            fill="none"
                            stroke="rgba(255,255,255,0.45)"
                            strokeWidth="0.6"
                          />

                          {/* Fine gold collar ring */}
                          <rect x="-7.5" y="-42" width="15" height="3.2" rx="0.8" fill="url(#brassTrim)" />

                          {/* Sculpted ergonomic grip section */}
                          <path
                            d="M -7.5 -42 C -8.5 -54, -9.5 -66, -10.5 -78 L 10.5 -78 C 9.5 -66, 8.5 -54, 7.5 -42 Z"
                            fill="url(#gripSection)"
                          />

                          {/* Twin metallic clutch rings */}
                          <rect x="-11" y="-82" width="22" height="4.2" rx="1" fill="url(#brassTrim)" />
                          <rect x="-10.8" y="-85" width="21.6" height="1.6" fill="url(#brassTrim)" />

                          {/* Main matte-lacquer barrel */}
                          <path
                            d="M -11 -85 L -11.8 -228 C -11.8 -236, -7.5 -246, 0 -246 C 7.5 -246, 11.8 -236, 11.8 -228 L 11 -85 Z"
                            fill="url(#lacquerBarrel)"
                          />
                          {/* Specular lacquer highlight */}
                          <rect
                            x="-5.2"
                            y="-232"
                            width="2.6"
                            height="142"
                            rx="1.3"
                            fill="rgba(243,239,230,0.22)"
                          />

                          {/* Brushed brass finial & pocket clip */}
                          <path
                            d="M -7 -242 C -4 -248, 4 -248, 7 -242 L 6 -237 L -6 -237 Z"
                            fill="url(#brassTrim)"
                          />
                          <path
                            d="M 8 -236 L 13 -234 C 14.5 -233, 15 -226, 14.5 -216 L 13.4 -154 C 13.2 -148, 10 -148, 10 -154 L 10.5 -226 Z"
                            fill="url(#brassTrim)"
                          />
                        </g>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            )
          )}
        </div>

        {/* Final React Digital Prescription Card */}
        <div
          ref={cardRevealRef}
          className={`hero-card-reveal ${cardVisible ? 'is-active' : ''}`}
          style={reducedMotion ? { opacity: 1, position: 'relative' } : undefined}
        >
          <DigitalPrescriptionCard prescription={heroPrescription} />
        </div>

        {/* Bottom HUD */}
        <div className="hero-bottom-hud">
          <div className="hero-stage-pills" aria-label="Transformation stages">
            {STAGES.map((stage, idx) => (
              <div
                key={stage.id}
                className={`hero-stage-pill ${activeStage === idx ? 'is-active' : ''}`}
              >
                <span className="hero-stage-pill-dot" />
                <span>{stage.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
