import { type MouseEvent, useEffect, useState } from 'react';
import {
  Check,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  SlidersHorizontal,
  UserPlus,
  X,
} from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import { getCategoryNavigation, type ThemeTokens } from '../utils/themeEngine';
import { buildPhoneHref, buildWhatsAppUrl } from '../utils/whatsapp';
import { downloadVCard } from '../utils/vcard';

interface HeaderProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
  onOpenTester?: () => void;
}

export function Header({ config, tokens, onOpenTester }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [savedVcard, setSavedVcard] = useState(false);
  const [activeHref, setActiveHref] = useState<string | null>(null);
  const { brand, categoryId, contact, headerVariant, language, isLiveClient } = config;

  const isEn = language === 'en';
  const navItems = getCategoryNavigation(config);

  useEffect(() => {
    setMobileMenuOpen(false);
    setActiveHref(null);
  }, [categoryId, headerVariant]);

  // Lock page scroll when mobile navigation drawer is open
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (mobileMenuOpen) {
      const previous = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = previous;
      };
    }
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sectionTargets = navItems
      .filter((item) => item.href.startsWith('#') && item.href.length > 1)
      .map((item) => ({
        href: item.href,
        id: item.href.slice(1),
      }));

    if (sectionTargets.length === 0) return;

    let rafId = 0;
    const syncActiveSection = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      if (scrollY < 160) {
        setActiveHref(null);
        return;
      }

      const nearBottom =
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 48;
      if (nearBottom) {
        const lastAvailable = [...sectionTargets]
          .reverse()
          .find((item) => Boolean(document.getElementById(item.id)));
        if (lastAvailable) {
          setActiveHref(lastAvailable.href);
          return;
        }
      }

      const headerOffset = 152;
      let currentActive: string | null = null;
      let currentTop = -Infinity;

      for (const target of sectionTargets) {
        const el = document.getElementById(target.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= headerOffset && rect.top > currentTop) {
          currentTop = rect.top;
          currentActive = target.href;
        }
      }

      setActiveHref(currentActive);
    };

    const scheduleSync = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(syncActiveSection);
    };

    syncActiveSection();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
    };
  }, [navItems]);

  const primaryWaHref = buildWhatsAppUrl(
    contact.whatsapp,
    isEn
      ? `Hello ${brand.name}, I would like to book an appointment or get information.`
      : `Bonjour ${brand.name}, je souhaite prendre rendez-vous ou obtenir un renseignement à Enco5 – Sangoyah.`
  );

  const ctaLabel = isEn ? 'WhatsApp' : 'Écrire sur WhatsApp';
  const closeMenu = () => setMobileMenuOpen(false);

  const handleSaveContact = () => {
    downloadVCard(config);
    setSavedVcard(true);
    window.setTimeout(() => setSavedVcard(false), 2200);
  };

  const handleAnchorClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    closeMenu();
    if (!href.startsWith('#')) {
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';
    const targetId = href.slice(1);

    if (targetId === 'top') {
      event.preventDefault();
      setActiveHref(null);
      window.scrollTo({ top: 0, behavior });
      return;
    }

    const target = document.getElementById(targetId);
    if (target) {
      event.preventDefault();
      setActiveHref(href);
      target.scrollIntoView({ behavior, block: 'start' });
      if (window.history?.replaceState) {
        window.history.replaceState(null, '', href);
      }
    }
  };

  const renderBrandLockup = () => (
    <a
      href="#top"
      onClick={(e) => handleAnchorClick(e, '#top')}
      className="flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0 min-w-0 max-w-[56vw] sm:max-w-none transition-transform duration-150 active:scale-[0.98]"
    >
      <img
        src="/assets/aistudio/image_0d66585c.png"
        alt={brand.name}
        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover shrink-0 bg-white ring-1 ring-[#106B3A]/25 shadow-xs"
      />
      <div className="min-w-0 leading-tight">
        <span className="block font-display text-sm sm:text-base lg:text-lg font-bold truncate text-slate-900 dark:text-zinc-50">
          {brand.shortName}
        </span>
        <span className="hidden sm:block text-[11px] font-medium text-emerald-800 dark:text-emerald-300 truncate">
          Polyclinique • Enco5 Sangoyah
        </span>
      </div>
    </a>
  );

  const renderStatusPill = () => (
    <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700/60 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 whitespace-nowrap shrink-0">
      <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
        <span className="luxe-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-500" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
      </span>
      <span>Ouvert 24h/24 • Urgences</span>
    </span>
  );

  const renderDesktopNav = () => (
    <nav
      className="hidden lg:flex items-center gap-6 xl:gap-7 min-w-0"
      aria-label="Navigation principale"
    >
      {navItems.map((item) => {
        const isActive = activeHref === item.href;
        return (
          <a
            key={`${item.href}-${item.label}`}
            href={item.href}
            onClick={(e) => handleAnchorClick(e, item.href)}
            className={`relative inline-flex items-center min-h-[44px] text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 after:absolute after:inset-x-0 after:bottom-2 after:h-[2px] after:rounded-full after:origin-left after:bg-[#106B3A] after:transition-transform after:duration-200 ${
              isActive
                ? 'text-[#0A4223] dark:text-emerald-300 font-semibold after:scale-x-100'
                : 'text-slate-600 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white after:scale-x-0 hover:after:scale-x-100'
            }`}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );

  const renderTesterButton = () =>
    !isLiveClient && onOpenTester ? (
      <button
        type="button"
        onClick={onOpenTester}
        aria-label="Tester les 15 Catégories"
        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-xl border border-slate-200 bg-slate-900 text-white text-xs font-semibold whitespace-nowrap shrink-0"
      >
        <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="hidden md:inline">15 Catégories</span>
      </button>
    ) : null;

  const renderDesktopActions = () => (
    <div className="hidden md:flex items-center gap-2.5 shrink-0">
      {renderStatusPill()}
      <a
        href={buildPhoneHref(contact.phoneDisplay)}
        className="hidden xl:inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-100 text-xs lg:text-sm font-semibold tabular-nums whitespace-nowrap hover:border-[#106B3A] hover:text-[#0A4223] transition-colors"
      >
        <Phone className="w-3.5 h-3.5 shrink-0 text-[#106B3A]" aria-hidden="true" />
        <span>{contact.phoneDisplay}</span>
      </a>
      <a
        href={primaryWaHref}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-sheen inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 bg-[#0A4223] hover:bg-[#106B3A] text-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
      >
        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{ctaLabel}</span>
      </a>
    </div>
  );

  const renderMobileActions = () => (
    <div className="flex md:hidden items-center gap-2 shrink-0">
      <a
        href={primaryWaHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contacter sur WhatsApp"
        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-full bg-[#0A4223] text-white text-xs font-semibold whitespace-nowrap shadow-xs active:scale-[0.97]"
      >
        <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>WhatsApp</span>
      </a>
      <button
        type="button"
        onClick={() => setMobileMenuOpen((prev) => !prev)}
        aria-expanded={mobileMenuOpen}
        aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
        className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 transition-colors hover:border-[#106B3A] active:scale-[0.97]"
      >
        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>
    </div>
  );

  const renderMobileDrawer = () =>
    mobileMenuOpen && (
      <div
        className="md:hidden fixed inset-x-0 top-16 bottom-0 z-[60] bg-white dark:bg-zinc-950 border-t border-slate-200/80 dark:border-zinc-800 flex flex-col justify-between overflow-y-auto px-6 py-6 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navigation mobile"
      >
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
            <span>Ouvert 24h/24 • Urgences & Garde</span>
          </div>

          <nav className="flex flex-col gap-2" aria-label="Navigation mobile">
            {navItems.map((item) => {
              const isActive = activeHref === item.href;
              return (
                <a
                  key={`${item.href}-${item.label}`}
                  href={item.href}
                  onClick={(e) => handleAnchorClick(e, item.href)}
                  className={`flex items-center justify-between min-h-[48px] px-4 rounded-xl text-base font-semibold border transition-colors ${
                    isActive
                      ? 'border-emerald-200 bg-emerald-50 text-[#0A4223] dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-slate-100 dark:border-zinc-800 text-slate-800 dark:text-zinc-100 hover:bg-slate-50 dark:hover:bg-zinc-900'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#106B3A]" aria-hidden="true" />
                </a>
              );
            })}
            <a
              href="#faq"
              onClick={(e) => handleAnchorClick(e, '#faq')}
              className="flex items-center justify-between min-h-[48px] px-4 rounded-xl text-base font-semibold border border-slate-100 dark:border-zinc-800 text-slate-800 dark:text-zinc-100 hover:bg-slate-50 dark:hover:bg-zinc-900"
            >
              <span>Questions fréquentes (FAQ)</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#106B3A]" aria-hidden="true" />
            </a>
          </nav>

          <a
            href="#contact"
            onClick={(e) => handleAnchorClick(e, '#contact')}
            className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-[#F7FAF8] dark:bg-zinc-900 text-slate-800 dark:text-zinc-100"
          >
            <MapPin className="w-5 h-5 shrink-0 text-[#DC2626] mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-bold">Enco5 – Sangoyah, Ratoma</p>
              <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
                Voir l’adresse et l’itinéraire Google Maps
              </p>
            </div>
          </a>
        </div>

        <div className="pt-6 mt-6 border-t border-slate-200 dark:border-zinc-800 space-y-3 pb-4">
          <a
            href={primaryWaHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenu}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl bg-[#0A4223] text-white text-sm font-semibold shadow-sm"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Prendre RDV sur WhatsApp</span>
          </a>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={buildPhoneHref(contact.phoneDisplay)}
              onClick={closeMenu}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 text-xs font-semibold tabular-nums"
            >
              <Phone className="w-4 h-4 shrink-0 text-[#106B3A]" aria-hidden="true" />
              <span>Appeler</span>
            </a>

            <button
              type="button"
              onClick={handleSaveContact}
              className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-100 text-xs font-semibold"
            >
              {savedVcard ? (
                <>
                  <Check className="w-4 h-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>Enregistré</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 shrink-0 text-[#106B3A]" aria-hidden="true" />
                  <span>Fiche (.vcf)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );

  return (
    <>
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/95 dark:bg-zinc-950/95 border-b border-slate-200/80 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          {renderBrandLockup()}
          {renderDesktopNav()}
          <div className="flex items-center gap-2 shrink-0">
            {renderTesterButton()}
            {renderDesktopActions()}
            {renderMobileActions()}
          </div>
        </div>
      </header>
      {renderMobileDrawer()}
    </>
  );
}
