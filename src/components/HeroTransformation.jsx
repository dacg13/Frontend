import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { PRESCRIPTION_VIDEO_URL } from '../config/media';
import { DEMO_PRESCRIPTIONS } from '../data/picmedData';
import { DigitalPrescriptionCard } from './DigitalPrescriptionCard';
import { FountainPen3D } from './FountainPen3D';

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
  const giantTitleRef = useRef(null);
  const microCaptionRef = useRef(null);
  const keepScrollingRef = useRef(null);
  const vignetteRef = useRef(null);
  const progressBarRef = useRef(null);
  const ch2Ref = useRef(null);
  const ch3Ref = useRef(null);
  const ch4TitleRef = useRef(null);
  const paperStageRef = useRef(null);
  const paperSheetRef = useRef(null);
  const paperTopRef = useRef(null);
  const ruledLinesRef = useRef(null);
  const svgRef = useRef(null);
  const scanBeamRef = useRef(null);
  const cardRevealRef = useRef(null);
  const strokesRef = useRef([]);
  const penStateRef = useRef({
    screenX: -360,
    screenY: 140,
    worldZ: -2.8,
    rotX: 0.78,
    rotY: 1.5,
    rotZ: 0.95,
    opacity: 0,
  });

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

  // 1. Cinematic Opening Reveal & Subtle Ambient Depth (one-time mount choreography)
  useEffect(() => {
    if (reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const opening = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // Oversized PICMED typography reveal (clip + gentle lift)
      opening.fromTo(
        giantTitleRef.current,
        { clipPath: 'inset(0% 0% 100% 0%)', y: 26, opacity: 0 },
        { clipPath: 'inset(0% 0% 0% 0%)', y: 0, opacity: 1, duration: 0.95 },
        0.06
      );

      // Prescription paper emerges gradually with realistic 3D depth
      if (paperStageRef.current) {
        opening.fromTo(
          paperStageRef.current,
          { y: 38, scale: 0.94, opacity: 0, rotateX: 8 },
          { y: 0, scale: 1, opacity: 1, rotateX: 0, duration: 1.05, clearProps: 'transform' },
          0.18
        );
      }

      // Staggered supporting text and scroll cue
      opening.fromTo(
        [microCaptionRef.current, keepScrollingRef.current].filter(Boolean),
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.72, stagger: 0.14 },
        0.38
      );

      // Extremely subtle ambient depth breathing on the vignette
      if (vignetteRef.current) {
        gsap.to(vignetteRef.current, {
          scale: 1.045,
          opacity: 0.85,
          duration: 14,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // 2. Main Pinned GSAP ScrollTrigger Storytelling Sequence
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
            gsap.set(pathEl, { strokeDasharray: len, strokeDashoffset: len, opacity: 0, filter: 'blur(0px)' });
          });

          gsap.set(introRef.current, { opacity: 1, y: 0 });
          gsap.set(ch2Ref.current, { opacity: 0, y: 28 });
          gsap.set(ch3Ref.current, { opacity: 0, y: 28 });
          gsap.set(ch4TitleRef.current, { opacity: 0, y: 36 });
          gsap.set(cardRevealRef.current, { opacity: 0, scale: 0.97, y: 0 });
          if (progressBarRef.current) {
            gsap.set(progressBarRef.current, { scaleX: 0 });
          }

          // Prepare staggered card sub-elements for continuous paper-to-digital emergence
          const cardEl = cardRevealRef.current;
          const cardTop = cardEl?.querySelector('.rx-anim-top');
          const cardHead = cardEl?.querySelector('.rx-anim-head');
          const cardSlots = cardEl ? Array.from(cardEl.querySelectorAll('.rx-anim-slot')) : [];
          const cardMetrics = cardEl ? Array.from(cardEl.querySelectorAll('.rx-anim-metric')) : [];
          const cardNote = cardEl?.querySelector('.rx-anim-note');

          gsap.set([cardTop, cardHead, ...cardSlots, ...cardMetrics, cardNote].filter(Boolean), {
            opacity: 0,
            y: 12,
          });
          if (cardSlots.length) {
            gsap.set(cardSlots, { scale: 0.97 });
          }

          if (!useVideo) {
            gsap.set(paperStageRef.current, {
              opacity: 1,
              scale: isDesktop ? 1 : 0.96,
              rotation: -1.2,
              y: 0,
            });
            gsap.set(paperSheetRef.current, { borderRadius: '5px' });
            gsap.set([paperTopRef.current, ruledLinesRef.current], { opacity: 1 });
            gsap.set(scanBeamRef.current, { top: '0%', opacity: 0 });
            penStateRef.current = {
              screenX: -360,
              screenY: window.innerHeight * 0.16,
              worldZ: -2.8,
              rotX: 0.78,
              rotY: 1.5,
              rotZ: 0.95,
              opacity: 0,
            };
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
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const p = self.progress;
                if (progressBarRef.current) {
                  gsap.set(progressBarRef.current, { scaleX: p });
                }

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

          // Chapter overlays smoothly cross-fade with scroll storytelling
          tl.to(introRef.current, { opacity: 0, y: -36, duration: 0.14, ease: 'power2.in' }, 0.06)
            .to(ch2Ref.current, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.18)
            .to(ch2Ref.current, { opacity: 0, y: -24, duration: 0.1, ease: 'power2.in' }, 0.46)
            .to(ch3Ref.current, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.54)
            .to(ch3Ref.current, { opacity: 0, y: -24, duration: 0.09, ease: 'power2.in' }, 0.76)
            .to(ch4TitleRef.current, { opacity: 1, y: 0, duration: 0.16, ease: 'power2.out' }, 0.80);

          if (useVideo) {
            tl.to('.hero-video-shell', { scale: 0.94, opacity: 0.1, duration: 0.18, ease: 'power2.inOut' }, 0.80)
              .to(cardRevealRef.current, { opacity: 1, scale: 1, y: 0, duration: 0.16, ease: 'power2.out' }, 0.81);
          } else {
            // Convert SVG viewBox coordinate (0..480, 0..195) to exact viewport pixel (screenX, screenY)
            const getScreenPoint = (pathEl, progress) => {
              if (!pathEl || !svgRef.current) return { x: window.innerWidth * 0.4, y: window.innerHeight * 0.45, dx: 1, dy: 0 };
              const len = pathEl.getTotalLength();
              const dist = Math.min(1, Math.max(0, progress)) * len;
              const pt = pathEl.getPointAtLength(dist);
              const ptAhead = pathEl.getPointAtLength(Math.min(len, dist + 3.5));
              const rect = svgRef.current.getBoundingClientRect();
              return {
                x: rect.left + (pt.x / 480) * rect.width,
                y: rect.top + (pt.y / 195) * rect.height,
                dx: ptAhead.x - pt.x,
                dy: ptAhead.y - pt.y,
              };
            };

            const writeRotX = 0.44;
            const writeRotY = 0.24;
            const writeRotZ = -0.58;

            // Paper straightens gently & 3D pen flies diagonally in from off-screen left into writing position
            tl.to(paperStageRef.current, { rotation: 0, scale: isDesktop ? 1.03 : 1, duration: 0.12, ease: 'power1.out' }, 0.08);

            const enterProxy = { t: 0 };
            tl.to(
              enterProxy,
              {
                t: 1,
                duration: 0.12,
                ease: 'power3.out',
                onUpdate: () => {
                  const first = getScreenPoint(strokePaths[0], 0);
                  const e = enterProxy.t;
                  const inv = 1 - e;
                  const startX = -360;
                  const startY = window.innerHeight * 0.14;
                  const zArc = -2.8 * Math.pow(inv, 1.5) + Math.sin(e * Math.PI) * 0.75;
                  penStateRef.current = {
                    screenX: startX * inv + first.x * e,
                    screenY: startY * inv + first.y * e - Math.sin(e * Math.PI) * 48,
                    worldZ: zArc,
                    rotX: 0.78 * inv + writeRotX * e,
                    rotY: 1.5 * inv + writeRotY * e,
                    rotZ: 0.95 * inv + writeRotZ * e,
                    opacity: Math.min(1, e * 3.0),
                  };
                },
              },
              0.09
            );

            // Lock 3D nib tip to each existing SVG handwriting stroke path (timings preserved)
            const lineSegments = [
              { idx: 0, start: 0.21, dur: 0.13 },
              { idx: 1, start: 0.35, dur: 0.13 },
              { idx: 2, start: 0.49, dur: 0.09 },
              { idx: 3, start: 0.59, dur: 0.07 },
            ];

            lineSegments.forEach(({ idx, start, dur }, segPos) => {
              const pathEl = strokePaths[idx];
              if (!pathEl) return;

              // Lift pen slightly between lines, reposition cleanly, and touch down again
              if (segPos > 0) {
                const prevPath = strokePaths[lineSegments[segPos - 1].idx];
                const hopProxy = { t: 0 };
                tl.to(
                  hopProxy,
                  {
                    t: 1,
                    duration: 0.015,
                    ease: 'sine.inOut',
                    onUpdate: () => {
                      const prevEnd = getScreenPoint(prevPath, 1);
                      const nextStart = getScreenPoint(pathEl, 0);
                      const h = hopProxy.t;
                      const lift = Math.sin(h * Math.PI) * 0.48;
                      penStateRef.current = {
                        screenX: prevEnd.x + (nextStart.x - prevEnd.x) * h,
                        screenY: prevEnd.y + (nextStart.y - prevEnd.y) * h,
                        worldZ: lift,
                        rotX: writeRotX + lift * 0.16,
                        rotY: writeRotY,
                        rotZ: writeRotZ - lift * 0.1,
                        opacity: 1,
                      };
                    },
                  },
                  start - 0.015
                );
              }

              const strokeProxy = { t: 0 };
              tl.to(pathEl, { opacity: 1, duration: 0.003 }, start - 0.002)
                .to(pathEl, { strokeDashoffset: 0, duration: dur, ease: 'none' }, start)
                .to(
                  strokeProxy,
                  {
                    t: 1,
                    duration: dur,
                    ease: 'none',
                    onUpdate: () => {
                      const pt = getScreenPoint(pathEl, strokeProxy.t);
                      const angle = Math.atan2(pt.dy, pt.dx);
                      const tangentTilt = Math.max(-0.14, Math.min(0.14, angle * 0.08));
                      const microWave = Math.sin(strokeProxy.t * Math.PI * 10);
                      penStateRef.current = {
                        screenX: pt.x,
                        screenY: pt.y,
                        worldZ: 0,
                        rotX: writeRotX + Math.cos(strokeProxy.t * Math.PI * 8) * 0.04,
                        rotY: writeRotY + microWave * 0.07,
                        rotZ: writeRotZ + tangentTilt + microWave * 0.03,
                        opacity: 1,
                      };
                    },
                  },
                  start
                );
            });

            // Dramatic 3D Exit: Lift -> Brief Pause -> Reveal Gold Nib & Body -> Foreground Z-Axis Fly-By out Right Edge
            const exitProxy = { t: 0 };
            tl.to(
              exitProxy,
              {
                t: 1,
                duration: 0.135,
                ease: 'none',
                onUpdate: () => {
                  const last = getScreenPoint(strokePaths[strokePaths.length - 1], 1);
                  const p = exitProxy.t;
                  const vw = window.innerWidth;
                  const vh = window.innerHeight;

                  if (p < 0.16) {
                    const k = p / 0.16;
                    const liftEase = 1 - Math.pow(1 - k, 2);
                    penStateRef.current = {
                      screenX: last.x + 12 * liftEase,
                      screenY: last.y - 18 * liftEase,
                      worldZ: 0.68 * liftEase,
                      rotX: writeRotX + 0.16 * liftEase,
                      rotY: writeRotY - 0.16 * liftEase,
                      rotZ: writeRotZ + 0.08 * liftEase,
                      opacity: 1,
                    };
                  } else if (p < 0.25) {
                    penStateRef.current = {
                      screenX: last.x + 12,
                      screenY: last.y - 18,
                      worldZ: 0.68,
                      rotX: writeRotX + 0.16,
                      rotY: writeRotY - 0.16,
                      rotZ: writeRotZ + 0.08,
                      opacity: 1,
                    };
                  } else if (p < 0.52) {
                    const k = (p - 0.25) / 0.27;
                    const ease = k * k * (3 - 2 * k);
                    penStateRef.current = {
                      screenX: last.x + 12 + (vw * 0.14) * ease,
                      screenY: last.y - 18 - 10 * ease,
                      worldZ: 0.68 + 1.85 * ease,
                      rotX: (writeRotX + 0.16) + 0.42 * ease,
                      rotY: (writeRotY - 0.16) - 0.92 * ease,
                      rotZ: (writeRotZ + 0.08) + 0.36 * ease,
                      opacity: 1,
                    };
                  } else {
                    const k = (p - 0.52) / 0.48;
                    const accel = Math.pow(k, 1.9);
                    const startX = last.x + 12 + vw * 0.14;
                    const targetOutX = vw + 440;
                    penStateRef.current = {
                      screenX: startX + (targetOutX - startX) * accel,
                      screenY: last.y - 28 + (vh * 0.16) * accel,
                      worldZ: 2.53 + 5.9 * accel,
                      rotX: 1.02 + 0.45 * accel,
                      rotY: -0.84 - 0.85 * accel,
                      rotZ: -0.14 + 0.48 * accel,
                      opacity: k > 0.92 ? Math.max(0, 1 - (k - 0.92) / 0.08) : 1,
                    };
                  }
                },
              },
              0.665
            );

            // Stage 4: Continuous Physical Paper -> Digital Card Morph
            // 1) Sage scan sweeps down as handwritten strokes gently dissolve
            tl.to(scanBeamRef.current, { opacity: 1, duration: 0.025 }, 0.715)
              .to(scanBeamRef.current, { top: '100%', duration: 0.11, ease: 'power1.inOut' }, 0.725)
              .to(scanBeamRef.current, { opacity: 0, duration: 0.03 }, 0.825)
              .to(
                strokePaths,
                { opacity: 0, filter: 'blur(2.5px)', duration: 0.065, stagger: 0.008, ease: 'power1.in' },
                0.735
              )
              // 2) Paper lifts subtly, straightens proportions, cleans edges & morphs border-radius toward card shape
              .to(
                paperStageRef.current,
                { scale: isDesktop ? 0.95 : 0.96, y: -4, duration: 0.09, ease: 'power2.inOut' },
                0.76
              )
              .to(paperSheetRef.current, { borderRadius: '10px', duration: 0.08, ease: 'power2.inOut' }, 0.77)
              .to([paperTopRef.current, ruledLinesRef.current], { opacity: 0, duration: 0.06, ease: 'power1.in' }, 0.775)
              .to(paperStageRef.current, { opacity: 0, duration: 0.06, ease: 'power2.out' }, 0.825)
              // 3) Digital prescription card frame emerges from the exact same center position
              .to(cardRevealRef.current, { opacity: 1, scale: 1, y: 0, duration: 0.09, ease: 'power2.out' }, 0.805);
          }

          // 4) Sequenced inner reveal of digital card interface (shared across video & paper morph)
          if (cardTop) {
            tl.to(cardTop, { opacity: 1, y: 0, duration: 0.045, ease: 'power2.out' }, 0.835);
          }
          if (cardHead) {
            // Medicine name appears first
            tl.to(cardHead, { opacity: 1, y: 0, duration: 0.055, ease: 'power3.out' }, 0.845);
          }
          if (cardSlots.length) {
            // Morning, afternoon, and night slots reveal with staggered motion
            tl.to(
              cardSlots,
              { opacity: 1, y: 0, scale: 1, duration: 0.06, stagger: 0.02, ease: 'power2.out' },
              0.875
            );
          }
          if (cardMetrics.length) {
            // Dosage, duration, and total tablet information appear last
            tl.to(
              cardMetrics,
              { opacity: 1, y: 0, duration: 0.05, stagger: 0.015, ease: 'power2.out' },
              0.925
            );
          }
          if (cardNote) {
            tl.to(cardNote, { opacity: 1, y: 0, duration: 0.045, ease: 'power2.out' }, 0.95);
          }
        }
      );
    }, sectionRef);

    let resizeTimer = null;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 160);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      clearTimeout(resizeTimer);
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
        <div ref={vignetteRef} className="hero-vignette" aria-hidden="true" />

        {/* Chapter 1: Monolith-scale intro */}
        <div ref={introRef} className="hero-chapter-intro">
          <h1 ref={giantTitleRef} className="hero-giant-title">picmed</h1>
          <div className="hero-intro-bottom">
            <div ref={microCaptionRef} className="hero-micro-caption">
              PICMED, Handwritten Prescription Clarity — From Confusing Ink to Organized Schedule
            </div>
            <div ref={keepScrollingRef} className="hero-keep-scrolling">
              <span>Keep scrolling</span>
              <ArrowDown size={13} strokeWidth={2} className="hero-scroll-arrow" />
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

        {/* Centerpiece: Configurable Flow Video OR Fallback Rx Paper */}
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
                <div ref={paperSheetRef} className="rx-paper-sheet">
                  <div className="rx-paper-fx-clip">
                    <div ref={scanBeamRef} className="rx-scan-beam" />
                  </div>
                  <div ref={paperTopRef} className="rx-paper-top">
                    <div>
                      <div className="rx-clinic-name">{heroPrescription.rawHandwriting.clinic}</div>
                      <div className="rx-clinic-sub">
                        {heroPrescription.rawHandwriting.date} ·{' '}
                        {heroPrescription.rawHandwriting.patient}
                      </div>
                    </div>
                    <div className="rx-symbol">Rx</div>
                  </div>

                  <div ref={ruledLinesRef} className="rx-ruled-area">
                    <svg
                      ref={svgRef}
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
                  </div>
                </div>
              </div>
            )
          )}
        </div>

        {/* Real-time 3D GLB Fountain Pen Overlay */}
        {!useVideo && !reducedMotion && <FountainPen3D penStateRef={penStateRef} />}

        {/* Final React Digital Prescription Card */}
        <div
          ref={cardRevealRef}
          className={`hero-card-reveal ${cardVisible ? 'is-active' : ''}`}
          style={reducedMotion ? { opacity: 1, position: 'relative' } : undefined}
        >
          <DigitalPrescriptionCard prescription={heroPrescription} />
        </div>

        {/* Bottom HUD + Scroll Progress Hairline */}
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

          {!reducedMotion && (
            <div className="hero-progress-track" aria-hidden="true">
              <div ref={progressBarRef} className="hero-progress-fill" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
