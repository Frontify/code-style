---
'@frontify/oxlint-config-basic': minor
'@frontify/oxlint-config-react': minor
---

Report code that SonarCloud flagged as warnings, so Oxlint can replace those Sonar checks. The warnings don't fail a lint run that uses `--quiet`.

JavaScript and TypeScript: prefer `Object.hasOwn()`, drop a redundant `return` and an `if` that is the only statement in an `else`, and flag `TODO`/`FIXME` comments and `await` inside loops. Prefer `String.raw`, `Number` properties such as `Number.parseInt`, `.at()`, `.some()`, `Set#has()` for lookups and `dataset` for data attributes. Compare with `undefined` directly instead of `typeof`, and return values from async functions without `Promise.resolve()` or `Promise.reject()`.

TypeScript: prefer `??`, optional chaining, `readonly` for private members that are never reassigned, `for…of` loops and `RegExp#exec()`, and flag deprecated APIs.

Tests: prefer `toBe()` for primitives and `toHaveLength()`, and flag tests without assertions and duplicate test titles.

React: prefer semantic HTML elements over `role` attributes.
