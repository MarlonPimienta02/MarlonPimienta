import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { ScrollParallax, ScrollReveal } from './ScrollReveal';

interface ContactFooterProps {
  onNotify: (message: string) => void;
}

const PHONE_E164 = '+573114574927';
const WHATSAPP_BASE = 'https://wa.me/573114574927';
const DEFAULT_WHATSAPP_URL = `${WHATSAPP_BASE}?text=Hola%20Marlon,%20vi%20tu%20portafolio%20y%20quiero%20hablar%20sobre%20trabajar%20juntos.`;
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${PROFILE.email}`;

type SubmitStatus = 'idle' | 'sending' | 'sent' | 'activation' | 'error';

export function ContactFooter({ onNotify }: ContactFooterProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [cardVisible, setCardVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCardVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setCardVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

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

  const buildWhatsAppHref = () => {
    const hasDetails = name.trim() || email.trim() || message.trim();
    if (!hasDetails) {
      return DEFAULT_WHATSAPP_URL;
    }
    const parts: string[] = [
      name.trim()
        ? `Hola Marlon, soy ${name.trim()}. Vi tu portafolio y me gustaría hablar para trabajar en un proyecto o equipo.`
        : 'Hola Marlon, vi tu portafolio y me gustaría hablar para trabajar en un proyecto o equipo.',
    ];
    if (email.trim()) parts.push(`Correo: ${email.trim()}`);
    if (message.trim()) parts.push(`Mensaje: ${message.trim()}`);
    return `${WHATSAPP_BASE}?text=${encodeURIComponent(parts.join('\n'))}`;
  };

  const buildEmailContent = () => {
    const hasDetails = name.trim() || email.trim() || message.trim();
    const subject = name.trim()
      ? `Contacto desde tu portafolio — ${name.trim()}`
      : 'Contacto desde tu portafolio';
    const body = hasDetails
      ? [
          name.trim() ? `Hola Marlon, soy ${name.trim()}.` : 'Hola Marlon,',
          '',
          message.trim() ||
            'Vi tu portafolio y me gustaría hablar sobre una oportunidad para trabajar juntos en un proyecto o empresa.',
          ...(email.trim() ? ['', `Correo de respuesta: ${email.trim()}`] : []),
        ].join('\n')
      : '';
    return { subject, body };
  };

  const buildGmailHref = () => {
    const { subject, body } = buildEmailContent();
    const params = new URLSearchParams({
      view: 'cm',
      fs: '1',
      to: PROFILE.email,
      su: subject,
    });
    if (body) params.set('body', body);
    return `https://mail.google.com/mail/?${params.toString()}`;
  };

  const buildMailtoHref = () => {
    const { subject, body } = buildEmailContent();
    const query = body
      ? `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      : `subject=${encodeURIComponent(subject)}`;
    return `mailto:${PROFILE.email}?${query}`;
  };

  const handleSendEmail = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus('error');
      setFeedback('Escribe un correo electrónico válido para poder responderte.');
      emailInputRef.current?.focus();
      return;
    }

    if (!trimmedMessage) {
      setStatus('error');
      setFeedback('Escribe un mensaje breve antes de enviar el correo.');
      messageInputRef.current?.focus();
      return;
    }

    setStatus('sending');
    setFeedback(null);

    try {
      const response = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: trimmedName || 'Visitante del portafolio',
          email: trimmedEmail,
          _replyto: trimmedEmail,
          _subject: trimmedName
            ? `Contacto desde tu portafolio — ${trimmedName}`
            : 'Contacto desde tu portafolio',
          _template: 'table',
          _captcha: 'false',
          message: trimmedMessage,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean | string;
        message?: string;
      } | null;

      const isSuccess =
        response.ok && (data?.success === true || data?.success === 'true');

      if (isSuccess) {
        setStatus('sent');
        setName('');
        setEmail('');
        setMessage('');
        onNotify('Envío exitoso. Tu correo fue enviado.');
        return;
      }

      if (data?.message && /activat/i.test(data.message)) {
        setStatus('activation');
        setFeedback(
          `Primera activación requerida: revisa la bandeja (o spam) de ${PROFILE.email} y haz clic una sola vez en el enlace de activación que acabamos de enviar. Luego todos los mensajes llegarán directo.`
        );
        return;
      }

      setStatus('error');
      setFeedback(
        'No se pudo enviar el correo en este momento. Intenta de nuevo o escríbeme por WhatsApp.'
      );
    } catch {
      setStatus('error');
      setFeedback(
        'No se pudo conectar para enviar el correo. Verifica tu conexión o escríbeme por WhatsApp.'
      );
    }
  };

  return (
    <section
      id="contacto"
      className="relative bg-[#F2F2F0] text-[#141414] border-t border-[#141414]/10 rounded-b-[28px] sm:rounded-b-[42px] md:rounded-b-[52px] shadow-[0_32px_90px_rgba(0,0,0,0.6)] overflow-hidden transition-colors duration-300"
    >
      <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-28 sm:pt-36 md:pt-44 pb-20 sm:pb-24 min-h-[100svh] flex flex-col justify-center">
        {/* Centerpiece: Giant CONTÁCTAME headline with frosted glass card overlapping lower half */}
        <div className="relative flex flex-col items-center justify-center my-auto w-full">
          <ScrollParallax offsetY={34} scaleRange={[0.96, 1.03]} className="w-full">
            <h2
              className="font-display font-medium uppercase text-[#141414] tracking-[-0.045em] leading-[0.82] text-[clamp(2.85rem,11.6vw,10.8rem)] select-none whitespace-nowrap text-center w-full pointer-events-none transition-colors duration-300"
              style={{ fontVariationSettings: '"wdth" 88' }}
            >
              Contáctame
            </h2>
          </ScrollParallax>

          {/* Frosted Glass Contact Card — animate directly on the card so backdrop-blur blurs CONTÁCTAME cleanly */}
          <div
            ref={cardRef}
            className="relative z-10 w-full max-w-[680px] -mt-[4.2vw] sm:-mt-[4.8vw] lg:-mt-[4.2rem] rounded-[24px] bg-white/70 backdrop-blur-[22px] border border-white/85 shadow-[0_26px_70px_-24px_rgba(20,20,20,0.14)] p-6 sm:p-8 md:p-9 transition-colors duration-300"
            style={{
              opacity: cardVisible ? 1 : 0,
              transform: cardVisible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 30px, 0)',
              transition:
                'opacity 780ms cubic-bezier(0.22, 1, 0.36, 1) 80ms, transform 880ms cubic-bezier(0.22, 1, 0.36, 1) 80ms',
            }}
          >
            {status === 'sent' ? (
              <div
                role="status"
                aria-live="polite"
                className="py-6 sm:py-8 text-center flex flex-col items-center gap-4"
              >
                <div className="w-12 h-12 rounded-full bg-[#7C3AED]/12 text-[#7C3AED] flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1.5 max-w-md">
                  <h3 className="text-[24px] font-medium tracking-[-0.025em] text-[#141414]">
                    Envío exitoso
                  </h3>
                  <p className="text-[14px] leading-relaxed text-[#4A4A50]">
                    Tu mensaje fue enviado correctamente a{' '}
                    <span className="text-[#141414] font-medium">{PROFILE.email}</span>.
                    Te responderé lo antes posible.
                  </p>
                </div>
                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setStatus('idle');
                      setFeedback(null);
                    }}
                    className="h-11 px-6 rounded-full bg-[#141414] text-[#F5F5F3] text-[13px] font-medium hover:bg-[#7C3AED] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Enviar otro mensaje
                  </button>
                  <a
                    href={DEFAULT_WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 px-6 rounded-full bg-white/90 border border-[#141414]/15 text-[#141414] text-[13px] font-medium hover:border-[#7C3AED] hover:text-[#7C3AED] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Escribir por WhatsApp</span>
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSendEmail} noValidate className="space-y-4 sm:space-y-5">
                <div className="space-y-1.5">
                  <h3 className="text-[22px] sm:text-[24px] font-medium tracking-[-0.025em] text-[#141414]">
                    Trabajemos juntos
                  </h3>
                  <p className="text-[14px] leading-relaxed text-[#4A4A50] max-w-[56ch]">
                    ¿Tienes un proyecto en mente o buscas un Ingeniero Multimedia para tu empresa o equipo? Escríbeme por WhatsApp, llámame al{' '}
                    <a
                      href={`tel:${PHONE_E164}`}
                      className="text-[#141414] font-medium underline underline-offset-2 decoration-[#141414]/25 hover:text-[#7C3AED] hover:decoration-[#7C3AED] transition-colors whitespace-nowrap"
                    >
                      {PROFILE.phonePrimary}
                    </a>{' '}
                    o envíame un correo directo aquí mismo.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Nombre */}
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#4A4A50] mb-1.5"
                    >
                      Nombre
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (status === 'error') {
                          setStatus('idle');
                          setFeedback(null);
                        }
                      }}
                      placeholder="Tu nombre"
                      className="w-full h-11 px-3.5 rounded-[10px] bg-white/95 border border-[#141414]/12 text-[#141414] text-sm placeholder:font-mono placeholder:text-[11px] placeholder:uppercase placeholder:tracking-[0.05em] placeholder:text-[#A1A1A6] focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Correo */}
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#4A4A50] mb-1.5"
                    >
                      Tu correo
                    </label>
                    <input
                      ref={emailInputRef}
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (status === 'error') {
                          setStatus('idle');
                          setFeedback(null);
                        }
                      }}
                      placeholder="tu@empresa.com"
                      className="w-full h-11 px-3.5 rounded-[10px] bg-white/95 border border-[#141414]/12 text-[#141414] text-sm placeholder:font-mono placeholder:text-[11px] placeholder:uppercase placeholder:tracking-[0.05em] placeholder:text-[#A1A1A6] focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Mensaje */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#4A4A50] mb-1.5"
                  >
                    Mensaje
                  </label>
                  <textarea
                    ref={messageInputRef}
                    id="contact-message"
                    name="message"
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (status === 'error') {
                        setStatus('idle');
                        setFeedback(null);
                      }
                    }}
                    placeholder="Cuéntame sobre el proyecto o la oportunidad para tu empresa"
                    className="w-full px-3.5 py-3 rounded-[10px] bg-white/95 border border-[#141414]/12 text-[#141414] text-sm placeholder:font-mono placeholder:text-[11px] placeholder:uppercase placeholder:tracking-[0.05em] placeholder:text-[#A1A1A6] focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none transition-colors resize-none"
                  />
                </div>

                {feedback && (
                  <p
                    role={status === 'error' ? 'alert' : 'status'}
                    aria-live="polite"
                    className={`rounded-[10px] px-3.5 py-2.5 text-[12.5px] leading-relaxed border ${
                      status === 'activation'
                        ? 'bg-[#7C3AED]/8 border-[#7C3AED]/25 text-[#4C1D95]'
                        : 'bg-[#141414]/5 border-[#141414]/15 text-[#141414]'
                    }`}
                  >
                    {feedback}
                  </p>
                )}

                <div className="pt-1 space-y-3">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
                    <button
                      type="submit"
                      disabled={status === 'sending'}
                      className="group w-full sm:w-auto sm:flex-1 h-12 shrink-0 rounded-full bg-[#141414] text-[#F5F5F3] text-[13.5px] font-medium hover:bg-[#7C3AED] disabled:opacity-60 disabled:cursor-wait transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      {status === 'sending' ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Enviando...</span>
                        </>
                      ) : (
                        <>
                          <Mail className="w-4 h-4" />
                          <span>Enviar correo</span>
                        </>
                      )}
                    </button>

                    <a
                      href={buildWhatsAppHref()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group w-full sm:w-auto h-12 px-6 shrink-0 rounded-full bg-white/90 border border-[#141414]/15 text-[#141414] text-[13.5px] font-medium hover:border-[#7C3AED] hover:text-[#7C3AED] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>

                  <p className="font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.04em] sm:tracking-[0.06em] text-[#7A7A80] leading-[1.6]">
                    Tu correo se envía directamente a {PROFILE.email} sin salir de esta página. Más información en la{' '}
                    <button
                      type="button"
                      onClick={() => setPrivacyOpen(true)}
                      className="underline underline-offset-2 text-[#4A4A50] hover:text-[#7C3AED] transition-colors cursor-pointer"
                    >
                      política de privacidad
                    </button>
                    .
                  </p>
                </div>
              </form>
            )}
          </div>

          {/* Structured contact channels grid beneath the card */}
          <ScrollReveal delay={180} y={18} className="w-full max-w-[680px]">
            <div className="mt-8 pt-6 border-t border-[#141414]/12 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-left font-mono text-[11px] text-[#4A4A50]">
              <div className="flex items-start gap-2 min-w-0">
                <MessageCircle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#7C3AED]" />
                <div className="min-w-0">
                  <span className="block text-[9.5px] uppercase tracking-[0.12em] text-[#7A7A76]">
                    WhatsApp y llamadas
                  </span>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <a
                      href={DEFAULT_WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#141414] hover:text-[#7C3AED] transition-colors tabular-nums"
                    >
                      {PROFILE.phonePrimary}
                    </a>
                    <a
                      href={`tel:${PHONE_E164}`}
                      className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.08em] text-[#7C3AED] hover:underline underline-offset-2"
                    >
                      <Phone className="w-3 h-3" />
                      <span>Llamar</span>
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2 min-w-0">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copiar correo electrónico"
                  className="mt-0.5 shrink-0 hover:text-[#7C3AED] transition-colors cursor-pointer"
                >
                  {copiedEmail ? (
                    <Check className="w-3.5 h-3.5 text-[#7C3AED]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
                <div className="min-w-0">
                  <span className="block text-[9.5px] uppercase tracking-[0.12em] text-[#7A7A76]">
                    Correo
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="text-left text-[#141414] hover:text-[#7C3AED] transition-colors break-all cursor-pointer"
                  >
                    {PROFILE.email}
                  </button>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] uppercase tracking-[0.08em]">
                    <a
                      href={buildGmailHref()}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onNotify(`Abriendo Gmail para escribir a ${PROFILE.email}.`)}
                      className="text-[#7C3AED] hover:underline underline-offset-2"
                    >
                      Gmail
                    </a>
                    <a
                      href={buildMailtoHref()}
                      className="text-[#7A7A76] hover:text-[#7C3AED] hover:underline underline-offset-2"
                    >
                      App de correo
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>

      {/* Simple Privacy Policy Dialog */}
      {privacyOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Política de privacidad"
            className="fixed inset-0 z-[110] flex items-center justify-center bg-[#141414]/45 backdrop-blur-sm px-5"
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
                Los datos que escribas se envían únicamente para hacer llegar tu mensaje a{' '}
                <span className="text-[#141414] font-medium">{PROFILE.email}</span> (a través del servicio seguro de envío de formularios) o para abrir tu conversación por WhatsApp al{' '}
                <span className="text-[#141414] font-medium">{PROFILE.phonePrimary}</span>. No se almacenan bases de datos de visitantes ni se comparten con terceros para fines comerciales.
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
    </section>
  );
}
