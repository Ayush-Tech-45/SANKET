import { useState } from 'react';
import { ArrowRight, FileText, Search } from 'lucide-react';
import type {
  IncidentAnalysis,
  IncidentCategory,
  ReportStatus,
  SupportedLanguage,
} from '../types/sanket';
import {
  INCIDENT_CATEGORIES,
  filterReports,
  getCategoryLabel,
  getLanguageOption,
  isRtlLanguage,
} from '../utils/incidentLogic';

interface MyReportsViewProps {
  reports: IncidentAnalysis[];
  interfaceLanguage?: SupportedLanguage;
  onSelectReport: (reportId: string) => void;
  onNewReport: () => void;
}

const STATUS_OPTIONS: Array<ReportStatus | 'All'> = [
  'All',
  'Submitted',
  'Processing',
  'Analysis Complete',
  'Verification Pending',
];

export function MyReportsView({
  reports,
  interfaceLanguage = 'en',
  onSelectReport,
  onNewReport,
}: MyReportsViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<IncidentCategory | 'All'>('All');

  const filtered = filterReports(reports, query, statusFilter, categoryFilter);
  const isRtl = isRtlLanguage(interfaceLanguage);

  const statusColor = (status: ReportStatus) => {
    if (status === 'Analysis Complete') return 'text-[#1E6B38]';
    if (status === 'Verification Pending') return 'text-[#B54708]';
    if (status === 'Processing') return 'text-[#35483D]';
    return 'text-[#292D29]/75';
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[#DEDCD2] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.08em] text-[#35483D]">
            Incident Archive · Session &amp; Demonstration Records
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#292D29] sm:text-3xl">
            My Reports
          </h1>
          <p className="mt-2 text-sm text-[#292D29]/80">
            Select any report to inspect its multimodal evidence, verification boundaries, and multilingual summary.
          </p>
        </div>

        <button
          type="button"
          onClick={onNewReport}
          className="inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#35483D] px-4 py-2 text-xs font-medium text-[#FAF9F5] hover:bg-[#2a3930]"
        >
          <span>Report an Incident</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Search & Filters */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#292D29]/50"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search reports by ID, title, or location"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ID, location, or summary..."
              className="w-full rounded-lg border border-[#DEDCD2] bg-[#FAF9F5] py-2.5 pl-9 pr-3 text-sm text-[#292D29] focus:border-[#35483D] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by incident category"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as IncidentCategory | 'All')
            }
            className="rounded-lg border border-[#DEDCD2] bg-[#FAF9F5] px-3 py-2.5 text-sm text-[#292D29] focus:border-[#35483D] focus:outline-none"
          >
            <option value="All">All Categories</option>
            {INCIDENT_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div
          role="group"
          aria-label="Filter by processing status"
          className="flex flex-wrap gap-1 rounded-lg border border-[#DEDCD2] bg-[#FAF9F5] p-1"
        >
          {STATUS_OPTIONS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`min-h-[36px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === status
                  ? 'bg-[#35483D] text-[#FAF9F5]'
                  : 'text-[#292D29]/75 hover:text-[#292D29]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Reports List / Empty State */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#DEDCD2] bg-[#FAF9F5] p-12 text-center">
          <FileText className="mx-auto h-8 w-8 text-[#35483D]/60" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-semibold text-[#292D29]">
            No matching incident reports
          </h2>
          <p className="mt-1 text-sm text-[#292D29]/75">
            Adjust your filters or submit a new multimodal incident report.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStatusFilter('All');
                setCategoryFilter('All');
              }}
              className="rounded-lg border border-[#DEDCD2] bg-[#F3F0E8] px-4 py-2 text-xs font-medium text-[#292D29]"
            >
              Clear filters
            </button>
            <button
              type="button"
              onClick={onNewReport}
              className="rounded-lg bg-[#35483D] px-4 py-2 text-xs font-medium text-[#FAF9F5]"
            >
              Create New Report
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-[#DEDCD2] bg-[#FAF9F5]">
          <div className="divide-y divide-[#DEDCD2]">
            {filtered.map((report) => (
              <button
                key={report.id}
                type="button"
                onClick={() => onSelectReport(report.id)}
                className="flex w-full flex-col justify-between gap-4 p-5 text-left transition-colors hover:bg-[#F3F0E8]/60 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#292D29]/70">
                    <span className="font-mono-tabular font-semibold text-[#35483D]">
                      {report.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{getCategoryLabel(report.category)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {getLanguageOption(report.preferredLanguage).nativeName} &amp; English
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h2 className="mt-1.5 font-display text-base font-semibold text-[#292D29]">
                    {report.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#292D29]/75">{report.location}</p>
                </div>

                <div className="flex shrink-0 items-center gap-4">
                  <span className={`text-xs font-semibold ${statusColor(report.status)}`}>
                    {report.status}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#35483D]" aria-hidden="true" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
