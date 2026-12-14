---
'@frontify/oxlint-config-basic': minor
'@frontify/oxlint-config-react': minor
---

Report more code that SonarCloud flagged as warnings.

JavaScript and TypeScript: flag constructors that only call `super`, ternaries that can be simplified, comparisons of a value with itself, objects with a `then` property, getters and setters that call themselves, and `fetch` calls with a body on `GET` or `HEAD`. Prefer object spread over `Object.assign({}, …)`, `structuredClone()`, `node.remove()`, `Boolean`/`Number`/`String` over wrapper callbacks, and `new` for built-in constructors that need it. Flag useless spreads and fallbacks in spreads, object literals as default parameters, and negated equality checks such as `!a === b`.

TypeScript: prefer `startsWith()` and `endsWith()` over index, `indexOf()` and `slice()` checks.
