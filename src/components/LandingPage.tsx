import { useState } from 'react';
import { ArrowRight, Compass, Layers } from 'lucide-react';
import type { AppView, SupportedLanguage } from '../types/sanket';
import { getUiLabels, isRtlLanguage } from '../utils/incidentLogic';
import { ORGANIC_RELIEF_IMAGE } from '../data/seedData';
import { OrganicSignalVisual } from './OrganicSignalVisual';

interface LandingPageProps {
  interfaceLanguage: SupportedLanguage;
  onNavigate: (view: AppView, anchorId?: string) => void;
}

export function LandingPage({ interfaceLanguage, onNavigate }: LandingPageProps) {
  const [aboutImgFailed, setAboutImgFailed] = useState(false);
  const copy = getUiLabels(interfaceLanguage);
  const isRtl = isRtlLanguage(interfaceLanguage);

  const capabilities = [
    {
      num: '01',
      title: 'Multimodal Reporting',
      body: 'Combine written notes, spoken voice recordings, photographs, and short video clips inside a single coherent incident report.',
    },
    {
      num: '02',
      title: 'Universal Language Support',
      body: 'Communicate across 43 Indian and international languages—receiving structured analysis in your chosen language alongside English.',
    },
    {
      num: '03',
      title: 'Intelligent Information Processing',
      body: 'Unstructured field observations are organized into clear incident summaries, extracted timelines, risk signals, and safety steps.',
    },
    {
      num: '04',
      title: 'Trusted Information Sources',
      body: 'Direct evidence, AI observations, and official advisories remain distinctly labeled so nothing inferred is presented as verified fact.',
    },
  ];

  const workflowSteps = [
    {
      step: '01. Capture what is unfolding',
      detail:
        'Describe a flooded street, downed utility pole, or local health disruption using whatever input feels fastest—voice, text, photos, or camera video.',
    },
    {
      step: '02. Structure without losing nuance',
      detail:
        'SANKET detects the input language, transcribes spoken context where supported, catalogs visual clues, and generates parallel briefs in your language and English.',
    },
    {
      step: '03. Act with clear verification boundaries',
      detail:
        'Cross-check your report against regional public advisories and review transparent verification labels before sharing with local responders.',
    },
  ];

  return (
    <div id="top" dir={isRtl ? 'rtl' : 'ltr'} className="bg-[#F3F0E8] text-[#292D29]">
      {/* Asymmetric Editorial Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:px-8 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="text-xs font-medium tracking-wide text-[#35483D]">
              SANKET <span aria-hidden="true">·</span> {copy.tagline}
            </p>

            <h1
              className="mt-4 font-display font-semibold tracking-tight text-[#292D29]"
              style={{
                fontSize: 'clamp(2.25rem, 3.8vw, 3.4rem)',
                lineHeight: 1.1,
                textWrap: 'balance',
              }}
            >
              {copy.heroHeadline}
            </h1>

            <p className="mt-6 text-base leading-[1.7] text-[#292D29]/80">
              {copy.heroSubtext}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex min-h-[46px] items-center gap-2.5 whitespace-nowrap rounded-lg bg-[#35483D] px-6 py-3 text-sm font-medium text-[#FAF9F5] transition-colors duration-150 hover:bg-[#2a3930] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35483D]"
              >
                <span>{copy.reportCta}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('landing', 'how-it-works')}
                className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap px-2 py-3 text-sm font-medium text-[#35483D] underline decoration-[#A6B5A0] underline-offset-4 transition-colors hover:text-[#292D29]"
              >
                <span>{copy.howItWorksCta}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <OrganicSignalVisual />
          </div>
        </div>

        {/* Asymmetric 2x2 Editorial Index (No boxed card grid) */}
        <div className="mt-16 border-t border-[#DEDCD2] pt-12">
          <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
            {capabilities.map((cap) => (
              <div
                key={cap.num}
                className="flex items-start gap-5 border-b border-[#DEDCD2]/70 pb-8 md:last:border-b-0 md:[&:nth-last-child(2)]:border-b-0"
              >
                <span className="font-mono-tabular pt-0.5 text-sm font-medium text-[#C77B5B]">
                  {cap.num}
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#292D29]">
                    {cap.title}
                  </h2>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-[#292D29]/75">
                    {cap.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How Signals Flow */}
      <section
        id="how-it-works"
        className="border-t border-[#DEDCD2] bg-[#FAF9F5] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-xs font-medium tracking-wide text-[#35483D]">
                How It Works
              </p>
              <h2
                className="mt-3 font-display text-2xl font-semibold tracking-tight text-[#292D29] sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                From fragmented moments to calm, structured clarity.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#292D29]/75">
                Designed for high-stress situations where people communicate in whatever language and format is closest at hand.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="mt-6 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#35483D] underline decoration-[#A6B5A0] underline-offset-4 transition-colors hover:text-[#292D29]"
              >
                <span>Open Reporting Workspace</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="divide-y divide-[#DEDCD2] border-y border-[#DEDCD2] lg:col-span-8">
              {workflowSteps.map((item) => (
                <div key={item.step} className="py-6 first:pt-4 last:pb-4">
                  <h3 className="font-display text-lg font-semibold text-[#292D29]">
                    {item.step}
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#292D29]/80">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="border-t border-[#DEDCD2] bg-[#F3F0E8] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="overflow-hidden rounded-xl border border-[#DEDCD2] bg-[#FAF9F5] lg:col-span-6">
              {!aboutImgFailed ? (
                <img
                  src={ORGANIC_RELIEF_IMAGE}
                  alt="Sculptural stone and terracotta contour relief representing connected terrain and human communication"
                  referrerPolicy="no-referrer"
                  onError={() => setAboutImgFailed(true)}
                  className="h-full min-h-[280px] w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-[#FAF9F5] p-8 text-center">
                  <Layers className="h-8 w-8 text-[#35483D]" aria-hidden="true" />
                  <p className="mt-3 text-sm font-medium text-[#292D29]">
                    Organic Information Architecture
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-medium tracking-wide text-[#35483D]">
                About SANKET
              </p>
              <h2
                className="mt-3 font-display text-2xl font-semibold tracking-tight text-[#292D29] sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                Smart AI Network for Knowledge, Emergency &amp; Response Transformation
              </h2>
              <p className="mt-4 text-sm leading-[1.75] text-[#292D29]/80 sm:text-base">
                Real-world disruptions rarely arrive as tidy forms. A resident notices water rising in Marathi, captures a ten-second street clip, and sends a quick voice note. Public responders, meanwhile, need clear English summaries, verified coordinates, and honest confidence boundaries.
              </p>
              <p className="mt-4 text-sm leading-[1.75] text-[#292D29]/80 sm:text-base">
                SANKET bridges both sides without noise—preserving original evidence, translating across languages, and separating direct observation from automated inference.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('alerts')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#DEDCD2] bg-[#FAF9F5] px-5 py-2.5 text-sm font-medium text-[#292D29] transition-colors hover:border-[#35483D]"
                >
                  <Compass className="h-4 w-4 text-[#35483D]" aria-hidden="true" />
                  <span>Explore Regional Alerts</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#35483D] px-5 py-2.5 text-sm font-medium text-[#FAF9F5] transition-colors hover:bg-[#2a3930]"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#DEDCD2] bg-[#FAF9F5] py-10">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-display text-base font-semibold text-[#35483D]">SANKET</p>
            <p className="mt-1 text-xs text-[#292D29]/70">
              Every Voice Matters. Every Language Counts. · Prototype Demonstration Build
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#292D29]/75">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hover:text-[#292D29]"
            >
              Reporting Workspace
            </button>
            <button
              type="button"
              onClick={() => onNavigate('alerts')}
              className="hover:text-[#292D29]"
            >
              Explore Alerts
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="hover:text-[#292D29]"
            >
              My Reports
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="hover:text-[#292D29]"
            >
              Settings
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
