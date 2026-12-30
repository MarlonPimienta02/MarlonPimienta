import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Github, Linkedin, Mail, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface SiteFooterProps {
  onNotify: (message: string) => void;
}

const FOOTER_LINKS = [
  { label: 'Proyectos', href: '#proyectos' },
  { label: 'Resultados', href: '#resultados' },
  { label: 'Experiencia', href: '#experiencia' },
  { label: 'Contacto', href: '#contacto' },
];

export function SiteFooter({ onNotify }: SiteFooterProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  useEffect(() => {
    if (!privacyOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPrivacyOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [privacyOpen]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      onNotify('Correo copiado al portapapeles.');
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      onNotify(PROFILE.email);
    }
  };

  const scrollToSection = (href: string) => {
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <footer className="sticky bottom-0 z-0 bg-[#111112] text-[#F5F5F3] min-h-[82svh] sm:min-h-[86svh] flex flex-col justify-between overflow-hidden px-6 sm:px-10 md:px-14 lg:px-16 pt-20 sm:pt-24 pb-8 transition-colors duration-300">
        {/* Subtle violet ambient bottom glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/2 -translate-x-1/2 w-[900px] h-[280px] rounded-full bg-[#A855F7]/14 blur-3xl"
        />

        {/* Top Row: Tagline + Social/Email Pills */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <p className="font-display font-medium tracking-[-0.035em] leading-[1.12] text-[#F5F5F3] text-[clamp(1.35rem,2.35vw,1.95rem)] max-w-2xl">
            ¿Tienes un proyecto que merece ser contado?
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-white/20 bg-white/[0.02] text-[13px] font-medium text-[#F5F5F3] hover:border-[#C4B5FD] hover:text-[#C4B5FD] transition-colors whitespace-nowrap shrink-0"
            >
              <Linkedin className="w-3.5 h-3.5" />
              <span>LinkedIn</span>
            </a>

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-white/20 bg-white/[0.02] text-[13px] font-medium text-[#F5F5F3] hover:border-[#C4B5FD] hover:text-[#C4B5FD] transition-colors whitespace-nowrap shrink-0"
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-white/20 bg-white/[0.02] text-[13px] font-medium text-[#F5F5F3] hover:border-[#C4B5FD] hover:text-[#C4B5FD] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedEmail ? (
                <Check className="w-3.5 h-3.5 text-[#C4B5FD]" />
              ) : (
                <Mail className="w-3.5 h-3.5" />
              )}
              <span>{PROFILE.email}</span>
            </button>
          </div>
        </div>

        {/* Centerpiece: Bold optically balanced Ing Marlon / Pimienta wordmark with true circular violet dot */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto flex items-center justify-center my-8 sm:my-10">
          <p
            aria-label="Ing Marlon Pimienta"
            className="flex flex-col items-center font-display font-bold tracking-[-0.055em] leading-[0.86] text-[#F5F5F3] select-none whitespace-nowrap text-center"
            style={{ fontVariationSettings: '"wdth" 92' }}
          >
            <span className="block text-[clamp(2.4rem,10.1vw,8.6rem)]">
              Ing Marlon
            </span>
            <span className="inline-flex items-baseline text-[clamp(2.8rem,11.8vw,10.05rem)]">
              <span>Pimienta</span>
              <span
                aria-hidden="true"
                className="inline-block w-[0.19em] h-[0.19em] rounded-full bg-[#A855F7] ml-[0.04em] shrink-0"
              />
            </span>
          </p>
        </div>

        {/* Bottom Hairline Meta Bar */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto pt-5 border-t border-white/12 flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.06em] text-neutral-400">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>© 2026 Marlon Pimienta España — Ingeniero Multimedia · Bogotá, Colombia</span>
            <span>Hecho con ❤️ y Claude Code</span>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="hover:text-[#F5F5F3] transition-colors cursor-pointer uppercase"
            >
              Privacidad
            </button>
          </div>

          <nav aria-label="Navegación del pie de página" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {FOOTER_LINKS.map((link) => (
              <button
                key={link.href}
                type="button"
                onClick={() => scrollToSection(link.href)}
                className="hover:text-[#C4B5FD] transition-colors cursor-pointer uppercase whitespace-nowrap shrink-0"
              >
                {link.label}
              </button>
            ))}
          </nav>
        </div>
      </footer>

      {/* Privacy Policy Dialog */}
      {privacyOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Política de privacidad"
            className="fixed inset-0 z-[110] flex items-center justify-center bg-[#141414]/60 backdrop-blur-sm px-5"
            onClick={() => setPrivacyOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl bg-[#F2F2F0] border border-[#141414]/12 p-6 sm:p-7 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <h4 className="text-lg font-medium tracking-[-0.02em] text-[#141414]">
                  Política de privacidad
                </h4>
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(false)}
                  aria-label="Cerrar aviso de privacidad"
                  className="p-1.5 rounded-full text-[#525255] hover:bg-[#141414]/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#4A4A50] leading-relaxed">
                Los datos que ingreses en este sitio no se almacenan en servidores externos ni se comparten con terceros. Solo se utilizan para preparar tu consulta y enviarla directamente a{' '}
                <span className="text-[#141414] font-medium">{PROFILE.email}</span> con el fin de responderte.
              </p>
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                className="h-10 px-5 rounded-full bg-[#141414] text-[#F5F5F3] text-xs font-medium hover:bg-[#7C3AED] transition-colors cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
