import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import type { ThemeTokens } from '../utils/themeEngine';
import { SectionSkeleton } from './SectionSkeleton';
import { SmartImage } from './SmartImage';

interface GallerySectionProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
  isLoading?: boolean;
}

export function GallerySection({
  config,
  tokens,
  isLoading = false,
}: GallerySectionProps) {
  const { images, brand, contact, language, palette, categoryId } = config;
  const galleryItems = images?.gallery ?? [];
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const { ref: headerRef, isVisible: headerVisible, reducedMotion } =
    useRevealOnScroll<HTMLDivElement>();

  const isEn = language === 'en';
  const isDark = palette.surfaceMode === 'dark';

  // Body scroll lock & keyboard navigation for Lightbox
  useEffect(() => {
    if (activeIndex === null || galleryItems.length === 0) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev + 1) % galleryItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev - 1 + galleryItems.length) % galleryItems.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, galleryItems.length]);

  if (galleryItems.length === 0) {
    return null;
  }

  if (isLoading) {
    return (
      <SectionSkeleton
        variant="gallery"
        tokens={tokens}
        isDark={isDark}
        cardCount={galleryItems.length}
      />
    );
  }

  const activeItem = activeIndex !== null ? galleryItems[activeIndex] : null;

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === null ? 0 : (prev - 1 + galleryItems.length) % galleryItems.length
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === null ? 0 : (prev + 1) % galleryItems.length
    );
  };

  const handleCarouselScroll = () => {
    const container = carouselRef.current;
    if (!container || galleryItems.length === 0) return;
    const firstChild = container.firstElementChild as HTMLElement | null;
    if (!firstChild) return;
    const stride = firstChild.offsetWidth + 16;
    if (stride <= 0) return;
    const nextIdx = Math.min(
      galleryItems.length - 1,
      Math.max(0, Math.round(container.scrollLeft / stride))
    );
    setCarouselIndex(nextIdx);
  };

  const scrollToSlide = (idx: number) => {
    const slide = carouselRef.current?.children[idx] as HTMLElement | undefined;
    if (!slide) return;
    slide.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'start',
    });
    setCarouselIndex(idx);
  };

  return (
    <section
      id="galerie"
      className="scroll-mt-24 w-full bg-white dark:bg-zinc-950 py-10 sm:py-14 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-8">
        <div
          ref={headerRef}
          className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 ${
            !reducedMotion ? `reveal-item ${headerVisible ? 'is-revealed' : ''}` : ''
          }`}
        >
          <div className="space-y-2 max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#106B3A] dark:text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-[#DC2626]" aria-hidden="true" />
              <span>{isEn ? 'Inside Our Clinic' : 'En Images · Équipements & Cadre'}</span>
            </p>
            <h2
              className={`font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white text-balance ${tokens.headingTracking}`}
            >
              Découvrez {brand.shortName} sur le terrain
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
            {contact.neighborhood} · Touchez une photo pour l’agrandir
          </p>
        </div>

        {/* 4-Column Desktop Grid / Mobile Horizontal Snap Carousel */}
        <div
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-4 pb-2 -mx-6 px-6 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-6 sm:overflow-visible"
        >
          {galleryItems.map((item, idx) => (
            <figure
              key={`${item.tag}-${idx}`}
              className="group shrink-0 w-[82vw] sm:w-auto snap-start flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Agrandir la photo ${idx + 1} : ${item.tag}`}
                className="relative w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-700"
              >
                <SmartImage
                  src={item.url}
                  alt={item.caption}
                  categoryId={categoryId}
                  neighborhood={contact.neighborhood}
                  aspectClass="aspect-[4/3]"
                  imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <span className="absolute top-3 right-3 inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-full bg-zinc-950/70 text-white backdrop-blur-md border border-white/25 group-hover:bg-[#0A4223] transition-colors shadow-xs">
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>

              <figcaption className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                  {item.caption}
                </p>
                <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#0A4223] dark:text-emerald-300">
                    {item.tag}
                  </span>
                  <span className="tabular-nums text-slate-500 dark:text-zinc-400">
                    0{idx + 1} / 0{galleryItems.length}
                  </span>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>

        {galleryItems.length > 1 && (
          <div
            className="sm:hidden flex items-center justify-center gap-2 pt-1"
            role="tablist"
            aria-label="Navigation galerie"
          >
            {galleryItems.map((item, idx) => {
              const active = carouselIndex === idx;
              return (
                <button
                  key={`${item.tag}-dot-${idx}`}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`Aller à la photo ${idx + 1}`}
                  aria-current={active ? 'true' : undefined}
                  className={`h-2.5 rounded-full transition-all duration-200 ${
                    active ? 'w-7 bg-[#0A4223]' : 'w-2.5 bg-slate-300'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Full-Screen Accessible Lightbox Modal */}
      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/92 backdrop-blur-md p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Visionneuse photo"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="animate-state-swap relative w-full max-w-4xl bg-zinc-900 border border-white/15 rounded-2xl overflow-hidden shadow-2xl text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-6 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm min-w-0">
                <span className="font-bold text-emerald-300 truncate">
                  {activeItem.tag}
                </span>
                <span aria-hidden="true" className="opacity-40">
                  ·
                </span>
                <span className="tabular-nums text-zinc-300 shrink-0">
                  0{activeIndex + 1} / 0{galleryItems.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Fermer la visionneuse"
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              key={activeIndex}
              className="relative bg-black animate-state-swap touch-pan-y select-none"
              onTouchStart={(e) => {
                touchStartXRef.current = e.changedTouches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                const startX = touchStartXRef.current;
                const endX = e.changedTouches[0]?.clientX;
                touchStartXRef.current = null;
                if (startX === null || endX === undefined) return;
                const deltaX = endX - startX;
                if (Math.abs(deltaX) < 42) return;
                if (deltaX < 0) handleNext();
                else handlePrev();
              }}
            >
              <SmartImage
                src={activeItem.url}
                alt={activeItem.caption}
                categoryId={categoryId}
                neighborhood={contact.neighborhood}
                aspectClass="aspect-[16/10]"
                priority
              />
            </div>

            <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                {activeItem.caption}
              </p>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Photo précédente"
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 text-xs font-semibold gap-1 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Précédent</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Photo suivante"
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 text-xs font-semibold gap-1 transition-colors"
                >
                  <span className="hidden sm:inline">Suivant</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
