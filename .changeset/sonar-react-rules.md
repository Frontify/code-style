---
'@frontify/oxlint-config-react': minor
---

Report more React code that SonarCloud flagged as warnings: unknown DOM properties such as `class` instead of `className`, `aria-hidden` on focusable elements, and `role` attributes that repeat the element's implicit role, such as `<button role="button">`. The redundant role check was off because of an Oxlint bug, which is now fixed.
