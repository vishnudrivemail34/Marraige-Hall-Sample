import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { SectionHeader } from '../Ornament.tsx';
import type { FaqItem } from '../../types.ts';

interface FaqSectionProps {
  faqs: FaqItem[];
}

export function FaqSection({ faqs }: FaqSectionProps) {
  const [openId, setOpenId] = useState<number | null>(faqs[0]?.id ?? null);

  if (faqs.length === 0) return null;

  return (
    <section id="faq" className="py-24 md:py-32 bg-[#FFFDF7]">
      <div className="max-w-4xl mx-auto px-5 md:px-10">
        <SectionHeader
          eyebrow="Frequently Asked Questions"
          heading="Everything You Need to Know"
          tagline="Clear Answers for a Perfect Celebration."
        />

        <div className="mt-14 divide-y divide-[#EDE3D2] border-t border-b border-[#EDE3D2]">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full py-6 flex items-center justify-between gap-6 text-left cursor-pointer group"
                  aria-expanded={isOpen}
                >
                  <span className="font-display text-2xl font-medium text-[#35271F] group-hover:text-[#A6844C] transition-colors leading-snug">
                    {faq.question}
                  </span>
                  <span className="w-8 h-8 shrink-0 flex items-center justify-center border border-[#C5A46D]/45 text-[#A6844C]">
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>
                {isOpen && (
                  <div className="pb-6 pr-12 text-sm md:text-[15px] leading-relaxed text-[#655246]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
