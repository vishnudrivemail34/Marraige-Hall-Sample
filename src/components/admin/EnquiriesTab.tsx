import { useCallback, useEffect, useState } from 'react';
import {
  CalendarPlus,
  Download,
  Edit3,
  Loader2,
  MessageCircle,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import { sanitizePhoneDigits } from '../../lib/validation.ts';
import { ENQUIRY_STATUSES } from '../../lib/constants.ts';
import type { Enquiry, EnquiryStatus } from '../../types.ts';

interface EnquiriesTabProps {
  onConvertToBooking: (enquiry: Enquiry) => void;
}

export function EnquiriesTab({ onConvertToBooking }: EnquiriesTabProps) {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [eventFilter, setEventFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const [editing, setEditing] = useState<Enquiry | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (eventFilter !== 'all') params.set('eventType', eventFilter);
      if (dateFilter) params.set('date', dateFilter);

      const res = await authFetch(`/api/admin/enquiries?${params.toString()}`);
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Failed to load enquiries.');
      setEnquiries(payload.enquiries || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch enquiries.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, eventFilter, dateFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchEnquiries, 200);
    return () => clearTimeout(timer);
  }, [fetchEnquiries]);

  const updateStatus = async (id: number, status: EnquiryStatus) => {
    try {
      const res = await authFetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const p = await res.json().catch(() => ({}));
        throw new Error(p?.error || 'Status update failed.');
      }
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const res = await authFetch(`/api/admin/enquiries/${editing.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: editing.fullName,
          mobile: editing.mobile,
          whatsapp: editing.whatsapp,
          eventType: editing.eventType,
          eventDate: editing.eventDate,
          guestCount: editing.guestCount,
          requirements: editing.requirements,
          status: editing.status,
        }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Failed to save changes.');
      setEnquiries((prev) => prev.map((e) => (e.id === editing.id ? payload.enquiry : e)));
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update enquiry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this enquiry permanently?')) return;
    try {
      const res = await authFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete enquiry.');
    }
  };

  const handleExportCsv = async () => {
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (eventFilter !== 'all') params.set('eventType', eventFilter);
      if (dateFilter) params.set('date', dateFilter);

      const res = await authFetch(`/api/admin/enquiries/export?${params.toString()}`);
      if (!res.ok) throw new Error('CSV export failed.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sri-lakshmi-mahal-enquiries.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export CSV.');
    }
  };

  const eventOptions = Array.from(new Set(enquiries.map((e) => e.eventType)));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#35271F]">
            Customer Enquiries
          </h1>
          <p className="mt-1 text-sm text-[#655246]">
            Review leads, update progress, contact via WhatsApp, or convert to confirmed bookings.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#35271F] text-[#FFFDF7] hover:bg-[#241913] cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & filters */}
      <div className="bg-white border border-[#EDE3D2] p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#655246] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or phone..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-[#EDE3D2] focus:outline-none focus:border-[#C5A46D]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-[#EDE3D2] bg-white focus:outline-none focus:border-[#C5A46D]"
        >
          <option value="all">All Statuses</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
        <select
          value={eventFilter}
          onChange={(e) => setEventFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-[#EDE3D2] bg-white focus:outline-none focus:border-[#C5A46D]"
        >
          <option value="all">All Event Types</option>
          {eventOptions.map((ev) => (
            <option key={ev} value={ev}>
              {ev}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="flex-1 px-3 py-2 text-sm border border-[#EDE3D2] tabular-nums focus:outline-none focus:border-[#C5A46D]"
          />
          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className="px-2.5 border border-[#EDE3D2] text-xs text-[#655246] hover:bg-[#F7F1E5] cursor-pointer"
              aria-label="Clear date filter"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#EDE3D2] overflow-x-auto">
        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-sm text-[#655246]">
            <Loader2 className="w-4 h-4 animate-spin text-[#A6844C]" />
            Loading enquiries...
          </div>
        ) : enquiries.length === 0 ? (
          <div className="py-16 px-6 text-center text-sm text-[#655246]">
            No enquiries match your current filters.
          </div>
        ) : (
          <table className="w-full text-sm text-left min-w-[820px]">
            <thead className="bg-[#F7F1E5] border-b border-[#EDE3D2] text-xs uppercase tracking-wider text-[#655246]">
              <tr>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Event</th>
                <th className="px-4 py-3 font-medium">Event Date</th>
                <th className="px-4 py-3 font-medium text-right">Guests</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE3D2]">
              {enquiries.map((e) => {
                const waUrl = `https://wa.me/${sanitizePhoneDigits(
                  e.whatsapp || e.mobile
                )}?text=${encodeURIComponent(
                  `Namaskaram ${e.fullName}, regarding your enquiry for ${e.eventType} on ${e.eventDate} at Sri Lakshmi Mahal.`
                )}`;
                return (
                  <tr key={e.id} className="hover:bg-[#FFFDF7]">
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#35271F]">{e.fullName}</p>
                      <p className="font-mono text-xs text-[#655246] tabular-nums">{e.mobile}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-[#35271F]">{e.eventType}</p>
                      {e.requirements && (
                        <p className="text-xs text-[#655246] max-w-[220px] truncate">
                          {e.requirements}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#35271F]">
                      {e.eventDate}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-right text-[#35271F]">
                      {e.guestCount}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={e.status}
                        onChange={(ev) => updateStatus(e.id, ev.target.value as EnquiryStatus)}
                        className="px-2.5 py-1.5 text-xs border border-[#EDE3D2] bg-white capitalize focus:outline-none focus:border-[#C5A46D]"
                        aria-label={`Status for ${e.fullName}`}
                      >
                        {ENQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Contact via WhatsApp"
                          className="p-2 border border-[#EDE3D2] text-[#25A244] hover:bg-emerald-50"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onConvertToBooking(e)}
                          title="Convert to Booking"
                          className="p-2 border border-[#C5A46D]/60 text-[#A6844C] hover:bg-[#F7F1E5] cursor-pointer"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing({ ...e })}
                          title="Edit Enquiry"
                          className="p-2 border border-[#EDE3D2] text-[#35271F] hover:bg-[#F7F1E5] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(e.id)}
                          title="Delete Enquiry"
                          className="p-2 border border-[#EDE3D2] text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Edit modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-[#1D130E]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FFFDF7] border border-[#C5A46D]/60 w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#EDE3D2] pb-3">
              <h2 className="font-display text-2xl font-semibold text-[#35271F]">
                Edit Enquiry #{editing.id}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="w-5 h-5 text-[#655246]" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <label className="block">
                <span className="text-xs text-[#655246]">Full Name</span>
                <input
                  value={editing.fullName}
                  onChange={(e) => setEditing({ ...editing, fullName: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#655246]">Mobile</span>
                <input
                  value={editing.mobile}
                  onChange={(e) => setEditing({ ...editing, mobile: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#655246]">WhatsApp</span>
                <input
                  value={editing.whatsapp}
                  onChange={(e) => setEditing({ ...editing, whatsapp: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#655246]">Event Type</span>
                <input
                  value={editing.eventType}
                  onChange={(e) => setEditing({ ...editing, eventType: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#655246]">Event Date</span>
                <input
                  type="date"
                  value={editing.eventDate}
                  onChange={(e) => setEditing({ ...editing, eventDate: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#655246]">Guest Count</span>
                <input
                  type="number"
                  value={editing.guestCount}
                  onChange={(e) =>
                    setEditing({ ...editing, guestCount: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white tabular-nums"
                />
              </label>
            </div>
            <label className="block text-sm">
              <span className="text-xs text-[#655246]">Requirements</span>
              <textarea
                rows={3}
                value={editing.requirements}
                onChange={(e) => setEditing({ ...editing, requirements: e.target.value })}
                className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-xs font-medium border border-[#EDE3D2] bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveEdit}
                className="px-5 py-2 text-xs font-medium bg-[#35271F] text-[#FFFDF7] cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
