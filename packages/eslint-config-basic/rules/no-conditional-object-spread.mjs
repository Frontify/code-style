/* (c) Copyright Frontify Ltd., all rights reserved. */

// @ts-check

/** @import { TSESTree } from '@typescript-eslint/types' */

/** @typedef {TSESTree.SpreadElement | TSESTree.JSXSpreadAttribute} ObjectOrPropSpread */

const OBJECT_OR_PROP_SPREAD = 'ObjectExpression > SpreadElement, JSXSpreadAttribute';
const CONDITIONAL_EXPRESSIONS = new Set(['ConditionalExpression', 'LogicalExpression']);
const EXPRESSION_WRAPPERS = new Set([
    'ParenthesizedExpression',
    'TSAsExpression',
    'TSTypeAssertion',
    'TSSatisfiesExpression',
    'TSNonNullExpression',
    'ChainExpression',
]);
const ASSIGN_FIELDS_MESSAGE_ID = 'assignFields';

/** @satisfies {import('eslint').Rule.RuleModule} */
const noConditionalObjectSpread = {
    meta: {
        type: 'problem',
        schema: [],
        messages: {
            [ASSIGN_FIELDS_MESSAGE_ID]:
                'Define fields directly or assign optional fields with an if statement before spreading the object.',
        },
    },
    create(context) {
        return {
            /**
             * Reports conditions that supply fields to an object.
             * @param {import('eslint').JSSyntaxElement} node - The spread in an object literal or JSX props.
             */
            [OBJECT_OR_PROP_SPREAD](node) {
                // The selector limits the listener to the two nodes with a spread argument.
                const spread = /** @type {ObjectOrPropSpread} */ (node);
                let value = spread.argument;

                while (
                    EXPRESSION_WRAPPERS.has(value.type) &&
                    'expression' in value &&
                    typeof value.expression === 'object'
                ) {
                    value = value.expression;
                }

                if (CONDITIONAL_EXPRESSIONS.has(value.type)) {
                    context.report({ node, messageId: ASSIGN_FIELDS_MESSAGE_ID });
                }
            },
        };
    },
};

export default noConditionalObjectSpread;
