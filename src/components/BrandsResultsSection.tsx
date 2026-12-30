import { BRANDS } from '../data/portfolioData';
import { ScrollCount, ScrollHairline, ScrollParallax, ScrollReveal } from './ScrollReveal';

export function BrandsResultsSection() {
  const repeatedBrands = [...BRANDS, ...BRANDS, ...BRANDS, ...BRANDS];

  return (
    <section
      id="resultados"
      className="relative bg-[#141414] text-[#F5F5F3] py-24 md:py-32 overflow-hidden transition-colors duration-300"
    >
      <ScrollParallax
        offsetY={-28}
        className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[820px] h-[240px]"
      >
        <div className="w-full h-full rounded-full bg-[#A855F7]/14 blur-3xl" />
      </ScrollParallax>

      <div className="relative z-10 max-w-[1320px] mx-auto px-6 md:px-10 lg:px-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12">
          <ScrollReveal y={28}>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#C4B5FD]">
              Impacto medible
            </p>
            <h2
              className="mt-2.5 font-display text-[clamp(2.4rem,5vw,4.2rem)] font-medium uppercase tracking-[-0.042em] leading-[0.9] text-[#F5F5F3]"
              style={{ fontVariationSettings: '"wdth" 88' }}
            >
              <span className="block">Marcas y</span>
              <span className="block text-neutral-500">Resultados</span>
            </h2>
          </ScrollReveal>

          <ScrollReveal delay={120} y={20}>
            <p className="text-[15px] text-neutral-400 max-w-sm leading-relaxed">
              Resultados obtenidos en sitios empresariales, plataformas educativas LMS y campañas digitales reales.
            </p>
          </ScrollReveal>
        </div>
      </div>

      {/* Subtle typographic marquee ribbon divider with scroll-drawn borders */}
      <ScrollReveal y={16} delay={80} className="relative z-10 w-full mb-12 md:mb-16">
        <ScrollHairline colorClass="bg-white/14" />
        <div
          aria-label="Marcas y clientes con los que he trabajado"
          className="w-full py-5 overflow-hidden"
        >
          <div className="animate-marquee flex items-center gap-12 pr-12">
            {repeatedBrands.map((brand, idx) => (
              <div key={`${brand}-${idx}`} className="flex items-center gap-12 shrink-0">
                <span
                  className="font-display text-xl md:text-2xl font-medium tracking-[-0.02em] text-neutral-300 hover:text-white transition-colors whitespace-nowrap"
                  style={{ fontVariationSettings: '"wdth" 88' }}
                >
                  {brand}
                </span>
                <span
                  aria-hidden="true"
                  className="inline-block w-1.5 h-1.5 rounded-full bg-[#A855F7]"
                />
              </div>
            ))}
          </div>
        </div>
        <ScrollHairline colorClass="bg-white/14" delay={120} />
      </ScrollReveal>

      {/* Editorial Asymmetric Bento Grid */}
      <div className="relative z-10 max-w-[1320px] mx-auto px-6 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-4 lg:gap-5">
          {/* Tile A: Featured Abblo Audiovisual Hero Card (7 cols x 2 rows) */}
          <ScrollReveal
            delay={40}
            y={26}
            className="md:col-span-6 lg:col-span-7 lg:row-span-2"
          >
            <article className="relative h-full min-h-[340px] lg:min-h-[420px] rounded-[24px] bg-gradient-to-br from-[#6D28D9] via-[#7C3AED] to-[#5B21B6] p-7 sm:p-9 lg:p-10 flex flex-col justify-between overflow-hidden transition-transform duration-300 hover:-translate-y-0.5">
              {/* Soft ambient lighting inside hero card */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#DDD6FE]/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 -left-20 w-72 h-72 rounded-full bg-[#2E1065]/45 blur-3xl"
              />

              {/* Subtle decorative audio waveform motif */}
              <svg
                aria-hidden="true"
                viewBox="0 0 360 64"
                fill="none"
                className="pointer-events-none hidden sm:block absolute right-7 bottom-24 w-[210px] h-[44px] opacity-30"
              >
                {[
                  10, 18, 28, 16, 38, 50, 32, 58, 42, 24, 46, 60, 34, 22, 48, 36, 18, 30,
                  52, 26, 14, 34, 20, 12,
                ].map((h, i) => (
                  <rect
                    key={i}
                    x={i * 15}
                    y={(64 - h) / 2}
                    width="4"
                    height={h}
                    rx="2"
                    fill="#F5F3FF"
                  />
                ))}
              </svg>

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[#EDE9FE]">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em]">
                  Corporación Universitaria Americana · Abblo
                </span>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#DDD6FE]">
                  Equipo audiovisual
                </span>
              </div>

              <div className="relative z-10 my-8 grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10 items-end">
                <div>
                  <ScrollCount
                    value="+1654"
                    className="font-display text-[clamp(3.3rem,6vw,5.25rem)] font-medium tracking-[-0.048em] leading-[0.9] text-white tabular-nums"
                    style={{ fontVariationSettings: '"wdth" 88' }}
                  />
                  <p className="mt-3 text-[15px] sm:text-base font-medium text-[#F5F3FF]">
                    Minutos de audio producidos
                  </p>
                  <p className="mt-1 text-[13px] text-[#E9D5FF]/85">
                    Edición, limpieza y postproducción para aprendizaje de inglés.
                  </p>
                </div>

                <div className="sm:border-l sm:border-white/20 sm:pl-9">
                  <ScrollCount
                    value="+345"
                    className="font-display text-[clamp(3.3rem,6vw,5.25rem)] font-medium tracking-[-0.048em] leading-[0.9] text-white tabular-nums"
                    style={{ fontVariationSettings: '"wdth" 88' }}
                  />
                  <p className="mt-3 text-[15px] sm:text-base font-medium text-[#F5F3FF]">
                    Minutos de video producidos
                  </p>
                  <p className="mt-1 text-[13px] text-[#E9D5FF]/85">
                    Cápsulas, animaciones y piezas educativas LMS.
                  </p>
                </div>
              </div>

              <div className="relative z-10 pt-5 border-t border-white/20 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#EDE9FE]">
                <span>+700 actividades gamificadas</span>
                <span aria-hidden="true" className="text-white/45">
                  ·
                </span>
                <span>+1000 páginas estándar MCER</span>
              </div>
            </article>
          </ScrollReveal>

          {/* Tile B: Efiempresa Conversión (5 cols x 1 row) */}
          <ScrollReveal delay={100} y={24} className="md:col-span-3 lg:col-span-5">
            <article className="relative h-full min-h-[196px] rounded-[24px] bg-[#1B1B1F] border border-white/[0.08] p-6 sm:p-7 flex flex-col justify-between overflow-hidden transition-colors duration-300 hover:border-[#A855F7]/40 hover:-translate-y-0.5">
              <div className="flex items-start justify-between gap-4">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#C4B5FD]">
                  Efiempresa · Landing pages
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 64 28"
                  fill="none"
                  className="w-14 h-7 shrink-0 opacity-60"
                >
                  <path
                    d="M2 24 C 14 23, 20 14, 32 16 C 42 18, 48 6, 62 4"
                    stroke="#C4B5FD"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div className="mt-6">
                <ScrollCount
                  value="+37%"
                  className="font-display text-5xl sm:text-[3.5rem] font-medium tracking-[-0.045em] leading-[0.95] text-[#F5F5F3] tabular-nums"
                  style={{ fontVariationSettings: '"wdth" 88' }}
                />
                <p className="mt-2.5 text-[15px] font-medium text-[#F5F5F3]">
                  Tasa de conversión en sitios empresariales
                </p>
              </div>
            </article>
          </ScrollReveal>

          {/* Tile C: Core Web Vitals (5 cols x 1 row) */}
          <ScrollReveal delay={150} y={24} className="md:col-span-3 lg:col-span-5">
            <article className="relative h-full min-h-[196px] rounded-[24px] bg-[#1B1B1F] border border-white/[0.08] p-6 sm:p-7 flex flex-col justify-between overflow-hidden transition-colors duration-300 hover:border-[#A855F7]/40 hover:-translate-y-0.5">
              <div className="flex items-start justify-between gap-4">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-neutral-400">
                  Rendimiento front-end
                </span>
                <div aria-hidden="true" className="flex items-end gap-1 h-6 pt-1 opacity-75">
                  <span className="w-1.5 h-2 rounded-sm bg-white/20" />
                  <span className="w-1.5 h-3.5 rounded-sm bg-white/30" />
                  <span className="w-1.5 h-4.5 rounded-sm bg-[#A855F7]/65" />
                  <span className="w-1.5 h-6 rounded-sm bg-[#C4B5FD]" />
                </div>
              </div>
              <div className="mt-6">
                <ScrollCount
                  value="+42%"
                  className="font-display text-5xl sm:text-[3.5rem] font-medium tracking-[-0.045em] leading-[0.95] text-[#F5F5F3] tabular-nums"
                  style={{ fontVariationSettings: '"wdth" 88' }}
                />
                <p className="mt-2.5 text-[15px] font-medium text-[#F5F5F3]">
                  Mejora en Core Web Vitals
                </p>
              </div>
            </article>
          </ScrollReveal>

          {/* Tile D: Wokant UX/UI Light Contrast Card (6 cols) */}
          <ScrollReveal delay={180} y={24} className="md:col-span-3 lg:col-span-6">
            <article className="relative h-full min-h-[210px] rounded-[24px] bg-[#F2F2F0] text-[#141414] p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#525255]">
                Wokant S.A.S · 4 productos digitales
              </span>
              <div className="mt-8">
                <ScrollCount
                  value="+46%"
                  className="font-display text-5xl sm:text-[3.5rem] font-medium tracking-[-0.045em] leading-[0.95] text-[#141414] tabular-nums"
                  style={{ fontVariationSettings: '"wdth" 88' }}
                />
                <p className="mt-2.5 text-[15px] font-medium text-[#141414]">
                  Satisfacción de usuario (SUS)
                </p>
                <p className="mt-1 text-[13px] text-[#525255]">
                  Prototipos hi-fi, pruebas de usabilidad y handoff.
                </p>
              </div>
            </article>
          </ScrollReveal>

          {/* Tile E: Campañas y Redes (6 cols) */}
          <ScrollReveal delay={230} y={24} className="md:col-span-3 lg:col-span-6">
            <article className="relative h-full min-h-[210px] rounded-[24px] bg-[#1B1B1F] border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between overflow-hidden transition-colors duration-300 hover:border-[#A855F7]/40 hover:-translate-y-0.5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#A855F7]/15 blur-2xl"
              />
              <span className="relative z-10 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#C4B5FD]">
                Campañas · Video vertical
              </span>
              <div className="relative z-10 mt-8">
                <ScrollCount
                  value="+65%"
                  className="font-display text-5xl sm:text-[3.5rem] font-medium tracking-[-0.045em] leading-[0.95] text-[#F5F5F3] tabular-nums"
                  style={{ fontVariationSettings: '"wdth" 88' }}
                />
                <p className="mt-2.5 text-[15px] font-medium text-[#F5F5F3]">
                  Alcance orgánico en redes
                </p>
                <p className="mt-1 text-[13px] text-neutral-400">
                  Producción multimedia y piezas digitales multiplataforma.
                </p>
              </div>
            </article>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
