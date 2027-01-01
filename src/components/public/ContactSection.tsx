import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SectionHeader } from '../Ornament.tsx';
import { SafeImage } from '../SafeImage.tsx';
import { VENUE_ASSETS } from '../../lib/constants.ts';
import { sanitizePhoneDigits, isValidSafeUrl } from '../../lib/validation.ts';
import type { WebsiteSettings } from '../../types.ts';

interface ContactSectionProps {
  settings: WebsiteSettings | null;
}

export function ContactSection({ settings }: ContactSectionProps) {
  const phone = settings?.phone || '+91 00000 00000 (Sample)';
  const whatsappRaw = settings?.whatsapp || '910000000000';
  const whatsappDigits = sanitizePhoneDigits(whatsappRaw);
  const email = settings?.email || 'hello@srilakshmimahal-demo.example';
  const address =
    settings?.address ||
    'Demo Venue Address: Heritage Avenue, Sample District, Tamil Nadu (Placeholder)';
  const mapUrl = settings?.mapUrl && isValidSafeUrl(settings.mapUrl) ? settings.mapUrl : '';
  const venueName = settings?.mandapamName || 'Sri Lakshmi Mahal';
  const waHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    `Namaskaram ${venueName}! I would like to enquire about booking the venue.`
  )}`;

  return (
    <section
      id="contact"
      className="py-24 md:py-32 bg-[#F7F1E5] border-t border-b border-[#EDE3D2]"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-10">
        <SectionHeader
          eyebrow="Contact Us"
          heading="Let's Make Your Day Special"
          tagline="Your Celebration Begins With a Conversation."
          caption="Have a special occasion coming up? Connect with us and let us help you plan something beautiful."
        />

        {/* Grand venue exterior & parking courtyard banner */}
        <div className="mt-14 relative rounded-lg overflow-hidden shadow-md border border-[#EDE3D2] aspect-[16/7] min-h-[240px] max-h-[420px] bg-[#241913]">
          <SafeImage
            src={VENUE_ASSETS.parkingExterior}
            alt={`Grand sandstone exterior facade and spacious parking courtyard at ${venueName} at golden hour`}
            className="w-full h-full object-cover"
            fallbackTitle={venueName}
            fallbackSubtitle="Spacious Portico & Courtyard"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#1A110C]/80 via-[#1A110C]/20 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute bottom-0 inset-x-0 p-6 md:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-[#FFFDF7]">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#DEC89E]">
                Arrival &amp; Parking
              </p>
              <p className="mt-1 font-display text-2xl md:text-3xl font-semibold">
                Grand Portico &amp; Spacious Courtyard
              </p>
            </div>
            <p className="text-xs md:text-sm text-[#EDE3D2]/90">
              {settings?.parkingInfo || 'On-site parking available'}
            </p>
          </div>
        </div>

        <div className="mt-8 grid lg:grid-cols-12 gap-8 items-stretch">
          {/* Contact details panel */}
          <div className="lg:col-span-5 rounded-lg bg-[#FFFDF7] border border-[#EDE3D2] shadow-sm p-8 md:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-7">
              {settings?.isDemoData && (
                <p className="text-xs text-[#A6844C] border-b border-[#EDE3D2] pb-4 leading-relaxed">
                  Sample demonstration contact information is shown below. The venue owner can
                  update phone, WhatsApp, address, and map details directly in settings.
                </p>
              )}

              <div className="flex items-start gap-4">
                <Phone className="w-5 h-5 text-[#A6844C] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#655246]">
                    Phone
                  </p>
                  <p className="mt-1 text-base font-medium text-[#35271F] tabular-nums">{phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <MessageCircle className="w-5 h-5 text-[#A6844C] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#655246]">
                    WhatsApp
                  </p>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-base font-medium text-[#35271F] hover:text-[#A6844C] transition-colors tabular-nums"
                  >
                    +{whatsappDigits}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Mail className="w-5 h-5 text-[#A6844C] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#655246]">
                    Email
                  </p>
                  <a
                    href={`mailto:${email}`}
                    className="mt-1 inline-block text-base font-medium text-[#35271F] hover:text-[#A6844C] transition-colors break-all"
                  >
                    {email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-[#A6844C] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#655246]">
                    Venue Address
                  </p>
                  <p className="mt-1 text-sm md:text-[15px] leading-relaxed text-[#35271F]">
                    {address}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#EDE3D2] flex flex-col sm:flex-row gap-3">
              <a
                href="#enquiry"
                className="flex-1 inline-flex items-center justify-center px-5 py-3 text-sm font-medium rounded-sm bg-[#35271F] text-[#FFFDF7] hover:bg-[#241913] transition-colors whitespace-nowrap"
              >
                Send Enquiry
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium rounded-sm border border-[#C5A46D] text-[#35271F] hover:bg-[#F7F1E5] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#A6844C]" />
                <span>Chat Now</span>
              </a>
            </div>
          </div>

          {/* Embedded map column */}
          <div className="lg:col-span-7 rounded-lg min-h-[360px] bg-[#EDE3D2] border border-[#EDE3D2] shadow-sm overflow-hidden">
            {mapUrl ? (
              <iframe
                src={mapUrl}
                title={`Location map for ${venueName}`}
                className="w-full h-full min-h-[360px] border-0 grayscale-[18%] contrast-[1.02]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="w-full h-full min-h-[360px] flex flex-col items-center justify-center p-10 text-center bg-[#EDE3D2] text-[#655246]">
                <MapPin className="w-8 h-8 text-[#A6844C] mb-3" />
                <p className="font-display text-2xl text-[#35271F]">Venue Location Map</p>
                <p className="mt-2 text-sm max-w-sm">
                  Add a Google Maps embed URL in venue settings to display an interactive map here.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
