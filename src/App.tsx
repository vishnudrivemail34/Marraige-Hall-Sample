import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ADMIN_ROUTE_PATH } from './lib/constants.ts';
import { Navbar } from './components/public/Navbar.tsx';
import { HeroSection } from './components/public/HeroSection.tsx';
import { AboutSection } from './components/public/AboutSection.tsx';
import { FacilitiesSection } from './components/public/FacilitiesSection.tsx';
import { EventsSection } from './components/public/EventsSection.tsx';
import { GallerySection } from './components/public/GallerySection.tsx';
import { WhyChooseSection } from './components/public/WhyChooseSection.tsx';
import { TestimonialsSection } from './components/public/TestimonialsSection.tsx';
import { EnquirySection } from './components/public/EnquirySection.tsx';
import { ContactSection } from './components/public/ContactSection.tsx';
import { FaqSection } from './components/public/FaqSection.tsx';
import { Footer } from './components/public/Footer.tsx';
import { WhatsAppFloat } from './components/public/WhatsAppFloat.tsx';
import { AdminPortal } from './components/admin/AdminPortal.tsx';
import type { PublicSiteData } from './types.ts';

function PublicWebsite() {
  const [data, setData] = useState<PublicSiteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [preselectedEventType, setPreselectedEventType] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/public/site-data');
        const payload = await res.json();
        if (!res.ok) throw new Error(payload?.error || 'Unable to load venue details.');
        if (active) setData(payload);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Connection error.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFDF7] flex flex-col items-center justify-center p-6 text-[#655246]">
        <Loader2 className="w-6 h-6 animate-spin text-[#C5A46D] mb-3" />
        <p className="font-display text-2xl text-[#35271F]">Sri Lakshmi Mahal</p>
      </div>
    );
  }

  const settings = data?.settings ?? null;
  const venueName = settings?.mandapamName || 'Sri Lakshmi Mahal';

  return (
    <div className="min-h-screen bg-[#FFFDF7] text-[#35271F]">
      <Navbar venueName={venueName} />

      <main>
        {error && (
          <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 text-center text-xs text-amber-900">
            Showing baseline venue presentation while database details reconnect.
          </div>
        )}

        <HeroSection settings={settings} />
        <AboutSection settings={settings} />
        <FacilitiesSection facilities={data?.facilities || []} />
        <EventsSection
          events={data?.eventCategories || []}
          onSelectEvent={(title) => setPreselectedEventType(title)}
        />
        <GallerySection images={data?.galleryImages || []} />
        <WhyChooseSection items={data?.whyChooseUs || []} />
        <TestimonialsSection testimonials={data?.testimonials || []} />
        <EnquirySection
          settings={settings}
          eventCategories={data?.eventCategories || []}
          unavailableDates={data?.unavailableDates || []}
          preselectedEventType={preselectedEventType}
        />
        <ContactSection settings={settings} />
        <FaqSection faqs={data?.faqs || []} />
      </main>

      <Footer settings={settings} />
      <WhatsAppFloat whatsappNumber={settings?.whatsapp} venueName={venueName} />
    </div>
  );
}

export default function App() {
  const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const isAdminRoute = normalizedPath === ADMIN_ROUTE_PATH;

  if (isAdminRoute) {
    return <AdminPortal />;
  }

  return <PublicWebsite />;
}
