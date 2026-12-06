# SANKET Quality Assurance & Testing

This document describes the automated regression suite and the manual release checks for SANKET.

## Automated checks

Run the following commands from the repository root:

```bash
bun install --frozen-lockfile
bun run test
bun run lint
bun run build
```

The automated suite uses Node's built-in test/assert APIs and covers:

- Language catalogue grouping, lookup, search and RTL behaviour.
- Script-based language detection for Indian and international scripts.
- UI copy fallback for untranslated languages.
- Incident category labels and safe fallbacks.
- Duration formatting and deterministic incident IDs.
- Empty, text-only, audio-only, image-only and video-only composer validation.
- Report filtering by query, status and category.
- Alert filtering by query and severity.
- Multimodal evidence metadata preservation in simulation mode.
- Native-language and English result generation.
- Verification semantics: AI inference must not be presented as independently verified.
- Plain-text report export content.

## Continuous integration

GitHub Actions runs the automated test suite, TypeScript type-check and production build on pushes to `main` and pull requests targeting `main`.

A change is considered CI-clean only when all three checks pass.

## Manual release smoke test

Run these checks against the deployed environment before a hackathon submission:

| Area | Check | Expected result |
|---|---|---|
| Availability | Open the application root URL | Landing page loads without a blank screen |
| Health | GET `/api/health` | JSON response contains `ok: true` |
| Configuration | Inspect health response | `geminiConfigured` reflects server-side key configuration |
| Navigation | Open Dashboard, Alerts, Reports and Settings | Correct view opens without console errors |
| Empty report | Submit with no text or attachments | Submission is blocked with a clear validation message |
| Text report | Submit a meaningful text description | Analysis result opens |
| Image report | Attach an image and submit | Image preview is visible and the report retains its evidence metadata |
| Voice report | Record or upload audio and submit | Permission errors are handled; recording can be previewed |
| Video report | Record or upload a video and submit | Preview and metadata are retained; unsupported processing is not claimed as completed |
| Languages | Select Hindi and English output | Output language labels and content are displayed correctly |
| RTL | Select Arabic or Urdu interface | Text direction and alignment are appropriate |
| Persistence | Refresh after creating a report | Locally stored report history remains available |
| Responsive | Test desktop, tablet and mobile widths | No horizontal overflow or inaccessible controls |
| Failure handling | Test with Gemini key absent or invalid | Clear fallback/error state; no false claim of live AI analysis |

## Evidence and safety checks

- Demo/seed alerts must remain visibly identified as demonstration data.
- AI-generated inference must remain distinct from direct user evidence and official-source corroboration.
- Never describe an alert as officially verified unless a trusted source actually confirms it.
- API keys must remain in deployment environment variables and must not be committed to Git.
- Voice/video capability must be described according to what the configured Gemini model and backend actually process.
