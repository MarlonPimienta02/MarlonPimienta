import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Download, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { downloadCvPdf } from '../utils/generateCvPdf';

const NAV_LINKS = [
  { num: '01', label: 'Sobre mí', href: '#sobre-mi' },
  { num: '02', label: 'Proyectos Destacados', href: '#proyectos' },
  { num: '03', label: 'Marcas y Resultados', href: '#resultados' },
  { num: '04', label: 'Experiencia', href: '#experiencia' },
  { num: '05', label: 'Educación e Idiomas', href: '#educacion' },
  { num: '06', label: 'Contáctame', href: '#contacto' },
];

export function FloatingNav() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const handleNavigate = (href: string) => {
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Signature floating dual-capsule header matching the reference screenshot */}
      <header className="fixed top-3 sm:top-4 left-1/2 -translate-x-1/2 z-[95] flex items-center gap-1.5 sm:gap-2 px-2">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú de navegación'}
          className="flex items-center gap-3 sm:gap-4 h-10 sm:h-11 px-4 sm:px-5 rounded-full bg-[#333335]/95 backdrop-blur-md text-[#F5F5F3] text-[12.5px] sm:text-[13px] font-medium shadow-[0_8px_24px_rgba(0,0,0,0.18)] border border-white/10 hover:bg-[#3e3e42] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{menuOpen ? 'Cerrar' : 'Menú'}</span>
          <span className="flex items-center justify-center w-3.5 h-3.5">
            {menuOpen ? (
              <X className="w-3.5 h-3.5 text-[#F5F5F3]" />
            ) : (
              <span
                aria-hidden="true"
                className="block w-1.5 h-1.5 rounded-full bg-[#F5F5F3]"
              />
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleNavigate('#contacto')}
          className="hidden sm:flex group items-center gap-3.5 h-11 pl-5 pr-1.5 rounded-full bg-[#333335]/95 backdrop-blur-md text-[#F5F5F3] text-[13px] font-medium shadow-[0_8px_24px_rgba(0,0,0,0.18)] border border-white/10 hover:bg-[#3e3e42] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Contacto</span>
          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#C4B5FD] text-[#141414] transition-transform duration-200 group-hover:translate-x-0.5">
            <ArrowRight className="w-4 h-4" />
          </span>
        </button>
      </header>

      {/* Fullscreen Editorial Navigation Drawer */}
      <div
        ref={(el) => {
          if (el) el.toggleAttribute('inert', !menuOpen);
        }}
        role="dialog"
        aria-modal={menuOpen || undefined}
        aria-hidden={!menuOpen || undefined}
        aria-label="Menú principal"
        className={`fixed inset-0 z-[90] bg-[#121213] text-[#F5F5F3] transition-all duration-300 ${
          menuOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="h-full max-w-6xl mx-auto px-6 md:px-12 pt-20 sm:pt-24 pb-8 sm:pb-10 flex flex-col justify-between gap-10 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start my-auto">
            <nav className="lg:col-span-8 flex flex-col">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleNavigate(item.href)}
                  className="group flex items-baseline justify-between gap-4 py-3.5 border-b border-[#2A2A2D] text-left hover:border-[#C4B5FD] transition-colors cursor-pointer"
                >
                  <div className="flex items-baseline gap-5">
                    <span className="font-mono text-xs text-neutral-500 group-hover:text-[#C4B5FD] transition-colors tabular-nums">
                      {item.num}
                    </span>
                    <span
                      className="font-display text-2xl sm:text-4xl font-medium uppercase tracking-[-0.03em] text-[#F5F5F3] group-hover:translate-x-2 transition-transform duration-200"
                      style={{ fontVariationSettings: '"wdth" 88' }}
                    >
                      {item.label}
                    </span>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-neutral-600 group-hover:text-[#C4B5FD] transition-colors shrink-0" />
                </button>
              ))}
            </nav>

            <div className="lg:col-span-4 space-y-6 sm:space-y-8 pb-2 lg:pb-0 lg:pt-4">
              <div>
                <p className="font-mono text-xs text-neutral-500 mb-2">Contacto directo</p>
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(PROFILE.email)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-base text-[#F5F5F3] hover:text-[#C4B5FD] transition-colors break-all"
                >
                  {PROFILE.email}
                </a>
                <a
                  href="tel:+573114574927"
                  className="mt-1 inline-block text-sm text-neutral-400 hover:text-[#C4B5FD] transition-colors tabular-nums"
                >
                  {PROFILE.phonePrimary}
                </a>
              </div>

              <div>
                <p className="font-mono text-xs text-neutral-500 mb-2">Ubicación</p>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  {PROFILE.availability}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    downloadCvPdf();
                    setMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C4B5FD] text-[#141414] text-sm font-medium hover:bg-[#DDD6FE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Descargar CV
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 sm:mt-0 pt-6 border-t border-[#2A2A2D] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 text-xs font-mono text-neutral-500">
            <span className="leading-relaxed">
              {PROFILE.name} — {PROFILE.role}
            </span>
            <div className="flex items-center gap-6 shrink-0">
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                LinkedIn ↗
              </a>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                GitHub ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
