import { useCallback, useEffect, useState } from 'react';
import { Loader2, Plus, Trash2, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type {
  EventCategory,
  Facility,
  FaqItem,
  Testimonial,
  WhyChooseItem,
} from '../../types.ts';

type SectionKey = 'facilities' | 'events' | 'testimonials' | 'faqs' | 'why';

export function ContentTab() {
  const [section, setSection] = useState<SectionKey>('facilities');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [events, setEvents] = useState<EventCategory[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [whyItems, setWhyItems] = useState<WhyChooseItem[]>([]);

  // Inline creation drafts
  const [newFacility, setNewFacility] = useState({ title: '', description: '', icon: 'sparkles', imageUrl: '', displayOrder: 0 });
  const [newEvent, setNewEvent] = useState({ title: '', description: '', imageUrl: '', displayOrder: 0 });
  const [newTestimonial, setNewTestimonial] = useState({ customerName: '', eventType: 'Traditional Wedding', review: '', rating: 5, isSample: false });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '', displayOrder: 0 });
  const [newWhy, setNewWhy] = useState({ title: '', description: '', icon: 'award', displayOrder: 0 });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/content');
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Failed to load content.');
      setFacilities(payload.facilities || []);
      setEvents(payload.eventCategories || []);
      setTestimonials(payload.testimonials || []);
      setFaqs(payload.faqs || []);
      setWhyItems(payload.whyChooseUs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2500);
  };

  const apiMutate = async (url: string, method: string, body?: unknown, successMsg = 'Saved') => {
    setError(null);
    const res = await authFetch(url, {
      method,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(payload?.error || 'Action failed.');
      return false;
    }
    flash(successMsg);
    await load();
    return true;
  };

  const tabs: { key: SectionKey; label: string }[] = [
    { key: 'facilities', label: 'Facilities' },
    { key: 'events', label: 'Event Categories' },
    { key: 'testimonials', label: 'Testimonials' },
    { key: 'faqs', label: 'FAQs' },
    { key: 'why', label: 'Why Choose Us' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#35271F]">
          Website Content
        </h1>
        <p className="mt-1 text-sm text-[#655246]">
          Changes published here reflect immediately on the public Sri Lakshmi Mahal website.
        </p>
      </div>

      {/* Section tabs */}
      <div className="flex flex-wrap gap-1 border-b border-[#EDE3D2]">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setSection(t.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              section === t.key
                ? 'border-[#C5A46D] text-[#35271F]'
                : 'border-transparent text-[#655246] hover:text-[#35271F]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {notice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm text-[#655246]">
          <Loader2 className="w-4 h-4 animate-spin text-[#A6844C]" /> Loading content...
        </div>
      ) : (
        <>
          {section === 'facilities' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#EDE3D2] p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                <input
                  placeholder="Facility title"
                  value={newFacility.title}
                  onChange={(e) => setNewFacility({ ...newFacility, title: e.target.value })}
                  className="px-3 py-2 border border-[#EDE3D2]"
                />
                <input
                  placeholder="Short description"
                  value={newFacility.description}
                  onChange={(e) => setNewFacility({ ...newFacility, description: e.target.value })}
                  className="px-3 py-2 border border-[#EDE3D2] lg:col-span-2"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (await apiMutate('/api/admin/facilities', 'POST', { ...newFacility, isActive: true }, 'Facility added.')) {
                      setNewFacility({ title: '', description: '', icon: 'sparkles', imageUrl: '', displayOrder: 0 });
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#35271F] text-[#FFFDF7] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Facility
                </button>
              </div>
              <div className="bg-white border border-[#EDE3D2] divide-y divide-[#EDE3D2]">
                {facilities.map((f) => (
                  <div key={f.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium text-[#35271F]">{f.title}</p>
                      <p className="text-xs text-[#655246]">{f.description}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <label className="inline-flex items-center gap-1.5 text-xs text-[#655246] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={f.isActive}
                          onChange={() => apiMutate(`/api/admin/facilities/${f.id}`, 'PATCH', { isActive: !f.isActive }, 'Facility visibility updated.')}
                          className="accent-[#A6844C]"
                        />
                        Active
                      </label>
                      <button
                        type="button"
                        onClick={() => apiMutate(`/api/admin/facilities/${f.id}`, 'DELETE', undefined, 'Facility removed.')}
                        className="p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                        aria-label={`Delete ${f.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'events' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#EDE3D2] p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                <input
                  placeholder="Event category title"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  className="px-3 py-2 border border-[#EDE3D2]"
                />
                <input
                  placeholder="Short description"
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                  className="px-3 py-2 border border-[#EDE3D2] lg:col-span-2"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (await apiMutate('/api/admin/events', 'POST', { ...newEvent, isActive: true }, 'Event category added.')) {
                      setNewEvent({ title: '', description: '', imageUrl: '', displayOrder: 0 });
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#35271F] text-[#FFFDF7] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Event
                </button>
              </div>
              <div className="bg-white border border-[#EDE3D2] divide-y divide-[#EDE3D2]">
                {events.map((ev) => (
                  <div key={ev.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium text-[#35271F]">{ev.title}</p>
                      <p className="text-xs text-[#655246]">{ev.description}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <label className="inline-flex items-center gap-1.5 text-xs text-[#655246] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={ev.isActive}
                          onChange={() => apiMutate(`/api/admin/events/${ev.id}`, 'PATCH', { isActive: !ev.isActive }, 'Event category updated.')}
                          className="accent-[#A6844C]"
                        />
                        Active
                      </label>
                      <button
                        type="button"
                        onClick={() => apiMutate(`/api/admin/events/${ev.id}`, 'DELETE', undefined, 'Event category removed.')}
                        className="p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'testimonials' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#EDE3D2] p-5 space-y-3 text-sm">
                <div className="grid sm:grid-cols-3 gap-3">
                  <input
                    placeholder="Customer name"
                    value={newTestimonial.customerName}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, customerName: e.target.value })}
                    className="px-3 py-2 border border-[#EDE3D2]"
                  />
                  <input
                    placeholder="Event type"
                    value={newTestimonial.eventType}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, eventType: e.target.value })}
                    className="px-3 py-2 border border-[#EDE3D2]"
                  />
                  <select
                    value={newTestimonial.rating}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, rating: Number(e.target.value) })}
                    className="px-3 py-2 border border-[#EDE3D2] bg-white"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>{r} Stars</option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  placeholder="Verified review text..."
                  value={newTestimonial.review}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, review: e.target.value })}
                  className="w-full px-3 py-2 border border-[#EDE3D2]"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs text-[#655246] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newTestimonial.isSample}
                      onChange={(e) => setNewTestimonial({ ...newTestimonial, isSample: e.target.checked })}
                      className="accent-[#A6844C]"
                    />
                    Mark as sample demonstration review
                  </label>
                  <button
                    type="button"
                    onClick={async () => {
                      if (await apiMutate('/api/admin/testimonials', 'POST', { ...newTestimonial, isPublished: true }, 'Testimonial added.')) {
                        setNewTestimonial({ customerName: '', eventType: 'Traditional Wedding', review: '', rating: 5, isSample: false });
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#35271F] text-[#FFFDF7] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Testimonial
                  </button>
                </div>
              </div>
              <div className="bg-white border border-[#EDE3D2] divide-y divide-[#EDE3D2]">
                {testimonials.map((t) => (
                  <div key={t.id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium text-[#35271F]">
                        {t.customerName}{' '}
                        <span className="text-xs font-normal text-[#655246]">
                          · {t.eventType} · {t.rating}/5 {t.isSample ? '· Sample Demo' : ''}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-[#655246] leading-relaxed">{t.review}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <label className="inline-flex items-center gap-1.5 text-xs text-[#655246] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={t.isPublished}
                          onChange={() => apiMutate(`/api/admin/testimonials/${t.id}`, 'PATCH', { isPublished: !t.isPublished }, 'Testimonial updated.')}
                          className="accent-[#A6844C]"
                        />
                        Published
                      </label>
                      <button
                        type="button"
                        onClick={() => apiMutate(`/api/admin/testimonials/${t.id}`, 'DELETE', undefined, 'Testimonial deleted.')}
                        className="p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'faqs' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#EDE3D2] p-5 space-y-3 text-sm">
                <input
                  placeholder="Question"
                  value={newFaq.question}
                  onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                  className="w-full px-3 py-2 border border-[#EDE3D2]"
                />
                <textarea
                  rows={2}
                  placeholder="Answer"
                  value={newFaq.answer}
                  onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                  className="w-full px-3 py-2 border border-[#EDE3D2]"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={async () => {
                      if (await apiMutate('/api/admin/faqs', 'POST', { ...newFaq, isPublished: true }, 'FAQ added.')) {
                        setNewFaq({ question: '', answer: '', displayOrder: 0 });
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#35271F] text-[#FFFDF7] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add FAQ
                  </button>
                </div>
              </div>
              <div className="bg-white border border-[#EDE3D2] divide-y divide-[#EDE3D2]">
                {faqs.map((f) => (
                  <div key={f.id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium text-[#35271F]">{f.question}</p>
                      <p className="mt-1 text-xs text-[#655246] leading-relaxed">{f.answer}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <label className="inline-flex items-center gap-1.5 text-xs text-[#655246] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={f.isPublished}
                          onChange={() => apiMutate(`/api/admin/faqs/${f.id}`, 'PATCH', { isPublished: !f.isPublished }, 'FAQ updated.')}
                          className="accent-[#A6844C]"
                        />
                        Published
                      </label>
                      <button
                        type="button"
                        onClick={() => apiMutate(`/api/admin/faqs/${f.id}`, 'DELETE', undefined, 'FAQ deleted.')}
                        className="p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'why' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#EDE3D2] p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                <input
                  placeholder="Feature title"
                  value={newWhy.title}
                  onChange={(e) => setNewWhy({ ...newWhy, title: e.target.value })}
                  className="px-3 py-2 border border-[#EDE3D2]"
                />
                <input
                  placeholder="Short description"
                  value={newWhy.description}
                  onChange={(e) => setNewWhy({ ...newWhy, description: e.target.value })}
                  className="px-3 py-2 border border-[#EDE3D2] lg:col-span-2"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (await apiMutate('/api/admin/why-choose', 'POST', { ...newWhy, isActive: true }, 'Feature added.')) {
                      setNewWhy({ title: '', description: '', icon: 'award', displayOrder: 0 });
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#35271F] text-[#FFFDF7] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Feature
                </button>
              </div>
              <div className="bg-white border border-[#EDE3D2] divide-y divide-[#EDE3D2]">
                {whyItems.map((item) => (
                  <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium text-[#35271F]">{item.title}</p>
                      <p className="text-xs text-[#655246]">{item.description}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <label className="inline-flex items-center gap-1.5 text-xs text-[#655246] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.isActive}
                          onChange={() => apiMutate(`/api/admin/why-choose/${item.id}`, 'PATCH', { isActive: !item.isActive }, 'Feature updated.')}
                          className="accent-[#A6844C]"
                        />
                        Active
                      </label>
                      <button
                        type="button"
                        onClick={() => apiMutate(`/api/admin/why-choose/${item.id}`, 'DELETE', undefined, 'Feature deleted.')}
                        className="p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
