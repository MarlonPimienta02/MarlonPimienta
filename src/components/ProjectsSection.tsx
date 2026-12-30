import { forwardRef, lazy, Suspense, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Box,
  Film,
  Globe,
  Palette,
  X,
} from 'lucide-react';
import GlassFolder, {
  type ArtRecipe,
  type FolderArt,
  type FolderFile,
} from '@/components/ui/glass-folder-cards';
import { PROJECTS, type ProjectItem } from '../data/portfolioData';
import { DiagonalBentoMarquee } from './DiagonalBentoMarquee';
import { ProjectImageCarousel } from './ProjectImageCarousel';

const Interactive3DCanvas = lazy(() =>
  import('./Interactive3DCanvas').then((m) => ({ default: m.Interactive3DCanvas })),
);

const LILAC_STREAK_ART: ArtRecipe = {
  style: 'streak',
  colors: ['#f7f5fb', '#e9d5ff', '#c084fc', '#5b21b6', '#2e1065', '#a78bfa', '#f3e8ff'],
  scale: 0.68,
  warp: 1.5,
  angle: -0.58,
  gloss: 0.22,
  veins: 0,
};

const WEB_COBALT_STREAK_ART: ArtRecipe = {
  style: 'streak',
  colors: ['#090f1f', '#132852', '#1d4ed8', '#3b82f6', '#0f172a', '#60a5fa', '#dbeafe'],
  scale: 0.66,
  warp: 1.85,
  angle: -0.42,
  gloss: 0.38,
  veins: 0,
};

const VIOLET_MARBLE_ART: ArtRecipe = {
  style: 'marble',
  colors: ['#0c0a14', '#1e1633', '#4c1d95', '#171222', '#7c3aed', '#a855f7', '#ddd6fe'],
  scale: 0.64,
  warp: 3.1,
  angle: -0.45,
  gloss: 0.52,
  veins: 0.5,
};

const DISENO_EDITORIAL_ART: ArtRecipe = {
  style: 'marble',
  colors: ['#261f1d', '#b91c1c', '#ea580c', '#f59e0b', '#f7efe3', '#dc2626', '#fef3c7'],
  scale: 0.68,
  warp: 2.6,
  angle: 0.56,
  gloss: 0.42,
  veins: 0.32,
};

const THREEJS_SHEET_ART: ArtRecipe = {
  style: 'marble',
  colors: ['#09080f', '#1c1530', '#5b21b6', '#312e81', '#8b5cf6', '#c4b5fd'],
  scale: 0.72,
  warp: 2.8,
  angle: 0.6,
  gloss: 0.65,
  veins: 0.4,
};

interface FolderGroup {
  id: string;
  label: string;
  shortLabel: string;
  tone: 'light' | 'dark';
  art: FolderArt;
  seed: number;
  action: 'more' | 'none';
  labelPlacement: 'bottom-left' | 'top-left' | 'top-right';
  projectIds: string[];
}

const FOLDER_GROUPS: FolderGroup[] = [
  {
    id: 'web',
    label: 'Web',
    shortLabel: 'Web',
    tone: 'dark',
    art: WEB_COBALT_STREAK_ART,
    seed: 17,
    action: 'none',
    labelPlacement: 'top-right',
    projectIds: ['kroma-dtf', 'selloclub'],
  },
  {
    id: 'ux-ui',
    label: 'Diseño UX/UI',
    shortLabel: 'Diseño UX/UI',
    tone: 'dark',
    art: VIOLET_MARBLE_ART,
    seed: 11,
    action: 'more',
    labelPlacement: 'top-left',
    projectIds: ['ux-video-02', 'ux-video-03'],
  },
  {
    id: 'diseno',
    label: 'Diseño',
    shortLabel: 'Diseño',
    tone: 'light',
    art: DISENO_EDITORIAL_ART,
    seed: 7,
    action: 'none',
    labelPlacement: 'bottom-left',
    projectIds: ['diseno-03', 'diseno-04', 'diseno-05'],
  },
];

export const FOLDER_COUNT = FOLDER_GROUPS.length;

function getProjectById(id: string): ProjectItem {
  return PROJECTS.find((p) => p.id === id) ?? PROJECTS[0];
}

function getEmbedVideoUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      const match = parsed.pathname.match(/\/embed\/([^/?]+)/);
      if (match) return url;
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1);
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (host === 'vimeo.com') {
      const match = parsed.pathname.match(/\/(\d+)/);
      if (match) return `https://player.vimeo.com/video/${match[1]}`;
    }
    if (host === 'loom.com') {
      const match = parsed.pathname.match(/\/share\/([^/?]+)/);
      if (match) return `https://www.loom.com/embed/${match[1]}`;
    }
    if (host === 'drive.google.com') {
      const match = parsed.pathname.match(/\/file\/d\/([^/?]+)/);
      if (match) return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
  } catch {
    return null;
  }
  return null;
}

function getDisplayHost(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, '') + (parsed.pathname !== '/' ? parsed.pathname : '');
  } catch {
    return url;
  }
}

