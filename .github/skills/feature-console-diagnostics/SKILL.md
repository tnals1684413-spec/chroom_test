---
name: feature-console-diagnostics
description: Add useful, privacy-safe console diagnostics whenever implementing or changing a feature data flow in this Chrome extension.
---

# Feature console diagnostics

Use this skill whenever adding or changing feature behavior that receives, transforms, routes, displays, or stores data.

## Workflow

1. Trace the feature's data path across its execution contexts, such as content script, service worker, panel, API boundary, and storage.
2. Add concise `console.info` checkpoints for the important success stages so DevTools can confirm that data was detected, validated, transformed, and delivered or persisted.
3. Log safe metadata that lets a developer verify the payload shape and progress without exposing its contents. Prefer booleans, counts, lengths, status values, and error categories.
4. Log failures with `console.error` and enough sanitized context to identify the failing stage. Keep user-visible error handling explicit; logging must not replace it.
5. Inspect the console during the feature's relevant success and failure flows and confirm the checkpoints and metadata are useful.

## Logging rules

- Prefix messages with a stable feature and stage, for example `[word-selection] detected` or `[translation] completed`.
- Keep one useful log per meaningful stage. Do not log every event in high-frequency loops or repeat the same payload at every layer.
- Never log page text, selected words, example sentences, full API responses, credentials, or other sensitive values. For page-derived text, log metadata such as `wordLength`, `exampleLength`, and `hasExample` instead of the text.
- Do not serialize whole request, response, message, or storage objects. Select only the safe metadata needed for diagnosis.
- Do not treat expected validation rejects as errors or emit noisy logs for routine invalid input.
- Keep intentional feature diagnostics in the code; avoid temporary ad hoc dumps that expose raw data.

Example:

```js
console.info('[word-selection] detected', {
  wordLength: word.length,
  hasExample: example.length > 0,
  exampleLength: example.length
});
```
