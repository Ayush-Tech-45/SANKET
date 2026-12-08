import type { AppSettings, UserProfile } from '../types/sanket';
import { getLanguageOption, isRtlLanguage } from '../utils/incidentLogic';
import { LanguageSelector } from './LanguageSelector';

interface SettingsViewProps {
  settings: AppSettings;
  userProfile: UserProfile;
  geminiConfigured: boolean | null;
  onUpdateSettings: (next: AppSettings) => void;
  onOpenSignIn: () => void;
  onResetDemoData: () => void;
}

export function SettingsView({
  settings,
  userProfile,
  geminiConfigured,
  onUpdateSettings,
  onOpenSignIn,
  onResetDemoData,
}: SettingsViewProps) {
  const isRtl = isRtlLanguage(settings.interfaceLanguage);
  const outputLangOption = getLanguageOption(settings.defaultOutputLanguage);

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="border-b border-[#DEDCD2] pb-6">
        <p className="text-xs font-medium tracking-[0.08em] text-[#35483D]">
          Workspace Preferences · 43 Languages
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#292D29] sm:text-3xl">
          Settings
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#292D29]/80">
          Configure your default reporting language across 23 Indian and 20 international languages, audio readout speed, and prototype analysis behavior.
        </p>
      </div>

      <div className="divide-y divide-[#DEDCD2]">
        {/* Language & Accessibility */}
        <section className="py-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#292D29]">
              Language &amp; Accessibility
            </h2>
            <span className="text-xs text-[#292D29]/65">
              23 Indian · 20 International languages
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 rounded-xl border border-[#DEDCD2] bg-[#FAF9F5] p-5 sm:grid-cols-2 sm:p-6">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292D29]">
                Interface Language
              </label>
              <LanguageSelector
                value={settings.interfaceLanguage}
                onChange={(lang) =>
                  onUpdateSettings({
                    ...settings,
                    interfaceLanguage: lang,
                  })
                }
                variant="field"
                mode="interface"
                label="Interface language"
              />
              <p className="mt-1.5 text-[11px] text-[#292D29]/65">
                {getLanguageOption(settings.interfaceLanguage).supportTier.uiLocalized
                  ? `${getLanguageOption(settings.interfaceLanguage).englishName}: UI copy & RTL direction active`
                  : `${getLanguageOption(settings.interfaceLanguage).englishName}: UI falls back to English (${getLanguageOption(settings.interfaceLanguage).rtl ? 'RTL layout active' : 'LTR'})`}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292D29]">
                Default Analysis Output Language
              </label>
              <LanguageSelector
                value={settings.defaultOutputLanguage}
                onChange={(lang) =>
                  onUpdateSettings({
                    ...settings,
                    defaultOutputLanguage: lang,
                  })
                }
                variant="field"
                mode="ai"
                label="Default output language"
                align="right"
              />
              <p className="mt-1.5 text-[11px] text-[#292D29]/65">
                {outputLangOption.supportTier.speechToTextVerified
                  ? `${outputLangOption.englishName}: Text & voice speech supported`
                  : `${outputLangOption.englishName}: Text guidance available · voice/video ASR experimental`}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={settings.autoDetectLanguage}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    autoDetectLanguage: e.target.checked,
                  })
                }
                className="mt-1 h-4 w-4 accent-[#35483D]"
              />
              <div>
                <span className="block text-sm font-medium text-[#292D29]">
                  Automatically detect input language
                </span>
                <span className="block text-xs text-[#292D29]/70">
                  Identifies regional scripts and speech patterns automatically alongside English output.
                </span>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={settings.autoAttachLocation}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    autoAttachLocation: e.target.checked,
                  })
                }
                className="mt-1 h-4 w-4 accent-[#35483D]"
              />
              <div>
                <span className="block text-sm font-medium text-[#292D29]">
                  Pre-fill location from profile region
                </span>
                <span className="block text-xs text-[#292D29]/70">
                  Speeds up reporting by defaulting to your saved neighborhood when blank.
                </span>
              </div>
            </label>
          </div>

          <div className="mt-6 border-t border-[#DEDCD2] pt-5">
            <label
              htmlFor="speech-rate"
              className="block text-xs font-medium text-[#292D29]"
            >
              Voice Readout Speed ({settings.speechRate.toFixed(2)}x)
            </label>
            <input
              id="speech-rate"
              type="range"
              min="0.8"
              max="1.3"
              step="0.05"
              value={settings.speechRate}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  speechRate: Number(e.target.value),
                })
              }
              className="mt-2 w-full max-w-xs accent-[#35483D]"
            />
          </div>
        </section>

        {/* Account & Intelligence Mode */}
        <section className="py-8">
          <h2 className="font-display text-lg font-semibold text-[#292D29]">
            Profile &amp; Analysis Engine
          </h2>

          <div className="mt-4 rounded-xl border border-[#DEDCD2] bg-[#FAF9F5] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DEDCD2] pb-5">
              <div>
                <p className="text-sm font-medium text-[#292D29]">
                  {userProfile.signedIn ? userProfile.name : 'Guest Reporter Session'}
                </p>
                <p className="text-xs text-[#292D29]/70">
                  {userProfile.role} · {userProfile.region}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenSignIn}
                className="rounded-lg border border-[#DEDCD2] bg-[#F3F0E8] px-4 py-2 text-xs font-medium text-[#292D29] transition-colors hover:border-[#35483D]"
              >
                {userProfile.signedIn ? 'Edit Profile' : 'Sign In'}
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="text-xs leading-relaxed text-[#292D29]/80">
                Backend Gemini Connection:{' '}
                <strong className="font-medium text-[#35483D]">
                  {geminiConfigured === null
                    ? 'Checking server route...'
                    : geminiConfigured
                      ? 'Connected via server route'
                      : 'Not configured — Prototype Simulation active'}
                </strong>
              </div>

              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={settings.preferOfflineSimulation}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      preferOfflineSimulation: e.target.checked,
                    })
                  }
                  className="mt-1 h-4 w-4 accent-[#35483D]"
                />
                <div>
                  <span className="block text-sm font-medium text-[#292D29]">
                    Force Prototype Simulation Mode
                  </span>
                  <span className="block text-xs text-[#292D29]/70">
                    Run deterministic local simulation without calling the server Gemini API endpoint.
                  </span>
                </div>
              </label>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#DEDCD2] pt-5">
              <p className="text-xs text-[#292D29]/70">
                Restore the initial demonstration reports and clear locally created session entries.
              </p>
              <button
                type="button"
                onClick={onResetDemoData}
                className="rounded-lg border border-[#C77B5B] px-4 py-2 text-xs font-medium text-[#C77B5B] transition-colors hover:bg-[#C77B5B]/10"
              >
                Reset Demonstration Data
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