function projectToFolderFile(project: ProjectItem): FolderFile {
  const shortMeta = project.results?.[0]
    ? project.results[0].replace(' de ', ' ').slice(0, 22)
    : project.carouselImages?.length
      ? `Carrusel · ${project.carouselImages.length} imgs`
      : project.pendingMedia === 'video'
        ? 'Video UX/UI'
        : project.scrollableDesignUrl
          ? 'Diseño web completo'
          : project.liveUrl
            ? 'Landing en vivo'
            : project.pendingMedia === 'web'
              ? 'Vista previa web'
              : project.categoryLabel;

  const hasCustomArt = project.is3D || !project.image;

  return {
    name: project.client === 'Freelance / Diversos' ? 'Campañas y redes' : project.title,
    meta: shortMeta,
    image: hasCustomArt ? undefined : project.image,
    art: hasCustomArt
      ? project.is3D
        ? THREEJS_SHEET_ART
        : project.pendingMedia === 'video'
          ? VIOLET_MARBLE_ART
          : LILAC_STREAK_ART
      : undefined,
  };
}

/** Shortest signed cyclic floating-point distance from pos to idx within len items. */
function getCyclicFloatOffset(idx: number, pos: number, len: number): number {
  let diff = idx - pos;
  while (diff > len / 2) diff -= len;
  while (diff < -len / 2) diff += len;
  return diff;
}

const DESKTOP_PREVIEW_W = 1440;
const DESKTOP_PREVIEW_H = 900;

