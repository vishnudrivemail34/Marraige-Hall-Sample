import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CalendarCheck,
  CalendarPlus,
  ImagePlus,
  Inbox,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { DashboardSummary } from '../../types.ts';

interface DashboardTabProps {
  onNavigate: (tab: 'enquiries' | 'bookings' | 'calendar' | 'gallery' | 'content' | 'settings') => void;
}

const formatCurrency = (val: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val || 0);

export function DashboardTab({ onNavigate }: DashboardTabProps) {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/dashboard');
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Failed to load dashboard summary.');
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="py-24 flex items-center justify-center gap-3 text-[#655246]">
        <Loader2 className="w-5 h-5 animate-spin text-[#A6844C]" />
        <span className="text-sm">Loading venue statistics...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 text-red-800 text-sm flex items-center justify-between gap-4">
        <span>{error || 'Unable to load dashboard.'}</span>
        <button
          type="button"
          onClick={load}
          className="px-4 py-2 bg-white border border-red-200 text-xs font-medium cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const m = data.metrics;
  const overviewCards = [
    { label: 'Total Enquiries', value: m.totalEnquiries },
    { label: 'New Enquiries', value: m.newEnquiries },
    { label: 'Contacted Enquiries', value: m.contactedEnquiries },
    { label: 'Confirmed Bookings', value: m.confirmedBookings },
    { label: 'Cancelled Bookings', value: m.cancelledBookings },
    { label: 'Upcoming Events', value: m.upcomingEvents },
  ];

  return (
    <div className="space-y-8">
      {/* Header row with quick actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#35271F]">
            Venue Overview
          </h1>
          <p className="mt-1 text-sm text-[#655246]">
            Live database metrics across enquiries, confirmed bookings, and upcoming events.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#EDE3D2] bg-white text-[#35271F] hover:bg-[#F7F1E5] cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => onNavigate('bookings')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#35271F] text-[#FFFDF7] hover:bg-[#241913] cursor-pointer whitespace-nowrap"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            Add Booking
          </button>
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#C5A46D] bg-white text-[#35271F] hover:bg-[#F7F1E5] cursor-pointer whitespace-nowrap"
          >
            <ImagePlus className="w-3.5 h-3.5 text-[#A6844C]" />
            Upload Photos
          </button>
        </div>
      </div>

      {/* Overview metric grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 border-t border-l border-[#EDE3D2] bg-white">
        {overviewCards.map((card) => (
          <div key={card.label} className="p-5 border-r border-b border-[#EDE3D2]">
            <p className="text-xs text-[#655246]">{card.label}</p>
            <p className="mt-2 font-mono text-3xl font-medium tabular-nums text-[#35271F]">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Financial summary strip */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="p-5 bg-white border border-[#EDE3D2]">
          <p className="text-xs text-[#655246]">Active Contract Value</p>
          <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-[#35271F]">
            {formatCurrency(m.totalContractValue)}
          </p>
        </div>
        <div className="p-5 bg-white border border-[#EDE3D2]">
          <p className="text-xs text-[#655246]">Advance Recorded</p>
          <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-emerald-800">
            {formatCurrency(m.totalAdvanceReceived)}
          </p>
        </div>
        <div className="p-5 bg-white border border-[#EDE3D2]">
          <p className="text-xs text-[#655246]">Remaining Balance</p>
          <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-[#A6844C]">
            {formatCurrency(m.totalRemainingBalance)}
          </p>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-[#EDE3D2] p-6">
          <h2 className="font-display text-2xl font-semibold text-[#35271F]">
            Enquiry &amp; Booking Trends (6 Months)
          </h2>
          <p className="text-xs text-[#655246] mt-0.5">
            Monthly volume derived directly from recorded database entries.
          </p>
          <div className="mt-6 h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyTrends} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDE3D2" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#655246', fontSize: 12 }}
                  axisLine={{ stroke: '#EDE3D2' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#655246', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFDF7',
                    borderColor: '#C5A46D',
                    fontSize: '12px',
                    color: '#35271F',
                  }}
                />
                <Bar dataKey="enquiries" name="Enquiries" fill="#C5A46D" radius={[2, 2, 0, 0]} />
                <Bar dataKey="bookings" name="Bookings" fill="#35271F" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-[#EDE3D2] p-6 flex flex-col">
          <h2 className="font-display text-2xl font-semibold text-[#35271F]">
            Enquiries by Event
          </h2>
          <p className="text-xs text-[#655246] mt-0.5">Breakdown of submitted requests.</p>
          {data.eventTypeBreakdown.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 text-[#655246]">
              <Inbox className="w-7 h-7 text-[#C5A46D] mb-2" />
              <p className="text-sm">No enquiries recorded yet.</p>
            </div>
          ) : (
            <ul className="mt-6 space-y-4">
              {data.eventTypeBreakdown.map((item) => {
                const max = Math.max(...data.eventTypeBreakdown.map((x) => x.count), 1);
                const pct = Math.round((item.count / max) * 100);
                return (
                  <li key={item.eventType}>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="text-[#35271F] truncate pr-3">{item.eventType}</span>
                      <span className="font-mono text-xs tabular-nums text-[#655246]">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2 bg-[#F7F1E5] w-full">
                      <div
                        className="h-full bg-[#C5A46D]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Enquiries & Upcoming Confirmed Bookings */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#EDE3D2]">
          <div className="px-6 py-4 border-b border-[#EDE3D2] flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#35271F]">
              Recent Enquiries
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('enquiries')}
              className="text-xs font-medium text-[#A6844C] hover:text-[#35271F] cursor-pointer"
            >
              Manage all
            </button>
          </div>
          {data.recentEnquiries.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#655246]">
              No customer enquiries have arrived yet. Submissions from the public form will appear here immediately.
            </div>
          ) : (
            <div className="divide-y divide-[#EDE3D2]">
              {data.recentEnquiries.map((e) => (
                <div key={e.id} className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-[#FFFDF7]">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#35271F] truncate">{e.fullName}</p>
                    <p className="text-xs text-[#655246] truncate">
                      {e.eventType} <span className="mx-1">·</span>{' '}
                      <span className="font-mono tabular-nums">{e.eventDate}</span>
                    </p>
                  </div>
                  <span className="text-xs font-medium capitalize text-[#A6844C] shrink-0">
                    {e.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#EDE3D2]">
          <div className="px-6 py-4 border-b border-[#EDE3D2] flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#35271F]">
              Upcoming Confirmed Events
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="text-xs font-medium text-[#A6844C] hover:text-[#35271F] cursor-pointer"
            >
              View calendar
            </button>
          </div>
          {data.upcomingBookings.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#655246] flex flex-col items-center gap-2">
              <CalendarCheck className="w-6 h-6 text-[#C5A46D]" />
              <p>No upcoming confirmed bookings yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-[#EDE3D2]">
              {data.upcomingBookings.map((b) => (
                <div key={b.id} className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-[#FFFDF7]">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#35271F] truncate">{b.customerName}</p>
                    <p className="text-xs text-[#655246] truncate">
                      {b.eventType} <span className="mx-1">·</span>{' '}
                      <span className="font-mono tabular-nums">{b.guestCount} guests</span>
                    </p>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#35271F] shrink-0">
                    {b.eventDate}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
