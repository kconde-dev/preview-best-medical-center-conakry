import { MessageCircle, Phone } from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import { buildPhoneHref, buildQuickRequestUrl, buildWhatsAppUrl } from '../utils/whatsapp';

interface MobileConversionDockProps {
  config: ResolvedClientConfig;
  selectedServices?: string[];
}

export function MobileConversionDock({ config, selectedServices = [] }: MobileConversionDockProps) {
  const { brand, contact, language } = config;
  const hasQueuedServices = selectedServices.length > 0;

  const waHref = hasQueuedServices
    ? buildQuickRequestUrl({
        whatsapp: contact.whatsapp,
        brandName: brand.shortName,
        needType: `Demande (${selectedServices.length} pôle${selectedServices.length > 1 ? 's' : ''})`,
        selectedItem: selectedServices.join(' + '),
        neighborhood: contact.neighborhood,
        lang: language,
      })
    : buildWhatsAppUrl(
        contact.whatsapp,
        `Bonjour ${brand.name}, je souhaite prendre rendez-vous ou contacter les urgences 24h/24.`
      );

  return (
    <>
      {/* Dual-action Mobile Sticky Bottom Bar (< md) with Safe-Area Inset */}
      <div
        className="md:hidden fixed bottom-0 inset-x-0 z-40 px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-t border-slate-200 dark:border-zinc-800 shadow-[0_-8px_24px_-10px_rgba(0,0,0,0.12)]"
        role="region"
        aria-label="Actions rapides patient"
      >
        <div className="max-w-lg mx-auto grid grid-cols-2 gap-2.5">
          <a
            href={buildPhoneHref(contact.phoneDisplay)}
            aria-label={`Appeler ${brand.shortName}`}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-900 dark:text-white text-sm font-bold whitespace-nowrap active:scale-[0.98] transition-transform"
          >
            <Phone className="w-4 h-4 shrink-0 text-[#0A4223] dark:text-emerald-400" aria-hidden="true" />
            <span>Appeler</span>
          </a>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Écrire sur WhatsApp à ${brand.shortName}`}
            className="btn-sheen inline-flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl bg-[#0A4223] hover:bg-[#106B3A] text-white text-sm font-bold whitespace-nowrap shadow-xs active:scale-[0.98] transition-transform"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>WhatsApp 24h/24</span>
            {hasQueuedServices && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-full bg-white text-[#0A4223] text-[11px] font-bold tabular-nums">
                {selectedServices.length}
              </span>
            )}
          </a>
        </div>
      </div>

      {/* Desktop-only Floating WhatsApp Pill (md+) */}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Écrire sur WhatsApp à ${brand.shortName}`}
        className="hidden md:inline-flex fixed bottom-6 right-6 z-40 items-center justify-center gap-2 min-h-[48px] px-5 rounded-full bg-[#166534] hover:bg-[#14532D] text-white shadow-lg border border-emerald-400/40 hover:-translate-y-0.5 active:scale-[0.97] transition-all duration-150 text-sm font-bold overflow-hidden"
      >
        <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>WhatsApp 24h/24</span>
      </a>
    </>
  );
}
