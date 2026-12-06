import { useState } from 'react';

type SignalPhase = 'all' | 'signals' | 'understanding' | 'action';

export function OrganicSignalVisual() {
  const [activePhase, setActivePhase] = useState<SignalPhase>('all');

  const phaseOpacity = (target: Exclude<SignalPhase, 'all'>) => {
    if (activePhase === 'all' || activePhase === target) return 1;
    return 0.24;
  };

  return (
    <div className="relative flex h-full min-h-[380px] w-full flex-col justify-between">
      {/* Subtle architectural corner calibration marks instead of a heavy boxed card */}
      <div className="relative flex-1 overflow-hidden rounded-xl border border-[#DEDCD2]/80 bg-[#FAF9F5]/80 p-5 sm:p-7">
        <div className="flex items-center justify-between text-[11px] text-[#292D29]/65">
          <span className="font-medium text-[#35483D]">
            Human Signals → Understanding → Action
          </span>
          <span className="font-mono-tabular">43 Languages · Multimodal</span>
        </div>

        <div className="my-2 flex items-center justify-center">
          <svg
            viewBox="0 0 600 380"
            className="h-auto w-full max-w-[560px]"
            role="img"
            aria-label="Organic topographical composition illustrating human voice, script, and visual signals weaving through a synthesis core into clear paths of action"
          >
            {/* Background Warm Sand topographic terrain lines */}
            <g opacity="0.55">
              <path
                d="M 10 295 C 120 265, 220 330, 345 278 C 445 236, 515 268, 590 238"
                fill="none"
                stroke="#DEDCD2"
                strokeWidth="1.2"
              />
              <path
                d="M 10 322 C 140 292, 240 352, 365 304 C 460 268, 525 292, 590 266"
                fill="none"
                stroke="#A6B5A0"
                strokeWidth="1.25"
                strokeOpacity="0.65"
              />
              <path
                d="M 10 72 C 110 92, 210 42, 315 76 C 415 108, 505 56, 590 82"
                fill="none"
                stroke="#DEDCD2"
                strokeWidth="1"
              />
            </g>

            {/* PHASE 1: HUMAN SIGNALS (Left asymmetric acoustic & linguistic contours) */}
            <g
              style={{
                opacity: phaseOpacity('signals'),
                transition: 'opacity 220ms ease',
              }}
            >
              {/* Concentric organic voice ripples */}
              <g className="animate-sanket-ripple">
                <path
                  d="M 76 118 C 112 102, 134 134, 124 166 C 114 198, 70 202, 54 172 C 40 144, 52 128, 76 118 Z"
                  fill="#C77B5B"
                  fillOpacity="0.09"
                  stroke="#C77B5B"
                  strokeWidth="1.4"
                />
                <path
                  d="M 66 96 C 122 74, 158 122, 142 174 C 126 226, 56 228, 34 182 C 14 140, 32 110, 66 96 Z"
                  fill="none"
                  stroke="#C77B5B"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  strokeOpacity="0.7"
                />
              </g>

              {/* Living acoustic pulse wave */}
              <path
                d="M 48 154 C 60 154, 65 132, 74 154 C 82 174, 88 124, 96 154 C 103 176, 110 144, 120 154"
                fill="none"
                stroke="#35483D"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Multilingual floating script nodes along natural paths */}
              <g fontFamily="Manrope, sans-serif" fontSize="14" fontWeight="600" fill="#35483D">
                <text x="58" y="84" opacity="0.85">अ</text>
                <text x="136" y="102" fill="#C77B5B">த</text>
                <text x="42" y="232" opacity="0.8">ب</text>
                <text x="134" y="238" opacity="0.85">ಕ</text>
                <text x="92" y="266" fill="#C77B5B" fontSize="12">文 · A</text>
              </g>

              {/* Visual frame organic contour */}
              <path
                d="M 118 228 C 148 222, 168 242, 162 268 C 156 292, 118 296, 102 276 C 88 258, 96 232, 118 228 Z"
                fill="#F3F0E8"
                stroke="#A6B5A0"
                strokeWidth="1.5"
              />
              <circle cx="132" cy="257" r="7" fill="none" stroke="#35483D" strokeWidth="1.5" />
              <circle cx="132" cy="257" r="2.5" fill="#C77B5B" />

              <text
                x="42"
                y="345"
                fill="#292D29"
                fillOpacity="0.72"
                fontSize="11"
                fontFamily="Inter, sans-serif"
                fontWeight="500"
              >
                01. Human Signals
              </text>
            </g>

            {/* PHASE 2: INTELLIGENT UNDERSTANDING (Woven convergence loom) */}
            <g
              style={{
                opacity: phaseOpacity('understanding'),
                transition: 'opacity 220ms ease',
              }}
            >
              {/* Flowing threads weaving from Left to Center */}
              <path
                d="M 124 154 C 185 154, 215 186, 294 186"
                fill="none"
                stroke="#35483D"
                strokeWidth="1.8"
                strokeOpacity="0.8"
              />
              <path
                d="M 142 106 C 205 112, 232 174, 294 176"
                fill="none"
                stroke="#C77B5B"
                strokeWidth="1.5"
                strokeOpacity="0.85"
              />
              <path
                d="M 162 256 C 215 248, 240 198, 294 196"
                fill="none"
                stroke="#A6B5A0"
                strokeWidth="1.8"
              />
              <path
                d="M 60 228 C 150 220, 210 190, 294 190"
                fill="none"
                stroke="#35483D"
                strokeWidth="1.2"
                strokeOpacity="0.45"
              />

              {/* Organic Seed/Loom Synthesis Core */}
              <g transform="translate(300, 186)">
                <g className="animate-sanket-breathe">
                  <path
                    d="M -46 -12 C -28 -52, 28 -50, 48 -14 C 66 20, 32 58, -8 54 C -44 50, -64 24, -46 -12 Z"
                    fill="#F3F0E8"
                    stroke="#35483D"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M -30 -6 C -16 -32, 20 -30, 32 -6 C 42 14, 18 36, -4 34 C -26 32, -40 12, -30 -6 Z"
                    fill="#A6B5A0"
                    fillOpacity="0.28"
                    stroke="#C77B5B"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M -18 2 C -6 -12, 10 -12, 18 2 C 10 16, -6 16, -18 2 Z"
                    fill="#35483D"
                  />
                  <circle cx="0" cy="2" r="3.5" fill="#FAF9F5" />
                </g>
              </g>

              <text
                x="248"
                y="345"
                fill="#35483D"
                fontSize="11"
                fontFamily="Inter, sans-serif"
                fontWeight="600"
              >
                02. Intelligent Synthesis
              </text>
            </g>

            {/* PHASE 3: MEANINGFUL ACTIONS (Harmonic structured trajectories) */}
            <g
              style={{
                opacity: phaseOpacity('action'),
                transition: 'opacity 220ms ease',
              }}
            >
              {/* Clean resolving trajectories */}
              <path
                d="M 348 176 C 398 168, 412 114, 466 114 L 558 114"
                fill="none"
                stroke="#35483D"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M 354 186 L 558 186"
                fill="none"
                stroke="#A6B5A0"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M 346 198 C 396 206, 414 256, 466 256 L 558 256"
                fill="none"
                stroke="#C77B5B"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Grounded horizon action nodes & editorial labels (no heavy boxes) */}
              <circle cx="466" cy="114" r="4.5" fill="#35483D" />
              <text
                x="480"
                y="108"
                fill="#292D29"
                fontSize="11.5"
                fontWeight="600"
                fontFamily="Manrope, sans-serif"
              >
                Dual-Language Brief
              </text>
              <text
                x="480"
                y="124"
                fill="#292D29"
                fillOpacity="0.65"
                fontSize="10"
                fontFamily="Inter, sans-serif"
              >
                Native + English
              </text>

              <circle cx="466" cy="186" r="4.5" fill="#35483D" />
              <text
                x="480"
                y="180"
                fill="#292D29"
                fontSize="11.5"
                fontWeight="600"
                fontFamily="Manrope, sans-serif"
              >
                Verified Boundaries
              </text>
              <text
                x="480"
                y="196"
                fill="#292D29"
                fillOpacity="0.65"
                fontSize="10"
                fontFamily="Inter, sans-serif"
              >
                Evidence vs. Inference
              </text>

              <circle cx="466" cy="256" r="4.5" fill="#C77B5B" />
              <text
                x="480"
                y="250"
                fill="#C77B5B"
                fontSize="11.5"
                fontWeight="600"
                fontFamily="Manrope, sans-serif"
              >
                Safety Guidance
              </text>
              <text
                x="480"
                y="266"
                fill="#292D29"
                fillOpacity="0.65"
                fontSize="10"
                fontFamily="Inter, sans-serif"
              >
                Immediate Next Steps
              </text>

              <text
                x="456"
                y="345"
                fill="#C77B5B"
                fontSize="11"
                fontFamily="Inter, sans-serif"
                fontWeight="600"
              >
                03. Meaningful Action
              </text>
            </g>
          </svg>
        </div>

        {/* Interactive phase focus selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DEDCD2] pt-3.5">
          <div
            role="group"
            aria-label="Inspect signal flow layer"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                { id: 'all', label: 'All Layers' },
                { id: 'signals', label: '01 Signals' },
                { id: 'understanding', label: '02 Synthesis' },
                { id: 'action', label: '03 Action' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePhase(item.id)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  activePhase === item.id
                    ? 'bg-[#35483D] text-[#FAF9F5]'
                    : 'text-[#292D29]/70 hover:bg-[#F3F0E8] hover:text-[#292D29]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <span className="text-[11px] text-[#292D29]/65">
            Direct evidence stays distinct from AI inference
          </span>
        </div>
      </div>
    </div>
  );
}
