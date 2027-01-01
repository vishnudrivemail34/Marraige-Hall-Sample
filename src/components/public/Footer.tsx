import { Instagram, Facebook, Youtube, MessageCircle } from 'lucide-react';
import { OrnamentCrest } from '../Ornament.tsx';
import { isValidSafeUrl, sanitizePhoneDigits } from '../../lib/validation.ts';
import type { WebsiteSettings } from '../../types.ts';

interface FooterProps {
  settings: WebsiteSettings | null;
}

export function Footer({ settings }: FooterProps) {
  const venueName = settings?.mandapamName || 'Sri Lakshmi Mahal';
  const tagline = settings?.tagline || 'Your Special Moments Deserve a Grand Celebration.';
  const whatsappDigits = sanitizePhoneDigits(settings?.whatsapp || '910000000000');
  const waHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    `Namaskaram ${venueName}! I would like to enquire about booking the venue.`
  )}`;
  const year = new Date().getFullYear();

  const socialLinks = [
    { label: 'Instagram', url: settings?.instagramUrl, Icon: Instagram },
    { label: 'Facebook', url: settings?.facebookUrl, Icon: Facebook },
    { label: 'YouTube', url: settings?.youtubeUrl, Icon: Youtube },
  ].filter((s) => s.url && isValidSafeUrl(s.url));

  return (
    <footer className="bg-[#241913] text-[#EDE3D2] pt-20 pb-10 border-t border-[#C5A46D]/25">
      <div className="max-w-7xl mx-auto px-5 md:px-10">
        <div className="grid md:grid-cols-12 gap-12 pb-14 border-b border-[#C5A46D]/20">
          {/* Brand column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <OrnamentCrest className="w-8 h-8 text-[#C5A46D]" />
              <span className="font-display text-3xl font-semibold text-[#FFFDF7]">
                {venueName}
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#EDE3D2]/80 max-w-sm">
              {tagline}
            </p>
            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map(({ label, url, Icon }) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-10 h-10 flex items-center justify-center border border-[#C5A46D]/35 text-[#DEC89E] hover:bg-[#C5A46D] hover:text-[#241913] transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-10 h-10 flex items-center justify-center border border-[#C5A46D]/35 text-[#DEC89E] hover:bg-[#25D366] hover:border-[#25D366] hover:text-[#112A1B] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick links (strictly public — ZERO admin links) */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#DEC89E]">
              Explore
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#EDE3D2]/80">
              <li>
                <a href="#home" className="hover:text-[#FFFDF7] transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#FFFDF7] transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#facilities" className="hover:text-[#FFFDF7] transition-colors">
                  Facilities
                </a>
              </li>
              <li>
                <a href="#events" className="hover:text-[#FFFDF7] transition-colors">
                  Events &amp; Celebrations
                </a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-[#FFFDF7] transition-colors">
                  Photo Gallery
                </a>
              </li>
              <li>
                <a href="#enquiry" className="hover:text-[#FFFDF7] transition-colors">
                  Booking Enquiry
                </a>
              </li>
            </ul>
          </div>

          {/* Contact summary */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#DEC89E]">
              Venue Desk
            </h3>
            <div className="mt-5 space-y-3 text-sm text-[#EDE3D2]/80 leading-relaxed">
              <p>{settings?.address || 'Demo Venue Address (Placeholder)'}</p>
              <p className="tabular-nums">{settings?.phone || '+91 00000 00000 (Sample)'}</p>
              <p className="break-all">
                {settings?.email || 'hello@srilakshmimahal-demo.example'}
              </p>
            </div>
          </div>
        </div>

        {/* Legal & NextGen Creative agency credit — strictly no admin link */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EDE3D2]/65 text-center sm:text-left">
          <p>
            &copy; {year} {venueName}. All rights reserved.
          </p>
          <p>
            <span className="text-[#DEC89E]">
              {settings?.footerCredit || 'Website Designed & Developed by NextGen Creative'}
            </span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{settings?.footerTagline || 'Turning Ideas Into Reality.'}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
