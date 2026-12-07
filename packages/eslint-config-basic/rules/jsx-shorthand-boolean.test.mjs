/* (c) Copyright Frontify Ltd., all rights reserved. */

import eslintReactKit from '@eslint-react/kit';
import { RuleTester } from 'eslint';

import { jsxShorthandBoolean } from './jsx-shorthand-boolean.mjs';

const plugin = eslintReactKit().use(jsxShorthandBoolean).getPlugin();
const rule = plugin.rules['jsx-shorthand-boolean'];

const ruleTester = new RuleTester({
    languageOptions: {
        parserOptions: {
            ecmaFeatures: { jsx: true },
        },
    },
});

ruleTester.run('jsx-shorthand-boolean', rule, {
    valid: [{ code: '<Foo bar />' }, { code: '<Foo bar={false} />' }, { code: '<Foo bar={someVariable} />' }],
    invalid: [
        {
            code: '<Foo bar={true} />',
            output: '<Foo bar />',
            errors: [
                {
                    message: 'Use shorthand syntax for boolean JSX props instead of `={true}`.',
                },
            ],
        },
        {
            code: '<Foo bar={true} baz="hello" />',
            output: '<Foo bar baz="hello" />',
            errors: [
                {
                    message: 'Use shorthand syntax for boolean JSX props instead of `={true}`.',
                },
            ],
        },
        {
            code: '<Foo bar={true}baz={false}/>',
            output: '<Foo bar baz={false}/>',
            errors: [{ message: 'Use shorthand syntax for boolean JSX props instead of `={true}`.' }],
        },
        {
            code: '<Foo bar={/* preserve this comment */ true} />',
            errors: [{ message: 'Use shorthand syntax for boolean JSX props instead of `={true}`.' }],
        },
    ],
});
