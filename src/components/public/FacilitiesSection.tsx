import { SectionHeader } from '../Ornament.tsx';
import { SafeImage } from '../SafeImage.tsx';
import { VenueIcon } from '../VenueIcon.tsx';
import type { Facility } from '../../types.ts';

interface FacilitiesSectionProps {
  facilities: Facility[];
}

export function FacilitiesSection({ facilities }: FacilitiesSectionProps) {
  if (facilities.length === 0) return null;

  const featured = facilities.filter((f) => Boolean(f.imageUrl)).slice(0, 4);
  const featuredIds = new Set(featured.map((f) => f.id));
  const others = facilities.filter((f) => !featuredIds.has(f.id));

  return (
    <section
      id="facilities"
      className="py-24 md:py-32 bg-[#F7F1E5] border-t border-b border-[#EDE3D2]"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-10">
        <SectionHeader
          eyebrow="Facilities & Amenities"
          heading="Comfort in Every Detail"
          tagline="Designed for Comfort. Created for Celebration."
          caption="Thoughtfully designed spaces and modern amenities to make every celebration seamless and memorable."
        />

        {/* Featured unique photographic facility cards */}
        {featured.length > 0 && (
          <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((facility) => (
              <article
                key={facility.id}
                className="group bg-[#FFFDF7] rounded-lg border border-[#EDE3D2] shadow-sm hover:shadow-md flex flex-col overflow-hidden transition-all duration-300 hover:border-[#C5A46D]/75"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EDE3D2]">
                  <SafeImage
                    src={facility.imageUrl}
                    alt={`${facility.title} at Sri Lakshmi Mahal`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    fallbackTitle={facility.title}
                  />
                </div>
                <div className="p-5 md:p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-3 text-[#A6844C] mb-2.5">
                    <VenueIcon name={facility.icon} className="w-4 h-4" />
                    <span className="h-px flex-1 bg-[#EDE3D2]" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#35271F] leading-snug">
                    {facility.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#655246]">
                    {facility.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Remaining configured facilities as clean architectural rows */}
        {others.length > 0 && (
          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 border-t border-[#C5A46D]/30">
            {others.map((facility, idx) => (
              <div
                key={facility.id}
                className="py-7 pr-6 sm:px-6 border-b border-[#EDE3D2] flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <VenueIcon name={facility.icon} className="w-5 h-5 text-[#A6844C]" />
                  <span className="font-mono text-xs tabular-nums text-[#A6844C]/70">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="font-display text-[22px] font-semibold text-[#35271F] leading-snug">
                  {facility.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#655246]">
                  {facility.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
