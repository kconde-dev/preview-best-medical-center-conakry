import { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import type { ThemeTokens } from '../utils/themeEngine';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';

interface FaqSectionProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
}

export function FaqSection({ config, tokens }: FaqSectionProps) {
  const { faqs, brand, contact, language } = config;
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { ref: introRef, isVisible: introVisible } = useRevealOnScroll<HTMLDivElement>();
  const { ref: faqCardRef, isVisible: faqVisible, reducedMotion } = useRevealOnScroll<HTMLDivElement>();
  const isEn = language === 'en';

  if (!faqs || faqs.length === 0) {
    return null;
  }

  return (
    <section
      id="faq"
      className="scroll-mt-24 w-full bg-[#F7FAF8] dark:bg-zinc-950/60 py-10 sm:py-14 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Sticky 4-Col Intro Column */}
        <div
          ref={introRef}
          className={`lg:col-span-4 lg:sticky lg:top-28 space-y-3 ${
            !reducedMotion ? `reveal-item ${introVisible ? 'is-revealed' : ''}` : ''
          }`}
        >
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#106B3A] dark:text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-[#DC2626]" aria-hidden="true" />
            <span>{isEn ? 'FAQ' : 'Questions fréquentes'}</span>
          </p>
          <h2
            className={`font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white text-balance ${tokens.headingTracking}`}
          >
            Informations pratiques avant votre visite
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-zinc-300">
            Horaires d’urgence 24h/24, accès depuis Ratoma et prise de rendez-vous avec {brand.shortName}.
          </p>
          <div className="pt-2">
            <a
              href={buildWhatsAppUrl(
                contact.whatsapp,
                `Bonjour ${brand.shortName}, j’ai une question pratique avant de passer à la polyclinique.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs sm:text-sm font-semibold text-[#0A4223] dark:text-emerald-300 hover:border-[#106B3A] shadow-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0 text-[#106B3A]" aria-hidden="true" />
              <span>Poser une autre question</span>
            </a>
          </div>
        </div>

        {/* 8-Col Interactive Accordion */}
        <div
          ref={faqCardRef}
          className={`lg:col-span-8 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 divide-y divide-slate-100 dark:divide-zinc-800 shadow-sm overflow-hidden ${
            !reducedMotion ? `reveal-item ${faqVisible ? 'is-revealed' : ''}` : ''
          }`}
        >
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.question}
                className={isOpen ? 'bg-emerald-50/40 dark:bg-emerald-950/20 transition-colors' : ''}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[56px] p-5 sm:p-6 flex items-center justify-between gap-4 text-left hover:bg-slate-50/80 dark:hover:bg-zinc-800/50 transition-colors"
                >
                  <span className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {faq.question}
                  </span>
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                      isOpen
                        ? 'bg-[#0A4223] border-[#0A4223] text-white'
                        : 'bg-slate-50 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200'
                    }`}
                    aria-hidden="true"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                  aria-hidden={!isOpen}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 sm:px-6 pb-5 sm:pb-6 space-y-3 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-zinc-300">
                      <p>{faq.answer}</p>
                      <a
                        href={buildWhatsAppUrl(
                          contact.whatsapp,
                          `Bonjour ${brand.shortName}, j’ai une question au sujet de : « ${faq.question} »`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isOpen ? 0 : -1}
                        className="inline-flex items-center gap-1.5 min-h-[44px] text-xs sm:text-sm font-semibold text-[#0A4223] dark:text-emerald-300 hover:underline"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0 text-[#106B3A]" aria-hidden="true" />
                        <span>Poser cette question sur WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
