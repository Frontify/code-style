---
'@frontify/eslint-config-basic': minor
'@frontify/eslint-config-react': minor
'@frontify/eslint-plugin': patch
'@frontify/oxlint-config-basic': minor
'@frontify/oxlint-config-react': minor
---

ESLint and Oxlint now report conditional and logical spreads in object literals and JSX props as errors. Build a named object and use an `if` statement to assign its optional fields before spreading it.
