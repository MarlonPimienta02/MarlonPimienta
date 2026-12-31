import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { downloadCvPdf } from '../utils/generateCvPdf';
import { HeroPortraitReveal } from './HeroPortraitReveal';
import { FOLDER_COUNT, ProjectsSection, type ProjectsSectionHandle } from './ProjectsSection';

interface HeroSectionProps {
  onNotify: (message: string) => void;
}

const BASE_STAGE_RATIO = 0.65; // 0.00..0.65 runs Intro -> Sobre mí -> Split Doors; 0.65..1.00 steps through folders

const ABOUT_PHOTO = '/assets/aistudio/Gemini_Generated_Image_e79a1d5669b67fcc_50c4eefc.webp';
const ABOUT_VIDEO = '/assets/aistudio/Animate_background_and_hair_loop_c23c9548_b6ae97bf.mp4';
const HERO_REVEAL_PORTRAIT = '/assets/aistudio/Gemini_Generated_Image_b090ae44a694331e_f1846854.webp';

const MANIFESTO_LINES = [
  'UN INGENIERO MULTIMEDIA QUE NO SOLO',
  'ENTREGA DISEÑOS NI CÓDIGO, SINO LA EXPERIENCIA',
  'QUE TU AUDIENCIA NECESITA VIVIR PARA QUE',
  'TU MARCA LLEGUE A DONDE QUIERE LLEGAR.',
];

