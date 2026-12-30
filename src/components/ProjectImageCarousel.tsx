import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Images } from 'lucide-react';
import type { CarouselSlide } from '../data/portfolioData';

interface ProjectImageCarouselProps {
  slides: CarouselSlide[];
  title: string;
  activeIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  variant?: 'dark' | 'light';
}

export function ProjectImageCarousel({
  slides,
  title,
  activeIndex,
  onChangeIndex,
  variant = 'dark',
}: ProjectImageCarouselProps) {
  const dragStartX = useRef<number | null>(null);
  const [brokenSlides, setBrokenSlides] = useState<Record<number, boolean>>({});
  const total = slides.length;

  useEffect(() => {
    setBrokenSlides({});
  }, [slides]);

  if (total === 0) return null;

  const safeIndex = ((activeIndex % total) + total) % total;

  const goTo = (next: number) => {
    const wrapped = ((next % total) + total) % total;
    onChangeIndex(wrapped);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const delta = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(delta) > 42) {
      goTo(safeIndex + (delta < 0 ? 1 : -1));
    }
  };

  const isDark = variant === 'dark';

  return (
    <div
      className="w-full flex flex-col items-center gap-4 select-none"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Main Carousel Stage */}
      <div className="relative inline-flex items-center justify-center max-w-full">
        <div
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            dragStartX.current = null;
          }}
          className={`relative h-[58svh] sm:h-[64svh] min-h-[300px] max-h-[620px] aspect-[3/4] max-w-[calc(100vw-2.5rem)] rounded-2xl overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing ${
            isDark
              ? 'bg-[#121216] ring-1 ring-white/12 shadow-[0_32px_90px_rgba(0,0,0,0.65)]'
              : 'bg-[#17161B] ring-1 ring-[#141414]/10 shadow-[0_24px_60px_rgba(20,20,20,0.14)]'
          }`}
        >
          {/* Sliding track */}
          <div
            className="flex h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translate3d(-${safeIndex * 100}%, 0, 0)` }}
          >
            {slides.map((slide, idx) => {
              const hasValidImage = Boolean(slide.src && !brokenSlides[idx]);
              return (
                <div
                  key={idx}
                  className="relative h-full w-full shrink-0 flex items-center justify-center overflow-hidden"
                >
                  {hasValidImage ? (
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      onError={() =>
                        setBrokenSlides((prev) => ({ ...prev, [idx]: true }))
                      }
                      className="w-full h-full object-cover bg-[#0E0E11]"
                    />
                  ) : (
                    <div className="relative w-full h-full bg-gradient-to-br from-[#2B2046] via-[#17161E] to-[#0E0E11] flex flex-col items-center justify-center p-8 text-center">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-[0.12]"
                        style={{
                          backgroundImage:
                            'radial-gradient(#C4B5FD 1px, transparent 1px)',
                          backgroundSize: '20px 20px',
                        }}
                      />
                      <span className="relative z-10 font-mono text-[11px] uppercase tracking-[0.18em] text-[#C4B5FD]/85 tabular-nums mb-4">
                        {`${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`}
                      </span>
                      <div className="relative z-10 w-14 h-14 rounded-2xl bg-white/[0.08] border border-white/15 flex items-center justify-center mb-4">
                        <Images className="w-6 h-6 text-[#C4B5FD]" />
                      </div>
                      <p className="relative z-10 font-display text-2xl sm:text-[1.7rem] font-medium tracking-[-0.02em] text-[#F5F5F3]">
                        {slide.label ?? `Lámina ${String(idx + 1).padStart(2, '0')}`}
                      </p>
                      <p className="relative z-10 mt-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-white/55 max-w-[28ch]">
                        Espacio listo para subir esta imagen
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Prev / Next Controls cleanly outside slide artwork on desktop, overlaid on narrow mobile */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goTo(safeIndex - 1);
              }}
              aria-label={`Imagen anterior de ${title}`}
              className="absolute left-2 sm:-left-14 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/55 backdrop-blur-md border border-white/18 text-white flex items-center justify-center hover:bg-[#7C3AED] hover:border-[#7C3AED] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 stroke-[1.8]" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goTo(safeIndex + 1);
              }}
              aria-label={`Siguiente imagen de ${title}`}
              className="absolute right-2 sm:-right-14 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/55 backdrop-blur-md border border-white/18 text-white flex items-center justify-center hover:bg-[#7C3AED] hover:border-[#7C3AED] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 stroke-[1.8]" />
            </button>
          </>
        )}
      </div>

      {/* Interactive Slide Thumbnail Strip */}
      <div
        role="tablist"
        aria-label={`Láminas de ${title}`}
        className="w-full max-w-[470px] grid gap-2"
        style={{ gridTemplateColumns: `repeat(${Math.min(total, 6)}, minmax(0, 1fr))` }}
      >
        {slides.map((slide, idx) => {
          const isCurrent = idx === safeIndex;
          const hasValidImage = Boolean(slide.src && !brokenSlides[idx]);
          return (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              aria-label={`Ver imagen ${idx + 1} de ${total}`}
              onClick={() => goTo(idx)}
              className={`relative aspect-[3/4] rounded-lg overflow-hidden transition-all duration-300 cursor-pointer flex items-center justify-center ${
                isCurrent
                  ? `ring-2 ${isDark ? 'ring-[#A78BFA] ring-offset-[#0B0B0E]' : 'ring-[#7C3AED] ring-offset-[#F2F2F0]'} ring-offset-2 opacity-100 scale-[1.03]`
                  : `opacity-50 hover:opacity-85 ring-1 ${isDark ? 'ring-white/12' : 'ring-[#141414]/15'}`
              } ${hasValidImage ? 'bg-[#141418]' : 'bg-gradient-to-br from-[#2B2046] via-[#1B1826] to-[#121216]'}`}
            >
              {hasValidImage ? (
                <img
                  src={slide.src}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-mono text-[10px] font-medium tabular-nums text-[#E9D5FF]">
                  {`0${idx + 1}`}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
