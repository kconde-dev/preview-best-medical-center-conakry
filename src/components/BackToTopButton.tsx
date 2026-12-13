import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 520) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Retour en haut de page"
      className="hidden md:flex fixed bottom-[84px] right-6 z-40 items-center justify-center w-11 h-11 rounded-full bg-white dark:bg-zinc-900 text-[#0A4223] dark:text-emerald-300 border border-slate-200 dark:border-zinc-700 shadow-lg hover:border-[#106B3A] hover:-translate-y-0.5 active:scale-95 transition-all duration-150"
    >
      <ArrowUp className="w-5 h-5" aria-hidden="true" />
    </button>
  );
}
