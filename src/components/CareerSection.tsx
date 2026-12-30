import { EDUCATION, EXPERIENCE, LANGUAGES } from '../data/portfolioData';
import { ScrollHairline, ScrollReveal } from './ScrollReveal';

export function CareerSection() {
  return (
    <div className="bg-[#F2F2F0] text-[#141414] transition-colors duration-300">
      {/* Experiencia Profesional */}
      <section id="experiencia" className="pt-16 pb-8 sm:py-24 md:py-32">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-6 md:px-10 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
              <ScrollReveal y={26}>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7C3AED]">
                  Trayectoria · 2023–2026
                </p>
                <h2
                  className="mt-2.5 font-display text-[clamp(2.3rem,4.4vw,3.8rem)] font-medium uppercase tracking-[-0.042em] leading-[0.9] text-[#141414]"
                  style={{ fontVariationSettings: '"wdth" 88' }}
                >
                  <span className="block">Experiencia</span>
                  <span className="block text-[#8A8A86]">Laboral</span>
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-[#4A4A50] max-w-xs">
                  Roles multidisciplinarios combinando diseño de experiencia, desarrollo web y producción audiovisual.
                </p>
              </ScrollReveal>
            </div>

            <div className="lg:col-span-8">
              <ScrollHairline colorClass="bg-[#141414]/15" />
              {EXPERIENCE.map((item, idx) => (
                <div key={`${item.company}-${item.period}`}>
                  <ScrollReveal delay={idx * 75} y={24}>
                    <article className="py-6 sm:py-8 md:py-10 grid grid-cols-1 md:grid-cols-12 gap-3.5 md:gap-6">
                      <div className="md:col-span-4">
                        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#4A4A50] tabular-nums">
                          {item.period}
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-[#7A7A76]">
                          {item.location}
                        </p>
                      </div>

                      <div className="md:col-span-8 space-y-2.5">
                        <h3
                          className="font-display text-xl sm:text-2xl font-medium tracking-[-0.025em] text-[#141414]"
                          style={{ fontVariationSettings: '"wdth" 88' }}
                        >
                          {item.role}
                        </h3>
                        <p className="text-sm font-medium text-[#7C3AED]">
                          {item.company}
                        </p>
                        <p className="text-[15px] leading-relaxed text-[#343438] max-w-[58ch]">
                          {item.summary}
                        </p>
                        <p className="pt-1 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#5A5A60] tabular-nums">
                          {item.highlights.join(' · ')}
                        </p>
                      </div>
                    </article>
                  </ScrollReveal>
                  <ScrollHairline colorClass="bg-[#141414]/15" delay={idx * 60 + 80} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Educación e Idiomas */}
      <section id="educacion" className="pt-8 pb-16 sm:py-20 md:py-28">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-6 md:px-10 lg:px-14">
          <ScrollHairline
            colorClass="bg-[#141414]/12"
            className="mb-10 sm:mb-16 md:mb-20"
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12">
            {/* Educación */}
            <div className="lg:col-span-7">
              <ScrollReveal y={24}>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7C3AED]">
                  Formación académica
                </p>
                <h2
                  className="mt-2.5 font-display text-[clamp(2rem,3.6vw,3rem)] font-medium uppercase tracking-[-0.04em] leading-[0.92] text-[#141414]"
                  style={{ fontVariationSettings: '"wdth" 88' }}
                >
                  <span className="block">Educación</span>
                  <span className="block text-[#8A8A86]">Formal</span>
                </h2>
              </ScrollReveal>

              <div className="mt-8">
                <ScrollHairline colorClass="bg-[#141414]/15" delay={60} />
                {EDUCATION.map((edu, idx) => (
                  <div key={edu.degree}>
                    <ScrollReveal delay={idx * 80 + 80} y={20}>
                      <div className="py-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 sm:gap-8">
                        <div className="space-y-1">
                          <h3
                            className="font-display text-xl font-medium tracking-[-0.02em] text-[#141414]"
                            style={{ fontVariationSettings: '"wdth" 88' }}
                          >
                            {edu.degree}
                          </h3>
                          <p className="text-sm font-medium text-[#4A4A50]">
                            {edu.institution}
                          </p>
                          <p className="text-sm text-[#5A5A60] leading-relaxed max-w-lg pt-1">
                            {edu.description}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7C3AED] whitespace-nowrap shrink-0 tabular-nums">
                          {edu.yearOrStatus}
                        </span>
                      </div>
                    </ScrollReveal>
                    <ScrollHairline colorClass="bg-[#141414]/15" delay={idx * 60 + 120} />
                  </div>
                ))}
              </div>
            </div>

            {/* Idiomas */}
            <div className="lg:col-span-5">
              <ScrollReveal delay={80} y={24}>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#7C3AED]">
                  Comunicación
                </p>
                <h2
                  className="mt-2.5 font-display text-[clamp(2rem,3.6vw,3rem)] font-medium uppercase tracking-[-0.04em] leading-[0.92] text-[#141414]"
                  style={{ fontVariationSettings: '"wdth" 88' }}
                >
                  <span className="block">Idiomas</span>
                  <span className="block text-[#8A8A86]">Activos</span>
                </h2>
              </ScrollReveal>

              <div className="mt-8">
                <ScrollHairline colorClass="bg-[#141414]/15" delay={120} />
                {LANGUAGES.map((lang, idx) => (
                  <div key={lang.language}>
                    <ScrollReveal delay={idx * 80 + 140} y={20}>
                      <div className="py-6 space-y-1.5">
                        <div className="flex items-baseline justify-between gap-4">
                          <h3
                            className="font-display text-xl font-medium tracking-[-0.02em] text-[#141414]"
                            style={{ fontVariationSettings: '"wdth" 88' }}
                          >
                            {lang.language}
                          </h3>
                          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#7C3AED] whitespace-nowrap shrink-0">
                            {lang.level}
                          </span>
                        </div>
                        <p className="text-sm text-[#5A5A60] leading-relaxed">
                          {lang.detail}
                        </p>
                      </div>
                    </ScrollReveal>
                    <ScrollHairline colorClass="bg-[#141414]/15" delay={idx * 60 + 160} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
