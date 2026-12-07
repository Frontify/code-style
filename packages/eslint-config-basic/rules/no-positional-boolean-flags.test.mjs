/* (c) Copyright Frontify Ltd., all rights reserved. */

import * as parser from '@typescript-eslint/parser';
import { RuleTester } from 'eslint';

import rule from './no-positional-boolean-flags.mjs';
const ruleTester = new RuleTester({ languageOptions: { parser } });
const nameFlagsError = { messageId: 'nameFlags' };

const positionalFlags = [
    {
        name: 'reports a function that declares its own inline signature',
        code: 'export const sync: (visible: boolean, active: boolean) => boolean = (visible: boolean, active: boolean) => visible === active;',
    },
    {
        name: 'reports two annotated boolean parameters in a declaration',
        code: 'function connect(verbose: boolean, retry: boolean) { return { verbose, retry }; }',
    },
    {
        name: 'counts an optional boolean and a literal boolean default',
        code: 'const connect = function (verbose?: boolean, retry = true) { return { verbose, retry }; };',
    },
    {
        name: 'counts booleans separated by a different parameter type',
        code: 'const connect = (verbose: boolean, label: string, retry = false) => ({ verbose, label, retry });',
    },
    {
        name: 'counts unannotated literal defaults in JavaScript',
        filename: 'example.js',
        code: 'function connect(verbose = false, retry = true) { return { verbose, retry }; }',
    },
    {
        name: 'counts a boolean constructor property with a default',
        code: 'class Connection { constructor(private verbose: boolean, public retry = true) {} }',
    },
    {
        name: 'reports boolean parameters on an owned method',
        code: 'const connection = { connect(verbose: boolean, retry: boolean) { return { verbose, retry }; } };',
    },
    {
        name: 'reports an inline function used as the callee',
        code: 'const result = ((verbose: boolean, retry: boolean) => ({ verbose, retry }))(true, false);',
    },
    {
        name: 'reports a function whose annotation supplies no callback signature',
        code: 'const connect: unknown = (verbose: boolean, retry: boolean) => ({ verbose, retry });',
    },
    {
        name: 'reports once when a function has three boolean parameters',
        code: 'const connect = (verbose: boolean, retry: boolean, awaitResponse = true) => ({});',
    },
];

ruleTester.run('no-positional-boolean-flags', rule, {
    valid: [
        'function connect(verbose: boolean, label: string) { return { verbose, label }; }',
        'function connect(verbose = false, retry = 1) { return { verbose, retry }; }',
        'type ConnectOptions = { verbose: boolean; retry: boolean }; const connect = ({ verbose, retry }: ConnectOptions) => ({ verbose, retry });',
        'function connect(verbose: boolean, retry: boolean | number = false) { return { verbose, retry }; }',
        'register((verbose: boolean, retry: boolean) => ({ verbose, retry }));',
        'new Observer(function (verbose: boolean, retry: boolean) { return { verbose, retry }; });',
        'register(((verbose: boolean, retry: boolean) => ({ verbose, retry })) as unknown);',
        'import type { Listener } from "./api"; const onChange: Listener = (visible: boolean, active: boolean) => {};',
        'type Listener = (visible: boolean, active: boolean) => void; const onChange: Listener = (visible: boolean, active: boolean) => {};',
        'const onChange: Props["onChange"] = (visible: boolean, active: boolean) => {};',
        'const onChange: typeof listener = (visible: boolean, active: boolean) => {};',
        'const onChange = ((visible: boolean, active: boolean) => {}) satisfies Listener;',
        'import type { Options } from "./api"; const options: Options = { onChange: (visible: boolean, active: boolean) => {} };',
        'const options: { onChange(visible: boolean, active: boolean): void } = { onChange(visible: boolean, active: boolean) {} };',
        'const options = { onChange: (visible: boolean, active: boolean) => {} } satisfies Options;',
        'function configure(): Listener { return (visible: boolean, active: boolean) => {}; }',
        'const configure = (): Listener => (visible: boolean, active: boolean) => {};',
        'class Adapter extends Host { override onChange(visible: boolean, active: boolean) {} }',
        'class Adapter extends Host { override onChange = (visible: boolean, active: boolean) => {}; }',
        {
            name: 'preserves an inline JSX callback prop',
            filename: 'example.tsx',
            code: 'const view = <Panel onChange={(visible: boolean, active: boolean) => {}} />;',
        },
    ],
    invalid: positionalFlags.map((testCase) => ({ ...testCase, errors: [nameFlagsError] })),
});
