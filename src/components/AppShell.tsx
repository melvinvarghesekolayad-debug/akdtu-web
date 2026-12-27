import React from 'react';
import {
  BadgeCheck,
  LogOut,
  Shield,
  ShieldCheck,
  Users,
  X,
  CheckCircle2,
  AlertCircle,
  Info,
} from 'lucide-react';
import { AppRoute } from '../types/akdtu';
import { useAkdtu } from '../context/AkdtuContext';
import { AkdtuLogo } from './AkdtuLogo';

interface AppShellProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { route: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { route: '/', label: 'Directory', icon: Users },
  { route: '/member', label: 'Member', icon: BadgeCheck },
  { route: '/admin', label: 'Admin', icon: Shield },
  { route: '/privacy', label: 'Privacy', icon: ShieldCheck },
];

export function AppShell({ route, onNavigate, children }: AppShellProps) {
  const { user, signInWithGoogle, signOutUser, toasts, dismissToast } = useAkdtu();

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7F6] text-[#102424]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#D5E0DD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Brand Zone */}
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex items-center gap-3 text-left shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4F4A] rounded-lg"
          >
            <AkdtuLogo size={36} />
            <div className="leading-tight">
              <div className="font-display font-bold text-lg tracking-tight text-[#093238] whitespace-nowrap">
                AKDTU
              </div>
              <div className="text-[11px] font-medium text-[#4A615E] whitespace-nowrap hidden sm:block">
                All Kerala Dish Trackers Trade Union
              </div>
            </div>
          </button>

          {/* Desktop Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const active = route === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => onNavigate(item.route)}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4F4A] rounded ${
                    active
                      ? 'text-[#0B4F4A]'
                      : 'text-[#4A615E] hover:text-[#093238]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[17px] h-[2px] bg-[#0B4F4A]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('/member')}
                  className="hidden sm:flex items-center gap-2 text-xs font-medium text-[#093238] hover:text-[#0B4F4A] whitespace-nowrap max-w-[140px]"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Member'}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full object-cover border border-[#D5E0DD]"
                    />
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-[#0B4F4A] text-white flex items-center justify-center text-[11px] font-semibold">
                      {(user.displayName || 'M')[0].toUpperCase()}
                    </span>
                  )}
                  <span className="truncate">{user.displayName || 'Member'}</span>
                </button>
                <button
                  type="button"
                  onClick={signOutUser}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#093238] border border-[#D5E0DD] bg-white rounded-lg hover:bg-[#F0F5F4] transition-colors whitespace-nowrap min-h-[40px]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (route === '/member') {
                    signInWithGoogle();
                  } else {
                    onNavigate('/member');
                  }
                }}
                className="inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B4F4A] rounded-lg hover:bg-[#093238] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                Member Login
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 md:pb-12">{children}</main>

      {/* Quiet Footer */}
      <footer className="hidden md:block bg-white border-t border-[#D5E0DD]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#4A615E]">
          <div className="flex items-center gap-3">
            <AkdtuLogo size={24} />
            <span className="font-medium text-[#093238]">
              All Kerala Dish Trackers Trade Union (AKDTU)
            </span>
            <span aria-hidden="true">·</span>
            <span>akdtu.in</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hover:text-[#0B4F4A] transition-colors"
            >
              Technician Directory
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/member')}
              className="hover:text-[#0B4F4A] transition-colors"
            >
              Member Portal
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/privacy')}
              className="hover:text-[#0B4F4A] transition-colors"
            >
              Privacy Policy
            </button>
            <a
              href="mailto:privacy@akdtu.in"
              className="hover:text-[#0B4F4A] transition-colors"
            >
              privacy@akdtu.in
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#D5E0DD] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 h-16">
          {NAV_ITEMS.map((item) => {
            const active = route === item.route;
            const Icon = item.icon;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors ${
                  active ? 'text-[#0B4F4A]' : 'text-[#5C716E]'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
                <span className={`text-[11px] leading-none ${active ? 'font-semibold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm pointer-events-none"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto flex items-center gap-2.5 bg-[#093238] text-white text-xs sm:text-sm font-medium px-4 py-3 rounded-xl shadow-lg"
            >
              {toast.tone === 'success' && (
                <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
              )}
              {toast.tone === 'error' && (
                <AlertCircle className="w-4 h-4 text-[#F87171] shrink-0" />
              )}
              {toast.tone === 'info' && (
                <Info className="w-4 h-4 text-[#F59E0B] shrink-0" />
              )}
              <span className="flex-1 leading-snug">{toast.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="p-1 text-white/70 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
