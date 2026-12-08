import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Info,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { OfficialAlert, SupportedLanguage } from '../types/sanket';
import { filterAlerts, isRtlLanguage } from '../utils/incidentLogic';

interface ExploreAlertsViewProps {
  alerts: OfficialAlert[];
  interfaceLanguage?: SupportedLanguage;
  onCreateReportFromAlert: (location: string) => void;
}

export function ExploreAlertsView({
  alerts,
  interfaceLanguage = 'en',
  onCreateReportFromAlert,
}: ExploreAlertsViewProps) {
  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<OfficialAlert['severity'] | 'All'>(
    'All',
  );
  const [selectedAlert, setSelectedAlert] = useState<OfficialAlert | null>(null);

  const filtered = filterAlerts(alerts, query, severityFilter);
  const isRtl = isRtlLanguage(interfaceLanguage);

  useEffect(() => {
    if (!selectedAlert) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedAlert(null);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [selectedAlert]);

  const severityStyle = (sev: OfficialAlert['severity']) => {
    if (sev === 'Critical') return 'text-[#B42318]';
    if (sev === 'Caution') return 'text-[#B54708]';
    return 'text-[#1E6B38]';
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[#DEDCD2] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.08em] text-[#35483D]">
            Official Public Advisories · Demonstration Data
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#292D29] sm:text-3xl">
            Explore Regional Alerts
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#292D29]/80">
            Official meteorological, municipal, and public health bulletins. These items are distinct from unverified community-submitted reports.
          </p>
        </div>
      </div>

      {/* Demonstration Banner */}
      <div className="mt-6 flex items-start gap-3 rounded-lg border border-[#DEDCD2] bg-[#FAF9F5] p-4 text-xs leading-relaxed text-[#292D29]/80">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#35483D]" aria-hidden="true" />
        <p>
          <strong>Demonstration Data Notice:</strong> Bulletins displayed below simulate official agency feeds for this prototype. In production deployments, alerts connect directly to verified regional CAP/RSS disaster feeds.
        </p>
      </div>

      {/* Search & Severity Filter */}
      <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#292D29]/50"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search alerts by location, title, or agency"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by city, hazard, or agency..."
            className="w-full rounded-lg border border-[#DEDCD2] bg-[#FAF9F5] py-2.5 pl-9 pr-3 text-sm text-[#292D29] focus:border-[#35483D] focus:outline-none"
          />
        </div>

        <div
          role="group"
          aria-label="Filter by alert severity"
          className="inline-flex flex-wrap gap-1 rounded-lg border border-[#DEDCD2] bg-[#FAF9F5] p-1"
        >
          {(['All', 'Critical', 'Caution', 'Advisory'] as const).map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`min-h-[36px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                severityFilter === sev
                  ? 'bg-[#35483D] text-[#FAF9F5]'
                  : 'text-[#292D29]/75 hover:text-[#292D29]'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts List */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#DEDCD2] bg-[#FAF9F5] p-10 text-center">
          <p className="font-display text-base font-semibold text-[#292D29]">
            No alerts match your current filter
          </p>
          <p className="mt-1 text-sm text-[#292D29]/70">
            Clear your search terms or switch severity filters to view all demonstration bulletins.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSeverityFilter('All');
            }}
            className="mt-4 rounded-lg border border-[#DEDCD2] bg-[#F3F0E8] px-4 py-2 text-xs font-medium text-[#292D29]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filtered.map((alert) => (
            <article
              key={alert.id}
              className="flex flex-col justify-between rounded-xl border border-[#DEDCD2] bg-[#FAF9F5] p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${severityStyle(
                      alert.severity,
                    )}`}
                  >
                    {alert.severity === 'Critical' ? (
                      <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{alert.severity}</span>
                  </span>

                  <span className="font-mono-tabular text-xs text-[#292D29]/65">
                    {alert.bulletinCode} · Demo Data
                  </span>
                </div>

                <h2 className="mt-3 font-display text-lg font-semibold text-[#292D29]">
                  {alert.title}
                </h2>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#292D29]/70">
                  <span>{alert.source}</span>
                  <span aria-hidden="true">·</span>
                  <span>{alert.location}</span>
                  <span aria-hidden="true">·</span>
                  <span>{alert.publishedAt}</span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#292D29]/85">
                  {alert.summary}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-[#DEDCD2] pt-3 text-xs leading-relaxed text-[#292D29]/80">
                  {alert.guidance.map((g) => (
                    <li key={g} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[#35483D]">
                        ·
                      </span>
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#DEDCD2] pt-4">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedAlert(alert)}
                    className="text-xs font-medium text-[#35483D] underline underline-offset-4 hover:text-[#292D29]"
                  >
                    Inspect bulletin record
                  </button>
                  <a
                    href={alert.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#292D29]/75 hover:text-[#292D29]"
                  >
                    <span>Official portal</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => onCreateReportFromAlert(alert.location)}
                  className="rounded-lg border border-[#DEDCD2] bg-[#F3F0E8] px-3 py-1.5 text-xs font-medium text-[#292D29] transition-colors hover:border-[#35483D]"
                >
                  Report local impact
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Official Bulletin Detail Modal */}
      {selectedAlert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bulletin-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedAlert(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#292D29]/40 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#DEDCD2] bg-[#FAF9F5] p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#DEDCD2] pb-4">
              <div>
                <p className="font-mono-tabular text-xs text-[#35483D]">
                  {selectedAlert.bulletinCode} · {selectedAlert.sourceType} (Demo)
                </p>
                <h2
                  id="bulletin-modal-title"
                  className="mt-1 font-display text-lg font-semibold text-[#292D29]"
                >
                  {selectedAlert.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAlert(null)}
                aria-label="Close bulletin details"
                className="rounded-lg p-2 text-[#292D29]/70 hover:bg-[#F3F0E8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[#292D29]/65">Issuing Authority</dt>
                <dd className="text-right font-medium text-[#292D29]">
                  {selectedAlert.source}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#292D29]/65">Relevant Location</dt>
                <dd className="text-right font-medium text-[#292D29]">
                  {selectedAlert.location}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#292D29]/65">Published</dt>
                <dd className="text-right font-medium text-[#292D29]">
                  {selectedAlert.publishedAt}
                </dd>
              </div>
            </dl>

            <p className="mt-4 text-sm leading-relaxed text-[#292D29]/85">
              {selectedAlert.summary}
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <a
                href={selectedAlert.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DEDCD2] px-4 py-2 text-xs font-medium text-[#292D29]"
              >
                <span>Open External Agency Portal</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => setSelectedAlert(null)}
                className="rounded-lg bg-[#35483D] px-4 py-2 text-xs font-medium text-[#FAF9F5]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
