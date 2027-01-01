import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  CalendarCheck,
  CalendarDays,
  ExternalLink,
  FileText,
  Images,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Settings,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { auth, authFetch, logOut, signInWithGoogle } from '../../lib/firebase.ts';
import { OrnamentCrest } from '../Ornament.tsx';
import { DashboardTab } from './DashboardTab.tsx';
import { EnquiriesTab } from './EnquiriesTab.tsx';
import { BookingsTab } from './BookingsTab.tsx';
import { CalendarTab } from './CalendarTab.tsx';
import { GalleryTab } from './GalleryTab.tsx';
import { ContentTab } from './ContentTab.tsx';
import { SettingsTab } from './SettingsTab.tsx';
import type { Enquiry } from '../../types.ts';

type AdminTab =
  | 'dashboard'
  | 'enquiries'
  | 'bookings'
  | 'calendar'
  | 'gallery'
  | 'content'
  | 'settings';

interface OwnerStatus {
  hasOwner: boolean;
  isOwner: boolean;
  canClaim: boolean;
  requiresEmailMatch: boolean;
  userEmail: string;
}

const NAV_ITEMS: { key: AdminTab; label: string; Icon: typeof LayoutDashboard }[] = [
  { key: 'dashboard', label: 'Overview', Icon: LayoutDashboard },
  { key: 'enquiries', label: 'Enquiries', Icon: Inbox },
  { key: 'bookings', label: 'Bookings', Icon: CalendarCheck },
  { key: 'calendar', label: 'Calendar', Icon: CalendarDays },
  { key: 'gallery', label: 'Gallery', Icon: Images },
  { key: 'content', label: 'Site Content', Icon: FileText },
  { key: 'settings', label: 'Settings', Icon: Settings },
];

