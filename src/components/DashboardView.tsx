import { ArrowRight, Bell, FileText } from 'lucide-react';
import type {
  AppSettings,
  AppView,
  ComposerPayload,
  IncidentAnalysis,
  OfficialAlert,
  SupportedLanguage,
  UserProfile,
} from '../types/sanket';
import { getCategoryLabel, getUiLabels, isRtlLanguage } from '../utils/incidentLogic';
import { MultimodalComposer } from './MultimodalComposer';

interface DashboardViewProps {
  interfaceLanguage: SupportedLanguage;
  settings: AppSettings;
  userProfile: UserProfile;
  reports: IncidentAnalysis[];
  alerts: OfficialAlert[];
  isSubmitting: boolean;
  geminiConfigured: boolean | null;
  locationDraft?: string;
  onConsumeLocationDraft?: () => void;
  apiError?: { message: string; pendingPayload: ComposerPayload } | null;
  onRunSimulationFallback?: (payload: ComposerPayload) => void;
  onDismissApiError?: () => void;
  onSubmitReport: (payload: ComposerPayload) => void;
  onSelectReport: (reportId: string) => void;
  onNavigate: (view: AppView) => void;
  onNotify: (type: 'info' | 'success' | 'warning' | 'error', message: string) => void;
}

export function DashboardView({
  interfaceLanguage,
  settings,
  userProfile,
  reports,
  alerts,
  isSubmitting,
  geminiConfigured,
  locationDraft,
  onConsumeLocationDraft,
  apiError,
  onRunSimulationFallback,
  onDismissApiError,
  onSubmitReport,
  onSelectReport,
  onNavigate,
  onNotify,
}: DashboardViewProps) {
  const labels = getUiLabels(interfaceLanguage);
  const isRtl = isRtlLanguage(interfaceLanguage);

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
    >
      {/* Intelligent Reporting Workspace — Asymmetric 8/4 Split */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
        {/* Left/Primary Column: Welcome + Unified Reporting Workspace */}
        <div className="lg:col-span-8">
          <div>
            <p className="text-xs font-medium tracking-[0.08em] text-[#35483D]">
              {labels.welcomeKicker}
            </p>
            <h1
              className="mt-2.5 font-display text-2xl font-semibold tracking-tight text-[#292D29] sm:text-3xl"
              style={{ lineHeight: 1.18, textWrap: 'balance' }}
            >
              {labels.welcomeHeadline}
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#292D29]/80">
              {labels.welcomeDesc}
            </p>

            {geminiConfigured === false && !settings.preferOfflineSimulation && (
              <p className="mt-2.5 text-xs text-[#292D29]/65">
                Prototype Simulation Mode active — submitted incidents are structured locally with transparent verification boundaries.
              </p>
            )}
          </div>

          <section aria-label="Incident reporting composer" className="mt-6">
            <MultimodalComposer
              interfaceLanguage={interfaceLanguage}
              defaultOutputLanguage={settings.defaultOutputLanguage}
              autoDetectDefault={settings.autoDetectLanguage}
              geminiConfigured={geminiConfigured}
              preferOfflineSimulation={settings.preferOfflineSimulation}
              defaultLocation={settings.autoAttachLocation ? userProfile.region : ''}
              locationDraft={locationDraft}
              onConsumeLocationDraft={onConsumeLocationDraft}
              isSubmitting={isSubmitting}
              apiError={apiError}
              onRunSimulationFallback={onRunSimulationFallback}
              onDismissApiError={onDismissApiError}
              onSubmit={onSubmitReport}
              onNotify={onNotify}
            />
          </section>
        </div>

        {/* Right Context Rail: Official Alerts & Recent Reports (Hairline separated, no card clutter) */}
        <aside
          aria-label="Regional alerts and recent reports"
          className="space-y-8 border-t border-[#DEDCD2] pt-8 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
        >
          {/* Official Information & Alerts */}
          <section>
            <div className="flex items-center justify-between gap-3 border-b border-[#DEDCD2] pb-3">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#C77B5B]" aria-hidden="true" />
                <h2 className="font-display text-sm font-semibold text-[#292D29]">
                  Official Alerts (Demo)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('alerts')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#35483D] hover:underline"
              >
                <span>All ({alerts.length})</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>

            <div className="divide-y divide-[#DEDCD2]">
              {alerts.slice(0, 3).map((alert) => (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => onNavigate('alerts')}
                  className="block w-full py-3.5 text-left transition-colors hover:bg-[#FAF9F5]/70"
                >
                  <div className="flex items-center gap-2 text-[11px]">
                    <span
                      className={`font-semibold ${
                        alert.severity === 'Critical'
                          ? 'text-[#B42318]'
                          : alert.severity === 'Caution'
                            ? 'text-[#B54708]'
                            : 'text-[#35483D]'
                      }`}
                    >
                      {alert.severity}
                    </span>
                    <span aria-hidden="true" className="text-[#292D29]/40">
                      ·
                    </span>
                    <span className="truncate text-[#292D29]/65">{alert.source}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium leading-snug text-[#292D29]">
                    {alert.title}
                  </p>
                  <p className="mt-1 text-xs text-[#292D29]/65">
                    {alert.location} · {alert.publishedAt}
                  </p>
                </button>
              ))}
            </div>
          </section>

          {/* Recent Reports */}
          <section>
            <div className="flex items-center justify-between gap-3 border-b border-[#DEDCD2] pb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#35483D]" aria-hidden="true" />
                <h2 className="font-display text-sm font-semibold text-[#292D29]">
                  Recent Reports
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#35483D] hover:underline"
              >
                <span>History ({reports.length})</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>

            <div className="divide-y divide-[#DEDCD2]">
              {reports.slice(0, 4).map((report) => (
                <button
                  key={report.id}
                  type="button"
                  onClick={() => onSelectReport(report.id)}
                  className="block w-full py-3.5 text-left transition-colors hover:bg-[#FAF9F5]/70"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono-tabular font-medium text-[#35483D]">
                      {report.id}
                    </span>
                    <span className="text-[#292D29]/70">{report.status}</span>
                  </div>
                  <p className="mt-1 truncate text-sm font-medium text-[#292D29]">
                    {report.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#292D29]/65">
                    {getCategoryLabel(report.category)} · {report.location}
                  </p>
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