const LINE_WORDS = MANIFESTO_LINES.map((line) => line.split(' '));
const TOTAL_CHARS = MANIFESTO_LINES.reduce(
  (acc, line) => acc + line.replace(/\s+/g, '').length,
  0
);

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function HeroSection({ onNotify }: HeroSectionProps) {
  const wrapperRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const lilacRef = useRef<HTMLDivElement>(null);
  const darkDomeRef = useRef<HTMLDivElement>(null);
  const solidBlackRef = useRef<HTMLDivElement>(null);
  const manifestoBoxRef = useRef<HTMLDivElement>(null);
  const inlineSlotRef = useRef<HTMLSpanElement>(null);
  const expandingPhotoRef = useRef<HTMLDivElement>(null);
  const expandingImgRef = useRef<HTMLVideoElement>(null);
  const aboutScrimRef = useRef<HTMLDivElement>(null);
  const aboutContentRef = useRef<HTMLDivElement>(null);
  const projectsRevealRef = useRef<HTMLDivElement>(null);
  const splitDoorsRef = useRef<HTMLDivElement>(null);
  const leftDoorRef = useRef<HTMLDivElement>(null);
  const rightDoorRef = useRef<HTMLDivElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const projectsRef = useRef<ProjectsSectionHandle>(null);
  const lastFolderIdxRef = useRef(0);
  const [activeFolderIdx, setActiveFolderIdx] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [aboutImgError, setAboutImgError] = useState(false);
  const [aboutVideoPlaying, setAboutVideoPlaying] = useState(false);

  useEffect(() => {
    const video = expandingImgRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const tryPlay = () => {
      if (!video.paused) {
        setAboutVideoPlaying(true);
        return;
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (!video.paused) setAboutVideoPlaying(true);
          })
          .catch(() => {
            // Keep static portrait visible if iOS Low Power Mode blocks autoplay
          });
      }
    };

    tryPlay();
    window.addEventListener('touchstart', tryPlay, { passive: true, once: true });
    window.addEventListener('pointerdown', tryPlay, { passive: true, once: true });
    window.addEventListener('scroll', tryPlay, { passive: true, once: true });

    return () => {
      window.removeEventListener('touchstart', tryPlay);
      window.removeEventListener('pointerdown', tryPlay);
      window.removeEventListener('scroll', tryPlay);
    };
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let current = 0;
    let target = 0;
    let rafId = 0;
    let running = false;

    const readTarget = () => {
      const el = wrapperRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(el.offsetHeight - window.innerHeight, 1);
      return Math.max(0, Math.min(1, -rect.top / scrollable));
    };

    const applyVisuals = (rawP: number) => {
      // Normalize Phases 1–7 so existing choreography speed stays intact
      const p = Math.max(0, Math.min(1, rawP / BASE_STAGE_RATIO));

      // Phase 8 (rawP 0.65 -> 1.00): Continuous silky cyclic scroll across folders 0..3
      const folderZoneP = Math.max(0, Math.min(1, (rawP - BASE_STAGE_RATIO) / (1 - BASE_STAGE_RATIO)));
      // Gentle dwell at Folder 0 (0..0.06) and Folder 3 (0.90..1.00) with smooth glide in between
      const glideNorm = Math.max(0, Math.min(1, (folderZoneP - 0.06) / 0.84));
      const folderFloatPos = glideNorm * (FOLDER_COUNT - 1);
      projectsRef.current?.setScrollPosition(folderFloatPos);

      const nextFolderIdx = Math.max(
        0,
        Math.min(FOLDER_COUNT - 1, Math.round(folderFloatPos)),
      );
      if (nextFolderIdx !== lastFolderIdxRef.current) {
        lastFolderIdxRef.current = nextFolderIdx;
        setActiveFolderIdx(nextFolderIdx);
      }

      // Phase 1 (0.00 -> 0.22): Lilac mist + black oval dome sweep over Hero
      const heroP = Math.max(0, Math.min(1, p / 0.22));
      const lilacY = -heroP * 134;
      const darkDomeY = 93 - heroP * 148;
      const portraitY = heroP * 24;

      const vhUnit = window.innerWidth < 640 ? 'lvh' : 'svh';

      if (lilacRef.current) {
        lilacRef.current.style.transform = `translate3d(-50%, ${lilacY.toFixed(3)}${vhUnit}, 0)`;
      }
      if (darkDomeRef.current) {
        darkDomeRef.current.style.transform = `translate3d(-50%, ${darkDomeY.toFixed(3)}${vhUnit}, 0)`;
      }
      if (portraitRef.current) {
        portraitRef.current.style.transform = `translate3d(0, ${portraitY.toFixed(2)}px, 0)`;
      }

      const solidP = Math.max(0, Math.min(1, (heroP - 0.68) / 0.28));
      if (solidBlackRef.current) {
        solidBlackRef.current.style.opacity = solidP.toFixed(3);
      }

      // Phase 2 (0.21 -> 0.29): Manifesto fades in smoothly over uniform black
      const appearP = Math.max(0, Math.min(1, (p - 0.21) / 0.08));
      const manifestoExitP = Math.max(0, Math.min(1, (p - 0.58) / 0.08));
      if (manifestoBoxRef.current) {
        const liftY = (1 - appearP) * 14 - manifestoExitP * 10;
        const opacity = appearP * (1 - manifestoExitP);
        manifestoBoxRef.current.style.opacity = opacity.toFixed(3);
        manifestoBoxRef.current.style.transform = `translate3d(0, ${liftY.toFixed(2)}px, 0)`;
      }

      // Phase 3 (0.27 -> 0.48): Velvety letter-by-letter white sweep
      const sweepP = Math.max(0, Math.min(1, (p - 0.27) / 0.21));
      for (let i = 0; i < TOTAL_CHARS; i++) {
        const span = charRefs.current[i];
        if (!span) continue;
        const threshold = i / Math.max(TOTAL_CHARS - 1, 1);
        const delta = (sweepP - threshold) * 9.5;
        const charOpacity = Math.max(0.24, Math.min(1, 0.24 + delta * 0.76));
        span.style.opacity = charOpacity.toFixed(3);
      }

      // Phase 4 (0.48 -> 0.58): Inline thumbnail opens at start of Line 1, pushing text right
      const thumbOpenRaw = Math.max(0, Math.min(1, (p - 0.48) / 0.1));
      const thumbOpen = easeOutCubic(thumbOpenRaw);

      if (inlineSlotRef.current) {
        const slotWidthEm = thumbOpen * 1.92;
        const slotMarginEm = thumbOpen * 0.24;
        inlineSlotRef.current.style.width = `${slotWidthEm.toFixed(3)}em`;
        inlineSlotRef.current.style.marginRight = `${slotMarginEm.toFixed(3)}em`;
      }

      // Phase 5 (0.58 -> 0.70): Thumbnail expands smoothly to fullscreen
      const expandRaw = Math.max(0, Math.min(1, (p - 0.58) / 0.12));
      const expand = easeInOutCubic(expandRaw);

      // Phase 7 (0.82 -> 0.96): Split-door curtain reveal opening center -> real ProjectsSection
      const splitRaw = Math.max(0, Math.min(1, (p - 0.82) / 0.14));
      const split = easeInOutCubic(splitRaw);
      // Only swap out real interactive Sobre mí buttons once the doors visibly start separating
      const doorsActive = split > 0.004;
      const doorsOpen = splitRaw >= 0.985;

      if (expandingPhotoRef.current && stageRef.current && inlineSlotRef.current) {
        if (thumbOpenRaw <= 0.002 || doorsActive) {
          expandingPhotoRef.current.style.opacity = '0';
          expandingPhotoRef.current.style.pointerEvents = 'none';
        } else {
          const stageRect = stageRef.current.getBoundingClientRect();
          const slotRect = inlineSlotRef.current.getBoundingClientRect();

          const startW = Math.max(slotRect.width, 4);
          const startH = Math.max(slotRect.height, 4);
          const startX = slotRect.left - stageRect.left;
          const startY = slotRect.top - stageRect.top;

          const curX = startX + (0 - startX) * expand;
          const curY = startY + (0 - startY) * expand;
          const curW = startW + (stageRect.width - startW) * expand;
          const curH = startH + (stageRect.height - startH) * expand;
          const curR = 10 * (1 - expand);

          expandingPhotoRef.current.style.opacity = Math.min(1, thumbOpen * 1.4).toFixed(3);
          expandingPhotoRef.current.style.left = `${curX.toFixed(1)}px`;
          expandingPhotoRef.current.style.top = `${curY.toFixed(1)}px`;
          expandingPhotoRef.current.style.width = `${curW.toFixed(1)}px`;
          expandingPhotoRef.current.style.height = `${curH.toFixed(1)}px`;
          expandingPhotoRef.current.style.borderRadius = `${curR.toFixed(1)}px`;
        }
      }

      if (expandingImgRef.current) {
        const isDesktop = window.innerWidth >= 1024;
        const shiftX = isDesktop ? -10 * expand : 0;
        expandingImgRef.current.style.transform = `translate3d(${shiftX.toFixed(3)}%, 0, 0)`;
        const fadeStart = 100 - expand * 34;
        const fadeEnd = 100 - expand * 4;
        const mask = isDesktop
          ? `linear-gradient(to right, black 0%, black ${fadeStart.toFixed(1)}%, transparent ${fadeEnd.toFixed(1)}%)`
          : 'none';
        expandingImgRef.current.style.maskImage = mask;
        expandingImgRef.current.style.webkitMaskImage = mask;
      }

      // Phase 6 (0.67 -> 0.75): Dark right scrim & SOBRE MÍ content glide in smoothly
      const aboutP = Math.max(0, Math.min(1, (p - 0.67) / 0.08));
      const aboutEased = easeOutCubic(aboutP);
      if (aboutScrimRef.current) {
        aboutScrimRef.current.style.opacity = doorsActive ? '0' : aboutEased.toFixed(3);
      }
      if (aboutContentRef.current) {
        const yOffset = (1 - aboutEased) * 20;
        aboutContentRef.current.style.opacity = doorsActive ? '0' : aboutEased.toFixed(3);
        aboutContentRef.current.style.transform = `translate3d(0, ${yOffset.toFixed(2)}px, 0)`;
        aboutContentRef.current.style.pointerEvents =
          !doorsActive && aboutEased > 0.25 ? 'auto' : 'none';
      }

      // Behind-the-doors real interactive Proyectos Destacados section
      if (projectsRevealRef.current) {
        projectsRevealRef.current.style.opacity = doorsActive ? '1' : '0';
        projectsRevealRef.current.style.pointerEvents = splitRaw > 0.9 ? 'auto' : 'none';
        if (doorsOpen) {
          projectsRevealRef.current.style.transform = 'none';
        } else {
          const previewScale = 0.97 + split * 0.03;
          projectsRevealRef.current.style.transform = `scale(${previewScale.toFixed(4)})`;
        }
      }

      // Opening Left & Right Doors of SOBRE MÍ scene
      if (splitDoorsRef.current && leftDoorRef.current && rightDoorRef.current) {
        splitDoorsRef.current.style.opacity = doorsActive && !doorsOpen ? '1' : '0';
        splitDoorsRef.current.style.pointerEvents = 'none';
        const shift = split * 102;
        leftDoorRef.current.style.transform = `translate3d(-${shift.toFixed(3)}%, 0, 0)`;
        rightDoorRef.current.style.transform = `translate3d(${shift.toFixed(3)}%, 0, 0)`;
      }
    };

    let lastTime = 0;

    const tick = (now: number) => {
      if (prefersReduced) {
        current = target;
        applyVisuals(current);
        running = false;
        return;
      }
      const dt = lastTime ? Math.min(2.5, Math.max(0.25, (now - lastTime) / 16.667)) : 1;
      lastTime = now;

      const isMobile = window.innerWidth < 640;
      const baseDamping = isMobile ? 0.048 : 0.078;
      const factor = 1 - Math.pow(1 - baseDamping, dt);

      const diff = target - current;
      current += diff * factor;
      if (Math.abs(diff) < 0.00025) {
        current = target;
        applyVisuals(current);
        running = false;
        lastTime = 0;
        return;
      }
      applyVisuals(current);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      target = readTarget();
      if (prefersReduced) {
        current = target;
        applyVisuals(current);
        return;
      }
      if (!running) {
        running = true;
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    current = readTarget();
    target = current;
    applyVisuals(current);

    window.addEventListener('scroll', startLoop, { passive: true });
    window.addEventListener('resize', startLoop, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', startLoop);
      window.removeEventListener('resize', startLoop);
    };
  }, []);

  const scrollToSection = (selector: string) => {
    if (selector === '#manifesto-start' && wrapperRef.current) {
      const scrollable = wrapperRef.current.offsetHeight - window.innerHeight;
      const top = wrapperRef.current.offsetTop + Math.max(0, scrollable * 0.34 * BASE_STAGE_RATIO);
      window.scrollTo({ top, behavior: 'smooth' });
      return;
    }
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToFolder = (folderIdx: number) => {
    if (!wrapperRef.current) return;
    const clamped = Math.max(0, Math.min(FOLDER_COUNT - 1, folderIdx));
    const scrollable = Math.max(wrapperRef.current.offsetHeight - window.innerHeight, 1);
    const zoneProgress = 0.06 + (clamped / Math.max(FOLDER_COUNT - 1, 1)) * 0.84;
    const rawP = BASE_STAGE_RATIO + zoneProgress * (1 - BASE_STAGE_RATIO);
    const top = wrapperRef.current.offsetTop + scrollable * rawP;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      onNotify('Correo copiado al portapapeles.');
    } catch {
      onNotify(PROFILE.email);
    }
  };

  const renderAboutVisualMarkup = () => (
    <div className="relative w-full h-full bg-[#141414] overflow-hidden">
      {!aboutImgError ? (
        <>
          {/* Full-bleed blurred bokeh backdrop so wide screens never show a black seam */}
          <img
            src={ABOUT_PHOTO}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="hidden lg:block absolute inset-0 w-full h-full object-cover object-center scale-110 blur-3xl brightness-[0.38] saturate-[0.85]"
          />
          {/* Sharp unzoomed portrait shifted left with soft right-edge mask */}
          <img
            src={ABOUT_PHOTO}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setAboutImgError(true)}
            className="relative w-full h-full object-cover object-center lg:-translate-x-[10%]"
            style={{
              WebkitMaskImage:
                'linear-gradient(to right, black 0%, black 66%, transparent 96%)',
              maskImage:
                'linear-gradient(to right, black 0%, black 66%, transparent 96%)',
            }}
          />
        </>
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-[#2D2246] via-[#1C1A24] to-[#141414]" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/42 via-transparent to-[#141414]/22" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, rgba(20, 20, 20, 0.02) 0%, rgba(20, 20, 20, 0.14) 46%, rgba(20, 20, 20, 0.56) 70%, rgba(20, 20, 20, 0.78) 100%)',
        }}
      />
      <div className="absolute inset-0 flex items-center justify-end px-6 sm:px-10 md:px-16 lg:px-24">
        <div className="w-full max-w-[460px] text-[#F5F5F3]">
          <p
            className="font-display font-medium uppercase tracking-[-0.04em] leading-[0.95] text-[clamp(2.4rem,4.4vw,3.8rem)]"
            style={{ fontVariationSettings: '"wdth" 88' }}
          >
            Sobre mí
          </p>
          <p className="mt-5 text-[15px] leading-[1.65] text-neutral-200">
            {PROFILE.aboutLead} {PROFILE.aboutBody}
          </p>
          <p className="mt-4 text-[14.5px] leading-[1.65] text-neutral-300">
            {PROFILE.availability}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-white/30 bg-white/5 backdrop-blur-sm text-[13px] font-medium text-[#F5F5F3] whitespace-nowrap shrink-0">
              <Linkedin className="w-3.5 h-3.5" />
              <span>LinkedIn</span>
            </span>
            <span className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-white/30 bg-white/5 backdrop-blur-sm text-[13px] font-medium text-[#F5F5F3] whitespace-nowrap shrink-0">
              <Github className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </span>
            <span className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-white/30 bg-white/5 backdrop-blur-sm text-[13px] font-medium text-[#F5F5F3] whitespace-nowrap shrink-0">
              <Mail className="w-3.5 h-3.5" />
              <span>{PROFILE.email}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  let charCursor = 0;

  return (
    <section
      id="inicio"
      ref={wrapperRef}
      className="relative h-[1120svh] sm:h-[810svh] w-full bg-[#F2F2F0]"
    >
      {/* Anchor for menu link jumping straight to completed Sobre mí frame */}
      <span id="sobre-mi" aria-hidden="true" className="absolute top-[44.5%] left-0 w-px h-px" />
      {/* Anchor for menu link jumping straight to revealed interactive ProjectsSection (Folder 0) */}
      <span id="proyectos" aria-hidden="true" className="absolute top-[55.5%] left-0 w-px h-px" />

      {/* Unified pinned stage:
          Hero -> Lilac Wave -> Black Dome -> Manifesto -> Inline Photo
          -> Fullscreen SOBRE MÍ -> Center Split-Door Curtain -> Proyectos Destacados */}
      <div
        ref={stageRef}
        className="sticky top-0 h-[100lvh] sm:h-[100svh] min-h-[600px] w-full bg-[#F2F2F0] text-[#171717] overflow-hidden"
      >
        {/* Layer 1: Monumental studio silhouette matching reference scale & headroom */}
        <div
          ref={portraitRef}
          className="absolute inset-0 z-10 pointer-events-none select-none overflow-hidden will-change-transform"
        >
          {!imgError ? (
            <HeroPortraitReveal
              baseSrc={PROFILE.heroPortrait}
              revealSrc={HERO_REVEAL_PORTRAIT}
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#F2F2F0] via-[#E5E5E2] to-[#C8C8C4]" />
          )}
        </div>

        {/* Layer 2: Original Hero layout with larger, higher-contrast name */}
        <div className="relative z-20 w-full h-full px-6 sm:px-8 md:px-10 lg:px-11">
          <div className="hidden sm:flex flex-col items-end font-mono text-[11px] leading-[1.35] tracking-[0.06em] uppercase text-[#1E1E20] absolute top-[25%] right-6 md:right-10 lg:right-11 text-right">
            <span>Portafolio</span>
            <span className="tabular-nums text-[#36363A]">2026</span>
          </div>

          <div className="absolute left-5 right-5 sm:right-auto sm:left-8 md:left-10 lg:left-11 top-[14.5%] sm:top-[22%] md:top-[23%] flex sm:block items-start justify-between gap-3">
            <h1
              className="font-display font-medium uppercase tracking-[-0.048em] leading-[0.87] text-[#111111] text-[clamp(2.3rem,10.8vw,3.35rem)] sm:text-[clamp(3.8rem,7.8vw,7.6rem)] shrink-0"
              style={{ fontVariationSettings: '"wdth" 88' }}
            >
              <span className="block">{PROFILE.firstLines[0]}</span>
              <span className="block">{PROFILE.firstLines[1]}</span>
            </h1>

            <div className="text-right sm:text-left pt-0.5 sm:pt-0 min-w-0">
              <p className="sm:mt-5 font-mono text-[9px] sm:text-[11.5px] leading-[1.45] tracking-[0.04em] sm:tracking-[0.055em] uppercase text-[#1A1A1C]">
                <span className="block whitespace-nowrap">Ingeniero Multimedia</span>
                <span className="block whitespace-nowrap">UX/UI &amp; Vide Coding</span>
              </p>

              <nav
                aria-label="Enlaces principales"
                className="mt-2.5 sm:mt-4 flex flex-wrap justify-end sm:justify-start items-center gap-x-2.5 sm:gap-x-4 gap-y-1 font-mono text-[9px] sm:text-[11px] tracking-[0.04em] sm:tracking-[0.055em] uppercase text-[#171717]"
              >
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[1.6]" />
                </a>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[1.6]" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    downloadCvPdf();
                    onNotify('Descargando CV de Marlon Pimienta España (PDF).');
                  }}
                  className="inline-flex items-center gap-0.5 hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Descargar CV</span>
                  <ArrowDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[1.6]" />
                </button>
              </nav>
            </div>
          </div>

          <button
            type="button"
            onClick={() => scrollToSection('#manifesto-start')}
            className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.06em] uppercase text-[#1E1E20] hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0 cursor-pointer absolute top-[50%] right-8 md:right-10 lg:right-11 -translate-y-1/2"
          >
            <span>Desliza</span>
            <ArrowDown className="w-3 h-3 stroke-[1.6]" />
          </button>
        </div>

        {/* Layer 3A: Pure vibrant lilac oval glow */}
        <div
          ref={lilacRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -bottom-[18lvh] sm:-bottom-[24svh] w-[150vw] sm:w-[140vw] min-w-[780px] sm:min-w-[1200px] h-[52lvh] sm:h-[54svh] z-30 will-change-transform"
          style={{
            transform: 'translate3d(-50%, 0lvh, 0)',
            background:
              'radial-gradient(ellipse 58% 58% at 50% 66%, #9333EA 0%, #A855F7 28%, #C084FC 54%, #E9D5FF 78%, rgba(233, 213, 255, 0) 100%)',
            filter: 'blur(38px)',
            opacity: 0.9,
          }}
        />

        {/* Layer 3B: Velvet #141414 oval dome */}
        <div
          ref={darkDomeRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 w-[160vw] min-w-[1360px] z-40 will-change-transform"
          style={{ transform: 'translate3d(-50%, 93lvh, 0)' }}
        >
          <div
            className="w-full h-[64lvh] sm:h-[64svh] bg-[#141414]"
            style={{
              borderRadius: '50% 50% 0 0 / 55% 55% 0 0',
              filter: 'blur(36px)',
            }}
          />
          <div className="w-full h-[140lvh] sm:h-[140svh] bg-[#141414] -mt-[32lvh] sm:-mt-[32svh]" />
        </div>

        {/* Layer 3C: Uniform solid #141414 lock-in layer */}
        <div
          ref={solidBlackRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#141414] z-[45] will-change-opacity"
          style={{ opacity: 0 }}
        />

        {/* Layer 4: Manifesto with poster proportions (vertical edge-to-edge on mobile, 4-line centered on desktop) */}
        <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center px-5 pt-14 pb-6 sm:py-0 sm:px-10 md:px-14">
          <div
            ref={manifestoBoxRef}
            className="w-full max-w-[940px] will-change-[opacity,transform]"
            style={{ opacity: 0, transform: 'translate3d(0, 14px, 0)' }}
          >
            <div className="sm:hidden flex items-center justify-between mb-6 font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-400">
              <span>Mi enfoque</span>
              <span>Mi visión</span>
            </div>

            <h2
              className="font-display font-medium uppercase tracking-[-0.04em] sm:tracking-[-0.048em] leading-[0.99] sm:leading-[1.03] text-[clamp(2.05rem,9.1vw,2.9rem)] sm:text-[clamp(1.5rem,2.65vw,2.62rem)] text-left"
              style={{ fontVariationSettings: '"wdth" 88' }}
            >
              {LINE_WORDS.map((words, lineIdx) => (
                <span key={lineIdx} className="inline sm:block">
                  {lineIdx === 0 && (
                    <span
                      ref={inlineSlotRef}
                      aria-hidden="true"
                      className="inline-block"
                      style={{
                        width: '0em',
                        height: '0.88em',
                        marginRight: '0em',
                        verticalAlign: '-0.06em',
                      }}
                    />
                  )}
                  {words.map((word, wordIdx) => (
                    <span
                      key={`${lineIdx}-${wordIdx}-${word}`}
                      className="inline-block whitespace-nowrap mr-[0.23em]"
                    >
                      {Array.from(word).map((char, cIdx) => {
                        const myIdx = charCursor;
                        charCursor += 1;
                        return (
                          <span
                            key={`${lineIdx}-${wordIdx}-${cIdx}`}
                            ref={(el) => {
                              charRefs.current[myIdx] = el;
                            }}
                            style={{ opacity: 0.24 }}
                            className="inline-block text-[#FFFFFF] will-change-[opacity]"
                          >
                            {char}
                          </span>
                        );
                      })}
                    </span>
                  ))}
                </span>
              ))}
            </h2>
          </div>
        </div>

        {/* Layer 5: Expanding photo flying from inline thumbnail -> FULLSCREEN */}
        <div
          ref={expandingPhotoRef}
          aria-hidden="true"
          className="pointer-events-none absolute overflow-hidden z-[55] bg-[#141414] will-change-[left,top,width,height,border-radius,opacity]"
          style={{
            opacity: 0,
            left: '0px',
            top: '0px',
            width: '0px',
            height: '0px',
            borderRadius: '10px',
          }}
        >
          {!aboutImgError ? (
            <>
              {/* Full-bleed blurred bokeh backdrop matching Sobre mí seamlessly */}
              <img
                src={ABOUT_PHOTO}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="hidden lg:block absolute inset-0 w-full h-full object-cover object-center scale-110 blur-3xl brightness-[0.38] saturate-[0.85]"
              />
              {/* Static sharp portrait underneath so iOS Low Power Mode never shows a play icon */}
              <img
                src={ABOUT_PHOTO}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                onError={() => setAboutImgError(true)}
                className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ${
                  aboutVideoPlaying ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <video
                ref={expandingImgRef}
                src={ABOUT_VIDEO}
                poster={ABOUT_PHOTO}
                autoPlay
                loop
                muted
                playsInline
                controls={false}
                preload="auto"
                disablePictureInPicture
                disableRemotePlayback
                aria-hidden="true"
                tabIndex={-1}
                onPlaying={() => setAboutVideoPlaying(true)}
                onPause={() => setAboutVideoPlaying(false)}
                onError={() => setAboutVideoPlaying(false)}
                className={`bg-video-no-controls pointer-events-none select-none relative w-full h-full object-cover object-center will-change-transform transition-opacity duration-500 ${
                  aboutVideoPlaying ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#2D2246] via-[#1C1A24] to-[#141414]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/42 via-transparent to-[#141414]/22" />
        </div>

        {/* Layer 6: Dark right-side scrim + interactive SOBRE MÍ content */}
        <div
          ref={aboutScrimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[60] will-change-opacity"
          style={{
            opacity: 0,
            background:
              'linear-gradient(to right, rgba(20, 20, 20, 0.02) 0%, rgba(20, 20, 20, 0.14) 46%, rgba(20, 20, 20, 0.56) 70%, rgba(20, 20, 20, 0.78) 100%)',
          }}
        />

        <div
          ref={aboutContentRef}
          className="absolute inset-0 z-[65] flex items-center justify-end px-6 sm:px-10 md:px-16 lg:px-24 will-change-[opacity,transform]"
          style={{ opacity: 0, pointerEvents: 'none', transform: 'translate3d(0, 20px, 0)' }}
        >
          <div className="w-full max-w-[460px] text-[#F5F5F3]">
            <h2
              className="font-display font-medium uppercase tracking-[-0.04em] leading-[0.95] text-[clamp(2.4rem,4.4vw,3.8rem)]"
              style={{ fontVariationSettings: '"wdth" 88' }}
            >
              Sobre mí
            </h2>

            <p className="mt-5 text-[15px] leading-[1.65] text-neutral-200">
              {PROFILE.aboutLead} {PROFILE.aboutBody}
            </p>

            <p className="mt-4 text-[14.5px] leading-[1.65] text-neutral-300">
              {PROFILE.availability}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Abrir perfil de LinkedIn de Marlon Pimienta"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-white/30 bg-white/5 backdrop-blur-sm text-[13px] font-medium text-[#F5F5F3] hover:border-[#C4B5FD] hover:text-[#C4B5FD] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Linkedin className="w-3.5 h-3.5" />
                <span>LinkedIn</span>
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Abrir perfil de GitHub de Marlon Pimienta"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-white/30 bg-white/5 backdrop-blur-sm text-[13px] font-medium text-[#F5F5F3] hover:border-[#C4B5FD] hover:text-[#C4B5FD] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-white/30 bg-white/5 backdrop-blur-sm text-[13px] font-medium text-[#F5F5F3] hover:border-[#C4B5FD] hover:text-[#C4B5FD] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{PROFILE.email}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Layer 7A: Real interactive ProjectsSection driven by scroll progress through all folders */}
        <div
          ref={projectsRevealRef}
          className="absolute inset-0 z-[70] bg-[#F2F2F0] overflow-hidden will-change-[transform,opacity] transition-colors duration-300"
          style={{ opacity: 0, pointerEvents: 'none' }}
        >
          <ProjectsSection
            ref={projectsRef}
            embedded
            activeFolderIndex={activeFolderIdx}
            onRequestFolderChange={scrollToFolder}
          />
        </div>

        {/* Layer 7B: Exact vertical split-door curtain opening left & right from 50% center (matches reference screenshot!) */}
        <div
          ref={splitDoorsRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[80]"
          style={{ opacity: 0 }}
        >
          {/* Left Door */}
          <div
            ref={leftDoorRef}
            className="absolute inset-y-0 left-0 w-1/2 overflow-hidden will-change-transform"
          >
            <div className="absolute inset-y-0 left-0 w-[200%]">
              {renderAboutVisualMarkup()}
            </div>
          </div>

          {/* Right Door */}
          <div
            ref={rightDoorRef}
            className="absolute inset-y-0 right-0 w-1/2 overflow-hidden will-change-transform"
          >
            <div className="absolute inset-y-0 right-0 w-[200%]">
              {renderAboutVisualMarkup()}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
