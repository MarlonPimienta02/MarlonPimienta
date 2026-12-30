import { useMemo, useState } from 'react';
import { ArrowUpRight, Film, Images, Palette, Pause, Play } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';

type BentoFormat = 'horizontal' | 'vertical' | 'portrait' | 'square';

interface MarqueeTileSpec {
  key: string;
  project: ProjectItem;
  format: BentoFormat;
  formatBadge: string;
}

const FORMAT_ASPECT_CLASS: Record<BentoFormat, string> = {
  horizontal: 'aspect-[16/10]',
  vertical: 'aspect-[9/14]',
  portrait: 'aspect-[4/5]',
  square: 'aspect-square',
};

const AUDIOVISUAL_FORMAT_LABELS: Record<BentoFormat, string> = {
  horizontal: '16:9 · Video',
  vertical: '9:16 · Reel',
  portrait: '4:5 · Cápsula',
  square: '1:1 · Clip',
};

const DISENO_FORMAT_LABELS: Record<BentoFormat, string> = {
  horizontal: '16:10 · Banner',
  vertical: '9:16 · Story',
  portrait: '4:5 · Redes',
  square: '1:1 · Post',
};

const COLUMN_PATTERNS: BentoFormat[][] = [
  ['horizontal', 'vertical', 'square', 'portrait'],
  ['portrait', 'square', 'horizontal', 'vertical'],
  ['vertical', 'horizontal', 'portrait', 'square'],
];

const COLUMN_DURATIONS = ['38s', '44s', '35s'];
const COLUMN_DIRECTIONS: ('up' | 'down')[] = ['up', 'down', 'up'];

interface DiagonalBentoMarqueeProps {
  groupId: 'audiovisual' | 'diseno';
  projects: ProjectItem[];
  brokenImages: Record<string, boolean>;
  onBrokenImage: (id: string) => void;
  onSelectProject: (projectId: string) => void;
}

