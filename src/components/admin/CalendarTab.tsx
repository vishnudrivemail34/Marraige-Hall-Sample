import { useCallback, useEffect, useState } from 'react';
import { CalendarPlus, ChevronLeft, ChevronRight, Loader2, Lock, Unlock } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { CalendarData } from '../../types.ts';

interface CalendarTabProps {
  onAddBookingForDate: (date: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const toMonthStr = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

export function CalendarTab({ onAddBookingForDate }: CalendarTabProps) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [data, setData] = useState<CalendarData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(
    new Date().toISOString().slice(0, 10)
  );
  const [blockReason, setBlockReason] = useState('Maintenance / Private Hold');
  const [busy, setBusy] = useState(false);

  const month = toMonthStr(cursor);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/admin/calendar?month=${month}`);
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Failed to load calendar.');
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load calendar.');
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    load();
  }, [load]);

  const year = cursor.getFullYear();
  const monthIdx = cursor.getMonth();
  const firstDayOfWeek = new Date(year, monthIdx, 1).getDay();
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

  const cells: (string | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(`${month}-${String(day).padStart(2, '0')}`);
  }

  const confirmedByDate = new Map(
    (data?.bookings || [])
      .filter((b) => b.bookingStatus === 'confirmed')
      .map((b) => [b.eventDate, b])
  );
  const blockedByDate = new Map((data?.blockedDates || []).map((d) => [d.blockedDate, d]));
  const enquiriesByDate = new Map<string, number>();
  for (const e of data?.enquiries || []) {
    enquiriesByDate.set(e.eventDate, (enquiriesByDate.get(e.eventDate) || 0) + 1);
  }

  const handleBlock = async (date: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/blocked-dates', {
        method: 'POST',
        body: JSON.stringify({ blockedDate: date, reason: blockReason.trim() || 'Blocked by owner' }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Could not block date.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to block date.');
    } finally {
      setBusy(false);
    }
  };

  const handleUnblock = async (id: number) => {
    setBusy(true);
    setError(null);
    try {
      const res = await authFetch(`/api/admin/blocked-dates/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not unblock date.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to unblock date.');
    } finally {
      setBusy(false);
    }
  };

  const selectedBooking = selectedDate ? confirmedByDate.get(selectedDate) : undefined;
  const selectedBlocked = selectedDate ? blockedByDate.get(selectedDate) : undefined;
  const selectedEnquiries = selectedDate
    ? (data?.enquiries || []).filter((e) => e.eventDate === selectedDate)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#35271F]">
            Availability Calendar
          </h1>
          <p className="mt-1 text-sm text-[#655246]">
            Inspect confirmed bookings, pending enquiries, and manage blocked dates.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-[#EDE3D2] p-1">
          <button
            type="button"
            onClick={() => setCursor(new Date(year, monthIdx - 1, 1))}
            className="p-2 hover:bg-[#F7F1E5] cursor-pointer"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-3 text-sm font-medium min-w-[140px] text-center text-[#35271F]">
            {cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </span>
          <button
            type="button"
            onClick={() => setCursor(new Date(year, monthIdx + 1, 1))}
            className="p-2 hover:bg-[#F7F1E5] cursor-pointer"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#655246]">
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 bg-[#FFFDF7] border border-[#EDE3D2]" /> Available
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 bg-amber-100 border border-amber-300" /> Pending Enquiry
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 bg-[#35271F]" /> Confirmed Booking
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 bg-stone-200 border border-stone-400" /> Blocked
        </span>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs">{error}</div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Monthly grid */}
        <div className="lg:col-span-8 bg-white border border-[#EDE3D2]">
          <div className="grid grid-cols-7 border-b border-[#EDE3D2] bg-[#F7F1E5]">
            {WEEKDAYS.map((d) => (
              <div
                key={d}
                className="py-2.5 text-center text-xs font-medium uppercase tracking-wider text-[#655246]"
              >
                {d}
              </div>
            ))}
          </div>

          {loading ? (
            <div className="py-24 flex items-center justify-center gap-2 text-sm text-[#655246]">
              <Loader2 className="w-4 h-4 animate-spin text-[#A6844C]" />
              Loading calendar...
            </div>
          ) : (
            <div className="grid grid-cols-7 divide-x divide-y divide-[#EDE3D2]">
              {cells.map((dateStr, i) => {
                if (!dateStr) {
                  return <div key={`empty-${i}`} className="h-20 sm:h-24 bg-[#FAF7F0]" />;
                }
                const dayNum = Number(dateStr.slice(8, 10));
                const booking = confirmedByDate.get(dateStr);
                const blocked = blockedByDate.get(dateStr);
                const enquiryCount = enquiriesByDate.get(dateStr) || 0;
                const isSelected = selectedDate === dateStr;

                let cellStyle = 'bg-white text-[#35271F] hover:bg-[#FFFDF7]';
                if (booking) cellStyle = 'bg-[#35271F] text-[#FFFDF7]';
                else if (blocked) cellStyle = 'bg-stone-200 text-stone-700';
                else if (enquiryCount > 0) cellStyle = 'bg-amber-50 text-[#35271F]';

                return (
                  <button
                    key={dateStr}
                    type="button"
                    onClick={() => setSelectedDate(dateStr)}
                    className={`h-20 sm:h-24 p-2 flex flex-col justify-between text-left transition-colors cursor-pointer ${cellStyle} ${
                      isSelected ? 'ring-2 ring-inset ring-[#C5A46D]' : ''
                    }`}
                  >
                    <span className="font-mono text-xs font-medium tabular-nums">{dayNum}</span>
                    <div className="text-[10px] sm:text-[11px] leading-tight truncate">
                      {booking && <span className="text-[#DEC89E]">Confirmed</span>}
                      {!booking && blocked && <span>Blocked</span>}
                      {!booking && !blocked && enquiryCount > 0 && (
                        <span className="text-amber-800">{enquiryCount} enq.</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected date inspector */}
        <div className="lg:col-span-4 bg-white border border-[#EDE3D2] p-6 space-y-5">
          <div className="border-b border-[#EDE3D2] pb-3">
            <p className="text-xs text-[#655246]">Selected Date</p>
            <h2 className="font-mono text-xl font-medium tabular-nums text-[#35271F] mt-0.5">
              {selectedDate || 'Select a date'}
            </h2>
          </div>

          {selectedDate && (
            <>
              {selectedBooking ? (
                <div className="p-4 bg-[#F7F1E5] border border-[#C5A46D]/50 space-y-1.5 text-sm">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#A6844C]">
                    Confirmed Booking
                  </p>
                  <p className="font-medium text-[#35271F]">{selectedBooking.customerName}</p>
                  <p className="text-xs text-[#655246]">
                    {selectedBooking.eventType} · {selectedBooking.guestCount} guests
                  </p>
                  <p className="font-mono text-xs text-[#655246] tabular-nums">
                    {selectedBooking.mobile}
                  </p>
                </div>
              ) : selectedBlocked ? (
                <div className="p-4 bg-stone-100 border border-stone-300 space-y-3 text-sm">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-stone-600">
                      Date Blocked
                    </p>
                    <p className="mt-1 text-stone-800">{selectedBlocked.reason}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleUnblock(selectedBlocked.id)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium bg-white border border-stone-400 text-stone-800 hover:bg-stone-50 cursor-pointer disabled:opacity-60"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    Unblock Date
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => onAddBookingForDate(selectedDate)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#35271F] text-[#FFFDF7] hover:bg-[#241913] cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    Create Booking on This Date
                  </button>

                  <div className="pt-4 border-t border-[#EDE3D2] space-y-2.5">
                    <label className="block text-xs text-[#655246]">
                      Block reason
                      <input
                        value={blockReason}
                        onChange={(e) => setBlockReason(e.target.value)}
                        className="mt-1 w-full px-3 py-2 text-sm border border-[#EDE3D2] text-[#35271F]"
                      />
                    </label>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleBlock(selectedDate)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium border border-[#EDE3D2] bg-[#F7F1E5] text-[#35271F] hover:bg-[#EDE3D2] cursor-pointer disabled:opacity-60"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      Block Date
                    </button>
                  </div>
                </div>
              )}

              {selectedEnquiries.length > 0 && (
                <div className="pt-4 border-t border-[#EDE3D2] space-y-2.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-amber-800">
                    Pending Enquiries ({selectedEnquiries.length})
                  </p>
                  <div className="space-y-2">
                    {selectedEnquiries.map((e) => (
                      <div key={e.id} className="p-3 bg-amber-50 border border-amber-200 text-xs">
                        <p className="font-medium text-[#35271F]">{e.fullName}</p>
                        <p className="text-[#655246]">{e.eventType} · {e.guestCount} guests</p>
                        <p className="font-mono text-[#655246] tabular-nums">{e.mobile}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
