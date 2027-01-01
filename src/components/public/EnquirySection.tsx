import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, MessageCircle } from 'lucide-react';
import { SectionHeader } from '../Ornament.tsx';
import { sanitizePhoneDigits } from '../../lib/validation.ts';
import { SafeImage } from '../SafeImage.tsx';
import { VENUE_ASSETS } from '../../lib/constants.ts';
import type { EventCategory, WebsiteSettings } from '../../types.ts';

interface EnquirySectionProps {
  settings: WebsiteSettings | null;
  eventCategories: EventCategory[];
  unavailableDates: string[];
  preselectedEventType: string;
}

export function EnquirySection({
  settings,
  eventCategories,
  unavailableDates,
  preselectedEventType,
}: EnquirySectionProps) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [sameAsMobile, setSameAsMobile] = useState(true);
  const [eventType, setEventType] = useState(
    preselectedEventType || eventCategories[0]?.title || 'Traditional Weddings'
  );
  const [eventDate, setEventDate] = useState('');
  const [guestCount, setGuestCount] = useState('');
  const [requirements, setRequirements] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedInfo, setSubmittedInfo] = useState<{
    id: number;
    whatsappUrl: string;
    summaryDate: string;
    summaryEvent: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedEventType) {
      setEventType(preselectedEventType);
    } else if (eventCategories.length > 0 && !eventCategories.some((c) => c.title === eventType)) {
      setEventType(eventCategories[0].title);
    }
  }, [preselectedEventType, eventCategories]);

  useEffect(() => {
    if (sameAsMobile) setWhatsapp(mobile);
  }, [mobile, sameAsMobile]);

  const minDate = new Date().toISOString().slice(0, 10);
  const dateUnavailable = Boolean(eventDate && unavailableDates.includes(eventDate));
  const venueWhatsappDigits = sanitizePhoneDigits(settings?.whatsapp || '910000000000');
  const venueName = settings?.mandapamName || 'Sri Lakshmi Mahal';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmittedInfo(null);

    const effectiveWhatsapp = sameAsMobile ? mobile : whatsapp;
    const mobileDigits = sanitizePhoneDigits(mobile);
    const waDigits = sanitizePhoneDigits(effectiveWhatsapp);
    const parsedGuests = Number(guestCount);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (mobileDigits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (waDigits.length < 10) {
      setError('Please enter a valid 10-digit WhatsApp number.');
      return;
    }
    if (!eventDate) {
      setError('Please choose your preferred event date.');
      return;
    }
    if (!Number.isInteger(parsedGuests) || parsedGuests < 10 || parsedGuests > 5000) {
      setError('Please enter an expected guest count between 10 and 5,000.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          mobile: mobile.trim(),
          whatsapp: effectiveWhatsapp.trim(),
          eventType,
          eventDate,
          guestCount: parsedGuests,
          requirements: requirements.trim(),
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(payload?.error || 'Could not save your enquiry right now. Please try again.');
        return;
      }

      const enquiryId = Number(payload?.enquiry?.id);
      const message = [
        `Namaskaram ${venueName}! I have just submitted a booking enquiry.`,
        `Reference ID: #${enquiryId}`,
        `Name: ${fullName.trim()}`,
        `Event: ${eventType}`,
        `Preferred Date: ${eventDate}`,
        `Expected Guests: ${parsedGuests}`,
        requirements.trim() ? `Notes: ${requirements.trim()}` : '',
        'Please share availability and venue details.',
      ]
        .filter(Boolean)
        .join('\n');

      const whatsappUrl = `https://wa.me/${venueWhatsappDigits}?text=${encodeURIComponent(
        message
      )}`;

      setSubmittedInfo({
        id: enquiryId,
        whatsappUrl,
        summaryDate: eventDate,
        summaryEvent: eventType,
      });

      setFullName('');
      setMobile('');
      setWhatsapp('');
      setGuestCount('');
      setRequirements('');
    } catch {
      setError('Network error while saving your enquiry. Please check your connection and retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="enquiry" className="py-24 md:py-32 bg-[#FFFDF7]">
      <div className="max-w-7xl mx-auto px-5 md:px-10">
        <SectionHeader
          eyebrow="Booking Enquiry"
          heading="Reserve Your Moment of Happiness"
          tagline="Your Perfect Day Starts Here."
          caption="Tell us about your celebration. Our team will help you take the first step towards your special day."
        />

        <div className="mt-14 grid lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Ceremonial hospitality image column */}
          <div className="lg:col-span-5 relative rounded-lg overflow-hidden shadow-md border border-[#EDE3D2] min-h-[340px] bg-[#241913]">
            <SafeImage
              src={VENUE_ASSETS.brassLamps}
              alt="Traditional South Indian brass kuthuvilakku oil lamps adorned with fresh jasmine and lotus petals"
              className="w-full h-full object-cover"
              fallbackTitle={venueName}
              fallbackSubtitle="Reserve Your Auspicious Date"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#1A110C]/90 via-[#1A110C]/35 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute bottom-0 inset-x-0 p-7 text-[#FFFDF7]">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#DEC89E]">
                Personal Assistance
              </p>
              <h3 className="mt-2 font-display text-3xl font-semibold leading-snug">
                Guided From Enquiry to Celebration
              </h3>
              <p className="mt-2 text-sm text-[#EDE3D2]/88 leading-relaxed">
                Submit your preferred date below and our venue team will verify availability,
                walk you through our halls, and help coordinate your muhurtham schedule.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-lg bg-[#FFFDF7] border border-[#C5A46D]/45 shadow-sm p-6 sm:p-8 md:p-10">
          {submittedInfo ? (
            <div className="text-center py-6 space-y-5">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#F7F1E5] border border-[#C5A46D]/50 flex items-center justify-center text-[#A6844C]">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="font-display text-3xl md:text-4xl font-semibold text-[#35271F]">
                Enquiry Saved Successfully
              </h3>
              <p className="text-sm md:text-base text-[#655246] max-w-lg mx-auto leading-relaxed">
                Thank you. Your availability request for{' '}
                <span className="font-medium text-[#35271F]">{submittedInfo.summaryEvent}</span>{' '}
                on{' '}
                <span className="font-mono font-medium tabular-nums text-[#35271F]">
                  {submittedInfo.summaryDate}
                </span>{' '}
                has been recorded (Reference{' '}
                <span className="font-mono tabular-nums">#{submittedInfo.id}</span>). Please note
                that submitting an enquiry does not automatically confirm a booking until reviewed
                by the venue owner.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <a
                  href={submittedInfo.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-medium rounded-sm bg-[#25D366] text-[#112A1B] hover:bg-[#1EBE5B] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Continue on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSubmittedInfo(null)}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 text-sm font-medium rounded-sm border border-[#EDE3D2] text-[#35271F] hover:bg-[#F7F1E5] transition-colors cursor-pointer"
                >
                  Submit Another Enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {error && (
                <div
                  className="p-4 bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3"
                  role="alert"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="enq-fullname"
                    className="block text-xs font-medium uppercase tracking-[0.12em] text-[#655246] mb-2"
                  >
                    Full Name *
                  </label>
                  <input
                    id="enq-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-3 text-sm bg-[#FFFDF7] border border-[#EDE3D2] text-[#35271F] placeholder:text-[#655246]/50 focus:outline-none focus:border-[#C5A46D] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enq-mobile"
                    className="block text-xs font-medium uppercase tracking-[0.12em] text-[#655246] mb-2"
                  >
                    Mobile Number *
                  </label>
                  <input
                    id="enq-mobile"
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-3 text-sm bg-[#FFFDF7] border border-[#EDE3D2] text-[#35271F] placeholder:text-[#655246]/50 focus:outline-none focus:border-[#C5A46D] transition-colors tabular-nums"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <label
                      htmlFor="enq-whatsapp"
                      className="block text-xs font-medium uppercase tracking-[0.12em] text-[#655246]"
                    >
                      WhatsApp Number *
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs text-[#655246] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sameAsMobile}
                        onChange={(e) => setSameAsMobile(e.target.checked)}
                        className="accent-[#A6844C]"
                      />
                      Same as mobile
                    </label>
                  </div>
                  <input
                    id="enq-whatsapp"
                    type="tel"
                    required
                    disabled={sameAsMobile}
                    value={sameAsMobile ? mobile : whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-3 text-sm bg-[#FFFDF7] border border-[#EDE3D2] text-[#35271F] disabled:bg-[#F7F1E5] disabled:text-[#655246] placeholder:text-[#655246]/50 focus:outline-none focus:border-[#C5A46D] transition-colors tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enq-event"
                    className="block text-xs font-medium uppercase tracking-[0.12em] text-[#655246] mb-2"
                  >
                    Event Type *
                  </label>
                  <select
                    id="enq-event"
                    required
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full px-4 py-3 text-sm bg-[#FFFDF7] border border-[#EDE3D2] text-[#35271F] focus:outline-none focus:border-[#C5A46D] transition-colors"
                  >
                    {(eventCategories.length > 0
                      ? eventCategories.map((c) => c.title)
                      : [
                          'Traditional Weddings',
                          'Wedding Receptions',
                          'Engagement Ceremonies',
                          'Birthday Celebrations',
                          'Family Functions',
                          'Corporate Events',
                          'Other Special Occasions',
                        ]
                    ).map((title) => (
                      <option key={title} value={title}>
                        {title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="enq-date"
                    className="block text-xs font-medium uppercase tracking-[0.12em] text-[#655246] mb-2"
                  >
                    Preferred Event Date *
                  </label>
                  <input
                    id="enq-date"
                    type="date"
                    required
                    min={minDate}
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-4 py-3 text-sm bg-[#FFFDF7] border border-[#EDE3D2] text-[#35271F] focus:outline-none focus:border-[#C5A46D] transition-colors tabular-nums"
                  />
                  {dateUnavailable && (
                    <p className="mt-1.5 text-xs text-amber-800">
                      This date currently shows as reserved or blocked. You may still enquire to
                      discuss alternate slots or dates.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="enq-guests"
                    className="block text-xs font-medium uppercase tracking-[0.12em] text-[#655246] mb-2"
                  >
                    Expected Guest Count *
                  </label>
                  <input
                    id="enq-guests"
                    type="number"
                    required
                    min={10}
                    max={5000}
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full px-4 py-3 text-sm bg-[#FFFDF7] border border-[#EDE3D2] text-[#35271F] placeholder:text-[#655246]/50 focus:outline-none focus:border-[#C5A46D] transition-colors tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="enq-requirements"
                  className="block text-xs font-medium uppercase tracking-[0.12em] text-[#655246] mb-2"
                >
                  Additional Requirements
                </label>
                <textarea
                  id="enq-requirements"
                  rows={4}
                  maxLength={1500}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Share preferred muhurtham timing, catering plans, floral decor thoughts, or guest room needs..."
                  className="w-full px-4 py-3 text-sm bg-[#FFFDF7] border border-[#EDE3D2] text-[#35271F] placeholder:text-[#655246]/50 focus:outline-none focus:border-[#C5A46D] transition-colors resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 text-sm font-medium tracking-wide rounded-sm bg-[#35271F] text-[#FFFDF7] hover:bg-[#241913] disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Enquiry...</span>
                  </>
                ) : (
                  <span>Submit Booking Enquiry</span>
                )}
              </button>

              <p className="text-center text-xs text-[#655246] leading-relaxed">
                Privacy notice: Your contact details are stored securely and are visible exclusively
                to the venue owner to respond to your enquiry. Submitting this form does not
                automatically confirm a booking.
              </p>
            </form>
          )}
          </div>
        </div>
      </div>
    </section>
  );
}
