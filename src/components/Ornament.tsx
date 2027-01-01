export function OrnamentCrest({ className = 'w-10 h-10 text-[#C5A46D]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Stylized traditional temple lotus & flame emblem */}
      <path
        d="M32 6C35 12 37 16 32 23C27 16 29 12 32 6Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M32 23C38 23 44 27 46 34C39 36 35 33 32 23Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M32 23C26 23 20 27 18 34C25 36 29 33 32 23Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M14 40C20 40 26 42 32 48C38 42 44 40 50 40"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M22 52H42"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="36" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function SectionHeader({
  eyebrow,
  heading,
  tagline,
  caption,
  dark = false,
  align = 'center',
}: {
  eyebrow?: string;
  heading: string;
  tagline?: string;
  caption?: string;
  dark?: boolean;
  align?: 'center' | 'left';
}) {
  const alignCls = align === 'center' ? 'text-center mx-auto' : 'text-left';
  return (
    <div className={`max-w-2xl ${alignCls}`}>
      {eyebrow && (
        <p
          className={`text-xs font-medium tracking-[0.18em] uppercase mb-3 ${
            dark ? 'text-[#DEC89E]' : 'text-[#A6844C]'
          }`}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={`font-display text-4xl md:text-5xl font-semibold tracking-tight leading-[1.08] ${
          dark ? 'text-[#FFFDF7]' : 'text-[#35271F]'
        }`}
      >
        {heading}
      </h2>
      {tagline && (
        <p
          className={`mt-3 font-display italic text-xl md:text-2xl ${
            dark ? 'text-[#DEC89E]' : 'text-[#A6844C]'
          }`}
        >
          {tagline}
        </p>
      )}
      <div
        className={`mt-5 flex items-center gap-3 ${
          align === 'center' ? 'justify-center' : 'justify-start'
        }`}
        aria-hidden="true"
      >
        <span className="h-px w-10 bg-[#C5A46D]/60" />
        <span className="w-1.5 h-1.5 rotate-45 border border-[#C5A46D]" />
        <span className="h-px w-10 bg-[#C5A46D]/60" />
      </div>
      {caption && (
        <p
          className={`mt-5 text-[15px] md:text-base leading-relaxed ${
            dark ? 'text-[#EDE3D2]/85' : 'text-[#655246]'
          }`}
        >
          {caption}
        </p>
      )}
    </div>
  );
}
