---
'@frontify/eslint-config-basic': minor
'@frontify/eslint-config-react': minor
'@frontify/eslint-plugin': patch
'@frontify/oxlint-config-basic': minor
'@frontify/oxlint-config-react': minor
---

ESLint and Oxlint report direct TypeScript casts on `JSON.parse()` and known web response `.json()` calls. Assign the result to `unknown` and validate it with a schema before using it.
