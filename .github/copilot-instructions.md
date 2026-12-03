# Copilot instructions

## Source of truth

- Follow [docs/prd.md](../docs/prd.md) for product behavior. [AGENTS.md](../AGENTS.md) contains the repository's technical constraints and conventions; if it conflicts with the PRD, the PRD takes precedence.
- The project is a personal Chrome Extension Manifest V3 built with plain browser JavaScript, HTML, and CSS. Do not introduce TypeScript, frameworks, runtime libraries, a bundler, or a compile step.

## Build, test, and lint

- There is currently no package manifest, build script, test runner, or lint configuration. No single-test command is available.
- For a manual smoke check, open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, select the repository root, and click the extension icon to check that the side panel opens.

## Architecture

- `manifest.json` is the extension entry point: it registers `background/service-worker.js` and points the side panel to `panel/index.html`.
- The service worker configures `chrome.sidePanel` to open the panel when the toolbar action is clicked. It should remain focused on extension lifecycle and configuration, not long-lived application state.
- The panel currently displays a validated selected word and its sentence. Translation, persistent storage, and pronunciation are not implemented yet.
- Selection is detected in the content script and routed through the service worker only to connected side-panel pages; keep page extraction separate from translation and storage.
- As those flows are added, keep execution-context responsibilities separate: content scripts extract and validate page selection and send messages; the panel owns UI and user actions; shared code owns word rules, storage, translation, and pronunciation. Do not translate or persist page content in the content script.
- The intended data flow is a single valid English word and its sentence moving from the page to the open panel; only a successful translation is saved to `chrome.storage.local`.

## Repository-specific conventions

- Keep extension files directly loadable by Chrome; there is no build step. Use browser-native ES modules only in contexts that support them. Manifest `content_scripts` are classic scripts; if they need shared scripts, list those scripts before the content script in the manifest.
- Declare only permissions needed by implemented features. Add translation or dictionary host permissions only after choosing the APIs.
- Follow the PRD's word rules: trim surrounding whitespace and punctuation, accept one English word with optional hyphens or apostrophes, reject internal spaces and non-English characters, and lowercase before comparing or saving.
- Store entries as `{ word, meaning, example, savedAt }`, show newest entries first, and preserve an existing entry and example when the same normalized word is selected again. Do not save an empty meaning after translation failure.
- Use `chrome.storage.local` only. Do not add a server, account, sync, or features outside the PRD.
- Treat page text, messages, and API responses as untrusted. Validate message and saved-data shapes; render text with `textContent` or safe DOM construction, not HTML interpolation.
- Surface Chrome API and network failures to the user where relevant. Avoid success-shaped fallbacks and do not log page contents, full API responses, or sensitive values.
- For every feature addition or behavior change, follow [the feature-console-diagnostics skill](skills/feature-console-diagnostics/SKILL.md) and add concise console checkpoints with safe metadata so the data flow can be inspected in DevTools.
- Keep user-facing text in Korean. Unless an existing file establishes another style, use two-space indentation, semicolons, and single quotes in JavaScript.
- Keep pronunciation user-initiated; use the dictionary audio when available and fall back to English `speechSynthesis` on failure. Never auto-play after selection.
