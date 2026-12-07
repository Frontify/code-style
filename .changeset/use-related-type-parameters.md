---
'@frontify/eslint-config-basic': minor
'@frontify/eslint-config-react': minor
'@frontify/oxlint-config-basic': minor
'@frontify/oxlint-config-react': minor
---

ESLint and Oxlint report unnecessary TypeScript type parameters as errors. Use a concrete type or `unknown` when the generic is yours to change. Keep a published type argument or an inherited signature that callers rely on, and use a narrow rule suppression with a reason.
