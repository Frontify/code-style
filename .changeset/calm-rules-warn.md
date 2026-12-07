---
'@frontify/oxlint-config-basic': minor
'@frontify/oxlint-config-react': minor
---

Report nested ternaries, redundant `else` branches, and ESLint and Oxlint directives without a reason as errors. Apply the existing errors for empty blocks and redundant catch clauses to TypeScript. Require an explicit switch case for every member of a TypeScript union.

Check existing JSDoc for summaries and tag formatting. For a documented function, include an `@default` tag with the written value for each default in parameter order, including nested destructuring defaults. Keep JSDoc types in JavaScript and use TypeScript annotations in TypeScript.

Report function complexity above 16, nesting depth above 3, more than 3 parameters, and parameter mutation as errors. Tests and stories omit these checks and the checks for nested ternaries and redundant `else` branches.
