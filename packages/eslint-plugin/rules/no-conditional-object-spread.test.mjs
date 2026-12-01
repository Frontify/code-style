/* (c) Copyright Frontify Ltd., all rights reserved. */

import * as parser from '@typescript-eslint/parser';
import { RuleTester } from 'eslint';

import plugin from '../index.mjs';

const rule = plugin.rules['no-conditional-object-spread'];
const ruleTester = new RuleTester({ languageOptions: { parser } });
const assignFieldsError = { messageId: 'assignFields' };

const conditionalObjectSpreads = [
    {
        name: 'reports a conditional spread in an object literal',
        code: 'const props = { ...base, ...(ready ? additional : {}) };',
    },
    {
        name: 'reports a logical AND spread in an object literal',
        code: 'const props = { ...(ready && additional) };',
    },
    {
        name: 'reports a logical OR spread in an object literal',
        code: 'const props = { ...(additional || defaults) };',
    },
    {
        name: 'reports a nullish coalescing spread in an object literal',
        code: 'const props = { ...(additional ?? defaults) };',
    },
    {
        name: 'reports a conditional JSX prop spread',
        filename: 'example.jsx',
        code: 'const view = <Panel {...(ready ? additional : defaults)} />;',
    },
    {
        name: 'reports a logical JSX prop spread',
        filename: 'example.tsx',
        code: 'const view = <Panel {...(ready && additional)} />;',
    },
    {
        name: 'reports a conditional JSX prop spread inside TypeScript wrappers',
        filename: 'example.tsx',
        code: 'const view = <Panel {...((ready ? additional : defaults) as Props satisfies Props)} />;',
    },
    {
        name: 'reports a conditional spread through an angle-bracket type assertion',
        filename: 'example.ts',
        code: 'const props = { ...(<Props>(additional ?? defaults)) };',
    },
    {
        name: 'reports a conditional spread through a non-null assertion',
        filename: 'example.ts',
        code: 'const props = { ...(ready ? additional : defaults)! };',
    },
];

ruleTester.run('no-conditional-object-spread', rule, {
    valid: [
        { name: 'accepts an object merge', code: 'const props = { ...base, ...additional };' },
        { name: 'accepts a JSX prop spread', filename: 'example.jsx', code: 'const view = <Panel {...props} />;' },
        {
            name: 'accepts a ternary inside a call that supplies the spread value',
            code: 'const props = { ...getProps(ready ? additional : defaults) };',
        },
        {
            name: 'accepts a conditional array spread',
            code: 'const items = [...base, ...(ready ? additional : [])];',
        },
        {
            name: 'accepts a logical array spread',
            code: 'const items = [...(additional ?? defaults)];',
        },
        {
            name: 'accepts a conditional argument spread',
            code: 'invoke(...(ready ? additional : []));',
        },
        {
            name: 'accepts a logical argument spread',
            code: 'invoke(...(additional || defaults));',
        },
        {
            name: 'accepts a conditional constructor argument spread',
            code: 'const item = new Item(...(ready ? additional : []));',
        },
    ],
    invalid: conditionalObjectSpreads.map((testCase) => ({ ...testCase, errors: [assignFieldsError] })),
});
