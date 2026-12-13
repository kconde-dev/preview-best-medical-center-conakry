import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { ResolvedClientConfig } from '../types/client';
import type { ThemeTokens } from '../utils/themeEngine';
import { buildPhoneHref, buildWhatsAppUrl } from '../utils/whatsapp';

interface FooterProps {
  config: ResolvedClientConfig;
  tokens: ThemeTokens;
}

export function Footer({ config }: FooterProps) {
  const { brand, contact } = config;

  const waHref = buildWhatsAppUrl(
    contact.whatsapp,
    `Bonjour ${brand.name}, je souhaite prendre rendez-vous ou contacter la polyclinique.`
  );

  const quickLinks = [
    { label: 'Nos pôles de soins', href: '#services' },
    { label: 'Pourquoi nous choisir', href: '#atouts' },
    { label: 'Avis patients', href: '#temoignages' },
    { label: 'Rendez-vous WhatsApp', href: '#offres' },
    { label: 'Galerie clinique', href: '#galerie' },
    { label: 'Questions fréquentes', href: '#faq' },
    { label: 'Contact & Accès', href: '#contact' },
  ];

  return (
    <footer className="w-full bg-[#072616] text-white border-t border-emerald-900 pt-12 pb-28 md:pb-12">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          {/* Column 1: Brand Lockup & Address */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/image_0d66585c.png"
                alt={brand.name}
                className="w-11 h-11 rounded-full object-cover shrink-0 bg-white ring-2 ring-emerald-400/30"
              />
              <div>
                <p className="font-display font-bold text-lg text-white leading-tight">
                  {brand.name}
                </p>
                <p className="text-xs text-emerald-300 font-medium">
                  Polyclinique • Enco5 – Sangoyah, Ratoma
                </p>
              </div>
            </div>

            <p className="text-sm text-emerald-100/85 leading-relaxed max-w-md">
              Polyclinique pluridisciplinaire à Conakry réunissant consultations, imagerie médicale, chirurgie, maternité, dentisterie et laboratoire d’analyses 24h/24.
            </p>

            <div className="space-y-2 text-sm">
              <p className="inline-flex items-start gap-2 text-emerald-100">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" aria-hidden="true" />
                <span>{contact.address}</span>
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-x-5 gap-y-1">
                <a
                  href={buildPhoneHref(contact.phoneDisplay)}
                  className="inline-flex items-center gap-2 min-h-[40px] font-semibold tabular-nums text-white hover:text-emerald-300 transition-colors"
                >
                  <Phone className="w-4 h-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>{contact.phoneDisplay}</span>
                </a>
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-2 min-h-[40px] font-medium text-emerald-100 hover:text-white whitespace-nowrap"
                >
                  <Mail className="w-4 h-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>{contact.email}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Navigation Links */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Navigation rapide
            </h3>
            <ul className="space-y-1.5">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex items-center min-h-[36px] text-sm text-emerald-100/90 hover:text-white hover:underline transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Emergency Hours & Direct CTA */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Urgences & Garde Continue
            </h3>
            <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Clock className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>Ouvert 24h/24 · 7j/7</span>
              </div>
              <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed">
                Accueil des urgences médicales, maternité et laboratoire en continu jour et nuit à Enco5 – Sangoyah.
              </p>
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white text-[#0A4223] text-xs sm:text-sm font-bold hover:bg-emerald-50 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0 text-[#106B3A]" aria-hidden="true" />
                  <span>WhatsApp 24h/24</span>
                </a>
                <a
                  href={contact.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-white/25 text-white text-xs sm:text-sm font-semibold hover:bg-white/10 transition-colors"
                >
                  <span>Itinéraire</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-emerald-200/80">
          <p>© 2026 {brand.name} • Enco5 – Sangoyah, Ratoma, Conakry, Guinée.</p>
          <p>Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
