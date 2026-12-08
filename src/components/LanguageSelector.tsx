import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Search, X } from 'lucide-react';
import type { LanguageOption, SupportedLanguage } from '../types/sanket';
import { LANGUAGE_CATALOGUE, filterLanguageCatalogue } from '../data/languages';
import { getLanguageOption } from '../utils/incidentLogic';

interface LanguageSelectorProps {
  value: SupportedLanguage;
  onChange: (code: SupportedLanguage) => void;
  variant?: 'compact' | 'field';
  mode?: 'interface' | 'ai';
  label?: string;
  showCapabilityMeta?: boolean;
  align?: 'left' | 'right';
}

export function LanguageSelector({
  value,
  onChange,
  variant = 'field',
  mode = 'ai',
  label = 'Language',
  showCapabilityMeta = true,
  align = 'left',
}: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'All' | 'Indian' | 'International'>('All');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = useId();

  const selected = getLanguageOption(value);

  const filtered = useMemo(
    () => filterLanguageCatalogue(query, groupFilter),
    [query, groupFilter],
  );

  const indianList = useMemo(
    () => filtered.filter((l) => l.regionGroup === 'Indian'),
    [filtered],
  );
  const intlList = useMemo(
    () => filtered.filter((l) => l.regionGroup === 'International'),
    [filtered],
  );

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => searchInputRef.current?.focus(), 20);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const handleSelect = (lang: LanguageOption) => {
    onChange(lang.code);
    setOpen(false);
    setQuery('');
  };

  const renderRow = (lang: LanguageOption) => {
    const isSelected = lang.code === selected.code;
    return (
      <button
        key={lang.code}
        type="button"
        role="option"
        aria-selected={isSelected}
        onClick={() => handleSelect(lang)}
        className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs transition-colors ${
          isSelected
            ? 'bg-[#35483D] text-[#FAF9F5]'
            : 'text-[#292D29] hover:bg-[#F3F0E8]'
        }`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate font-medium">{lang.nativeName}</span>
            <span
              className={`truncate ${
                isSelected ? 'text-[#FAF9F5]/80' : 'text-[#292D29]/65'
              }`}
            >
              {lang.englishName}
            </span>
            {lang.rtl && (
              <span
                className={`font-mono-tabular text-[10px] ${
                  isSelected ? 'text-[#FAF9F5]/80' : 'text-[#C77B5B]'
                }`}
              >
                RTL
              </span>
            )}
          </div>
          {showCapabilityMeta && (
            <p
              className={`mt-0.5 text-[10px] ${
                isSelected ? 'text-[#FAF9F5]/75' : 'text-[#292D29]/55'
              }`}
            >
              {mode === 'interface'
                ? lang.supportTier.uiLocalized
                  ? `UI localized${lang.rtl ? ' · RTL layout' : ''}`
                  : `UI English fallback${lang.rtl ? ' · RTL layout' : ''}`
                : lang.supportTier.speechToTextVerified && lang.supportTier.videoSpeechVerified
                  ? 'Text · Voice & Video speech supported'
                  : lang.supportTier.speechToTextVerified
                    ? 'Text · Voice supported · Video speech experimental'
                    : 'Text & translation · Voice/video recognition experimental'}
            </p>
          )}
        </div>
        {isSelected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      </button>
    );
  };

  return (
    <div ref={containerRef} className="relative">
      {variant === 'compact' ? (
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`${label}: ${selected.englishName}`}
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/80 px-3 text-xs font-medium text-[#292D29] transition-colors hover:border-[#35483D] hover:bg-[#FAF9F5]"
        >
          <Globe className="h-3.5 w-3.5 shrink-0 text-[#35483D]" aria-hidden="true" />
          <span className="max-w-[96px] truncate">{selected.nativeName}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 text-[#292D29]/60 transition-transform ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      ) : (
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`${label}: ${
            selected.nativeName === selected.englishName
              ? selected.englishName
              : `${selected.nativeName} (${selected.englishName})`
          }`}
          onClick={() => setOpen((prev) => !prev)}
          className="flex min-h-[42px] w-full items-center justify-between gap-3 rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/60 px-3.5 py-2 text-left text-sm text-[#292D29] transition-colors hover:border-[#35483D] focus:border-[#35483D] focus:bg-[#FAF9F5] focus:outline-none"
        >
          <div className="flex min-w-0 items-center gap-2">
            <Globe className="h-4 w-4 shrink-0 text-[#35483D]" aria-hidden="true" />
            <span className="truncate font-medium">{selected.nativeName}</span>
            {selected.nativeName !== selected.englishName && (
              <span className="truncate text-xs text-[#292D29]/65">
                ({selected.englishName})
              </span>
            )}
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-[#292D29]/60 transition-transform ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Searchable language selector"
          className={`absolute z-50 mt-2 w-[310px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[#DEDCD2] bg-[#FAF9F5] shadow-lg sm:w-[340px] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {/* Search Input */}
          <div className="border-b border-[#DEDCD2] p-2.5">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#292D29]/50"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                aria-label="Search 43 languages"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Hindi, Marathi, Urdu, Japanese..."
                className="w-full rounded-lg border border-[#DEDCD2] bg-[#F3F0E8]/70 py-1.5 pl-8 pr-7 text-xs text-[#292D29] placeholder:text-[#292D29]/50 focus:border-[#35483D] focus:bg-[#FAF9F5] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear language search"
                  className="absolute right-2 rounded p-0.5 text-[#292D29]/60 hover:text-[#292D29]"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Group Tabs */}
            <div className="mt-2 flex items-center gap-1 text-[11px]">
              {(['All', 'Indian', 'International'] as const).map((group) => (
                <button
                  key={group}
                  type="button"
                  onClick={() => setGroupFilter(group)}
                  className={`rounded-md px-2 py-1 font-medium transition-colors ${
                    groupFilter === group
                      ? 'bg-[#35483D] text-[#FAF9F5]'
                      : 'text-[#292D29]/70 hover:bg-[#F3F0E8] hover:text-[#292D29]'
                  }`}
                >
                  {group === 'All'
                    ? `All (${LANGUAGE_CATALOGUE.length})`
                    : group === 'Indian'
                      ? 'Indian (23)'
                      : 'International (20)'}
                </button>
              ))}
            </div>
          </div>

          {/* Language Options */}
          <div
            id={listboxId}
            role="listbox"
            aria-label="Available languages"
            className="max-h-64 overflow-y-auto divide-y divide-[#DEDCD2]/50"
          >
            {filtered.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-[#292D29]/65">
                No languages match &ldquo;{query}&rdquo;.
              </div>
            ) : (
              <>
                {indianList.length > 0 && (
                  <div>
                    <div className="bg-[#F3F0E8]/80 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-[#35483D]">
                      Indian Languages ({indianList.length})
                    </div>
                    <div className="divide-y divide-[#DEDCD2]/40">
                      {indianList.map(renderRow)}
                    </div>
                  </div>
                )}
                {intlList.length > 0 && (
                  <div>
                    <div className="bg-[#F3F0E8]/80 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-[#35483D]">
                      International Languages ({intlList.length})
                    </div>
                    <div className="divide-y divide-[#DEDCD2]/40">
                      {intlList.map(renderRow)}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="border-t border-[#DEDCD2] bg-[#F3F0E8]/60 px-3 py-2 text-[10px] leading-relaxed text-[#292D29]/70">
            {mode === 'interface'
              ? 'Interface copy is localized in 8 primary languages (EN, MR, HI, TA, BN, UR, ES, AR) with English fallback and RTL direction for others.'
              : 'Text translation is available across all 43 languages. Voice & video ASR verification varies by selected model.'}
          </div>
        </div>
      )}
    </div>
  );
}
