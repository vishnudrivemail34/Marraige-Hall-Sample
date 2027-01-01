import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X, Expand } from 'lucide-react';
import { SectionHeader } from '../Ornament.tsx';
import { SafeImage } from '../SafeImage.tsx';
import type { GalleryImage } from '../../types.ts';

interface GallerySectionProps {
  images: GalleryImage[];
}

export function GallerySection({ images }: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(images.map((img) => img.category)));
    return ['All', ...unique];
  }, [images]);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return images;
    return images.filter((img) => img.category === activeCategory);
  }, [images, activeCategory]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % filtered.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightboxIndex, filtered.length]);

  if (images.length === 0) return null;

  const activeImage = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <section id="gallery" className="py-24 md:py-32 bg-[#241913] text-[#FFFDF7]">
      <div className="max-w-7xl mx-auto px-5 md:px-10">
        <SectionHeader
          eyebrow="Photo Gallery"
          heading="Moments Worth Remembering"
          tagline="A Thousand Memories. One Beautiful Place."
          caption="Explore the beauty, happiness and unforgettable moments celebrated at our venue."
          dark
        />

        {/* Interactive category filter controls */}
        <div
          className="mt-12 flex flex-wrap items-center justify-center gap-2"
          role="tablist"
          aria-label="Gallery categories"
        >
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveCategory(cat);
                  setLightboxIndex(null);
                }}
                className={`px-4 py-2 text-xs md:text-sm font-medium whitespace-nowrap shrink-0 rounded-sm transition-colors duration-200 cursor-pointer ${
                  active
                    ? 'bg-[#C5A46D] text-[#241913]'
                    : 'bg-transparent text-[#DEC89E]/85 border border-[#C5A46D]/30 hover:border-[#C5A46D] hover:text-[#FFFDF7]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Masonry-style responsive composition */}
        <div className="mt-12 columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {filtered.map((img, idx) => {
            const tall = idx % 3 === 1;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group relative block w-full break-inside-avoid rounded-lg overflow-hidden bg-[#35271F] border border-[#C5A46D]/25 shadow-md text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] cursor-pointer"
                aria-label={`View ${img.title} in full screen`}
              >
                <div className={tall ? 'aspect-[4/5]' : 'aspect-[4/3]'}>
                  <SafeImage
                    src={img.imageUrl}
                    alt={img.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    fallbackTitle={img.title}
                    fallbackSubtitle={img.category}
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A110C]/85 via-[#1A110C]/20 to-transparent opacity-85 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#DEC89E] tracking-wide">
                        {img.category}
                      </p>
                      <h3 className="font-display text-xl text-[#FFFDF7] font-medium leading-snug">
                        {img.title}
                      </h3>
                    </div>
                    <span className="w-8 h-8 flex items-center justify-center border border-[#DEC89E]/50 text-[#FFFDF7] shrink-0 transition-colors group-hover:bg-[#C5A46D] group-hover:text-[#241913] group-hover:border-[#C5A46D]">
                      <Expand className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accessible full-screen lightbox viewer */}
      {activeImage && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#140D09]/95 backdrop-blur-sm flex items-center justify-center p-4 md:p-10"
          role="dialog"
          aria-modal="true"
          aria-label={activeImage.title}
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-5 right-5 w-11 h-11 flex items-center justify-center text-[#FFFDF7] border border-[#C5A46D]/40 hover:bg-[#C5A46D] hover:text-[#241913] transition-colors cursor-pointer"
            aria-label="Close gallery viewer"
          >
            <X className="w-5 h-5" />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex - 1 + filtered.length) % filtered.length);
                }}
                className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-[#FFFDF7] bg-[#241913]/80 border border-[#C5A46D]/40 hover:bg-[#C5A46D] hover:text-[#241913] transition-colors cursor-pointer"
                aria-label="Previous photograph"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % filtered.length);
                }}
                className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center text-[#FFFDF7] bg-[#241913]/80 border border-[#C5A46D]/40 hover:bg-[#C5A46D] hover:text-[#241913] transition-colors cursor-pointer"
                aria-label="Next photograph"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div
            className="max-w-5xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full max-h-[75vh] overflow-hidden border border-[#C5A46D]/30 bg-[#241913]">
              <SafeImage
                src={activeImage.imageUrl}
                alt={activeImage.title}
                className="w-full max-h-[75vh] object-contain mx-auto"
                fallbackTitle={activeImage.title}
              />
            </div>
            <div className="mt-4 w-full flex flex-wrap items-center justify-between gap-2 text-sm">
              <div>
                <h3 className="font-display text-2xl text-[#FFFDF7]">{activeImage.title}</h3>
                <p className="text-xs text-[#DEC89E]">{activeImage.category}</p>
              </div>
              <p className="font-mono text-xs tabular-nums text-[#DEC89E]/75">
                {lightboxIndex + 1} / {filtered.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
