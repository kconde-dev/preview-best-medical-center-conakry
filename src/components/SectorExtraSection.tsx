import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  CalendarClock,
  Check,
  CheckCheck,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import type { ThemeTokens } from '../utils/themeEngine';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import {
  buildQuickRequestMessage,
  buildQuickRequestUrl,
  buildSectorInquiryUrl,
} from '../utils/whatsapp';

interface SectorExtraSectionProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
  selectedServices?: string[];
  onClearSelectedServices?: () => void;
}

export function SectorExtraSection({
  config,
  tokens,
  selectedServices = [],
  onClearSelectedServices,
}: SectorExtraSectionProps) {
  const { sectorExtra, brand, contact, language } = config;
  const isEn = language === 'en';

  const quickOpts = sectorExtra.quickOptions ?? [];
  const allTabValue = quickOpts[0] ?? 'Tout voir';

  const intentOptions = [
    'Prendre rendez-vous',
    'Demander un devis',
    'Urgence / Garde 24h',
    'Poser une question',
  ];

  const departmentChips = [
    'Imagerie',
    'Maternité',
    'Chirurgie',
    'Laboratoire',
    'Consultation générale',
    'Dentisterie',
    'Urgence',
  ];

  const timingOptions = [
    'Aujourd’hui',
    'Demain matin',
    'Demain après-midi',
    'Urgent maintenant',
  ];

  const [selectedFilter, setSelectedFilter] = useState<string>(allTabValue);
  const [intentChip, setIntentChip] = useState<string>(intentOptions[0]);
  const [selectedDepartment, setSelectedDepartment] = useState<string>(departmentChips[0]);
  const [preferredTime, setPreferredTime] = useState<string>(timingOptions[0]);
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const [visitorName, setVisitorName] = useState<string>('');
  const [customNote, setCustomNote] = useState<string>('');
  const [copiedMessage, setCopiedMessage] = useState<boolean>(false);
  const [isSyncedFlash, setIsSyncedFlash] = useState<boolean>(false);
  const prevPreviewRef = useRef<string | null>(null);

  const { ref: headerRef, isVisible: headerVisible, reducedMotion } =
    useRevealOnScroll<HTMLDivElement>();
  const { ref: panelRef, isVisible: panelVisible } = useRevealOnScroll<HTMLDivElement>();

  const selectedServicesSummary =
    selectedServices.length > 0 ? selectedServices.join(' + ') : null;

  const selectedOffer = selectedOfferId
    ? sectorExtra.items.find((item) => item.id === selectedOfferId) ?? null
    : null;

  const activeSubject = selectedOffer
    ? `${selectedOffer.title} (${selectedOffer.priceOrDelay})`
    : selectedServicesSummary || selectedDepartment;

  const previewParams = {
    brandName: brand.shortName,
    needType: intentChip,
    selectedItem: activeSubject,
    preferredTime,
    visitorName,
    note: customNote,
    neighborhood: contact.neighborhood,
    lang: language,
  };

  const previewMessage = buildQuickRequestMessage(previewParams);
  const previewActionUrl = buildQuickRequestUrl({
    whatsapp: contact.whatsapp,
    ...previewParams,
  });

  useEffect(() => {
    if (prevPreviewRef.current === null) {
      prevPreviewRef.current = previewMessage;
      return;
    }
    if (prevPreviewRef.current !== previewMessage) {
      prevPreviewRef.current = previewMessage;
      setIsSyncedFlash(true);
    }
  }, [previewMessage]);

  useEffect(() => {
    if (!isSyncedFlash) return;
    const timer = window.setTimeout(() => setIsSyncedFlash(false), 900);
    return () => window.clearTimeout(timer);
  }, [isSyncedFlash]);

  const handleCopyMessage = async (textToCopy: string) => {
    let copied = false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(textToCopy);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied && typeof document !== 'undefined') {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = textToCopy;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    setCopiedMessage(true);
    window.setTimeout(() => setCopiedMessage(false), 2200);
  };

  const filteredItems =
    !selectedFilter || selectedFilter === allTabValue
      ? sectorExtra.items
      : sectorExtra.items.filter((item) => item.category === selectedFilter);

  return (
    <section
      id="offres"
      className="scroll-mt-24 w-full bg-[#F7FAF8] dark:bg-zinc-950/60 py-10 sm:py-14 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-10">
        {/* Header + Filter Pills */}
        <div
          ref={headerRef}
          className={`flex flex-col lg:flex-row lg:items-end justify-between gap-5 ${
            !reducedMotion ? `reveal-item ${headerVisible ? 'is-revealed' : ''}` : ''
          }`}
        >
          <div className="space-y-2 max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#106B3A] dark:text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-[#DC2626]" aria-hidden="true" />
              <span>{sectorExtra.kicker || (isEn ? 'Appointments & Access' : 'Accès & Prise de Rendez-vous')}</span>
            </p>
            <h2
              className={`font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white text-balance ${tokens.headingTracking}`}
            >
              {sectorExtra.sectionTitle || 'Sélection & Accès Rapide'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed">
              {sectorExtra.sectionSubtitle ||
                'Consultez nos accès directs à Enco5 – Sangoyah ou préparez votre message WhatsApp en quelques secondes.'}
            </p>
          </div>

          {quickOpts.length > 0 && (
            <div
              className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1 -mx-6 px-6 lg:mx-0 lg:px-0 shrink-0"
              role="group"
              aria-label={sectorExtra.quickOptionsLabel ?? 'Filtres'}
            >
              {quickOpts.map((tab, idx) => {
                const active = selectedFilter === tab;
                return (
                  <button
                    key={`${tab}-${idx}`}
                    type="button"
                    onClick={() => setSelectedFilter(tab)}
                    aria-pressed={active}
                    className={`snap-start min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border transition-all duration-150 ${
                      active
                        ? 'bg-[#0A4223] text-white border-[#0A4223] shadow-xs'
                        : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-[#106B3A]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Balanced 2-Column Quick-Action Cards (Always Labeled Buttons, Never Raw URLs) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredItems.map((item, idx) => {
            const isMaps = item.actionType === 'maps';
            const ctaHref = isMaps
              ? contact.googleMapsUrl
              : buildSectorInquiryUrl(
                  contact.whatsapp,
                  brand.shortName,
                  item.title,
                  [item.category, item.priceOrDelay],
                  language
                );
            const actionLabel =
              item.actionLabel?.trim() ||
              (isMaps
                ? "Ouvrir l'itinéraire Google Maps"
                : sectorExtra.ctaLabel?.trim() || 'Démarrer sur WhatsApp');
            const isOfferSelected = selectedOfferId === item.id;

            return (
              <article
                key={item.id ? `${item.id}-${idx}` : `item-${idx}`}
                className={`h-full flex flex-col justify-between p-6 rounded-2xl border bg-white dark:bg-zinc-900 transition-all duration-200 ${
                  isOfferSelected
                    ? 'border-[#106B3A] ring-2 ring-[#106B3A]/20 shadow-md'
                    : 'border-slate-200 dark:border-zinc-800 shadow-sm hover:shadow-md'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-[#0A4223] dark:text-emerald-300 font-semibold border border-emerald-200/80 dark:border-emerald-800">
                      {item.category}
                    </span>
                    <span className="font-semibold text-slate-600 dark:text-zinc-300 tabular-nums">
                      {item.availability || item.priceOrDelay}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 dark:text-zinc-400 mt-0.5">
                      {item.meta}
                    </p>
                  </div>

                  <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                    {item.detail}
                  </p>
                </div>

                <div className="mt-auto pt-5">
                  <div className="pt-4 border-t border-slate-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center gap-2.5">
                    <a
                      href={ctaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0A4223] hover:bg-[#106B3A] text-white text-sm font-semibold whitespace-nowrap shadow-xs transition-all duration-150 active:scale-[0.98]"
                    >
                      {isMaps ? (
                        <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{actionLabel}</span>
                      {isMaps ? (
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-85" aria-hidden="true" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4 shrink-0 opacity-85" aria-hidden="true" />
                      )}
                    </a>

                    <button
                      type="button"
                      onClick={() => setSelectedOfferId(isOfferSelected ? null : item.id)}
                      aria-pressed={isOfferSelected}
                      className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                        isOfferSelected
                          ? 'border-[#106B3A] bg-emerald-50 text-[#0A4223]'
                          : 'border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:border-[#106B3A]'
                      }`}
                    >
                      {isOfferSelected ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                          <span>Ajouté au message</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-[#106B3A]" aria-hidden="true" />
                          <span>Pré-remplir RDV</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Upgraded 3-Step Guided WhatsApp Appointment & Inquiry Simulator */}
        <div
          ref={panelRef}
          className={`rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-sm space-y-6 ${
            !reducedMotion ? `reveal-item ${panelVisible ? 'is-revealed' : ''}` : ''
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-zinc-800 pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#106B3A] dark:text-emerald-400">
                Simulateur de Demande WhatsApp
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
                Préparez et envoyez votre demande en 3 étapes
              </h3>
            </div>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-[#0A4223] dark:text-emerald-300 self-start md:self-auto">
              <CalendarClock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Réponse rapide • 24h/24</span>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Left: Steps 1 & 2 */}
            <div className="lg:col-span-7 space-y-6">
              {/* Step 1: Motif + Department + Timing */}
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#0A4223] text-white text-xs font-bold inline-flex items-center justify-center shrink-0">
                    1
                  </span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Choisissez votre motif, le pôle médical et le créneau souhaité
                  </p>
                </div>

                {/* Intent Chips (Horizontal Snap on Mobile) */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1 -mx-2 px-2 sm:mx-0 sm:px-0 sm:flex-wrap">
                  {intentOptions.map((chip) => {
                    const active = intentChip === chip;
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setIntentChip(chip)}
                        aria-pressed={active}
                        className={`snap-start min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border transition-all ${
                          active
                            ? 'bg-[#0A4223] text-white border-[#0A4223] shadow-xs'
                            : 'bg-[#F7FAF8] dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 border-slate-200 dark:border-zinc-700 hover:border-[#106B3A]'
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>

                {/* Department Quick-Select Chips */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                    Service ou spécialité concernée
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {departmentChips.map((dept) => {
                      const active = !selectedOfferId && selectedServices.length === 0 && selectedDepartment === dept;
                      return (
                        <button
                          key={dept}
                          type="button"
                          onClick={() => {
                            setSelectedOfferId(null);
                            onClearSelectedServices?.();
                            setSelectedDepartment(dept);
                          }}
                          aria-pressed={active}
                          className={`min-h-[44px] px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-emerald-100 dark:bg-emerald-900/60 text-[#0A4223] dark:text-emerald-200 border-[#106B3A]'
                              : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-[#106B3A]'
                          }`}
                        >
                          {dept}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Preferred Day/Time Selector */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                    Créneau souhaité
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {timingOptions.map((slot) => {
                      const active = preferredTime === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setPreferredTime(slot)}
                          aria-pressed={active}
                          className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors text-center ${
                            active
                              ? 'bg-[#0A4223] text-white border-[#0A4223]'
                              : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-[#106B3A]'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Step 2: Visitor Info */}
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-zinc-800">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#0A4223] text-white text-xs font-bold inline-flex items-center justify-center shrink-0">
                    2
                  </span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Vos informations (facultatif)
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label htmlFor="sim-visitor-name" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                      Votre nom complet
                    </label>
                    <input
                      id="sim-visitor-name"
                      type="text"
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      placeholder="Ex. Fatoumata Diallo"
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-[#F7FAF8] dark:bg-zinc-950 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="sim-visitor-note" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300">
                      Quartier ou précision médicale
                    </label>
                    <input
                      id="sim-visitor-note"
                      type="text"
                      value={customNote}
                      onChange={(e) => setCustomNote(e.target.value)}
                      placeholder="Ex. Cosa, échographie obstétricale..."
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-[#F7FAF8] dark:bg-zinc-950 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Step 3 — Realistic WhatsApp Bubble Preview & Actions */}
            <div className="lg:col-span-5 space-y-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-[#F7FAF8] dark:bg-zinc-950 p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#0A4223] text-white text-xs font-bold inline-flex items-center justify-center shrink-0">
                    3
                  </span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Aperçu & Envoi WhatsApp
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {isSyncedFlash ? 'Mis à jour ✓' : contact.phoneDisplay}
                </span>
              </div>

              {(selectedOffer || selectedServicesSummary) && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-white dark:bg-zinc-900 px-3 py-2 text-xs">
                  <span className="font-semibold text-[#0A4223] dark:text-emerald-300 truncate">
                    Sélection : {selectedOffer ? selectedOffer.title : selectedServicesSummary}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOfferId(null);
                      onClearSelectedServices?.();
                    }}
                    aria-label="Effacer la sélection active"
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl hover:bg-slate-100"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* Authentic WhatsApp Bubble */}
              <div className="rounded-2xl rounded-tl-sm bg-[#E7F8ED] dark:bg-emerald-950/60 border border-[#B7E4C7] dark:border-emerald-700/50 p-4 text-sm text-slate-900 dark:text-zinc-100 leading-relaxed shadow-xs">
                <p className="whitespace-pre-line">{previewMessage}</p>
                <div className="mt-2.5 flex items-center justify-end gap-1.5 text-[11px] text-emerald-800 dark:text-emerald-300 font-medium">
                  <span>Prêt à envoyer</span>
                  <CheckCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <a
                  href={previewActionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-[#166534] hover:bg-[#14532D] text-white text-sm font-bold shadow-sm transition-all active:scale-[0.98]"
                >
                  <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Envoyer sur WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => handleCopyMessage(previewMessage)}
                  className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                    copiedMessage
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:border-[#106B3A]'
                  }`}
                >
                  {copiedMessage ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                      <span>Message copié !</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[#106B3A]" aria-hidden="true" />
                      <span>Copier le message</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
