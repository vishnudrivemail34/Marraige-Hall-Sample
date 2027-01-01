import { OrnamentCrest, SectionHeader } from '../Ornament.tsx';
import { SafeImage } from '../SafeImage.tsx';
import { VENUE_ASSETS } from '../../lib/constants.ts';
import type { WebsiteSettings } from '../../types.ts';

interface AboutSectionProps {
  settings: WebsiteSettings | null;
}

export function AboutSection({ settings }: AboutSectionProps) {
  const venueName = settings?.mandapamName || 'Sri Lakshmi Mahal';
  const aboutImg = settings?.aboutImageUrl || VENUE_ASSETS.architecture;
  const description =
    settings?.description ||
    'Sri Lakshmi Mahal brings together classical South Indian architectural grace and thoughtful contemporary comfort.';
  const story = settings?.storyText || '';
  const vision = settings?.visionText || '';
  const hospitality = settings?.hospitalityText || '';

  return (
    <section id="about" className="py-24 md:py-32 bg-[#FFFDF7]">
      <div className="max-w-7xl mx-auto px-5 md:px-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Architectural image column */}
          <div className="lg:col-span-6 relative">
            <div className="relative h-full min-h-[380px] lg:min-h-[540px] overflow-hidden rounded-lg bg-[#EDE3D2] shadow-md border border-[#EDE3D2]">
              <SafeImage
                src={aboutImg}
                alt={`Traditional entrance portico at ${venueName}`}
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                fallbackTitle={venueName}
                fallbackSubtitle="Heritage South Indian Architecture"
              />
            </div>
            {/* Decorative outer hairline accent */}
            <div
              className="hidden md:block -z-10 absolute -bottom-4 -left-4 w-40 h-40 rounded-bl-lg border-b border-l border-[#C5A46D]/60 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          {/* Editorial narrative column */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <SectionHeader
              eyebrow="About Our Venue"
              heading="Tradition Meets Timeless Elegance"
              tagline="Creating Memories That Last Generations."
              caption="A place where beautiful traditions, heartfelt celebrations and warm hospitality come together."
              align="left"
            />

            <p className="mt-6 text-[15px] md:text-base leading-relaxed text-[#655246]">
              {description}
            </p>

            <div className="mt-8 space-y-6 border-t border-[#EDE3D2] pt-8">
              {story && (
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#35271F]">
                    Our Story
                  </h3>
                  <p className="mt-1.5 text-sm md:text-[15px] leading-relaxed text-[#655246]">
                    {story}
                  </p>
                </div>
              )}
              {vision && (
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#35271F]">
                    Our Vision
                  </h3>
                  <p className="mt-1.5 text-sm md:text-[15px] leading-relaxed text-[#655246]">
                    {vision}
                  </p>
                </div>
              )}
              {hospitality && (
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#35271F]">
                    Warm Hospitality
                  </h3>
                  <p className="mt-1.5 text-sm md:text-[15px] leading-relaxed text-[#655246]">
                    {hospitality}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Venue specification strip below the 2-column split */}
        <div className="mt-16 grid sm:grid-cols-3 border-t border-b border-[#C5A46D]/35 divide-y sm:divide-y-0 sm:divide-x divide-[#EDE3D2]">
          <div className="py-7 sm:px-8 text-center sm:text-left">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#A6844C]">
              Main Mandapam
            </p>
            <p className="mt-2 font-display text-2xl font-semibold text-[#35271F]">
              {settings?.hallCapacity || 'Spacious Wedding Hall'}
            </p>
          </div>
          <div className="py-7 sm:px-8 text-center sm:text-left">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#A6844C]">
              Dining Pavilion
            </p>
            <p className="mt-2 font-display text-2xl font-semibold text-[#35271F]">
              {settings?.diningCapacity || 'Dedicated Dining Hall'}
            </p>
          </div>
          <div className="py-7 sm:px-8 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4">
            <div className="text-center sm:text-left">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#A6844C]">
                Guest Convenience
              </p>
              <p className="mt-2 font-display text-2xl font-semibold text-[#35271F]">
                {settings?.parkingInfo || 'Portico & Parking'}
              </p>
            </div>
            <OrnamentCrest className="hidden xl:block w-10 h-10 text-[#C5A46D]/70 shrink-0" />
          </div>
        </div>
      </div>
    </section>
  );
}
