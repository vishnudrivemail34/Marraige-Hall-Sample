import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  venueName: string;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Facilities', href: '#facilities' },
  { label: 'Events', href: '#events' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ venueName }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const headerClasses = scrolled
    ? 'bg-[#FFFDF7]/95 backdrop-blur-md border-b border-[#EDE3D2] text-[#35271F] shadow-sm'
    : 'bg-gradient-to-b from-[#241913]/75 to-transparent text-[#FFFDF7] border-b border-transparent';

  return (
    <header className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${headerClasses}`}>
      <div className="max-w-7xl mx-auto px-5 md:px-10 h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#home"
          className="font-display text-2xl md:text-[26px] font-semibold tracking-tight whitespace-nowrap shrink-0 transition-opacity hover:opacity-85"
        >
          {venueName}
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium"
          aria-label="Primary Navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap shrink-0 relative py-1 transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 after:bg-[#C5A46D] after:transition-all after:duration-200 hover:after:w-full ${
                scrolled
                  ? 'text-[#655246] hover:text-[#35271F]'
                  : 'text-[#FFFDF7]/90 hover:text-[#FFFDF7]'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#enquiry"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 rounded-sm bg-[#C5A46D] text-[#241913] hover:bg-[#DEC89E]"
          >
            Book Venue
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`md:hidden inline-flex items-center justify-center w-11 h-11 rounded-sm transition-colors ${
              scrolled
                ? 'text-[#35271F] hover:bg-[#EDE3D2]/60'
                : 'text-[#FFFDF7] hover:bg-white/10'
            }`}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#FFFDF7] text-[#35271F] border-b border-[#EDE3D2] px-5 pt-2 pb-6 shadow-lg">
          <nav className="flex flex-col divide-y divide-[#EDE3D2]/80" aria-label="Mobile Navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3.5 text-base font-medium text-[#35271F] hover:text-[#A6844C] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <a
            href="#enquiry"
            onClick={() => setMobileOpen(false)}
            className="mt-4 w-full inline-flex items-center justify-center px-5 py-3 text-sm font-medium rounded-sm bg-[#35271F] text-[#FFFDF7] hover:bg-[#241913] transition-colors"
          >
            Book Your Celebration
          </a>
        </div>
      )}
    </header>
  );
}
