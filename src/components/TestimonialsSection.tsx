import { useRef, useState } from 'react';
import { Quote, ShieldCheck, Star } from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import type { ThemeTokens } from '../utils/themeEngine';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';

interface TestimonialsSectionProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
}

function getInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'PT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function TestimonialsSection({ config, tokens }: TestimonialsSectionProps) {
  const { contact, testimonials, testimonialsSection, language } = config;
  const isEn = language === 'en';

  const [reviewIndex, setReviewIndex] = useState(0);
  const reviewsCarouselRef = useRef<HTMLDivElement | null>(null);
  const {
    ref: headerRef,
    isVisible: headerVisible,
    reducedMotion,
  } = useRevealOnScroll<HTMLDivElement>();

  const items =
    testimonialsSection?.items && testimonialsSection.items.length > 0
      ? testimonialsSection.items
      : testimonialsSection?.testimonials && testimonialsSection.testimonials.length > 0
        ? testimonialsSection.testimonials
        : testimonials || [];

  if (!items || items.length === 0) {
    return null;
  }

  const avgRating = (
    items.reduce((acc, item) => acc + (item.note ?? item.rating ?? 5), 0) / items.length
  ).toFixed(1);

  const kickerText =
    testimonialsSection?.kicker?.trim() ||
    (isEn ? 'Patient Reviews' : 'Avis Patients & Familles');
  const titleText =
    testimonialsSection?.title?.trim() ||
    `La confiance des patients à ${contact.neighborhood}`;
  const subtitleText = testimonialsSection?.subtitle?.trim();
  const showRatingSummary = testimonialsSection?.showRatingSummary !== false;

  const handleReviewsScroll = () => {
    const container = reviewsCarouselRef.current;
    if (!container || items.length === 0) return;
    const firstChild = container.firstElementChild as HTMLElement | null;
    if (!firstChild) return;
    const stride = firstChild.offsetWidth + 16;
    if (stride <= 0) return;
    const nextIdx = Math.min(
      items.length - 1,
      Math.max(0, Math.round(container.scrollLeft / stride))
    );
    setReviewIndex(nextIdx);
  };

  const scrollToReview = (idx: number) => {
    const slide = reviewsCarouselRef.current?.children[idx] as HTMLElement | undefined;
    if (!slide) return;
    slide.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'start',
    });
    setReviewIndex(idx);
  };

  const gridCols = items.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3';

  return (
    <section
      id="temoignages"
      className="scroll-mt-24 w-full relative overflow-hidden py-10 sm:py-14 lg:py-24 text-white"
      style={{
        background:
          'linear-gradient(155deg, #0A4223 0%, #0F3D24 55%, #072616 100%)',
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none bg-hero-dots opacity-40"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-10 space-y-8">
        <div
          ref={headerRef}
          className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 ${
            !reducedMotion ? `reveal-item ${headerVisible ? 'is-revealed' : ''}` : ''
          }`}
        >
          <div className="space-y-2 max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-[#DC2626]" aria-hidden="true" />
              <span>{kickerText}</span>
            </p>
            <h2
              className={`font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white text-balance ${tokens.headingTracking}`}
            >
              {titleText}
            </h2>
            {subtitleText && (
              <p className="text-sm sm:text-base leading-relaxed text-emerald-100/85">
                {subtitleText}
              </p>
            )}
          </div>

          {showRatingSummary && (
            <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-white shrink-0">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/12 border border-white/25 font-bold tabular-nums">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                <span>{avgRating} / 5</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-100">
                <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-300" aria-hidden="true" />
                <span>
                  {items.length} avis vérifiés · {contact.city}
                </span>
              </span>
            </div>
          )}
        </div>

        {/* Wide 3-Column Desktop Grid / Mobile Snap Scroll */}
        <div
          ref={reviewsCarouselRef}
          onScroll={handleReviewsScroll}
          className={`flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-4 pb-2 -mx-6 px-6 md:mx-0 md:px-0 md:pb-0 md:grid ${gridCols} md:gap-6 lg:gap-8 md:overflow-visible`}
        >
          {items.map((item, idx) => {
            const clientName =
              item.client?.trim() || item.nom?.trim() || item.name?.trim() || 'Patient vérifié';
            const ratingNum = Math.max(1, Math.min(5, Math.round(Number(item.note ?? item.rating ?? 5))));
            const commentText =
              item.commentaire?.trim() || item.comment?.trim() || item.quote?.trim() || item.avis?.trim() || '';
            const contextText = item.roleOrContext?.trim() || item.fonction?.trim() || '';
            const locationText = item.neighborhood?.trim() || item.quartier?.trim() || '';
            const contextSubtitle = [contextText, locationText].filter(Boolean).join(' · ');

            return (
              <article
                key={`${clientName}-${idx}`}
                className="shrink-0 w-[85vw] sm:w-[60vw] md:w-auto snap-start flex flex-col justify-between p-6 lg:p-7 rounded-2xl bg-white/[0.08] border border-white/20 backdrop-blur-md shadow-lg hover:bg-white/[0.12] transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-1"
                      aria-label={`Note ${ratingNum} sur 5`}
                    >
                      {Array.from({ length: ratingNum }).map((_, starIdx) => (
                        <Star
                          key={starIdx}
                          className="w-4 h-4 fill-amber-400 text-amber-400"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <Quote className="w-5 h-5 text-emerald-300/60 shrink-0" aria-hidden="true" />
                  </div>

                  <p className="text-sm sm:text-base leading-relaxed text-white/95">
                    « {commentText} »
                  </p>
                </div>

                <div className="pt-4 mt-6 border-t border-white/15 flex items-center gap-3">
                  <span
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full shrink-0 text-xs font-bold border border-emerald-300/40 bg-emerald-950/60 text-emerald-200"
                    aria-hidden="true"
                  >
                    {getInitials(clientName)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{clientName}</p>
                    <p className="text-xs text-emerald-100/80 truncate">
                      {contextSubtitle || contact.city}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {items.length > 1 && (
          <div
            className="md:hidden flex items-center justify-center gap-2 pt-1"
            role="tablist"
            aria-label="Navigation avis patients"
          >
            {items.map((item, idx) => {
              const active = reviewIndex === idx;
              return (
                <button
                  key={`${item.name || idx}-dot`}
                  type="button"
                  onClick={() => scrollToReview(idx)}
                  aria-label={`Aller à l’avis ${idx + 1}`}
                  aria-current={active ? 'true' : undefined}
                  className={`h-2.5 rounded-full transition-all duration-200 ${
                    active ? 'w-7 bg-white' : 'w-2.5 bg-white/35'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
