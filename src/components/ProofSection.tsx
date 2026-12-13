import { Clock, ShieldCheck, Sparkles, Stethoscope } from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import type { ThemeTokens } from '../utils/themeEngine';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { AnimatedStatValue } from './AnimatedStatValue';
import { SmartImage } from './SmartImage';

interface ProofSectionProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
}

export function ProofSection({ config, tokens }: ProofSectionProps) {
  const {
    brand,
    contact,
    images,
    stats,
    language,
    palette,
    categoryId,
  } = config;
  const isEn = language === 'en';
  const isDark = palette.surfaceMode === 'dark';

  const { ref: aboutRef, isVisible: aboutVisible, reducedMotion } = useRevealOnScroll<HTMLDivElement>();

  const displayStats =
    stats && stats.length >= 2
      ? stats.slice(0, 2)
      : [
          { value: '24h/24', label: 'Urgences & Garde continue 7j/7' },
          { value: 'Depuis 2020', label: 'Polyclinique à Enco5 – Sangoyah' },
        ];

  const trustPillars = [
    {
      icon: Stethoscope,
      title: 'Équipe expérimentée',
      description: 'Médecins généralistes, chirurgiens, sages-femmes et infirmiers qualifiés à votre écoute.',
    },
    {
      icon: Sparkles,
      title: 'Plateau technique moderne',
      description: 'Imagerie médicale numérique, bloc opératoire et laboratoire d’analyses réunis sur place.',
    },
    {
      icon: ShieldCheck,
      title: 'Hygiène & sécurité strictes',
      description: 'Protocoles de stérilisation rigoureux, salles climatisées et accueil apaisant.',
    },
    {
      icon: Clock,
      title: 'Prise en charge rapide',
      description: 'Urgences médicales continues 24h/24 et confirmation rapide des rendez-vous via WhatsApp.',
    },
  ];

  return (
    <section id="atouts" className="scroll-mt-24 w-full bg-white dark:bg-zinc-950 py-10 sm:py-14 lg:py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div
          ref={aboutRef}
          className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center ${
            !reducedMotion ? `reveal-item ${aboutVisible ? 'is-revealed' : ''}` : ''
          }`}
        >
          {/* Left Column: Narrative & Key Proof Metrics */}
          <div className="lg:col-span-5 space-y-5">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#106B3A] dark:text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-[#DC2626]" aria-hidden="true" />
              <span>{isEn ? 'About & Standards' : 'À Propos · Engagements & Qualité'}</span>
            </p>

            <h2
              className={`font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white text-balance ${tokens.headingTracking}`}
            >
              Pourquoi faire confiance à {brand.shortName}
            </h2>

            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-zinc-300">
              Installée à {contact.neighborhood}, notre polyclinique réunit consultations, imagerie, chirurgie, maternité et laboratoire dans un seul établissement pour éviter aux familles de Conakry des déplacements multiples.
            </p>

            <div className="pt-4 border-t border-slate-200 dark:border-zinc-800 grid grid-cols-2 gap-6">
              {displayStats.map((stat) => (
                <div key={stat.label}>
                  <p
                    className="font-display text-2xl sm:text-3xl font-bold tabular-nums"
                    style={{ color: isDark ? '#34D399' : '#0A4223' }}
                  >
                    <AnimatedStatValue value={stat.value} />
                  </p>
                  <p className="text-xs sm:text-sm mt-1 leading-snug text-slate-600 dark:text-zinc-400">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Visual + 4 Structured Trust Pillars */}
          <div className="lg:col-span-7 space-y-5">
            {images?.secondaryUrl && (
              <div className="group overflow-hidden rounded-2xl border border-slate-200 dark:border-zinc-800 shadow-sm">
                <SmartImage
                  src={images.secondaryUrl}
                  alt={`Consultation médicale guinéenne à ${brand.name}, ${contact.neighborhood}`}
                  categoryId={categoryId}
                  neighborhood={contact.neighborhood}
                  aspectClass="aspect-[16/9]"
                  imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {trustPillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="rounded-2xl p-5 border border-slate-200 dark:border-zinc-800 bg-[#F7FAF8] dark:bg-zinc-900 shadow-sm hover:shadow-md transition-shadow flex items-start gap-3.5"
                  >
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-emerald-100 dark:bg-emerald-950 text-[#0A4223] dark:text-emerald-300"
                      aria-hidden="true"
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="space-y-1 min-w-0">
                      <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        {pillar.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
