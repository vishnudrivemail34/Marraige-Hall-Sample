import { ArrowUpRight } from 'lucide-react';
import { SectionHeader } from '../Ornament.tsx';
import { SafeImage } from '../SafeImage.tsx';
import type { EventCategory } from '../../types.ts';

interface EventsSectionProps {
  events: EventCategory[];
  onSelectEvent?: (title: string) => void;
}

export function EventsSection({ events, onSelectEvent }: EventsSectionProps) {
  if (events.length === 0) return null;

  const photoEvents = events.filter((e) => Boolean(e.imageUrl));
  const extraEvents = events.filter((e) => !e.imageUrl);

  return (
    <section id="events" className="py-24 md:py-32 bg-[#FFFDF7]">
      <div className="max-w-7xl mx-auto px-5 md:px-10">
        <SectionHeader
          eyebrow="Events & Celebrations"
          heading="Every Occasion, A Beautiful Story"
          tagline="One Venue. Endless Celebrations."
          caption="From sacred wedding rituals to joyful family gatherings, celebrate every milestone in style."
        />

        {/* Balanced 2x2 unique photographic event showcase */}
        <div className="mt-16 grid md:grid-cols-2 gap-8">
          {photoEvents.map((event) => (
            <article
              key={event.id}
              className="group flex flex-col rounded-lg border border-[#EDE3D2] bg-[#FFFDF7] shadow-sm hover:shadow-md overflow-hidden transition-all duration-300 hover:border-[#C5A46D]"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#241913]">
                <SafeImage
                  src={event.imageUrl}
                  alt={`${event.title} setup at Sri Lakshmi Mahal`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  fallbackTitle={event.title}
                />
              </div>

              <div className="p-6 md:p-7 flex flex-col flex-1 justify-between">
                <div>
                  <h3 className="font-display text-2xl md:text-[28px] font-semibold text-[#35271F]">
                    {event.title}
                  </h3>
                  <p className="mt-2 text-sm md:text-[15px] leading-relaxed text-[#655246]">
                    {event.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#EDE3D2]">
                  <a
                    href="#enquiry"
                    onClick={() => onSelectEvent?.(event.title)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A6844C] hover:text-[#35271F] transition-colors whitespace-nowrap"
                  >
                    <span>Enquire for {event.title}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Additional occasions in clean typographic hairline layout */}
        {extraEvents.length > 0 && (
          <div className="mt-14 pt-10 border-t border-[#C5A46D]/30">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A6844C] mb-6 text-center">
              Also Hosting
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              {extraEvents.map((event) => (
                <article
                  key={event.id}
                  className="p-6 rounded-lg bg-[#F7F1E5]/70 border border-[#EDE3D2] flex flex-col justify-between transition-colors hover:border-[#C5A46D]"
                >
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#35271F]">
                      {event.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#655246]">
                      {event.description}
                    </p>
                  </div>
                  <a
                    href="#enquiry"
                    onClick={() => onSelectEvent?.(event.title)}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#A6844C] hover:text-[#35271F] transition-colors"
                  >
                    <span>Enquire now</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
