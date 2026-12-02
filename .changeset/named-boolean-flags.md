---
'@frontify/eslint-config-basic': minor
'@frontify/eslint-config-react': minor
'@frontify/eslint-plugin': patch
'@frontify/oxlint-config-basic': minor
'@frontify/oxlint-config-react': minor
---

ESLint and Oxlint report functions with two or more boolean parameters as errors. Put the flags in a named options object so callers can read what each value controls. Callbacks can keep the parameters their API supplies.
