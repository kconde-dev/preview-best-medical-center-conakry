import { useEffect, useState } from 'react';
import {
  ArrowDown,
  Award,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import type { ThemeTokens } from '../utils/themeEngine';
import { buildSignatureMetrics } from '../utils/themeEngine';
import { getConakryOpenStatus } from '../utils/hoursStatus';
import { buildPhoneHref, buildWhatsAppUrl } from '../utils/whatsapp';
import { AnimatedStatValue } from './AnimatedStatValue';
import { SmartImage } from './SmartImage';

interface HeroProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
}

export function Hero({ config, tokens }: HeroProps) {
  const [clockTick, setClockTick] = useState(() => Date.now());
  const {
    brand,
    contact,
    images,
    language,
    palette,
    categoryId,
  } = config;
  const isEn = language === 'en';
  const isDark = palette.surfaceMode === 'dark';

  useEffect(() => {
    const interval = window.setInterval(() => setClockTick(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const openStatus = getConakryOpenStatus(contact.hours, language, new Date(clockTick));

  const primaryWaHref = buildWhatsAppUrl(
    contact.whatsapp,
    isEn
      ? `Hello ${brand.name}, I would like to book an appointment or ask about your services.`
      : `Bonjour ${brand.name}, je souhaite prendre rendez-vous ou consulter à Enco5 – Sangoyah.`
  );
  const phoneHref = buildPhoneHref(contact.phoneDisplay);
  const signatureMetrics = buildSignatureMetrics(config);

  const trustBadges = [
    {
      icon: Stethoscope,
      label: 'Médecins qualifiés',
    },
    {
      icon: ShieldCheck,
      label: 'Imagerie & Labo sur place',
    },
    {
      icon: Clock,
      label: 'Accueil 24h/24 & 7j/7',
    },
  ];

  return (
    <section id="top" className="relative w-full">
      {/* Deep Forest Green Hero Surface with Subtle Radial Depth */}
      <div
        className="relative w-full overflow-hidden py-10 sm:py-14 lg:py-20 text-white"
        style={{
          background:
            'radial-gradient(ellipse at 78% 22%, #14532D 0%, #0F3D24 48%, #072616 100%)',
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none bg-hero-grid opacity-55"
          style={{
            maskImage: 'radial-gradient(ellipse at 65% 30%, black 20%, transparent 78%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 65% 30%, black 20%, transparent 78%)',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute -top-28 right-0 w-[440px] h-[440px] rounded-full blur-3xl pointer-events-none opacity-35"
          style={{
            background: 'radial-gradient(circle, rgba(34,197,94,0.32) 0%, transparent 70%)',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-24 -left-16 w-[380px] h-[380px] rounded-full blur-3xl pointer-events-none opacity-25"
          style={{
            background: 'radial-gradient(circle, rgba(16,107,58,0.45) 0%, transparent 72%)',
          }}
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Copy Column (7 cols on Desktop) */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
              {/* Structured Eyebrow Badge + Clickable Address Chip */}
              <div className="hero-animate-1 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 border border-white/25 text-[11px] sm:text-xs font-bold tracking-wider uppercase text-emerald-100">
                  <span className="w-2 h-2 rounded-full bg-[#DC2626] ring-2 ring-white/40" aria-hidden="true" />
                  <span>{brand.badgeText}</span>
                </span>

                <a
                  href="#contact"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-400/35 text-xs font-medium text-emerald-100 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-[#F87171]" aria-hidden="true" />
                  <span>
                    {contact.neighborhood}, {contact.city}
                  </span>
                </a>
              </div>

              {/* Crisp Main H1 Headline */}
              <h1
                className={`hero-animate-2 font-display text-white font-bold text-balance leading-[1.08] ${tokens.headingTracking}`}
                style={{ fontSize: 'clamp(1.9rem, 3.7vw, 3.35rem)' }}
              >
                {brand.tagline}
              </h1>

              {/* Patient-Focused Subheadline */}
              <p className="hero-animate-3 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl text-emerald-50/90">
                {brand.description}
              </p>

              {/* High-Contrast Action Buttons */}
              <div className="hero-animate-4 pt-1 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
                <a
                  href={primaryWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen inline-flex items-center justify-center gap-2 min-h-[48px] px-4 sm:px-5 py-3 rounded-xl bg-white hover:bg-emerald-50 text-[#0A4223] text-sm font-bold whitespace-nowrap shadow-lg transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-[#106B3A]" aria-hidden="true" />
                  <span>Prendre RDV sur WhatsApp</span>
                </a>

                <a
                  href={phoneHref}
                  className="hidden sm:inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/45 border border-emerald-300/40 text-white text-sm font-semibold whitespace-nowrap tabular-nums backdrop-blur-sm transition-all duration-150 active:scale-[0.98]"
                >
                  <Phone className="w-4 h-4 shrink-0 text-emerald-200" aria-hidden="true" />
                  <span>Appeler : {contact.phoneDisplay}</span>
                </a>

                <a
                  href="#services"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 py-3 rounded-xl bg-white/10 hover:bg-white/18 border border-white/25 text-white text-sm font-medium whitespace-nowrap transition-all duration-150 active:scale-[0.98]"
                >
                  <span>Nos pôles de soins</span>
                  <ArrowDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              </div>

              {/* 3 Concise Trust Badges */}
              <div className="hero-animate-5 pt-2 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-white/15">
                {trustBadges.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-emerald-50/95"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-300" aria-hidden="true" />
                      <Icon className="hidden" aria-hidden="true" />
                      <span>{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Visual Showcase Column (5 cols on Desktop) */}
            <div className="lg:col-span-5 hero-animate-5">
              <div className="relative rounded-2xl overflow-hidden border border-white/20 bg-emerald-950 shadow-2xl">
                <SmartImage
                  src={images?.heroUrl}
                  alt={`${brand.name} — Équipe médicale à ${contact.neighborhood}, ${contact.city}`}
                  categoryId={categoryId}
                  neighborhood={contact.neighborhood}
                  aspectClass="aspect-[4/3] sm:aspect-[16/11] lg:aspect-[5/4]"
                  priority
                  imgClassName="transition-transform duration-700 ease-out hover:scale-[1.03]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20 pointer-events-none"
                  aria-hidden="true"
                />

                {/* Top-left live status pill */}
                <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-2 rounded-full bg-zinc-950/75 backdrop-blur-md border border-white/20 px-3 py-1.5 text-xs font-semibold text-white">
                  <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                    <span className="luxe-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  <span>{openStatus.label}</span>
                </div>

                {/* Bottom location caption bar */}
                <div className="absolute inset-x-3.5 bottom-3.5 rounded-xl bg-zinc-950/80 backdrop-blur-md border border-white/15 px-3.5 py-2.5 flex items-center justify-between gap-2 text-white">
                  <div className="flex items-center gap-2 min-w-0">
                    <MapPin className="w-4 h-4 shrink-0 text-emerald-400" aria-hidden="true" />
                    <span className="text-xs sm:text-sm font-semibold truncate">
                      Enco5 – Sangoyah, Conakry
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 shrink-0">
                    Ratoma
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Balanced 3-Column Summary Strip Bridging Hero and Page Content */}
      <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-10 -mt-7 sm:-mt-9 pb-4">
        <div
          className={`rounded-2xl border shadow-md overflow-hidden ${
            isDark
              ? 'bg-zinc-900 border-zinc-800 text-zinc-100'
              : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-zinc-800">
            {signatureMetrics.map((metric, idx) => (
              <div key={`${metric.value}-${idx}`} className="px-5 py-4 sm:px-6 sm:py-5 flex items-center gap-4">
                <span
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800 text-[#0A4223] dark:text-emerald-300"
                  aria-hidden="true"
                >
                  {idx === 0 ? (
                    <Clock className="w-5 h-5" />
                  ) : idx === 1 ? (
                    <MapPin className="w-5 h-5 text-[#DC2626]" />
                  ) : (
                    <Award className="w-5 h-5" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="font-display text-lg sm:text-xl font-bold leading-tight text-[#0A4223] dark:text-white truncate">
                    <AnimatedStatValue value={metric.value} />
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 mt-0.5 truncate">
                    {metric.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
