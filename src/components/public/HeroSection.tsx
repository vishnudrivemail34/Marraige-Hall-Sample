import { ArrowDown } from 'lucide-react';
import { OrnamentCrest } from '../Ornament.tsx';
import { SafeImage } from '../SafeImage.tsx';
import { VENUE_ASSETS } from '../../lib/constants.ts';
import type { WebsiteSettings } from '../../types.ts';

interface HeroSectionProps {
  settings: WebsiteSettings | null;
}

export function HeroSection({ settings }: HeroSectionProps) {
  const venueName = settings?.mandapamName || 'Sri Lakshmi Mahal';
  const heading = settings?.heroHeading || 'Where Dreams Meet Traditions';
  const tagline = settings?.heroTagline || 'A Grand Beginning to Your Forever.';
  const caption =
    settings?.heroCaption ||
    'Every celebration deserves a beautiful beginning. Experience elegance, tradition and unforgettable moments at Sri Lakshmi Mahal.';
  const heroImg = settings?.heroImageUrl || VENUE_ASSETS.heroHall;

  return (
    <section
      id="home"
      className="relative min-h-[100svh] flex items-center justify-center overflow-hidden bg-[#241913]"
    >
      {/* Background luxury architectural image */}
      <div className="absolute inset-0">
        <SafeImage
          src={heroImg}
          alt={`${venueName} grand South Indian wedding mandapam interior`}
          loading="eager"
          className="w-full h-full object-cover object-center scale-[1.01]"
          fallbackTitle={venueName}
          fallbackSubtitle={tagline}
        />
        {/* Measured luxury contrast scrim */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#1D130E]/70 via-[#241913]/52 to-[#1D130E]/82"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(197,164,109,0.14)_0%,transparent_65%)]"
          aria-hidden="true"
        />
      </div>

      {/* Subtle architectural double frame */}
      <div
        className="hidden sm:block absolute inset-x-6 top-24 bottom-8 border border-[#C5A46D]/25 pointer-events-none"
        aria-hidden="true"
      />

      {/* Centered editorial focal block */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 pt-28 pb-24 text-center">
        <div className="animate-hero-1 flex flex-col items-center">
          <OrnamentCrest className="w-12 h-12 text-[#DEC89E] mb-4" />
          <p className="text-xs md:text-sm font-medium tracking-[0.26em] uppercase text-[#DEC89E]">
            {venueName}
          </p>
        </div>

        <h1 className="animate-hero-2 mt-6 font-display text-[clamp(2.6rem,6vw,5rem)] font-semibold leading-[1.04] tracking-tight text-[#FFFDF7]">
          {heading}
        </h1>

        <p className="animate-hero-2 mt-4 font-display italic text-xl md:text-3xl text-[#DEC89E]">
          {tagline}
        </p>

        <p className="animate-hero-3 mt-6 max-w-2xl mx-auto text-[15px] md:text-lg leading-relaxed text-[#FFFDF7]/88">
          {caption}
        </p>

        <div className="animate-hero-3 mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="#about"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 text-sm font-medium tracking-wide rounded-sm bg-[#C5A46D] text-[#241913] hover:bg-[#DEC89E] transition-colors duration-200 whitespace-nowrap"
          >
            Explore Our Venue
          </a>
          <a
            href="#enquiry"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 text-sm font-medium tracking-wide rounded-sm border border-[#DEC89E]/75 text-[#FFFDF7] bg-[#241913]/35 backdrop-blur-sm hover:bg-[#FFFDF7]/12 transition-colors duration-200 whitespace-nowrap"
          >
            Book Your Celebration
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <a
        href="#about"
        className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 inline-flex flex-col items-center gap-1.5 text-[#DEC89E]/85 hover:text-[#FFFDF7] transition-colors"
        aria-label="Scroll to explore venue"
      >
        <span className="text-[11px] tracking-[0.2em] uppercase">Explore</span>
        <ArrowDown className="w-4 h-4 animate-scroll-cue" />
      </a>
    </section>
  );
}
