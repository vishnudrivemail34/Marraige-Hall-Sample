import { Star } from 'lucide-react';
import { SectionHeader } from '../Ornament.tsx';
import type { Testimonial } from '../../types.ts';

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  if (testimonials.length === 0) return null;

  const hasSampleEntries = testimonials.some((t) => t.isSample);

  return (
    <section className="relative py-24 md:py-32 bg-[#F7F1E5] border-b border-[#EDE3D2] overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,rgba(197,164,109,0.12)_0%,transparent_65%)]"
        aria-hidden="true"
      />
      <div className="relative max-w-7xl mx-auto px-5 md:px-10">
        <SectionHeader
          eyebrow="Guest Reflections"
          heading="Words That Warm Our Hearts"
          tagline="Your Happiness Is Our Greatest Achievement."
          caption="Every smile and every celebration inspires us to create more memorable experiences."
        />

        {hasSampleEntries && (
          <p className="mt-6 text-center text-xs text-[#655246] max-w-xl mx-auto leading-relaxed">
            Demonstration notice: Reviews labelled &ldquo;Demo&rdquo; below are sample layout placeholders. Authentic client reviews can be published anytime by the venue owner.
          </p>
        )}

        <div className="mt-14 grid md:grid-cols-3 gap-7">
          {testimonials.map((item) => (
            <article
              key={item.id}
              className="p-8 rounded-lg bg-[#FFFDF7] border border-[#EDE3D2] shadow-sm flex flex-col justify-between"
            >
              <div>
                <div
                  className="flex items-center gap-1 text-[#C5A46D]"
                  aria-label={`${item.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < item.rating ? 'fill-[#C5A46D] text-[#C5A46D]' : 'text-[#EDE3D2]'
                      }`}
                    />
                  ))}
                </div>

                <blockquote className="mt-5 font-display text-[21px] leading-[1.45] text-[#35271F]">
                  &ldquo;{item.review}&rdquo;
                </blockquote>
              </div>

              <div className="mt-7 pt-5 border-t border-[#EDE3D2]">
                <p className="text-sm font-semibold text-[#35271F]">
                  {item.customerName}
                </p>
                <p className="mt-0.5 text-xs text-[#655246]">
                  {item.eventType}
                  {item.isSample && (
                    <>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="text-[#A6844C]">Sample Demo Entry</span>
                    </>
                  )}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
