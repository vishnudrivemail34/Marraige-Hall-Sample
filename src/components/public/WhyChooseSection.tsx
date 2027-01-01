import { SectionHeader } from '../Ornament.tsx';
import { VenueIcon } from '../VenueIcon.tsx';
import type { WhyChooseItem } from '../../types.ts';

interface WhyChooseSectionProps {
  items: WhyChooseItem[];
}

export function WhyChooseSection({ items }: WhyChooseSectionProps) {
  if (items.length === 0) return null;

  return (
    <section className="py-24 md:py-32 bg-[#FFFDF7] border-b border-[#EDE3D2]">
      <div className="max-w-7xl mx-auto px-5 md:px-10">
        <SectionHeader
          eyebrow="Why Choose Us"
          heading="Excellence in Every Celebration"
          tagline="More Than a Venue. A Place for Memories."
          caption="We believe every special occasion deserves exceptional care, comfort and attention to detail."
        />

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-8 md:p-9 rounded-lg border border-[#EDE3D2] bg-[#FFFDF7] shadow-sm transition-all duration-200 hover:border-[#C5A46D]/70 hover:shadow-md"
            >
              <VenueIcon name={item.icon} className="w-6 h-6 text-[#A6844C]" />
              <h3 className="mt-5 font-display text-2xl font-semibold text-[#35271F]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm md:text-[15px] leading-relaxed text-[#655246]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
