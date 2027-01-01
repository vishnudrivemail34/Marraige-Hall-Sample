import { MessageCircle } from 'lucide-react';
import { sanitizePhoneDigits } from '../../lib/validation.ts';

interface WhatsAppFloatProps {
  whatsappNumber?: string;
  venueName?: string;
}

export function WhatsAppFloat({ whatsappNumber, venueName = 'Sri Lakshmi Mahal' }: WhatsAppFloatProps) {
  const digits = sanitizePhoneDigits(whatsappNumber || '910000000000');
  const message = `Namaskaram ${venueName}! I would like to enquire about booking your venue for an upcoming celebration.`;
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;

  return (
    <div className="fixed bottom-5 right-5 z-40 group flex items-center gap-3">
      <span className="hidden sm:inline-block px-3 py-1.5 text-xs font-medium bg-[#241913] text-[#FFFDF7] border border-[#C5A46D]/40 shadow-md opacity-0 translate-x-2 pointer-events-none transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 whitespace-nowrap">
        Chat With Us
      </span>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat With Us on WhatsApp"
        className="relative w-14 h-14 rounded-full bg-[#25D366] text-[#FFFFFF] shadow-lg flex items-center justify-center transition-transform duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] focus-visible:ring-offset-2"
      >
        <span
          className="absolute inset-0 rounded-full bg-[#25D366] animate-whatsapp-ring pointer-events-none"
          aria-hidden="true"
        />
        <MessageCircle className="w-7 h-7 fill-current relative z-10" />
      </a>
    </div>
  );
}