export function AdminPortal() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [status, setStatus] = useState<OwnerStatus | null>(null);
  const [checking, setChecking] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [claiming, setClaiming] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [seedEnquiry, setSeedEnquiry] = useState<Enquiry | null>(null);
  const [seedDate, setSeedDate] = useState<string>('');

  const verifyOwner = useCallback(async () => {
    setChecking(true);
    setAuthError(null);
    try {
      const res = await authFetch('/api/admin/me');
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Could not verify authorization.');
      setStatus(payload);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authorization check failed.');
      setStatus(null);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        verifyOwner();
      } else {
        setStatus(null);
      }
    });
    return () => unsub();
  }, [verifyOwner]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled or blocked.';
      setAuthError(msg);
    }
  };

  const handleClaimOwnership = async () => {
    setClaiming(true);
    setAuthError(null);
    try {
      const res = await authFetch('/api/admin/claim', { method: 'POST' });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Failed to register owner.');
      await verifyOwner();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to initialize owner account.');
    } finally {
      setClaiming(false);
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setStatus(null);
  };

  if (!authReady || checking) {
    return (
      <div className="min-h-screen bg-[#FFFDF7] flex flex-col items-center justify-center p-6 text-[#655246]">
        <Loader2 className="w-6 h-6 animate-spin text-[#A6844C] mb-3" />
        <p className="text-sm">Verifying secure venue session...</p>
      </div>
    );
  }

  // Signed-out discreet login gate
  if (!user) {
    return (
      <div className="min-h-screen bg-[#241913] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#FFFDF7] border border-[#C5A46D]/50 p-8 sm:p-10 text-center space-y-6">
          <div className="flex flex-col items-center">
            <OrnamentCrest className="w-10 h-10 text-[#C5A46D] mb-3" />
            <h1 className="font-display text-3xl font-semibold text-[#35271F]">
              Venue Administration
            </h1>
            <p className="mt-2 text-xs text-[#655246] leading-relaxed">
              Private single-owner portal for Sri Lakshmi Mahal. Authorized sign-in is required to
              access enquiries, bookings, or venue settings.
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs text-left">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            className="w-full py-3.5 px-5 text-sm font-medium bg-[#35271F] text-[#FFFDF7] hover:bg-[#241913] transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>

          <p className="text-[11px] text-[#655246]/80">
            Protected by Firebase Authentication and server-side owner verification. Public
            registration is disabled.
          </p>
        </div>
      </div>
    );
  }

  // One-time initial owner setup screen (when no owner exists in database yet)
  if (status && !status.hasOwner && status.canClaim) {
    return (
      <div className="min-h-screen bg-[#241913] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#FFFDF7] border border-[#C5A46D]/50 p-8 sm:p-10 text-center space-y-6">
          <ShieldCheck className="w-10 h-10 text-[#A6844C] mx-auto" />
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#35271F]">
              Initialize Owner Access
            </h1>
            <p className="mt-2 text-sm text-[#655246] leading-relaxed">
              No venue owner has been registered yet. Confirming below permanently assigns{' '}
              <span className="font-mono text-xs text-[#35271F] break-all">{status.userEmail}</span>{' '}
              as the sole authorized administrator.
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs text-left">
              {authError}
            </div>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={claiming}
              onClick={handleClaimOwnership}
              className="w-full py-3 px-5 text-sm font-medium bg-[#35271F] text-[#FFFDF7] hover:bg-[#241913] transition-colors cursor-pointer disabled:opacity-60"
            >
              {claiming ? 'Configuring Owner...' : 'Confirm as Venue Owner'}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full py-2.5 text-xs text-[#655246] hover:text-[#35271F] cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Strictly block unauthorized accounts
  if (!status?.isOwner) {
    return (
      <div className="min-h-screen bg-[#241913] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#FFFDF7] border border-red-200 p-8 text-center space-y-5">
          <ShieldAlert className="w-10 h-10 text-red-700 mx-auto" />
          <h1 className="font-display text-3xl font-semibold text-[#35271F]">
            Access Restricted
          </h1>
          <p className="text-sm text-[#655246] leading-relaxed">
            The account{' '}
            <span className="font-mono text-xs text-[#35271F] break-all">
              {user.email || 'signed in'}
            </span>{' '}
            is not authorized to manage Sri Lakshmi Mahal. Only the sole registered venue owner can
            view customer records or administrative controls.
          </p>
          {authError && (
            <p className="text-xs text-red-700">{authError}</p>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full py-3 px-5 text-sm font-medium bg-[#35271F] text-[#FFFDF7] hover:bg-[#241913] cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  // Authenticated & Authorized Owner Workspace
  const activeNav = NAV_ITEMS.find((i) => i.key === activeTab)!;

  return (
    <div className="min-h-screen bg-[#F7F1E5] flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-[#241913] text-[#EDE3D2] flex-col justify-between border-r border-[#C5A46D]/20">
        <div>
          <div className="h-16 px-5 border-b border-[#C5A46D]/20 flex items-center gap-2.5">
            <OrnamentCrest className="w-6 h-6 text-[#C5A46D]" />
            <span className="font-display text-xl font-semibold text-[#FFFDF7] whitespace-nowrap">
              Owner Portal
            </span>
          </div>
          <nav className="p-3 space-y-1">
            {NAV_ITEMS.map(({ key, label, Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#C5A46D] text-[#241913] font-medium'
                      : 'text-[#EDE3D2]/85 hover:bg-white/8 hover:text-[#FFFDF7]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#C5A46D]/20 space-y-3">
          <p className="text-[11px] text-[#DEC89E]/80 truncate" title={status.userEmail}>
            {status.userEmail}
          </p>
          <a
            href="/"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs border border-[#C5A46D]/35 text-[#DEC89E] hover:bg-white/8 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Public Website
          </a>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs text-[#EDE3D2]/75 hover:text-[#FFFDF7] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-[#EDE3D2] px-4 md:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-[#35271F] hover:bg-[#F7F1E5] cursor-pointer"
              aria-label="Open admin navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-[#655246] flex items-center gap-2">
              <span>Sri Lakshmi Mahal</span>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-[#35271F]">{activeNav.label}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[#EDE3D2] text-[#35271F] hover:bg-[#F7F1E5] cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardTab onNavigate={(tab) => setActiveTab(tab)} />
          )}
          {activeTab === 'enquiries' && (
            <EnquiriesTab
              onConvertToBooking={(enq) => {
                setSeedEnquiry(enq);
                setActiveTab('bookings');
              }}
            />
          )}
          {activeTab === 'bookings' && (
            <BookingsTab
              seedEnquiry={seedEnquiry}
              seedDate={seedDate}
              onClearSeed={() => {
                setSeedEnquiry(null);
                setSeedDate('');
              }}
            />
          )}
          {activeTab === 'calendar' && (
            <CalendarTab
              onAddBookingForDate={(date) => {
                setSeedDate(date);
                setActiveTab('bookings');
              }}
            />
          )}
          {activeTab === 'gallery' && <GalleryTab />}
          {activeTab === 'content' && <ContentTab />}
          {activeTab === 'settings' && <SettingsTab />}
        </main>
      </div>

      {/* Mobile navigation overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-64 bg-[#241913] text-[#EDE3D2] flex flex-col justify-between p-4">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#C5A46D]/20">
                <span className="font-display text-xl text-[#FFFDF7]">Owner Portal</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-[#DEC89E] cursor-pointer"
                  aria-label="Close navigation"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-4 space-y-1">
                {NAV_ITEMS.map(({ key, label, Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setActiveTab(key);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm rounded-sm cursor-pointer ${
                      activeTab === key
                        ? 'bg-[#C5A46D] text-[#241913] font-medium'
                        : 'text-[#EDE3D2]/85 hover:bg-white/8'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </button>
                ))}
              </nav>
            </div>
            <a
              href="/"
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs border border-[#C5A46D]/35 text-[#DEC89E]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Public Website
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
