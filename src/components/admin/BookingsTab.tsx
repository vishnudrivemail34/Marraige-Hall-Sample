import { useCallback, useEffect, useState } from 'react';
import { Edit3, Loader2, Plus, Trash2, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import { BOOKING_STATUSES, PAYMENT_STATUSES } from '../../lib/constants.ts';
import type { Booking, BookingStatus, Enquiry, PaymentStatus } from '../../types.ts';

interface BookingsTabProps {
  seedEnquiry: Enquiry | null;
  seedDate?: string;
  onClearSeed: () => void;
}

const formatCurrency = (val: string | number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(val) || 0);

const EMPTY_FORM = {
  enquiryId: null as number | null,
  customerName: '',
  mobile: '',
  eventType: 'Traditional Weddings',
  eventDate: '',
  guestCount: 300,
  amount: 0,
  advanceAmount: 0,
  paymentStatus: 'pending' as PaymentStatus,
  bookingStatus: 'confirmed' as BookingStatus,
  notes: '',
};

export function BookingsTab({ seedEnquiry, seedDate, onClearSeed }: BookingsTabProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/bookings');
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Failed to load bookings.');
      setBookings(payload.bookings || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (seedEnquiry) {
      setEditingId(null);
      setForm({
        enquiryId: seedEnquiry.id,
        customerName: seedEnquiry.fullName,
        mobile: seedEnquiry.mobile,
        eventType: seedEnquiry.eventType,
        eventDate: seedEnquiry.eventDate,
        guestCount: seedEnquiry.guestCount,
        amount: 0,
        advanceAmount: 0,
        paymentStatus: 'pending',
        bookingStatus: 'confirmed',
        notes: seedEnquiry.requirements || '',
      });
      setModalOpen(true);
      onClearSeed();
    } else if (seedDate) {
      setEditingId(null);
      setForm({ ...EMPTY_FORM, eventDate: seedDate });
      setModalOpen(true);
      onClearSeed();
    }
  }, [seedEnquiry, seedDate, onClearSeed]);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (b: Booking) => {
    setEditingId(b.id);
    setForm({
      enquiryId: b.enquiryId,
      customerName: b.customerName,
      mobile: b.mobile,
      eventType: b.eventType,
      eventDate: b.eventDate,
      guestCount: b.guestCount,
      amount: Number(b.amount),
      advanceAmount: Number(b.advanceAmount),
      paymentStatus: b.paymentStatus,
      bookingStatus: b.bookingStatus,
      notes: b.notes,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const url = editingId ? `/api/admin/bookings/${editingId}` : '/api/admin/bookings';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await authFetch(url, {
        method,
        body: JSON.stringify(form),
      });
      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error || 'Could not save booking.');
        return;
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error saving booking.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this booking record permanently?')) return;
    try {
      const res = await authFetch(`/api/admin/bookings/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      setBookings((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete booking.');
    }
  };

  const remainingPreview = Math.max(0, Number(form.amount || 0) - Number(form.advanceAmount || 0));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#35271F]">
            Bookings &amp; Payments
          </h1>
          <p className="mt-1 text-sm text-[#655246]">
            Confirmed dates are protected at the database level against double bookings.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#35271F] text-[#FFFDF7] hover:bg-[#241913] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          New Booking
        </button>
      </div>

      {error && !modalOpen && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="bg-white border border-[#EDE3D2] overflow-x-auto">
        {loading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-sm text-[#655246]">
            <Loader2 className="w-4 h-4 animate-spin text-[#A6844C]" />
            Loading bookings...
          </div>
        ) : bookings.length === 0 ? (
          <div className="py-16 px-6 text-center text-sm text-[#655246]">
            No bookings recorded yet. Convert an enquiry or click &ldquo;New Booking&rdquo; to confirm your first event.
          </div>
        ) : (
          <table className="w-full text-sm text-left min-w-[920px]">
            <thead className="bg-[#F7F1E5] border-b border-[#EDE3D2] text-xs uppercase tracking-wider text-[#655246]">
              <tr>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Event / Date</th>
                <th className="px-4 py-3 font-medium text-right">Amount</th>
                <th className="px-4 py-3 font-medium text-right">Advance</th>
                <th className="px-4 py-3 font-medium text-right">Remaining</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDE3D2]">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-[#FFFDF7]">
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#35271F]">{b.customerName}</p>
                    <p className="font-mono text-xs text-[#655246] tabular-nums">{b.mobile}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-[#35271F]">{b.eventType}</p>
                    <p className="font-mono text-xs text-[#655246] tabular-nums">
                      {b.eventDate} · {b.guestCount} guests
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-right text-[#35271F]">
                    {formatCurrency(b.amount)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-right text-emerald-800">
                    {formatCurrency(b.advanceAmount)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-right text-[#A6844C]">
                    {formatCurrency(b.remainingAmount)}
                  </td>
                  <td className="px-4 py-3 text-xs capitalize text-[#655246]">
                    {b.paymentStatus}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium capitalize text-[#35271F]">
                    {b.bookingStatus}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(b)}
                        title="Edit booking"
                        className="p-2 border border-[#EDE3D2] text-[#35271F] hover:bg-[#F7F1E5] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(b.id)}
                        title="Delete booking"
                        className="p-2 border border-[#EDE3D2] text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add / Edit modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1D130E]/60 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FFFDF7] border border-[#C5A46D]/60 w-full max-w-xl p-6 space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-[#EDE3D2] pb-3">
              <h2 className="font-display text-2xl font-semibold text-[#35271F]">
                {editingId ? `Edit Booking #${editingId}` : form.enquiryId ? `Convert Enquiry #${form.enquiryId} to Booking` : 'New Booking'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setError(null);
                }}
                className="cursor-pointer"
              >
                <X className="w-5 h-5 text-[#655246]" />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs">
                {error}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <label className="block">
                <span className="text-xs text-[#655246]">Customer Name *</span>
                <input
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#655246]">Mobile Number *</span>
                <input
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#655246]">Event Type *</span>
                <input
                  value={form.eventType}
                  onChange={(e) => setForm({ ...form, eventType: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#655246]">Event Date *</span>
                <input
                  type="date"
                  value={form.eventDate}
                  onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                  className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#655246]">Guest Count *</span>
                <input
                  type="number"
                  value={form.guestCount}
                  onChange={(e) => setForm({ ...form, guestCount: Number(e.target.value) || 0 })}
                  className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#655246]">Booking Status</span>
                <select
                  value={form.bookingStatus}
                  onChange={(e) =>
                    setForm({ ...form, bookingStatus: e.target.value as BookingStatus })
                  }
                  className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white capitalize"
                >
                  {BOOKING_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs text-[#655246]">Total Amount (INR)</span>
                <input
                  type="number"
                  min={0}
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: Number(e.target.value) || 0 })}
                  className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#655246]">Advance Paid (INR)</span>
                <input
                  type="number"
                  min={0}
                  value={form.advanceAmount}
                  onChange={(e) =>
                    setForm({ ...form, advanceAmount: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#655246]">Payment Status</span>
                <select
                  value={form.paymentStatus}
                  onChange={(e) =>
                    setForm({ ...form, paymentStatus: e.target.value as PaymentStatus })
                  }
                  className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white capitalize"
                >
                  {PAYMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex flex-col justify-center px-3 py-2 bg-[#F7F1E5] border border-[#EDE3D2]">
                <span className="text-xs text-[#655246]">Remaining Balance</span>
                <span className="font-mono text-sm font-medium tabular-nums text-[#35271F]">
                  {formatCurrency(remainingPreview)}
                </span>
              </div>
            </div>

            <label className="block text-sm">
              <span className="text-xs text-[#655246]">Notes</span>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="mt-1 w-full px-3 py-2 border border-[#EDE3D2] bg-white"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setError(null);
                }}
                className="px-4 py-2 text-xs font-medium border border-[#EDE3D2] bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="px-5 py-2 text-xs font-medium bg-[#35271F] text-[#FFFDF7] cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
