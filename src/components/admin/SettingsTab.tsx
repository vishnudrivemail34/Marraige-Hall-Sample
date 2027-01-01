import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Save, ShieldCheck } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { OwnerProfile, WebsiteSettings } from '../../types.ts';

export function SettingsTab() {
  const [form, setForm] = useState<WebsiteSettings | null>(null);
  const [owner, setOwner] = useState<OwnerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await authFetch('/api/admin/content');
        const payload = await res.json();
        if (!res.ok) throw new Error(payload?.error || 'Failed to load settings.');
        setForm(payload.settings);
        setOwner(payload.owner);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load settings.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError(null);
    setSavedNotice(false);
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          mandapamName: form.mandapamName,
          tagline: form.tagline,
          heroHeading: form.heroHeading,
          heroTagline: form.heroTagline,
          heroCaption: form.heroCaption,
          description: form.description,
          storyText: form.storyText,
          visionText: form.visionText,
          hospitalityText: form.hospitalityText,
          hallCapacity: form.hallCapacity,
          diningCapacity: form.diningCapacity,
          parkingInfo: form.parkingInfo,
          phone: form.phone,
          whatsapp: form.whatsapp,
          email: form.email,
          address: form.address,
          mapUrl: form.mapUrl,
          instagramUrl: form.instagramUrl,
          facebookUrl: form.facebookUrl,
          youtubeUrl: form.youtubeUrl,
          logoUrl: form.logoUrl,
          heroImageUrl: form.heroImageUrl,
          aboutImageUrl: form.aboutImageUrl,
          footerCredit: form.footerCredit,
          footerTagline: form.footerTagline,
        }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Failed to save settings.');
      setForm(payload.settings);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <div className="py-16 flex items-center justify-center gap-2 text-sm text-[#655246]">
        <Loader2 className="w-4 h-4 animate-spin text-[#A6844C]" /> Loading settings...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#35271F]">
            Venue &amp; Contact Settings
          </h1>
          <p className="mt-1 text-sm text-[#655246]">
            Update branding, hero messaging, contact numbers, WhatsApp number, and map embed URL.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#35271F] text-[#FFFDF7] hover:bg-[#241913] cursor-pointer disabled:opacity-60 whitespace-nowrap"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs">{error}</div>
      )}
      {savedNotice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
          Settings saved and published to the public website.
        </div>
      )}

      {/* Owner security info */}
      {owner && (
        <div className="p-5 bg-[#F7F1E5] border border-[#C5A46D]/45 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#A6844C] shrink-0 mt-0.5" />
          <div className="text-xs text-[#655246] leading-relaxed">
            <p className="font-semibold text-[#35271F]">Authorized Venue Owner Account</p>
            <p className="mt-0.5">
              Signed in as <span className="font-mono text-[#35271F]">{owner.email}</span> (Google
              Sign-In via Firebase Authentication). Single-owner enforcement blocks all other
              accounts from reading or modifying venue records. Password management is handled
              directly through your Google account security settings.
            </p>
          </div>
        </div>
      )}

      {/* Business & Hero Branding */}
      <div className="bg-white border border-[#EDE3D2] p-6 space-y-4 text-sm">
        <h2 className="font-display text-2xl font-semibold text-[#35271F] border-b border-[#EDE3D2] pb-2">
          Brand &amp; Hero Messaging
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs text-[#655246]">Mandapam Name</span>
            <input
              value={form.mandapamName}
              onChange={(e) => setForm({ ...form, mandapamName: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[#655246]">Brand Tagline</span>
            <input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[#655246]">Hero Heading</span>
            <input
              value={form.heroHeading}
              onChange={(e) => setForm({ ...form, heroHeading: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[#655246]">Hero Tagline</span>
            <input
              value={form.heroTagline}
              onChange={(e) => setForm({ ...form, heroTagline: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
        </div>
        <label className="block">
          <span className="text-xs text-[#655246]">Hero Caption</span>
          <textarea
            rows={2}
            value={form.heroCaption}
            onChange={(e) => setForm({ ...form, heroCaption: e.target.value })}
            className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
          />
        </label>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs text-[#655246]">Hero Image URL</span>
            <input
              value={form.heroImageUrl}
              onChange={(e) => setForm({ ...form, heroImageUrl: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[#655246]">About Section Image URL</span>
            <input
              value={form.aboutImageUrl}
              onChange={(e) => setForm({ ...form, aboutImageUrl: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
        </div>
      </div>

      {/* About & Capacity */}
      <div className="bg-white border border-[#EDE3D2] p-6 space-y-4 text-sm">
        <h2 className="font-display text-2xl font-semibold text-[#35271F] border-b border-[#EDE3D2] pb-2">
          About &amp; Venue Capacity
        </h2>
        <label className="block">
          <span className="text-xs text-[#655246]">Introduction</span>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
          />
        </label>
        <label className="block">
          <span className="text-xs text-[#655246]">Our Story</span>
          <textarea
            rows={2}
            value={form.storyText}
            onChange={(e) => setForm({ ...form, storyText: e.target.value })}
            className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
          />
        </label>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs text-[#655246]">Our Vision</span>
            <textarea
              rows={2}
              value={form.visionText}
              onChange={(e) => setForm({ ...form, visionText: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[#655246]">Hospitality</span>
            <textarea
              rows={2}
              value={form.hospitalityText}
              onChange={(e) => setForm({ ...form, hospitalityText: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <label className="block">
            <span className="text-xs text-[#655246]">Main Hall Capacity</span>
            <input
              value={form.hallCapacity}
              onChange={(e) => setForm({ ...form, hallCapacity: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[#655246]">Dining Capacity</span>
            <input
              value={form.diningCapacity}
              onChange={(e) => setForm({ ...form, diningCapacity: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[#655246]">Parking Info</span>
            <input
              value={form.parkingInfo}
              onChange={(e) => setForm({ ...form, parkingInfo: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
        </div>
      </div>

      {/* Contact & WhatsApp */}
      <div className="bg-white border border-[#EDE3D2] p-6 space-y-4 text-sm">
        <h2 className="font-display text-2xl font-semibold text-[#35271F] border-b border-[#EDE3D2] pb-2">
          Contact Details &amp; WhatsApp
        </h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <label className="block">
            <span className="text-xs text-[#655246]">Phone Number</span>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[#655246]">WhatsApp (digits, with country code)</span>
            <input
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              placeholder="919876543210"
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[#655246]">Email Address</span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
        </div>
        <label className="block">
          <span className="text-xs text-[#655246]">Full Venue Address</span>
          <textarea
            rows={2}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
          />
        </label>
        <label className="block">
          <span className="text-xs text-[#655246]">Google Maps Embed URL</span>
          <input
            value={form.mapUrl}
            onChange={(e) => setForm({ ...form, mapUrl: e.target.value })}
            className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
          />
        </label>
        <div className="grid sm:grid-cols-3 gap-4">
          <label className="block">
            <span className="text-xs text-[#655246]">Instagram URL</span>
            <input
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[#655246]">Facebook URL</span>
            <input
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[#655246]">YouTube URL</span>
            <input
              value={form.youtubeUrl}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
        </div>
      </div>

      {/* Footer attribution */}
      <div className="bg-white border border-[#EDE3D2] p-6 space-y-4 text-sm">
        <h2 className="font-display text-2xl font-semibold text-[#35271F] border-b border-[#EDE3D2] pb-2">
          Footer Credit
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs text-[#655246]">Agency Credit</span>
            <input
              value={form.footerCredit}
              onChange={(e) => setForm({ ...form, footerCredit: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
          <label className="block">
            <span className="text-xs text-[#655246]">Agency Tagline</span>
            <input
              value={form.footerTagline}
              onChange={(e) => setForm({ ...form, footerTagline: e.target.value })}
              className="mt-1 w-full px-3 py-2 border border-[#EDE3D2]"
            />
          </label>
        </div>
      </div>
    </form>
  );
}
