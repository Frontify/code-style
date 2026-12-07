/* (c) Copyright Frontify Ltd., all rights reserved. */

import * as parser from '@typescript-eslint/parser';
import { RuleTester } from 'eslint';

import rule from './no-inline-param-type.mjs';
const ruleTester = new RuleTester({ languageOptions: { parser } });
const inlineObjectTypeError = { messageId: 'namedType' };

const inlineParameterTypes = [
    {
        name: 'reports a function expression parameter',
        code: 'const read = function (options: { label: string; active: boolean; count: number }) { return options.label; };',
    },
    {
        name: 'reports destructured component props',
        filename: 'example.tsx',
        code: 'const Badge = ({ label }: { label: string; active: boolean; count: number }) => <span>{label}</span>;',
    },
    {
        name: 'reports an array binding parameter',
        code: 'function first([label]: { [Symbol.iterator](): Iterator<string>; size: number; name: string }) { return label; }',
    },
    {
        name: 'reports a defaulted destructured parameter',
        output: null,
        code: 'function read({ label }: { label: string; active: boolean; count: number } = { label: "x" }) { return label; }',
    },
    {
        name: 'reports a rest parameter',
        code: 'function read(...options: { [index: number]: string; size: number; name: string }) { return options[0]; }',
    },
    {
        name: 'reports a constructor parameter property',
        code: 'class Reader { constructor(private options: { label: string; active: boolean; count: number }) {} }',
    },
    {
        name: 'reports a defaulted constructor parameter property',
        code: 'class Reader { constructor(private options: { label: string; active: boolean; count: number } = { label: "x" }) {} }',
    },
    {
        name: 'reports an ambient function parameter',
        code: 'declare function read(options: { label: string; active: boolean; count: number }): string;',
    },
    {
        name: 'reports a method overload parameter',
        code: 'class Reader { read(options: { label: string; active: boolean; count: number }): string; read(options: unknown) { return ""; } }',
    },
    {
        name: 'reports a function type parameter',
        code: 'type Reader = (options: { label: string; active: boolean; count: number }) => string;',
    },
    {
        name: 'reports a constructor type parameter',
        code: 'type Reader = new (options: { label: string; active: boolean; count: number }) => object;',
    },
    {
        name: 'reports an interface method parameter',
        code: 'interface Reader { read(options: { label: string; active: boolean; count: number }): string; }',
    },
    {
        name: 'reports a call signature parameter',
        code: 'interface Reader { (options: { label: string; active: boolean; count: number }): string; }',
    },
    {
        name: 'reports a construct signature parameter',
        code: 'interface Reader { new (options: { label: string; active: boolean; count: number }): object; }',
    },
];

ruleTester.run('no-inline-param-type', rule, {
    valid: [
        'function read(options: {}) { return options; }',
        'function read(options: { label: string }) { return options.label; }',
        'function read(options: { label: string; active: boolean }) { return options.label; }',
        'type Options = { label: string }; function read(options: Options) { return options.label; }',
        'type Options = { label: string }; const read = ({ label }: Options = { label: "x" }) => label;',
        'type Options = { label: string }; class Reader { constructor(private options: Options) {} }',
        'const read = (options = { label: "x" }) => options.label;',
        'function read(label: string): { label: string } { return { label }; }',
        'function read() { const options: { label: string } = { label: "x" }; return options; }',
        'function read(options: { label: string }[]) { return options[0]; }',
        'function read(options: { label: string } | undefined) { return options; }',
        'function read(options: { label: string } & { enabled: boolean }) { return options; }',
        'function read(options: Readonly<{ label: string }>) { return options; }',
    ],
    invalid: [
        {
            name: 'underlines only the inline type on a function declaration parameter',
            code: 'export function read(options: { label: string; active: boolean; count: number }) { return options.label; }',
            output: 'type ReadOptions = { label: string; active: boolean; count: number };\n\nexport function read(options: ReadOptions) { return options.label; }',
            errors: [{ ...inlineObjectTypeError, line: 1, column: 31, endLine: 1, endColumn: 80 }],
        },
        ...inlineParameterTypes.map((testCase) => ({ ...testCase, errors: [inlineObjectTypeError] })),
        {
            name: 'avoids duplicate aliases when two fixes run in the same file',
            code: 'export function read(options: { label: string; active: boolean; count: number }) {}\nexport function Read(options: { text: string; visible: boolean; limit: number }) {}',
            output: 'type ReadOptions = { label: string; active: boolean; count: number };\n\nexport function read(options: ReadOptions) {}\nexport function Read(options: { text: string; visible: boolean; limit: number }) {}',
            errors: [inlineObjectTypeError, inlineObjectTypeError],
        },
        {
            name: 'does not insert a global alias into a script even with module parser options',
            code: 'function read(options: { label: string; active: boolean; count: number }) {}',
            output: null,
            errors: [inlineObjectTypeError],
        },
        {
            name: 'leaves a type name collision for manual extraction',
            code: 'type ReadOptions = boolean; export function read(options: { label: string; active: boolean; count: number }) {}',
            output: null,
            errors: [inlineObjectTypeError],
        },
        {
            name: 'leaves a function with a type parameter for manual extraction',
            code: 'export function read<T>(options: { label: T; active: boolean; count: number }) {}',
            output: null,
            errors: [inlineObjectTypeError],
        },
        {
            name: 'leaves a type reference inside a parameter shape for manual extraction',
            code: 'export function read(options: { label: typeof options; active: boolean; count: number }) {}',
            output: null,
            errors: [inlineObjectTypeError],
        },
        {
            name: 'preserves documentation on the function',
            code: '/** Reads options. */\nexport function read(options: { label: string; active: boolean; count: number }) {}',
            output: null,
            errors: [inlineObjectTypeError],
        },
        {
            name: 'reports each inline object type in the parameter list',
            code: 'function read(first: { label: string; color: string; size: number }, second: { active: boolean; done: boolean; count: number }) {}',
            errors: [inlineObjectTypeError, inlineObjectTypeError],
        },
    ],
});