export function DiagonalBentoMarquee({
  groupId,
  projects,
  brokenImages,
  onBrokenImage,
  onSelectProject,
}: DiagonalBentoMarqueeProps) {
  const [isHovered, setIsHovered] = useState(false);

  const columns = useMemo<MarqueeTileSpec[][]>(() => {
    const labels = groupId === 'audiovisual' ? AUDIOVISUAL_FORMAT_LABELS : DISENO_FORMAT_LABELS;
    const safeProjects = projects.length > 0 ? projects : [];
    if (safeProjects.length === 0) return [[], [], []];

    return COLUMN_PATTERNS.map((pattern, colIdx) =>
      pattern.map((format, rowIdx) => {
        const project = safeProjects[(rowIdx + colIdx) % safeProjects.length];
        return {
          key: `${colIdx}-${rowIdx}-${project.id}`,
          project,
          format,
          formatBadge: labels[format],
        };
      }),
    );
  }, [groupId, projects]);

  const FallbackIcon = groupId === 'audiovisual' ? Film : Palette;

  const renderTileContent = (tile: MarqueeTileSpec) => {
    const { project, formatBadge } = tile;
    const hasImage = Boolean(project.image && !brokenImages[project.id]);
    const carouselCount = project.carouselImages?.length ?? 0;
    const TileIcon = carouselCount > 0 ? Images : FallbackIcon;
    const tileBadge = carouselCount > 0 ? `Carrusel · ${carouselCount}` : formatBadge;

    return (
      <>
        {hasImage ? (
          <img
            src={project.image}
            alt={project.imageAlt}
            referrerPolicy="no-referrer"
            onError={() => onBrokenImage(project.id)}
            draggable={false}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <div className="relative w-full h-full bg-gradient-to-br from-[#2B2046] via-[#181620] to-[#0E0E11] flex flex-col items-center justify-center p-4 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.12]"
              style={{
                backgroundImage: 'radial-gradient(#C4B5FD 1px, transparent 1px)',
                backgroundSize: '18px 18px',
              }}
            />
            <div className="relative z-10 w-10 h-10 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-center mb-2.5">
              <TileIcon className="w-4 h-4 text-[#C4B5FD]" />
            </div>
            <p className="relative z-10 font-display text-sm sm:text-[15px] font-medium tracking-[-0.02em] text-[#F5F5F3] line-clamp-2">
              {project.title}
            </p>
            <span className="relative z-10 mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.09em] text-[#C4B5FD]/90">
              {tileBadge}
            </span>
          </div>
        )}

        {/* Quiet resting badge in corner for video/design format */}
        {hasImage && (
          <span className="pointer-events-none absolute top-2.5 left-2.5 sm:top-3 sm:left-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-md border border-white/10 font-mono text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.08em] text-white/90 transition-opacity duration-300 group-hover:opacity-0">
            {carouselCount > 0 && <Images className="w-2.5 h-2.5 text-[#C4B5FD]" />}
            <span>{tileBadge}</span>
          </span>
        )}

        {/* Clear play marker for playable video pieces */}
        {project.videoUrl && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300 group-hover:opacity-0"
          >
            <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-black/55 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-lg">
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />
            </span>
          </span>
        )}

        {/* Hover preview overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 sm:p-4 text-left">
          <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#C4B5FD]">
            {tileBadge}
          </span>
          <div className="mt-1 flex items-end justify-between gap-2">
            <span className="font-display text-xs sm:text-sm font-medium text-[#F5F5F3] leading-tight line-clamp-2">
              {project.title}
            </span>
            <span className="shrink-0 w-7 h-7 rounded-full bg-[#7C3AED] text-white flex items-center justify-center">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="w-full flex flex-col gap-5">
      {/* Diagonal Bento-Marquee Rounded Dark Studio Frame (inspired by reference image) */}
      <div
        className="diagonal-marquee-stage relative w-full h-[56svh] min-h-[380px] max-h-[600px] sm:h-[62svh] rounded-[26px] md:rounded-[32px] bg-[#0B0B0D] overflow-hidden ring-1 ring-[#141414]/15 shadow-[0_28px_80px_rgba(20,20,20,0.18)]"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Subtle violet ambient wash behind the wall */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_22%,rgba(124,58,237,0.16),transparent_48%),radial-gradient(circle_at_24%_82%,rgba(167,139,250,0.11),transparent_44%)]"
        />

        {/* Angled 3-column Bento-Marquee Plane */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 grid grid-cols-3 gap-3.5 sm:gap-5 md:gap-6 w-[166%] sm:w-[144%] md:w-[132%] max-w-[1480px] h-[660px] sm:h-[920px] md:h-[1120px] -rotate-[18deg] sm:-rotate-[24deg] md:-rotate-[26deg] items-start"
          style={{ transformOrigin: 'center center' }}
        >
          {columns.map((col, colIdx) => {
            const dir = COLUMN_DIRECTIONS[colIdx];
            const duration = COLUMN_DURATIONS[colIdx];
            const trackClass =
              dir === 'up' ? 'diagonal-marquee-track--up' : 'diagonal-marquee-track--down';

            return (
              <div key={colIdx} className="relative h-full overflow-hidden">
                <div
                  className={`diagonal-marquee-track ${trackClass} flex flex-col`}
                  style={{ ['--marquee-duration' as string]: duration }}
                >
                  {[0, 1].map((dup) => (
                    <div
                      key={dup}
                      aria-hidden={dup === 1 || undefined}
                      className="flex flex-col gap-3.5 sm:gap-5 md:gap-6 pb-3.5 sm:pb-5 md:pb-6"
                    >
                      {col.map((tile) => (
                        <button
                          key={`${dup}-${tile.key}`}
                          type="button"
                          tabIndex={dup === 1 ? -1 : 0}
                          onClick={() => onSelectProject(tile.project.id)}
                          aria-label={`Previsualizar ${tile.project.title} (${tile.formatBadge})`}
                          className={`group relative w-full ${FORMAT_ASPECT_CLASS[tile.format]} rounded-[16px] sm:rounded-[22px] overflow-hidden bg-[#17161B] ring-1 ring-white/10 hover:ring-2 hover:ring-[#A78BFA]/85 transition-all duration-300 cursor-pointer shadow-[0_14px_34px_rgba(0,0,0,0.42)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA]`}
                        >
                          {renderTileContent(tile)}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Soft rounded-edge vignette so cards glide naturally out of frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,11,13,0.72) 0%, transparent 16%, transparent 84%, rgba(11,11,13,0.78) 100%), linear-gradient(90deg, rgba(11,11,13,0.55) 0%, transparent 12%, transparent 88%, rgba(11,11,13,0.55) 100%)',
          }}
        />

        {/* Minimal pause indicator (bottom-left inside frame) */}
        <div className="pointer-events-none absolute bottom-3.5 left-4 sm:bottom-5 sm:left-5 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/12 text-[10px] font-mono uppercase tracking-[0.1em] text-white/85">
          {isHovered ? (
            <>
              <Pause className="w-3 h-3 text-[#C4B5FD]" />
              <span>Pausado · Clic para abrir</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3 text-[#C4B5FD]" />
              <span className="hidden sm:inline">Pasa el cursor para pausar</span>
              <span className="sm:hidden">Toca una pieza para ver</span>
            </>
          )}
        </div>
      </div>

      {/* Quiet direct-access row for the real pieces (great for keyboard & mobile) */}
      <div
        className={`grid grid-cols-1 gap-3 ${
          projects.length >= 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'
        }`}
      >
        {projects.map((project, idx) => (
          <button
            key={project.id}
            type="button"
            onClick={() => onSelectProject(project.id)}
            className="group flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl border border-[#141414]/12 bg-white/60 hover:bg-white hover:border-[#7C3AED]/45 transition-all text-left cursor-pointer"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7A76]">
                <span className="tabular-nums text-[#7C3AED] font-medium">{`0${idx + 1}`}</span>
                <span className="truncate">{project.formatLabel ?? project.locationOrType}</span>
              </div>
              <p className="mt-1 font-display text-sm font-medium tracking-[-0.015em] text-[#141414] truncate">
                {project.title}
              </p>
            </div>
            <span className="shrink-0 w-8 h-8 rounded-full border border-[#141414]/12 flex items-center justify-center text-[#141414] group-hover:bg-[#7C3AED] group-hover:border-[#7C3AED] group-hover:text-white transition-colors">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
