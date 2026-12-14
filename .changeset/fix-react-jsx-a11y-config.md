---
'@frontify/eslint-config-react': patch
---

fix: load `eslint-plugin-jsx-a11y-x` recommended rules from `configs` instead of the removed `flatConfigs` export, which made the config crash on load
