import { useEffect, useState } from 'react';
import {
  Check,
  CheckCheck,
  Clock,
  Copy,
  MessageCircle,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import type { ThemeTokens } from '../utils/themeEngine';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { getServiceFilterTabs } from '../utils/themeEngine';
import { buildQuickRequestMessage, buildServiceInquiryUrl, buildWhatsAppUrl } from '../utils/whatsapp';
import { SectionSkeleton } from './SectionSkeleton';
import { SmartImage } from './SmartImage';

interface ServicesSectionProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
  selectedServices?: string[];
  onToggleService?: (title: string) => void;
  onClearServices?: () => void;
  isLoading?: boolean;
}

export function ServicesSection({
  config,
  tokens,
  selectedServices,
  onToggleService,
  onClearServices,
  isLoading = false,
}: ServicesSectionProps) {
  const { services, brand, contact, language, palette, categoryId } = config;
  const isEn = language === 'en';
  const isDark = palette.surfaceMode === 'dark';

  const filterTabs = getServiceFilterTabs(services, language);
  const [activeTab, setActiveTab] = useState<string>(filterTabs[0] ?? 'Tout voir');
  const [localSelectedServices, setLocalSelectedServices] = useState<string[]>([]);
  const [copiedQuickPreview, setCopiedQuickPreview] = useState(false);
  const { ref: headerRef, isVisible: headerVisible, reducedMotion } =
    useRevealOnScroll<HTMLDivElement>();

  const activeServiceTitles =
    selectedServices !== undefined ? selectedServices : localSelectedServices;

  const toggleServiceSelection = (title: string) => {
    if (onToggleService) {
      onToggleService(title);
    } else {
      setLocalSelectedServices((prev) =>
        prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
      );
    }
    setCopiedQuickPreview(false);
  };

  const clearAllSelections = () => {
    if (onClearServices) {
      onClearServices();
    } else {
      setLocalSelectedServices([]);
    }
    setCopiedQuickPreview(false);
  };

  const selectionSignature = activeServiceTitles.join('|');
  useEffect(() => {
    setCopiedQuickPreview(false);
  }, [selectionSignature]);

  const selectedServiceObjects = services.filter((item) =>
    activeServiceTitles.includes(item.title)
  );

  const quickPreviewMessage =
    selectedServiceObjects.length > 0
      ? buildQuickRequestMessage({
          brandName: brand.shortName,
          needType:
            selectedServiceObjects.length > 1
              ? `Demande groupée (${selectedServiceObjects.length} pôles)`
              : 'Rendez-vous / Renseignement',
          selectedItem: selectedServiceObjects
            .map((item) => `${item.title} (${item.priceOrNote})`)
            .join(' + '),
          neighborhood: contact.neighborhood,
          lang: language,
        })
      : '';

  const quickPreviewWaHref =
    selectedServiceObjects.length > 0
      ? buildWhatsAppUrl(contact.whatsapp, quickPreviewMessage)
      : '';

  const orientationWaHref = buildWhatsAppUrl(
    contact.whatsapp,
    `Bonjour ${brand.shortName}, j’ai besoin d’orientation médicale pour choisir le bon service à Enco5 – Sangoyah.`
  );

  const handleCopyQuickPreview = async () => {
    if (!quickPreviewMessage) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(quickPreviewMessage);
      } else {
        throw new Error('Clipboard unavailable');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = quickPreviewMessage;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedQuickPreview(true);
    window.setTimeout(() => setCopiedQuickPreview(false), 2000);
  };

  const visibleServices =
    !activeTab || activeTab === filterTabs[0]
      ? services
      : services.filter((item) => item.tag === activeTab);

  if (isLoading) {
    return (
      <SectionSkeleton
        variant="services"
        tokens={tokens}
        isDark={isDark}
        cardCount={services.length || 6}
      />
    );
  }

  return (
    <section
      id="services"
      className="scroll-mt-24 w-full bg-[#F7FAF8] dark:bg-zinc-950/60 py-10 sm:py-14 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-8">
        <div
          ref={headerRef}
          className={`flex flex-col lg:flex-row lg:items-end justify-between gap-4 ${
            !reducedMotion ? `reveal-item ${headerVisible ? 'is-revealed' : ''}` : ''
          }`}
        >
          <div className="space-y-2 max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#106B3A] dark:text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-[#DC2626]" aria-hidden="true" />
              <span>{isEn ? 'Medical Departments' : 'Nos Pôles de Soins'}</span>
            </p>
            <h2
              className={`font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white text-balance ${tokens.headingTracking}`}
            >
              Des soins médicaux complets à Enco5 – Sangoyah
            </h2>
          </div>
          <p className="text-sm sm:text-base max-w-md text-slate-600 dark:text-zinc-300 leading-relaxed">
            Filtrez par spécialité ou demandez un rendez-vous direct sur WhatsApp pour chaque service.
          </p>
        </div>

        {/* 5-Tab Horizontal Snap Specialty Filter Bar */}
        {filterTabs.length > 0 && (
          <div
            className="flex items-center gap-2.5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1 -mx-6 px-6 lg:mx-0 lg:px-0"
            role="group"
            aria-label="Filtrer les services par spécialité"
          >
            {filterTabs.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  aria-pressed={active}
                  className={`snap-start min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border transition-all duration-150 active:scale-[0.97] ${
                    active
                      ? 'bg-[#0A4223] text-white border-[#0A4223] shadow-sm'
                      : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-[#106B3A] hover:text-[#0A4223]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        )}

        {/* 3-Column Equal-Height Service Cards Grid */}
        <div
          key={`${categoryId}-${activeTab}`}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 animate-state-swap"
        >
          {visibleServices.map((service) => {
            const waHref = buildServiceInquiryUrl(
              contact.whatsapp,
              brand.shortName,
              service.title,
              language
            );
            const isSelected = activeServiceTitles.includes(service.title);

            return (
              <article
                key={`${categoryId}-${service.title}`}
                className={`group h-full flex flex-col overflow-hidden rounded-2xl border bg-white dark:bg-zinc-900 transition-all duration-200 ${
                  isSelected
                    ? 'border-[#106B3A] ring-2 ring-[#106B3A]/25 shadow-md'
                    : 'border-slate-200 dark:border-zinc-800 shadow-sm hover:shadow-md hover:border-emerald-300'
                }`}
              >
                {service.imageUrl && (
                  <div className="relative overflow-hidden bg-slate-100 dark:bg-zinc-800">
                    <SmartImage
                      src={service.imageUrl}
                      alt={`${service.title} à Best Medical Center, Conakry`}
                      categoryId={categoryId}
                      neighborhood={contact.neighborhood}
                      aspectClass="aspect-[16/10]"
                      imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 inline-flex items-center px-3 py-1 rounded-full bg-white/95 dark:bg-zinc-950/90 text-[#0A4223] dark:text-emerald-300 text-xs font-semibold shadow-xs border border-slate-200/80 dark:border-zinc-700">
                      {service.tag}
                    </span>

                    {service.availability && (
                      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-950/80 backdrop-blur-xs text-white text-[11px] font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                        <span>{service.availability}</span>
                      </span>
                    )}
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                        {service.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => toggleServiceSelection(service.title)}
                        aria-pressed={isSelected}
                        aria-label={
                          isSelected
                            ? `Retirer ${service.title} de ma demande`
                            : `Ajouter ${service.title} à ma demande`
                        }
                        className={`shrink-0 inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-3 rounded-full text-xs font-semibold border transition-colors ${
                          isSelected
                            ? 'bg-[#0A4223] text-white border-[#0A4223]'
                            : 'bg-emerald-50/70 dark:bg-zinc-800 text-[#0A4223] dark:text-emerald-300 border-emerald-200 dark:border-zinc-700 hover:bg-emerald-100'
                        }`}
                      >
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1">
                            <Check className="w-3 h-3" aria-hidden="true" />
                            <span>Ajouté</span>
                          </span>
                        ) : (
                          <span>+ Sélectionner</span>
                        )}
                      </button>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                      {service.description}
                    </p>

                    {service.features && service.features.length > 0 && (
                      <ul className="space-y-1.5 pt-1">
                        {service.features.slice(0, 3).map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-zinc-200 leading-snug"
                          >
                            <Check
                              className="w-4 h-4 shrink-0 mt-0.5 text-[#106B3A] dark:text-emerald-400"
                              aria-hidden="true"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-auto pt-5">
                    <div className="pt-4 border-t border-slate-100 dark:border-zinc-800 space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-zinc-300">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-[#0A4223] dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800">
                          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{service.priceOrNote}</span>
                        </span>
                      </div>

                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0A4223] hover:bg-[#106B3A] text-white text-sm font-semibold shadow-xs transition-all duration-150 active:scale-[0.98]"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Demander sur WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Bundled Multi-Service Selection Bar */}
        {selectedServiceObjects.length > 0 && (
          <div
            key={selectionSignature}
            role="region"
            aria-live="polite"
            aria-label="Aperçu demande WhatsApp"
            className="animate-state-swap rounded-2xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-md"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#0A4223] dark:text-emerald-300">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Demande groupée prête pour WhatsApp</span>
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-[#0A4223]">
                    {selectedServiceObjects.length} pôle{selectedServiceObjects.length > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {selectedServiceObjects.map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => toggleServiceSelection(item.title)}
                      className="inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-full text-xs font-medium border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 hover:border-emerald-500"
                    >
                      <span>{item.title}</span>
                      <X className="w-3 h-3 shrink-0 opacity-70" aria-hidden="true" />
                    </button>
                  ))}
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                  {quickPreviewMessage}
                </p>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Synchronisé avec le simulateur de rendez-vous ci-dessous.</span>
                </div>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyQuickPreview}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs sm:text-sm font-semibold hover:border-[#106B3A]"
                >
                  {copiedQuickPreview ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                      <span>Copié ✓</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[#106B3A]" aria-hidden="true" />
                      <span>Copier</span>
                    </>
                  )}
                </button>

                <a
                  href={quickPreviewWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-[#0A4223] hover:bg-[#106B3A] text-white text-xs sm:text-sm font-semibold whitespace-nowrap shadow-sm"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Envoyer sur WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={clearAllSelections}
                  aria-label="Effacer la sélection"
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-50"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Post-Grid Patient Orientation Banner */}
        <div className="rounded-2xl bg-[#0F3D24] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-md">
          <div className="flex items-start gap-4 max-w-2xl">
            <span className="w-11 h-11 rounded-xl bg-white/12 border border-white/20 flex items-center justify-center shrink-0">
              <Stethoscope className="w-5 h-5 text-emerald-300" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-lg sm:text-xl font-bold">
                Besoin d’orientation ? Parlez à un conseiller sur WhatsApp
              </h3>
              <p className="text-sm text-emerald-100/90 mt-1">
                Indiquez vos symptômes ou l’examen souhaité : notre accueil médical vous oriente vers le bon pôle à Enco5 – Sangoyah.
              </p>
            </div>
          </div>
          <a
            href={orientationWaHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-white hover:bg-emerald-50 text-[#0A4223] text-sm font-bold whitespace-nowrap shadow-sm transition-transform active:scale-[0.98] shrink-0"
          >
            <MessageCircle className="w-4 h-4 shrink-0 text-[#106B3A]" aria-hidden="true" />
            <span>Parler à un conseiller</span>
          </a>
        </div>
      </div>
    </section>
  );
}
