/* (c) Copyright Frontify Ltd., all rights reserved. */

import * as parser from '@typescript-eslint/parser';
import { RuleTester } from 'eslint';

import rule from './no-unchecked-json-cast.mjs';
const ruleTester = new RuleTester({ languageOptions: { parser } });
const validateJsonError = { messageId: 'validateJson' };

const uncheckedJsonCasts = [
    {
        name: 'ignores a type-only declaration when resolving the JSON value',
        code: 'type JSON = string; const settings = JSON.parse(text) as Settings;',
    },
    {
        name: 'ignores a type-only declaration when resolving fetch',
        code: 'type fetch = string; const response = await fetch(url); const settings = (await response.json()) as Settings;',
    },
    {
        name: 'ignores a value-only declaration when resolving the response type',
        code: 'async function read(response: Response, Response: string) { return (await response.json()) as Settings; }',
    },
    {
        name: 'recognizes the globalThis spelling of built-in JSON',
        code: 'const settings = globalThis.JSON.parse(text) as Settings;',
    },
    {
        name: 'recognizes a new Web Response',
        code: 'const settings = (await new Response(text).json()) as Settings;',
    },
    {
        name: 'recognizes const responses created by Response.json',
        code: 'const response = globalThis.Response.json(value); const settings = (await response.json()) as Settings;',
    },
    {
        name: 'reports a direct cast of JSON.parse',
        code: 'const settings = JSON.parse(text) as Settings;',
    },
    {
        name: 'reports an angle-bracket cast of a computed JSON.parse call',
        filename: 'example.ts',
        code: 'const settings = <Settings>JSON["parse"](text);',
    },
    {
        name: 'reports the concrete type in a double assertion through unknown',
        code: 'const settings = JSON.parse(text) as unknown as Settings;',
    },
    {
        name: 'reports a cast through satisfies and a non-null assertion',
        code: 'const settings = (JSON.parse(text) satisfies unknown)! as Settings;',
    },
    {
        name: 'reports an any cast of parsed JSON',
        code: 'const settings = JSON.parse(text) as any;',
    },
    {
        name: 'reports a cast of the JSON result from an awaited fetch',
        code: 'async function read() { return (await (await fetch(url)).json()) as Settings; }',
    },
    {
        name: 'follows a const initialized from fetch',
        code: 'async function read() { const response = await fetch(url); return (await response.json()) as Settings; }',
    },
    {
        name: 'follows a Response parameter and a computed json call',
        code: 'async function read(response: Response) { return (await response["json"]()) as Settings; }',
    },
    {
        name: 'follows a Response variable annotation',
        code: 'async function read() { const response: Response = getResponse(); return (await response.json()) as Settings; }',
    },
];

ruleTester.run('no-unchecked-json-cast', rule, {
    valid: [
        'const value: unknown = JSON.parse(text); const settings = settingsSchema.parse(value);',
        'const value = JSON.parse(text) as unknown;',
        'async function read(response: Response) { return (await response.json()) as unknown; }',
        'const settings = settingsSchema.parse(JSON.parse(text)) as Settings;',
        'const parse = JSON.parse; const settings = parse(text) as Settings;',
        'const settings = JSON[method](text) as Settings;',
        'const settings = object as Settings;',
        'function read(JSON: LocalParser) { return JSON.parse(text) as Settings; }',
        'function read(globalThis: LocalEnv) { return globalThis.JSON.parse(text) as Settings; }',
        'async function read(Response: LocalFactory) { return (await Response.json(value).json()) as Settings; }',
        'import JSON from "./parser"; const settings = JSON.parse(text) as Settings;',
        'async function read(response: LocalCache) { return (await response.json()) as Settings; }',
        'async function read(response) { return (await response.json()) as Settings; }',
        'async function read(fetch: LocalReader) { const response = await fetch(key); return (await response.json()) as Settings; }',
        'import type { Response } from "./cache"; async function read(response: Response) { return (await response.json()) as Settings; }',
        'async function read() { let response = await fetch(url); response = getCache(); return (await response.json()) as Settings; }',
        'async function read() { const { body } = await fetch(url); return (await body.json()) as Settings; }',
    ],
    invalid: uncheckedJsonCasts.map((testCase) => ({ ...testCase, errors: [validateJsonError] })),
});
