import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Compass,
  FileText,
  Menu,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import type { AppView, SupportedLanguage, UserProfile } from '../types/sanket';
import { LanguageSelector } from './LanguageSelector';

interface NavbarProps {
  currentView: AppView;
  interfaceLanguage: SupportedLanguage;
  userProfile: UserProfile;
  reportCount: number;
  alertCount: number;
  onNavigate: (view: AppView, anchorId?: string) => void;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  onOpenSignIn: () => void;
}

export function Navbar({
  currentView,
  interfaceLanguage,
  userProfile,
  reportCount,
  alertCount,
  onNavigate,
  onChangeLanguage,
  onOpenSignIn,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'platform' | 'workspace' | null>(null);
  const navRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', handleEscape);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('keydown', handleEscape);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [openMenu]);

  const handleNavClick = (view: AppView, anchor?: string) => {
    setMobileOpen(false);
    setOpenMenu(null);
    onNavigate(view, anchor);
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 border-b border-[#DEDCD2] bg-[#F3F0E8]/92 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Integrated Brand Mark */}
        <button
          type="button"
          onClick={() => handleNavClick('landing', 'top')}
          className="group flex shrink-0 items-center gap-3 whitespace-nowrap text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#35483D]"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0 transition-transform duration-200 group-hover:scale-[1.04]"
          >
            <path
              d="M4.5 14.5C4.5 8.5 9.2 4.5 15 4.5C20 4.5 23.5 7.8 23.5 12.6C23.5 18.6 18.4 23.5 12.4 23.5C7.6 23.5 4.5 20.1 4.5 14.5Z"
              fill="#FAF9F5"
              stroke="#35483D"
              strokeWidth="1.5"
            />
            <path
              d="M7.5 16.5C10.5 12.2 14.2 12.6 20.5 10.5"
              stroke="#C77B5B"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <path
              d="M9 19C12.5 16.5 16 16.5 19.5 14.8"
              stroke="#A6B5A0"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <circle cx="14" cy="14" r="2.2" fill="#35483D" />
          </svg>
          <span className="font-display text-lg font-semibold tracking-tight text-[#292D29]">
            SANKET
          </span>
        </button>

        {/* Zone 2: Editorial Navigation with Interactive Dropdowns */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {/* Platform Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'platform'}
              aria-haspopup="menu"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'platform' ? null : 'platform'))
              }
              className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap py-1 text-sm font-medium transition-colors ${
                currentView === 'landing'
                  ? 'text-[#35483D]'
                  : 'text-[#292D29]/75 hover:text-[#292D29]'
              }`}
            >
              <span>Platform</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  openMenu === 'platform' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openMenu === 'platform' && (
              <div
                role="menu"
                className="absolute left-0 mt-3 w-64 rounded-xl border border-[#DEDCD2] bg-[#FAF9F5] p-2 shadow-lg"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavClick('landing', 'top')}
                  className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[#F3F0E8]"
                >
                  <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#35483D]" aria-hidden="true" />
                  <div>
                    <span className="block text-xs font-semibold text-[#292D29]">
                      Overview
                    </span>
                    <span className="block text-[11px] text-[#292D29]/65">
                      Signal network mission &amp; hero
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavClick('landing', 'how-it-works')}
                  className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[#F3F0E8]"
                >
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#C77B5B]" aria-hidden="true" />
                  <div>
                    <span className="block text-xs font-semibold text-[#292D29]">
                      How Signals Flow
                    </span>
                    <span className="block text-[11px] text-[#292D29]/65">
                      Input, synthesis &amp; verification model
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavClick('landing', 'about')}
                  className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[#F3F0E8]"
                >
                  <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#A6B5A0]" aria-hidden="true" />
                  <div>
                    <span className="block text-xs font-semibold text-[#292D29]">
                      About SANKET
                    </span>
                    <span className="block text-[11px] text-[#292D29]/65">
                      Human-centred emergency architecture
                    </span>
                  </div>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors ${
              currentView === 'dashboard' || currentView === 'analysis'
                ? 'border-[#35483D] text-[#292D29]'
                : 'border-transparent text-[#292D29]/75 hover:border-[#A6B5A0] hover:text-[#292D29]'
            }`}
          >
            Reporting Workspace
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('alerts')}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors ${
              currentView === 'alerts'
                ? 'border-[#35483D] text-[#292D29]'
                : 'border-transparent text-[#292D29]/75 hover:border-[#A6B5A0] hover:text-[#292D29]'
            }`}
          >
            Explore Alerts
          </button>

          {/* Workspace More Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'workspace'}
              aria-haspopup="menu"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'workspace' ? null : 'workspace'))
              }
              className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap py-1 text-sm font-medium transition-colors ${
                currentView === 'reports' || currentView === 'settings'
                  ? 'text-[#35483D]'
                  : 'text-[#292D29]/75 hover:text-[#292D29]'
              }`}
            >
              <span>Records</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  openMenu === 'workspace' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openMenu === 'workspace' && (
              <div
                role="menu"
                className="absolute left-0 mt-3 w-64 rounded-xl border border-[#DEDCD2] bg-[#FAF9F5] p-2 shadow-lg"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavClick('reports')}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[#F3F0E8]"
                >
                  <div className="flex items-start gap-2.5">
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#35483D]" aria-hidden="true" />
                    <div>
                      <span className="block text-xs font-semibold text-[#292D29]">
                        My Reports
                      </span>
                      <span className="block text-[11px] text-[#292D29]/65">
                        History &amp; saved analyses
                      </span>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs text-[#35483D]">
                    {reportCount}
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavClick('alerts')}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[#F3F0E8]"
                >
                  <div className="flex items-start gap-2.5">
                    <Bell className="mt-0.5 h-4 w-4 shrink-0 text-[#C77B5B]" aria-hidden="true" />
                    <div>
                      <span className="block text-xs font-semibold text-[#292D29]">
                        Regional Bulletins
                      </span>
                      <span className="block text-[11px] text-[#292D29]/65">
                        Demonstration advisories
                      </span>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs text-[#C77B5B]">
                    {alertCount}
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavClick('settings')}
                  className="flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[#F3F0E8]"
                >
                  <SlidersHorizontal
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#35483D]"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block text-xs font-semibold text-[#292D29]">
                      Settings &amp; Audio
                    </span>
                    <span className="block text-[11px] text-[#292D29]/65">
                      Language defaults &amp; readout
                    </span>
                  </div>
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Searchable Language Selector, Profile, Primary CTA */}
        <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
          <LanguageSelector
            value={interfaceLanguage}
            onChange={onChangeLanguage}
            variant="compact"
            mode="interface"
            label="Interface language"
            align="right"
          />

          <button
            type="button"
            onClick={onOpenSignIn}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-[#292D29]/85 transition-colors hover:bg-[#FAF9F5] hover:text-[#292D29]"
          >
            <User className="h-3.5 w-3.5 text-[#35483D]" aria-hidden="true" />
            <span>{userProfile.signedIn ? userProfile.name.split(' ')[0] : 'Sign In'}</span>
          </button>

          {currentView !== 'dashboard' && (
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg bg-[#35483D] px-4 text-xs font-medium text-[#FAF9F5] transition-colors hover:bg-[#2a3930]"
            >
              Report Incident
            </button>
          )}
        </div>

        {/* Mobile & Tablet Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          {currentView !== 'dashboard' && (
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-lg bg-[#35483D] px-3 py-2 text-xs font-medium text-[#FAF9F5]"
            >
              Report
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#DEDCD2] bg-[#FAF9F5] text-[#292D29]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#DEDCD2] bg-[#FAF9F5] px-4 py-4 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {[
              { label: 'Home & Overview', view: 'landing' as AppView, anchor: 'top' },
              { label: 'How Signals Flow', view: 'landing' as AppView, anchor: 'how-it-works' },
              { label: 'Reporting Workspace', view: 'dashboard' as AppView },
              { label: 'Explore Alerts', view: 'alerts' as AppView },
              { label: `My Reports (${reportCount})`, view: 'reports' as AppView },
              { label: 'Settings', view: 'settings' as AppView },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.view, item.anchor)}
                className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-left text-sm font-medium text-[#292D29] hover:bg-[#F3F0E8]"
              >
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="mt-4 space-y-3 border-t border-[#DEDCD2] pt-4">
            <div>
              <p className="mb-1.5 text-xs font-medium text-[#292D29]/70">
                Interface Language (8 UI · 43 Catalogue)
              </p>
              <LanguageSelector
                value={interfaceLanguage}
                onChange={onChangeLanguage}
                variant="field"
                mode="interface"
                label="Mobile interface language"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenSignIn();
              }}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/60 px-4 text-sm font-medium text-[#292D29]"
            >
              <User className="h-4 w-4 text-[#35483D]" aria-hidden="true" />
              <span>{userProfile.signedIn ? userProfile.name : 'Sign In / Profile'}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