function DesktopLiveFrame({ url, title }: { url: string; title: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const w = el.clientWidth;
      if (w > 0) {
        setScale(w / DESKTOP_PREVIEW_W);
      }
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-[16/10] bg-white overflow-hidden"
    >
      <iframe
        src={url}
        title={`Vista previa de escritorio en vivo de ${title}`}
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        referrerPolicy="no-referrer"
        loading="lazy"
        className="absolute top-0 left-0 border-0 bg-white"
        style={{
          width: `${DESKTOP_PREVIEW_W}px`,
          height: `${DESKTOP_PREVIEW_H}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      />
    </div>
  );
}

export interface ProjectsSectionHandle {
  setScrollPosition: (pos: number) => void;
}

interface ProjectsSectionProps {
  embedded?: boolean;
  activeFolderIndex?: number;
  onRequestFolderChange?: (nextIndex: number) => void;
}

export const ProjectsSection = forwardRef<ProjectsSectionHandle, ProjectsSectionProps>(
  function ProjectsSection(
    { embedded = false, activeFolderIndex, onRequestFolderChange },
    ref,
  ) {
    const [internalFolderIdx, setInternalFolderIdx] = useState(0);
    const isControlled = activeFolderIndex !== undefined;
    const activeFolderIdx = isControlled ? activeFolderIndex : internalFolderIdx;
    const [openFolderIdx, setOpenFolderIdx] = useState<number | null>(null);
    const [marqueeFolderIdx, setMarqueeFolderIdx] = useState<number | null>(null);
    const [viewerFolderIdx, setViewerFolderIdx] = useState<number | null>(null);
    const [viewerProjectId, setViewerProjectId] = useState<string | null>(null);
    const [carouselSlideIdx, setCarouselSlideIdx] = useState(0);
    const [folderWidth, setFolderWidth] = useState(356);
    const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
    const dragStartX = useRef<number | null>(null);
    const folderItemRefs = useRef<(HTMLDivElement | null)[]>([]);
    const lastScrollPosRef = useRef(0);
    const stepOffsetXRef = useRef(445);

  useEffect(() => {
    setOpenFolderIdx(null);
  }, [activeFolderIdx]);

  useEffect(() => {
    setCarouselSlideIdx(0);
  }, [viewerProjectId]);

  useEffect(() => {
    const updateSize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let nextW = 356;
      if (vw < 420) nextW = 268;
      else if (vw < 640) nextW = 296;
      else if (vw < 1024) nextW = 324;
      // Also cap height so title + fanned sheets + tabs fit cleanly in 100svh
      const maxFromHeight = Math.round((vh - 280) / 1.18);
      if (vh < 820) {
        nextW = Math.min(nextW, Math.max(248, maxFromHeight));
      }
      setFolderWidth(nextW);
    };
    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const foldersWithProjects = useMemo(
    () =>
      FOLDER_GROUPS.map((group) => {
        const items = group.projectIds.map(getProjectById);
        // GlassFolder renders the last MAX_VISIBLE (4) files in the fan, newest in front.
        const files = items.map(projectToFolderFile);
        return { group, items, files };
      }),
    [],
  );

  const activeViewerGroup =
    viewerFolderIdx !== null ? foldersWithProjects[viewerFolderIdx] : null;
  const activeViewerProjects = activeViewerGroup ? activeViewerGroup.items : PROJECTS;
  const viewerProjectIndex = viewerProjectId
    ? activeViewerProjects.findIndex((p) => p.id === viewerProjectId)
    : -1;
  const viewerProject: ProjectItem | null =
    viewerProjectIndex >= 0 ? activeViewerProjects[viewerProjectIndex] : null;

  const isMarqueeGroup = (id: string): id is 'audiovisual' | 'diseno' =>
    id === 'audiovisual' || id === 'diseno';

  const activeMarqueeGroup =
    marqueeFolderIdx !== null ? foldersWithProjects[marqueeFolderIdx] : null;

  const openMarquee = (folderIdx: number) => {
    setOpenFolderIdx(null);
    setViewerProjectId(null);
    setViewerFolderIdx(null);
    setMarqueeFolderIdx(folderIdx);
  };

  const closeMarquee = () => {
    setMarqueeFolderIdx(null);
  };

  const openViewer = (folderIdx: number, projectId: string) => {
    setOpenFolderIdx(null);
    setViewerFolderIdx(folderIdx);
    setViewerProjectId(projectId);
  };

  const closeViewer = () => {
    setViewerProjectId(null);
    setViewerFolderIdx(null);
  };

  const goFolder = (nextIdx: number) => {
    const wrapped = (nextIdx + FOLDER_GROUPS.length) % FOLDER_GROUPS.length;
    setOpenFolderIdx(null);
    if (onRequestFolderChange) {
      onRequestFolderChange(wrapped);
    } else {
      setInternalFolderIdx(wrapped);
    }
  };

  const applyContinuousPositions = (pos: number) => {
    const len = FOLDER_GROUPS.length;
    const stepX = stepOffsetXRef.current;
    for (let idx = 0; idx < len; idx++) {
      const el = folderItemRefs.current[idx];
      if (!el) continue;
      const diff = getCyclicFloatOffset(idx, pos, len);
      const absD = Math.abs(diff);
      const translateX = diff * stepX;
      const scale =
        absD <= 1
          ? 1 - absD * 0.22
          : Math.max(0.62, 0.78 - (absD - 1) * 0.16);
      const opacity =
        absD <= 1
          ? 1 - absD * 0.56
          : Math.max(0, 0.44 * (1 - (absD - 1) / 0.85));
      const zIndex = Math.round(30 - absD * 10);

      el.style.transform = `translate3d(calc(-50% + ${translateX.toFixed(1)}px), 0, 0) scale(${scale.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(zIndex);
      el.style.pointerEvents = absD <= 1.2 ? 'auto' : 'none';
    }
  };

  useImperativeHandle(
    ref,
    () => ({
      setScrollPosition: (pos: number) => {
        lastScrollPosRef.current = pos;
        applyContinuousPositions(pos);
      },
    }),
    [],
  );

  useEffect(() => {
    if (!viewerProject && !activeMarqueeGroup) return;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (viewerProject) {
          closeViewer();
        } else {
          closeMarquee();
        }
      } else if (viewerProject && (e.key === 'ArrowRight' || e.key === 'ArrowDown')) {
        e.preventDefault();
        if (viewerProject.carouselImages?.length && e.key === 'ArrowRight') {
          const total = viewerProject.carouselImages.length;
          setCarouselSlideIdx((prev) => (prev + 1) % total);
          return;
        }
        const nextIdx = (viewerProjectIndex + 1) % activeViewerProjects.length;
        setViewerProjectId(activeViewerProjects[nextIdx].id);
      } else if (viewerProject && (e.key === 'ArrowLeft' || e.key === 'ArrowUp')) {
        e.preventDefault();
        if (viewerProject.carouselImages?.length && e.key === 'ArrowLeft') {
          const total = viewerProject.carouselImages.length;
          setCarouselSlideIdx((prev) => (prev - 1 + total) % total);
          return;
        }
        const prevIdx =
          (viewerProjectIndex - 1 + activeViewerProjects.length) %
          activeViewerProjects.length;
        setViewerProjectId(activeViewerProjects[prevIdx].id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [viewerProject, activeMarqueeGroup, viewerProjectIndex, activeViewerProjects]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (openFolderIdx !== null) return;
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null || openFolderIdx !== null) {
      dragStartX.current = null;
      return;
    }
    const delta = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(delta) > 52) {
      goFolder(activeFolderIdx + (delta < 0 ? 1 : -1));
    }
  };

  const handleBrokenImage = (id: string) => {
    setBrokenImages((prev) => ({ ...prev, [id]: true }));
  };

  const renderViewerMedia = (project: ProjectItem) => {
    // 1. Live Desktop Web Preview inside clean editorial browser chrome
    if (project.liveUrl) {
      return (
        <div className="w-full flex flex-col bg-[#141414]">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#1D1D20] border-b border-white/10 shrink-0">
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
            </div>
            <span className="font-mono text-[10.5px] text-neutral-300 truncate max-w-[65%]">
              {getDisplayHost(project.liveUrl)}
            </span>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#C4B5FD] hover:text-white transition-colors shrink-0"
            >
              <span>Abrir</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
          <DesktopLiveFrame url={project.liveUrl} title={project.title} />
        </div>
      );
    }

    // 1b. Scrollable Full-Page UX/UI Desktop Mockup
    if (project.scrollableDesignUrl) {
      return (
        <div className="w-full flex flex-col bg-[#141414]">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#1D1D20] border-b border-white/10 shrink-0">
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
            </div>
            <span className="font-mono text-[10.5px] text-neutral-300 truncate max-w-[60%]">
              Desliza para recorrer el diseño
            </span>
            <a
              href={project.scrollableDesignUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#C4B5FD] hover:text-white transition-colors shrink-0"
            >
              <span>Abrir</span>
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
          <div className="w-full aspect-[16/10] overflow-y-auto overscroll-contain bg-[#F7F7F5]">
            <img
              src={project.scrollableDesignUrl}
              alt={project.imageAlt}
              referrerPolicy="no-referrer"
              className="w-full h-auto block select-none"
            />
          </div>
        </div>
      );
    }

    // 2. Video Showcase (MP4/WebM or YouTube/Vimeo/Loom/Drive embed)
    if (project.videoUrl) {
      const embedUrl = getEmbedVideoUrl(project.videoUrl);
      if (embedUrl) {
        return (
          <div className="w-full h-[54vh] min-h-[340px] max-h-[620px] bg-[#0E0E10]">
            <iframe
              src={embedUrl}
              title={`Video de ${project.title}`}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              loading="lazy"
              className="w-full h-full border-0"
            />
          </div>
        );
      }
      return (
        <video
          src={project.videoUrl}
          poster={project.image}
          controls
          playsInline
          preload="metadata"
          className="w-full h-[54vh] min-h-[340px] max-h-[620px] object-contain bg-[#0E0E10]"
        />
      );
    }

    // 3. Interactive Three.js Canvas (lazy-loaded so Three.js never bloats initial load)
    if (project.is3D) {
      return (
        <Suspense
          fallback={
            <div className="w-full h-[54vh] min-h-[340px] max-h-[620px] bg-[#0E0E10] flex items-center justify-center">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4B5FD]">
                Cargando escena 3D…
              </span>
            </div>
          }
        >
          <Interactive3DCanvas className="w-full h-[54vh] min-h-[340px] max-h-[620px]" />
        </Suspense>
      );
    }

    // 3b. Interactive Multi-Image Carousel
    if (project.carouselImages?.length) {
      return (
        <div className="w-full p-5 sm:p-6 bg-[#141418] flex items-center justify-center">
          <ProjectImageCarousel
            slides={project.carouselImages}
            title={project.title}
            activeIndex={carouselSlideIdx}
            onChangeIndex={setCarouselSlideIdx}
            variant="dark"
          />
        </div>
      );
    }

    // 4. Static Image Cover
    if (project.image && !brokenImages[project.id]) {
      return (
        <img
          src={project.image}
          alt={project.imageAlt}
          referrerPolicy="no-referrer"
          onError={() => handleBrokenImage(project.id)}
          className="w-full h-[54vh] min-h-[340px] max-h-[620px] object-cover"
        />
      );
    }

    // 5. Intentional Studio Slot (waiting for Marlon's video, link, or piece)
    const Icon =
      project.pendingMedia === 'video'
        ? Film
        : project.pendingMedia === 'web'
          ? Globe
          : project.id.startsWith('diseno')
            ? Palette
            : Box;
    const hint =
      project.pendingMedia === 'video'
        ? 'Listo para reproducir tu video UX/UI'
        : project.pendingMedia === 'web'
          ? 'Pásame el enlace para mostrar la web aquí'
          : 'Espacio listo para cargar esta pieza';

    return (
      <div className="w-full h-[54vh] min-h-[340px] max-h-[620px] bg-gradient-to-br from-[#272038] via-[#17161C] to-[#111112] flex flex-col items-center justify-center p-10 text-center text-[#F5F5F3]">
        <div className="w-12 h-12 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center mb-4">
          <Icon className="w-5 h-5 text-[#C4B5FD]" />
        </div>
        <p className="font-display text-2xl font-medium tracking-[-0.02em]">{project.title}</p>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-neutral-400">
          {hint}
        </p>
      </div>
    );
  };

  const stepOffsetX = folderWidth < 310 ? 290 : folderWidth < 340 ? 375 : 445;
  stepOffsetXRef.current = stepOffsetX;

  useEffect(() => {
    if (isControlled) {
      applyContinuousPositions(lastScrollPosRef.current);
    }
  }, [stepOffsetX, isControlled]);

  return (
    <section
      id={embedded ? undefined : 'proyectos'}
      className={`relative w-full min-h-[100svh] bg-[#F2F2F0] text-[#141414] flex flex-col items-center justify-center overflow-hidden transition-colors duration-300 ${
        embedded ? 'pt-16 pb-16' : 'py-20 md:py-28'
      }`}
    >
      {/* Subtle dotted desk texture echoing GlassFolderCardsDemo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 text-[#141414] opacity-[0.075]"
        style={{
          backgroundImage: 'radial-gradient(currentColor 1px, transparent 1.3px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Reference-matched centered stacked uppercase heading */}
      <div className="relative z-10 text-center px-6">
        <h2
          className={`font-display font-medium uppercase tracking-[-0.04em] leading-[0.9] ${
            embedded
              ? 'text-[clamp(2.2rem,4.6vw,3.9rem)]'
              : 'text-[clamp(2.45rem,5.4vw,4.5rem)]'
          }`}
          style={{ fontVariationSettings: '"wdth" 88' }}
        >
          <span className="block text-[#141414]">Proyectos</span>
          <span className="block text-[#8A8A86]">Destacados</span>
        </h2>
      </div>

      {/* Horizontal GlassFolder Carousel Stage */}
      <div
        className={`relative z-10 w-full max-w-[1440px] flex items-center justify-center select-none touch-pan-y ${
          embedded ? 'mt-5 md:mt-7' : 'mt-10 md:mt-14'
        }`}
        style={{ height: Math.round(folderWidth * (embedded ? 0.98 : 1.12)) + 20 }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        {/* Minimal Left Carousel Arrow */}
        <button
          type="button"
          onClick={() => goFolder(activeFolderIdx - 1)}
          aria-label="Área anterior"
          className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full border border-[#141414]/15 bg-[#F2F2F0]/85 backdrop-blur-sm text-[#141414] hover:bg-[#141414] hover:text-[#F5F5F3] transition-colors cursor-pointer absolute left-5 md:left-10 lg:left-14 z-30"
        >
          <ArrowLeft className="w-4 h-4 stroke-[1.6]" />
        </button>

        {/* Minimal Right Carousel Arrow */}
        <button
          type="button"
          onClick={() => goFolder(activeFolderIdx + 1)}
          aria-label="Siguiente área"
          className="hidden sm:flex items-center justify-center w-11 h-11 rounded-full border border-[#141414]/15 bg-[#F2F2F0]/85 backdrop-blur-sm text-[#141414] hover:bg-[#141414] hover:text-[#F5F5F3] transition-colors cursor-pointer absolute right-5 md:right-10 lg:right-14 z-30"
        >
          <ArrowRight className="w-4 h-4 stroke-[1.6]" />
        </button>

        {/* Positioned folders track */}
        <div className="relative w-full h-full flex items-end justify-center pb-3">
          {foldersWithProjects.map(({ group, items, files }, idx) => {
            const offset = getCyclicFloatOffset(
              idx,
              isControlled ? lastScrollPosRef.current : activeFolderIdx,
              foldersWithProjects.length,
            );
            const absD = Math.abs(offset);
            const isCenter = Math.round(absD) === 0;
            const isSide = Math.round(absD) === 1;
            const translateX = offset * stepOffsetX;
            const scale =
              absD <= 1
                ? 1 - absD * 0.22
                : Math.max(0.62, 0.78 - (absD - 1) * 0.16);
            const opacity =
              absD <= 1
                ? 1 - absD * 0.56
                : Math.max(0, 0.44 * (1 - (absD - 1) / 0.85));
            const zIndex = Math.round(30 - absD * 10);

            return (
              <div
                key={group.id}
                ref={(el) => {
                  folderItemRefs.current[idx] = el;
                }}
                className="absolute bottom-3 left-1/2 will-change-[transform,opacity]"
                style={{
                  transform: `translate3d(calc(-50% + ${translateX}px), 0, 0) scale(${scale})`,
                  opacity,
                  zIndex,
                  pointerEvents: isCenter || isSide ? 'auto' : 'none',
                  transition: isControlled
                    ? 'none'
                    : 'transform 640ms cubic-bezier(0.22, 1, 0.36, 1), opacity 480ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                onClick={(e) => {
                  if (!isCenter) {
                    e.stopPropagation();
                    goFolder(idx);
                  }
                }}
              >
                <div
                  ref={(el) => {
                    if (el) el.toggleAttribute('inert', !isCenter);
                  }}
                  aria-hidden={!isCenter || undefined}
                  className={isCenter ? '' : 'pointer-events-none cursor-pointer'}
                >
                  <GlassFolder
                    label={group.label}
                    meta={`${items.length} ${items.length === 1 ? 'proyecto' : 'proyectos'}`}
                    tone={group.tone}
                    art={group.art}
                    seed={group.seed}
                    action={group.action}
                    labelPlacement={group.labelPlacement}
                    files={files}
                    width={folderWidth}
                    appearDelay={idx * 90}
                    open={openFolderIdx === idx}
                    onOpenChange={(nextOpen) => {
                      if (!isCenter) return;
                      if (isMarqueeGroup(group.id)) {
                        if (nextOpen) openMarquee(idx);
                        return;
                      }
                      setOpenFolderIdx(nextOpen ? idx : null);
                    }}
                    onFileSelect={(_, fileIndex) => {
                      const targetProject = items[fileIndex];
                      if (targetProject) {
                        if (isMarqueeGroup(group.id)) {
                          setMarqueeFolderIdx(idx);
                        }
                        openViewer(idx, targetProject.id);
                      }
                    }}
                    menu={[
                      {
                        label: isMarqueeGroup(group.id)
                          ? 'Ver muro bento'
                          : 'Explorar proyectos',
                        onSelect: () => {
                          if (isMarqueeGroup(group.id)) {
                            openMarquee(idx);
                          } else if (items[0]) {
                            openViewer(idx, items[0].id);
                          }
                        },
                      },
                    ]}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quiet Area Selector Strip & Micro Hint */}
      <div className="relative z-10 mt-6 md:mt-9 flex flex-col items-center gap-3 px-4 sm:px-6 w-full">
        <div
          role="tablist"
          aria-label="Áreas de proyectos"
          className="flex flex-nowrap sm:flex-wrap items-center justify-center gap-x-3 sm:gap-x-5 gap-y-2 max-w-full overflow-x-auto pb-0.5"
        >
          {FOLDER_GROUPS.map((group, idx) => {
            const isActive = idx === activeFolderIdx;
            return (
              <button
                key={group.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => goFolder(idx)}
                className={`relative pb-1.5 font-mono text-[9.5px] sm:text-[11px] uppercase tracking-[0.07em] sm:tracking-[0.14em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#141414] font-medium'
                    : 'text-[#8A8A86] hover:text-[#141414]'
                }`}
              >
                {group.shortLabel}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#7C3AED] transition-transform duration-300 origin-center ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <p className="font-mono text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.1em] sm:tracking-[0.16em] text-[#7A7A76] text-center tabular-nums">
          {isControlled ? (
            <>
              <span className="sm:hidden">
                {`0${activeFolderIdx + 1} / 0${FOLDER_GROUPS.length} · Desliza · Toca para abrir`}
              </span>
              <span className="hidden sm:inline">
                {`0${activeFolderIdx + 1} / 0${FOLDER_GROUPS.length} · Desliza para cambiar · Clic para abrir`}
              </span>
            </>
          ) : (
            'Pasa el cursor para inclinar · Clic para abrir · Arrastra para cambiar'
          )}
        </p>
      </div>

      {/* Fullscreen Diagonal Bento-Marquee Gallery for Audiovisual & Diseño */}
      {activeMarqueeGroup &&
        !viewerProject &&
        isMarqueeGroup(activeMarqueeGroup.group.id) &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="marquee-gallery-title"
            className="fixed inset-0 z-[105] bg-[#F2F2F0] text-[#141414] overflow-y-auto transition-colors duration-300"
          >
            <button
              type="button"
              onClick={closeMarquee}
              aria-label="Cerrar galería"
              className="fixed top-6 right-6 md:top-9 md:right-12 z-[115] flex items-center justify-center w-11 h-11 rounded-full border border-[#141414]/15 bg-[#F2F2F0]/90 backdrop-blur-sm text-[#141414] hover:bg-[#141414] hover:text-[#F5F5F3] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 stroke-[1.6]" />
            </button>

            <div className="min-h-[100svh] max-w-[1320px] mx-auto px-5 sm:px-8 md:px-12 pt-20 sm:pt-24 pb-14 flex flex-col justify-center gap-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pr-14">
                <div>
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#7C3AED]">
                    {`Galería · ${activeMarqueeGroup.items.length} piezas`}
                  </p>
                  <h3
                    id="marquee-gallery-title"
                    className="mt-1 font-display text-3xl sm:text-4xl md:text-[2.8rem] font-medium uppercase tracking-[-0.04em] leading-[0.95] text-[#141414]"
                    style={{ fontVariationSettings: '"wdth" 88' }}
                  >
                    {activeMarqueeGroup.group.label}
                  </h3>
                </div>
                <p className="font-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.1em] text-[#7A7A76] max-w-[38ch]">
                  {activeMarqueeGroup.group.id === 'audiovisual'
                    ? 'Videos horizontales y verticales · Pasa el cursor para pausar'
                    : 'Banners, stories y posts para redes · Pasa el cursor para pausar'}
                </p>
              </div>

              <DiagonalBentoMarquee
                groupId={activeMarqueeGroup.group.id}
                projects={activeMarqueeGroup.items}
                brokenImages={brokenImages}
                onBrokenImage={handleBrokenImage}
                onSelectProject={(projectId) => {
                  if (marqueeFolderIdx !== null) {
                    openViewer(marqueeFolderIdx, projectId);
                  }
                }}
              />
            </div>
          </div>,
          document.body,
        )}

      {/* Direct Media Lightbox for Audiovisual & Diseño (no project text clutter) */}
      {viewerProject &&
        activeMarqueeGroup &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Vista previa de ${viewerProject.title}`}
            onClick={closeViewer}
            className="fixed inset-0 z-[115] bg-[#0B0B0E]/96 backdrop-blur-md text-[#F5F5F3] flex flex-col items-center justify-center p-4 sm:p-8"
          >
            {/* Single close X button top-right (returns to bento wall) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                closeViewer();
              }}
              aria-label="Volver al muro"
              className="fixed top-5 right-5 md:top-8 md:right-10 z-[125] flex items-center justify-center w-10 h-10 rounded-full border border-white/15 bg-[#16161A]/85 backdrop-blur-md text-[#F5F5F3] hover:bg-white hover:text-[#141414] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 stroke-[1.6]" />
            </button>

            {/* Side Prev/Next Arrows (desktop) */}
            {activeViewerProjects.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const prevIdx =
                      (viewerProjectIndex - 1 + activeViewerProjects.length) %
                      activeViewerProjects.length;
                    setViewerProjectId(activeViewerProjects[prevIdx].id);
                  }}
                  aria-label="Pieza anterior"
                  className="hidden sm:flex fixed left-5 md:left-10 top-1/2 -translate-y-1/2 z-[125] items-center justify-center w-11 h-11 rounded-full border border-white/15 bg-[#16161A]/80 backdrop-blur-md text-[#F5F5F3] hover:bg-[#7C3AED] hover:border-[#7C3AED] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 stroke-[1.6]" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const nextIdx = (viewerProjectIndex + 1) % activeViewerProjects.length;
                    setViewerProjectId(activeViewerProjects[nextIdx].id);
                  }}
                  aria-label="Siguiente pieza"
                  className="hidden sm:flex fixed right-5 md:right-10 top-1/2 -translate-y-1/2 z-[125] items-center justify-center w-11 h-11 rounded-full border border-white/15 bg-[#16161A]/80 backdrop-blur-md text-[#F5F5F3] hover:bg-[#7C3AED] hover:border-[#7C3AED] transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4 stroke-[1.6]" />
                </button>
              </>
            )}

            {/* Pure Centered Media Stage (respects horizontal & vertical aspect ratios) */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[1120px] flex items-center justify-center mt-6 mb-10 sm:my-0"
            >
              {(() => {
                if (viewerProject.videoUrl) {
                  const embedUrl = getEmbedVideoUrl(viewerProject.videoUrl);
                  if (embedUrl) {
                    return (
                      <div className="w-full max-w-[1000px] aspect-video max-h-[78svh] rounded-2xl overflow-hidden bg-black shadow-[0_32px_90px_rgba(0,0,0,0.65)] ring-1 ring-white/10">
                        <iframe
                          src={embedUrl}
                          title={`Video de ${viewerProject.title}`}
                          allow="autoplay; fullscreen; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full border-0"
                        />
                      </div>
                    );
                  }
                  return (
                    <video
                      src={viewerProject.videoUrl}
                      poster={viewerProject.image}
                      controls
                      autoPlay
                      playsInline
                      preload="metadata"
                      className="max-w-full max-h-[78svh] rounded-2xl bg-black shadow-[0_32px_90px_rgba(0,0,0,0.65)] ring-1 ring-white/10 object-contain"
                    />
                  );
                }

                if (viewerProject.carouselImages?.length) {
                  return (
                    <ProjectImageCarousel
                      slides={viewerProject.carouselImages}
                      title={viewerProject.title}
                      activeIndex={carouselSlideIdx}
                      onChangeIndex={setCarouselSlideIdx}
                      variant="dark"
                    />
                  );
                }

                if (viewerProject.image && !brokenImages[viewerProject.id]) {
                  return (
                    <img
                      src={viewerProject.image}
                      alt={viewerProject.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() => handleBrokenImage(viewerProject.id)}
                      className="max-w-full max-h-[78svh] rounded-2xl shadow-[0_32px_90px_rgba(0,0,0,0.65)] ring-1 ring-white/10 object-contain"
                    />
                  );
                }

                const FallbackIcon =
                  activeMarqueeGroup.group.id === 'audiovisual' ? Film : Palette;
                return (
                  <div className="w-full max-w-[680px] aspect-[4/3] sm:aspect-[16/10] max-h-[74svh] rounded-2xl bg-gradient-to-br from-[#2B2046] via-[#17161E] to-[#0E0E11] ring-1 ring-white/10 shadow-[0_32px_90px_rgba(0,0,0,0.65)] flex flex-col items-center justify-center p-8 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-white/[0.08] border border-white/15 flex items-center justify-center mb-4">
                      <FallbackIcon className="w-6 h-6 text-[#C4B5FD]" />
                    </div>
                    <p className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#F5F5F3]">
                      {viewerProject.title}
                    </p>
                    <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#C4B5FD]/85">
                      {viewerProject.formatLabel ?? 'Espacio listo para cargar archivo'}
                    </p>
                  </div>
                );
              })()}
            </div>

            {/* Quiet Bottom Bar: counter + title + mobile prev/next */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="fixed bottom-5 left-5 right-5 md:bottom-7 md:left-10 md:right-10 z-[125] flex items-center justify-between gap-4"
            >
              <div className="min-w-0 flex items-center gap-3">
                <span className="font-mono text-[11px] text-[#C4B5FD] tabular-nums shrink-0">
                  {`0${viewerProjectIndex + 1} / 0${activeViewerProjects.length}`}
                </span>
                <span className="font-display text-sm font-medium text-[#F5F5F3]/90 truncate">
                  {viewerProject.title}
                </span>
              </div>

              {activeViewerProjects.length > 1 && (
                <div className="flex sm:hidden items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const prevIdx =
                        (viewerProjectIndex - 1 + activeViewerProjects.length) %
                        activeViewerProjects.length;
                      setViewerProjectId(activeViewerProjects[prevIdx].id);
                    }}
                    aria-label="Anterior"
                    className="w-9 h-9 rounded-full border border-white/15 bg-[#16161A]/85 flex items-center justify-center text-[#F5F5F3]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = (viewerProjectIndex + 1) % activeViewerProjects.length;
                      setViewerProjectId(activeViewerProjects[nextIdx].id);
                    }}
                    aria-label="Siguiente"
                    className="w-9 h-9 rounded-full border border-white/15 bg-[#16161A]/85 flex items-center justify-center text-[#F5F5F3]"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>,
          document.body,
        )}

      {/* Fullscreen Clean Light Project Viewer for Web & Diseño UX/UI */}
      {viewerProject &&
        !activeMarqueeGroup &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-viewer-title"
            className="fixed inset-0 z-[110] bg-[#F2F2F0] text-[#141414] overflow-y-auto transition-colors duration-300"
          >

          {/* Minimal circular close button top-right */}
          <button
            type="button"
            onClick={() => {
              closeViewer();
              closeMarquee();
            }}
            aria-label="Cerrar proyecto"
            className="fixed top-6 right-6 md:top-10 md:right-12 z-[120] flex items-center justify-center w-11 h-11 rounded-full border border-[#141414]/15 bg-[#F2F2F0]/90 backdrop-blur-sm text-[#141414] hover:bg-[#141414] hover:text-[#F5F5F3] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[1.6]" />
          </button>

          <div
            className={`min-h-[100svh] mx-auto px-6 md:px-10 lg:px-12 pt-24 pb-16 flex items-center ${
              viewerProject.liveUrl || viewerProject.scrollableDesignUrl
                ? 'max-w-[1440px]'
                : 'max-w-[1320px]'
            }`}
          >
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left Column: Clean Vertical Thumbnail Rail */}
              <div
                className={`order-2 lg:order-1 flex lg:flex-col items-center lg:items-start gap-3 overflow-x-auto lg:overflow-visible p-1.5 ${
                  viewerProject.liveUrl || viewerProject.scrollableDesignUrl
                    ? 'lg:col-span-1'
                    : 'lg:col-span-2'
                }`}
              >
                {activeViewerProjects.map((item) => {
                  const isCurrent = item.id === viewerProject.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setViewerProjectId(item.id)}
                      aria-label={`Ver ${item.title}`}
                      className={`group relative ${
                        viewerProject.liveUrl || viewerProject.scrollableDesignUrl
                          ? 'w-[96px] lg:w-full'
                          : 'w-[96px] lg:w-[108px]'
                      } aspect-[16/10] rounded-xl overflow-hidden shrink-0 transition-all duration-300 cursor-pointer ${
                        isCurrent
                          ? 'opacity-100 ring-2 ring-[#7C3AED] ring-offset-2 ring-offset-[#F2F2F0] shadow-[0_8px_22px_rgba(20,20,20,0.16)]'
                          : 'opacity-45 hover:opacity-90'
                      }`}
                    >
                      {item.is3D ? (
                        <div className="w-full h-full bg-gradient-to-br from-[#1C1430] via-[#4C1D95] to-[#A78BFA] flex items-center justify-center">
                          <Box className="w-4 h-4 text-white/90" />
                        </div>
                      ) : item.image && !brokenImages[item.id] ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          onError={() => handleBrokenImage(item.id)}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : item.liveUrl ? (
                        <div className="w-full h-full bg-gradient-to-br from-[#1C1430] via-[#2A1D45] to-[#17171C] flex flex-col items-center justify-center gap-1 px-1.5 text-center">
                          <Globe className="w-3.5 h-3.5 text-[#C4B5FD]" />
                          <span className="font-mono text-[8.5px] leading-tight text-white/90 truncate w-full">
                            {item.title}
                          </span>
                        </div>
                      ) : (
                        <div className="w-full h-full bg-[#242428] flex items-center justify-center text-[10px] font-mono text-white/80">
                          {item.index}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Center Column: Clean Large Rounded Project Showcase */}
              <div
                className={`order-1 lg:order-2 ${
                  viewerProject.liveUrl || viewerProject.scrollableDesignUrl
                    ? 'lg:col-span-7'
                    : 'lg:col-span-6'
                }`}
              >
                <div className="w-full rounded-[22px] overflow-hidden bg-[#141414] ring-1 ring-transparent shadow-[0_28px_72px_rgba(20,20,20,0.14)]">
                  {renderViewerMedia(viewerProject)}
                </div>
              </div>

              {/* Right Column: Calm Minimal Editorial Copy */}
              <div className="order-3 lg:col-span-4 flex flex-col justify-center">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#E5E5E1] text-[#2F2F34] text-[11px] font-medium">
                    {viewerProject.filterCategories[0]}
                  </span>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#E5E5E1] text-[#2F2F34] text-[11px] font-medium">
                    {viewerProject.client}
                  </span>
                </div>

                <h3
                  id="project-viewer-title"
                  className="mt-4 font-display text-3xl md:text-[2.1rem] font-medium tracking-[-0.03em] leading-[1.08] text-[#141414]"
                  style={{ fontVariationSettings: '"wdth" 88' }}
                >
                  {viewerProject.title}
                </h3>

                <p className="mt-4 text-[15px] leading-[1.65] text-[#4A4A50] max-w-[44ch]">
                  {viewerProject.summary}
                </p>

                <div className="mt-7 pt-5 border-t border-[#141414]/12 space-y-4">
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7A76]">
                      Mi aportación
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#2F2F34]">
                      {viewerProject.contribution}
                    </p>
                  </div>

                  {viewerProject.results && viewerProject.results.length > 0 && (
                    <div>
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7A76]">
                        Resultados
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#7C3AED] tabular-nums">
                        {viewerProject.results.join(' · ')}
                      </p>
                    </div>
                  )}

                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A7A76]">
                      Stack
                    </p>
                    <p className="mt-1 font-mono text-xs text-[#4A4A50]">
                      {viewerProject.tools.join(' · ')}
                    </p>
                  </div>
                </div>

                {/* Primary live site CTA for Web projects */}
                {viewerProject.liveUrl && (
                  <div className="mt-8 flex flex-wrap items-center gap-2.5">
                    <a
                      href={viewerProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-[#7C3AED] text-xs font-medium text-[#F5F5F3] hover:bg-[#6D28D9] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Visitar sitio web</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                {activeViewerGroup?.group.id === 'web' && !viewerProject.liveUrl && (
                  <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.08em] text-[#7A7A76]">
                    Enlace web pendiente · Envíame la URL para activar la vista previa y el botón.
                  </p>
                )}

                {viewerProject.liveUrl && (
                  <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.06em] text-[#7A7A76]">
                    Si el sitio restringe la vista integrada, usa «Visitar sitio web».
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>,
          document.body,
        )}
        </section>
      );
    },
);
