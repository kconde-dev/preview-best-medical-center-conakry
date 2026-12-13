import { type FormEvent, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  RotateCcw,
  Send,
  UserPlus,
} from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import type { ThemeTokens } from '../utils/themeEngine';
import { getConakryOpenStatus } from '../utils/hoursStatus';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { SectionSkeleton } from './SectionSkeleton';
import {
  buildContactFormMessage,
  buildMailtoHref,
  buildPhoneHref,
  buildWhatsAppUrl,
} from '../utils/whatsapp';
import { downloadVCard } from '../utils/vcard';

interface ContactSectionProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
  isLoading?: boolean;
}

interface FormErrors {
  fullName?: string;
  phone?: string;
}

interface SubmittedPayload {
  structuredMessage: string;
  waUrl: string;
  mailtoHref: string;
  subject: string;
}

export function ContactSection({
  config,
  tokens,
  isLoading = false,
}: ContactSectionProps) {
  const { brand, contact, language, services } = config;
  const isEn = language === 'en';

  const generalInquiryLabel = 'Renseignement général / Urgence';

  const subjectOptions = useMemo(() => {
    const titles = services.map((service) => service.title.trim()).filter(Boolean);
    return [...titles, generalInquiryLabel];
  }, [services]);

  const [savedVcard, setSavedVcard] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState(() => subjectOptions[0] ?? generalInquiryLabel);
  const [message, setMessage] = useState('');
  const [callbackRequested, setCallbackRequested] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedState, setSubmittedState] = useState<SubmittedPayload | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [clockTick, setClockTick] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setClockTick(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const openStatus = getConakryOpenStatus(contact.hours, language, new Date(clockTick));

  const waAnchorRef = useRef<HTMLAnchorElement | null>(null);
  const fullNameId = useId();
  const phoneId = useId();
  const subjectId = useId();
  const messageId = useId();
  const callbackId = useId();

  const { ref: contactRef, isVisible: contactVisible, reducedMotion } =
    useRevealOnScroll<HTMLDivElement>();

  const waHref = buildWhatsAppUrl(
    contact.whatsapp,
    `Bonjour ${brand.name}, je souhaite vous joindre concernant une consultation ou un renseignement à ${contact.neighborhood}.`
  );

  const copyToClipboard = async (text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }
    } catch {
      // Fallback below
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  };

  const handleSaveContact = () => {
    downloadVCard(config);
    setSavedVcard(true);
    window.setTimeout(() => setSavedVcard(false), 2400);
  };

  const handleCopyMessage = async () => {
    if (!submittedState) return;
    await copyToClipboard(submittedState.structuredMessage);
    setCopiedMessage(true);
    window.setTimeout(() => setCopiedMessage(false), 2200);
  };

  const handleCopyPhone = async () => {
    await copyToClipboard(contact.phoneDisplay);
    setCopiedPhone(true);
    window.setTimeout(() => setCopiedPhone(false), 2000);
  };

  const handleCopyAddress = async () => {
    await copyToClipboard(`${contact.address}`);
    setCopiedAddress(true);
    window.setTimeout(() => setCopiedAddress(false), 2000);
  };

  const conakryZones = [
    'Enco5 – Sangoyah',
    'Ratoma',
    'Cosa',
    'Bambéto',
    'Kipé',
    'Dixinn',
    'Matam',
    'Kaloum',
  ];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const phoneDigits = cleanPhone.replace(/\D/g, '');
    const nextErrors: FormErrors = {};

    if (!cleanName) {
      nextErrors.fullName = 'Veuillez renseigner votre nom complet.';
    }
    if (!cleanPhone || phoneDigits.length < 8) {
      nextErrors.phone = 'Veuillez saisir un numéro guinéen ou WhatsApp valide (ex. +224 629 80 20 20).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    const activeSubject = subjectOptions.includes(subject)
      ? subject
      : (subjectOptions[0] ?? generalInquiryLabel);

    const structuredMessage = buildContactFormMessage({
      brandName: brand.name,
      fullName: cleanName,
      phone: cleanPhone,
      subject: activeSubject,
      message,
      callbackRequested,
      neighborhood: contact.neighborhood,
      lang: 'fr',
    });

    const nextWaUrl = buildWhatsAppUrl(contact.whatsapp, structuredMessage);
    const emailSubject = `${brand.shortName} — ${activeSubject}`;
    const mailtoHref = buildMailtoHref(contact.email, emailSubject, structuredMessage);

    setCopiedMessage(false);
    setSubmittedState({
      structuredMessage,
      waUrl: nextWaUrl,
      mailtoHref,
      subject: activeSubject,
    });

    if (waAnchorRef.current) {
      waAnchorRef.current.href = nextWaUrl;
      waAnchorRef.current.click();
    }
  };

  const handleResetForm = () => {
    setSubmittedState(null);
    setCopiedMessage(false);
    setMessage('');
    setErrors({});
  };

  if (isLoading) {
    return <SectionSkeleton variant="contact" tokens={tokens} isDark={false} />;
  }

  return (
    <section
      id="contact"
      className="scroll-mt-24 w-full bg-white dark:bg-zinc-950 py-10 sm:py-14 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div
          ref={contactRef}
          className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start ${
            !reducedMotion ? `reveal-item ${contactVisible ? 'is-revealed' : ''}` : ''
          }`}
        >
          <a
            ref={waAnchorRef}
            href={submittedState?.waUrl ?? waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="sr-only"
            aria-hidden="true"
            tabIndex={-1}
          />

          {/* Left Column (6 cols): Contact Info, Enco5 Landmark Card & Zones */}
          <div className="lg:col-span-6 space-y-6 min-w-0">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#106B3A] dark:text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-[#DC2626]" aria-hidden="true" />
                <span>{isEn ? 'Contact & Location' : 'Contact & Localisation'}</span>
              </p>
              <h2
                className={`font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white text-balance ${tokens.headingTracking}`}
              >
                Nous joindre à {contact.neighborhood}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-zinc-300">
                Appelez notre standard 24h/24, écrivez sur WhatsApp, envoyez un e-mail ou enregistrez la fiche contact de la polyclinique.
              </p>
            </div>

            {/* Direct Quick Actions */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sheen inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0A4223] hover:bg-[#106B3A] text-white text-sm font-semibold whitespace-nowrap shadow-xs transition-all"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Écrire sur WhatsApp</span>
              </a>

              <a
                href={buildPhoneHref(contact.phoneDisplay)}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white text-sm font-semibold tabular-nums whitespace-nowrap hover:border-[#106B3A] transition-colors"
              >
                <Phone className="w-4 h-4 shrink-0 text-[#106B3A]" aria-hidden="true" />
                <span>{contact.phoneDisplay}</span>
              </a>

              <button
                type="button"
                onClick={handleSaveContact}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white text-sm font-semibold whitespace-nowrap hover:border-[#106B3A] transition-colors"
              >
                {savedVcard ? (
                  <>
                    <Check className="w-4 h-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    <span>Fiche enregistrée ✓</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 shrink-0 text-[#106B3A]" aria-hidden="true" />
                    <span>Ajouter aux contacts (.vcf)</span>
                  </>
                )}
              </button>
            </div>

            {/* Lightweight Enco5 – Sangoyah Landmark & Directions Card */}
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-[#F7FAF8] dark:bg-zinc-900 p-5 space-y-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-[#0A4223] text-white flex items-center justify-center shrink-0">
                    <Navigation className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#106B3A] dark:text-emerald-400">
                      Repère d’accès à Ratoma
                    </p>
                    <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {contact.address}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 mt-0.5">
                      Axe principal Enco5 – Sangoyah, accès rapide depuis Cosa, Bambéto et la route Le Prince.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  aria-label="Copier l’adresse"
                  className={`shrink-0 inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] px-3 rounded-xl border text-xs font-semibold transition-colors ${
                    copiedAddress
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 hover:border-[#106B3A]'
                  }`}
                >
                  {copiedAddress ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copié ✓</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#106B3A]" aria-hidden="true" />
                      <span>Copier</span>
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                  Patients accueillis depuis tout Conakry
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {conakryZones.map((zone, idx) => (
                    <span
                      key={zone}
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                        idx <= 1
                          ? 'bg-[#0A4223] text-white border-[#0A4223]'
                          : 'bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
                      }`}
                    >
                      {zone}
                    </span>
                  ))}
                </div>
              </div>

              <a
                href={contact.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-xs sm:text-sm font-bold text-[#0A4223] dark:text-emerald-300 hover:border-[#106B3A] shadow-xs transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
                <span>Ouvrir dans Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
              </a>
            </div>

            {/* Hours, Phone & Unbroken Email Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-[#F7FAF8] dark:bg-zinc-900 p-4 space-y-2 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wide">
                  <Clock className="w-4 h-4 text-[#106B3A]" aria-hidden="true" />
                  <span>Horaires</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                  {contact.hours}
                </p>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-[#0A4223] border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
                  <span>{openStatus.label}</span>
                </span>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-[#F7FAF8] dark:bg-zinc-900 p-4 space-y-2 shadow-sm">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wide">
                  <span className="inline-flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[#106B3A]" aria-hidden="true" />
                    <span>Téléphone</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    aria-label="Copier le numéro de téléphone"
                    className={`inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] px-3 rounded-xl border text-xs font-semibold transition-colors ${
                      copiedPhone
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-700 dark:text-zinc-200'
                    }`}
                  >
                    {copiedPhone ? (
                      <>
                        <Check className="w-3 h-3" aria-hidden="true" />
                        <span>Copié ✓</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-[#106B3A]" aria-hidden="true" />
                        <span>Copier</span>
                      </>
                    )}
                  </button>
                </div>
                <a
                  href={buildPhoneHref(contact.phoneDisplay)}
                  className="inline-flex items-center min-h-[40px] text-base font-bold tabular-nums text-slate-900 dark:text-white hover:text-[#0A4223] hover:underline"
                >
                  {contact.phoneDisplay}
                </a>
              </div>

              <div className="sm:col-span-2 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-[#F7FAF8] dark:bg-zinc-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wide">
                  <Mail className="w-4 h-4 text-[#106B3A]" aria-hidden="true" />
                  <span>E-mail secrétariat</span>
                </div>
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center min-h-[40px] text-sm font-semibold text-[#0A4223] dark:text-emerald-300 hover:underline whitespace-nowrap overflow-x-auto no-scrollbar"
                >
                  {contact.email}
                </a>
              </div>
            </div>
          </div>

          {/* Right Column (6 cols): Clean Single-Layer Form Card */}
          <div className="lg:col-span-6 min-w-0">
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-[#F7FAF8] dark:bg-zinc-900 p-6 sm:p-8 shadow-sm">
              {submittedState ? (
                <div className="animate-state-swap space-y-5">
                  <div className="flex items-start gap-3.5">
                    <span
                      className="w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-full bg-emerald-100 text-[#0A4223]"
                      aria-hidden="true"
                    >
                      <Check className="w-6 h-6" />
                    </span>
                    <div className="space-y-1 min-w-0">
                      <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                        Demande préparée pour WhatsApp !
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                        Si la fenêtre WhatsApp ne s’est pas ouverte automatiquement, utilisez les boutons ci-dessous.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 p-4 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Aperçu du message
                    </p>
                    <p className="text-sm whitespace-pre-line break-words text-slate-800 dark:text-zinc-200 leading-relaxed">
                      {submittedState.structuredMessage}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <a
                      href={submittedState.waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-[#0A4223] hover:bg-[#106B3A] text-white text-sm font-bold shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Ouvrir dans WhatsApp</span>
                    </a>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={handleCopyMessage}
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm font-semibold hover:border-[#106B3A]"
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

                      <a
                        href={submittedState.mailtoHref}
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm font-semibold hover:border-[#106B3A]"
                      >
                        <Mail className="w-4 h-4 text-[#106B3A]" aria-hidden="true" />
                        <span>Envoyer par e-mail</span>
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-zinc-300 hover:text-slate-950"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Envoyer une nouvelle demande</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="space-y-1.5 border-b border-slate-200/80 dark:border-zinc-800 pb-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#106B3A] dark:text-emerald-400">
                      Formulaire Patient Direct
                    </p>
                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      Demander un rendez-vous ou un rappel
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300">
                      Renseignez vos coordonnées pour ouvrir votre demande pré-remplie sur WhatsApp.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor={fullNameId} className="block text-sm font-semibold text-slate-800 dark:text-zinc-200">
                        Nom complet <span className="text-[#DC2626]" aria-hidden="true">*</span>
                      </label>
                      <input
                        id={fullNameId}
                        name="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                        }}
                        aria-invalid={Boolean(errors.fullName)}
                        placeholder="Ex. Mamadou Saliou Diallo"
                        className={`w-full h-11 px-3.5 rounded-xl border bg-white dark:bg-zinc-950 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 ${
                          errors.fullName ? 'border-red-500 focus:ring-red-500/25' : 'border-slate-200 dark:border-zinc-700'
                        }`}
                      />
                      {errors.fullName && (
                        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor={phoneId} className="block text-sm font-semibold text-slate-800 dark:text-zinc-200">
                        Téléphone / WhatsApp <span className="text-[#DC2626]" aria-hidden="true">*</span>
                      </label>
                      <input
                        id={phoneId}
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        required
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        aria-invalid={Boolean(errors.phone)}
                        placeholder="Ex. : +224 622 00 00 00"
                        className={`w-full h-11 px-3.5 rounded-xl border bg-white dark:bg-zinc-950 text-base sm:text-sm tabular-nums text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 ${
                          errors.phone ? 'border-red-500 focus:ring-red-500/25' : 'border-slate-200 dark:border-zinc-700'
                        }`}
                      />
                      {errors.phone && (
                        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor={subjectId} className="block text-sm font-semibold text-slate-800 dark:text-zinc-200">
                      Service ou motif
                    </label>
                    <div className="relative">
                      <select
                        id={subjectId}
                        name="subject"
                        value={subjectOptions.includes(subject) ? subject : subjectOptions[0]}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full h-11 px-3.5 pr-10 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-base sm:text-sm text-slate-900 dark:text-white appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700"
                      >
                        {subjectOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor={messageId} className="block text-sm font-semibold text-slate-800 dark:text-zinc-200">
                      Précisions complémentaires
                    </label>
                    <textarea
                      id={messageId}
                      name="message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Indiquez le type d’examen, votre quartier ou l’heure de passage souhaitée..."
                      className="w-full min-h-[96px] p-3.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 resize-y focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700"
                    />
                  </div>

                  <label
                    htmlFor={callbackId}
                    className="flex items-center gap-3 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 cursor-pointer select-none"
                  >
                    <input
                      id={callbackId}
                      type="checkbox"
                      checked={callbackRequested}
                      onChange={(e) => setCallbackRequested(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#0A4223] focus:ring-emerald-700"
                    />
                    <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-zinc-200">
                      Rappel téléphonique souhaité par le secrétariat médical
                    </span>
                  </label>

                  <button
                    type="submit"
                    className="btn-sheen w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-[#0A4223] hover:bg-[#106B3A] text-white text-sm sm:text-base font-bold shadow-sm transition-all active:scale-[0.98]"
                  >
                    <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Envoyer la demande sur WhatsApp</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
