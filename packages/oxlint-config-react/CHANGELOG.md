# @frontify/oxlint-config-react

## 0.1.0

### Minor Changes

- [#174](https://github.com/Frontify/code-style/pull/174) [`2f2e7c2`](https://github.com/Frontify/code-style/commit/2f2e7c2d8faa11dc79354f57812cbc10f9a03b36) Thanks [@noahwaldner](https://github.com/noahwaldner)! - Report more code that SonarCloud flagged as warnings.

  JavaScript and TypeScript: flag constructors that only call `super`, ternaries that can be simplified, comparisons of a value with itself, objects with a `then` property, getters and setters that call themselves, and `fetch` calls with a body on `GET` or `HEAD`. Prefer object spread over `Object.assign({}, …)`, `structuredClone()`, `node.remove()`, `Boolean`/`Number`/`String` over wrapper callbacks, and `new` for built-in constructors that need it. Flag useless spreads and fallbacks in spreads, object literals as default parameters, and negated equality checks such as `!a === b`.

  TypeScript: prefer `startsWith()` and `endsWith()` over index, `indexOf()` and `slice()` checks.

- [#173](https://github.com/Frontify/code-style/pull/173) [`4212f15`](https://github.com/Frontify/code-style/commit/4212f155194bd426aafc54973b77c71259101b81) Thanks [@noahwaldner](https://github.com/noahwaldner)! - Report bug-prone code in TypeScript files as warnings. These checks already ran as errors on JavaScript files only: comparisons with a constant result, empty destructuring patterns, number literals that lose precision, unused private class members, comparisons with `NaN`, optional chains in positions that can throw, control flow statements in `finally`, redundant boolean casts, self-assignments and sparse arrays.

- [#172](https://github.com/Frontify/code-style/pull/172) [`fe1801c`](https://github.com/Frontify/code-style/commit/fe1801c265d1a71dbe40f8f47367851ee877a92e) Thanks [@noahwaldner](https://github.com/noahwaldner)! - Report code that SonarCloud flagged as warnings, so Oxlint can replace those Sonar checks. The warnings don't fail a lint run that uses `--quiet`.

  JavaScript and TypeScript: prefer `Object.hasOwn()`, drop a redundant `return` and an `if` that is the only statement in an `else`, and flag `TODO`/`FIXME` comments and `await` inside loops. Prefer `String.raw`, `Number` properties such as `Number.parseInt`, `.at()`, `.some()`, `Set#has()` for lookups and `dataset` for data attributes. Compare with `undefined` directly instead of `typeof`, and return values from async functions without `Promise.resolve()` or `Promise.reject()`.

  TypeScript: prefer `??`, optional chaining, `readonly` for private members that are never reassigned, `for…of` loops and `RegExp#exec()`, and flag deprecated APIs.

  Tests: prefer `toBe()` for primitives and `toHaveLength()`, and flag tests without assertions and duplicate test titles.

  React: prefer semantic HTML elements over `role` attributes.

- [#175](https://github.com/Frontify/code-style/pull/175) [`569262e`](https://github.com/Frontify/code-style/commit/569262eff47402a123d01dfd70582536d444da30) Thanks [@noahwaldner](https://github.com/noahwaldner)! - Report more React code that SonarCloud flagged as warnings: unknown DOM properties such as `class` instead of `className`, `aria-hidden` on focusable elements, and `role` attributes that repeat the element's implicit role, such as `<button role="button">`. The redundant role check was off because of an Oxlint bug, which is now fixed.

### Patch Changes

- Updated dependencies [[`2f2e7c2`](https://github.com/Frontify/code-style/commit/2f2e7c2d8faa11dc79354f57812cbc10f9a03b36), [`4212f15`](https://github.com/Frontify/code-style/commit/4212f155194bd426aafc54973b77c71259101b81), [`fe1801c`](https://github.com/Frontify/code-style/commit/fe1801c265d1a71dbe40f8f47367851ee877a92e)]:
  - @frontify/oxlint-config-basic@0.1.0

## 0.0.2

### Patch Changes

- [`bb66a3e`](https://github.com/Frontify/eslint-config/commit/bb66a3ed453a099cf8e5f5c3ca1bba758cf4bae0) Thanks [@SamuelAlev](https://github.com/SamuelAlev)! - feat: initial release

- Updated dependencies [[`bb66a3e`](https://github.com/Frontify/eslint-config/commit/bb66a3ed453a099cf8e5f5c3ca1bba758cf4bae0)]:
  - @frontify/oxlint-config-basic@0.0.2
