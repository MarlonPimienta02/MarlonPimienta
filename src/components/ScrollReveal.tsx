import { useEffect, useRef, useState, type ReactNode } from 'react';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  scale?: number;
}

/**
 * Unified scroll-triggered reveal matching the Hero's velvety cubic-bezier choreography.
 * Uses IntersectionObserver so elements animate smoothly as the user scrolls down.
 */
export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  y = 26,
  scale = 0.99,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`will-change-[transform,opacity] ${className}`}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible
          ? 'translate3d(0, 0, 0) scale(1)'
          : `translate3d(0, ${y}px, 0) scale(${scale})`,
        transition: `opacity 760ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 860ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

interface ScrollHairlineProps {
  className?: string;
  colorClass?: string;
  delay?: number;
}

/**
 * Hairline rule that draws smoothly from left to right when scrolled into view.
 */
export function ScrollHairline({
  className = '',
  colorClass = 'bg-[#141414]/15',
  delay = 0,
}: ScrollHairlineProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -6% 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`h-px w-full origin-left will-change-transform ${colorClass} ${className}`}
      style={{
        transform: visible ? 'scaleX(1)' : 'scaleX(0)',
        transition: `transform 920ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
      }}
    />
  );
}

interface ScrollCountProps {
  value: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Animates numeric metric prefixes/values (e.g. "+250", "15+", "+35%", "2026")
 * smoothly upward once scrolled into view, leaving non-numeric labels untouched.
 */
export function ScrollCount({ value, className = '', style }: ScrollCountProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [display, setDisplay] = useState(value);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const match = value.match(/^([^0-9]*)(\d+(?:[.,]\d+)?)(.*)$/);
    if (!match || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }

    const [, prefix, numStr, suffix] = match;
    const targetNum = parseFloat(numStr.replace(',', '.'));
    const decimals = numStr.includes('.') || numStr.includes(',') ? 1 : 0;

    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !startedRef.current) {
            startedRef.current = true;
            const duration = 1100;
            const startTime = performance.now();

            const step = (now: number) => {
              const t = Math.min(1, (now - startTime) / duration);
              const eased = 1 - Math.pow(1 - t, 3);
              const current = targetNum * eased;
              const formatted = decimals > 0
                ? current.toFixed(decimals)
                : Math.round(current).toString();
              setDisplay(`${prefix}${formatted}${suffix}`);
              if (t < 1) {
                rafId = requestAnimationFrame(step);
              } else {
                setDisplay(value);
              }
            };

            rafId = requestAnimationFrame(step);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [value]);

  return (
    <p ref={ref} className={className} style={style}>
      {display}
    </p>
  );
}

interface ScrollParallaxProps {
  children: ReactNode;
  className?: string;
  offsetY?: number;
  scaleRange?: [number, number];
}

/**
 * Continuous rAF scroll-scrubbed subtle parallax/scale matching the Hero stage feel.
 */
export function ScrollParallax({
  children,
  className = '',
  offsetY = 40,
  scaleRange = [1, 1],
}: ScrollParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let current = 0.5;
    let target = 0.5;
    let rafId = 0;
    let running = false;

    const readProgress = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // 0 when entering bottom of viewport -> 1 when leaving top
      return Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
    };

    const apply = (p: number) => {
      const y = (0.5 - p) * 2 * offsetY;
      const s = scaleRange[0] + (scaleRange[1] - scaleRange[0]) * p;
      el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
    };

    const tick = () => {
      const diff = target - current;
      current += diff * 0.09;
      if (Math.abs(diff) < 0.0006) {
        current = target;
        apply(current);
        running = false;
        return;
      }
      apply(current);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = readProgress();
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    current = readProgress();
    target = current;
    apply(current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [offsetY, scaleRange[0], scaleRange[1]]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
