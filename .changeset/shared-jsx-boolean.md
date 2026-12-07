---
'@frontify/eslint-config-basic': patch
'@frontify/eslint-config-react': minor
'@frontify/oxlint-config-react': minor
---

Both React configs use the React ESLint kit to report and fix explicit `={true}` on JSX props. The fix keeps comments by leaving attributes containing them for manual correction.

Load the recommended JSX accessibility rules from the installed plugin's current configuration export.
