import { useEffect, useState } from 'react';
import { BrandsResultsSection } from './components/BrandsResultsSection';
import { CareerSection } from './components/CareerSection';
import { ContactFooter } from './components/ContactFooter';
import { FloatingNav } from './components/FloatingNav';
import { HeroSection } from './components/HeroSection';
import { SiteFooter } from './components/SiteFooter';

export default function App() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    try {
      localStorage.removeItem('portfolio-theme');
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  return (
    <div className="min-h-screen bg-[#111112] text-[#141414]">
      <FloatingNav />

      <main className="relative z-10 bg-transparent">
        <HeroSection onNotify={setToastMessage} />
        <BrandsResultsSection />
        <CareerSection />
        <ContactFooter onNotify={setToastMessage} />
      </main>

      <SiteFooter onNotify={setToastMessage} />

      {/* Quiet non-blocking feedback toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-[#141414] text-[#F5F5F3] text-xs font-medium border border-white/15 shadow-2xl whitespace-nowrap max-w-[90vw] truncate"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
