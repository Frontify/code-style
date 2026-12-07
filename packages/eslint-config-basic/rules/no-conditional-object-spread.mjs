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

/**
 * Finds a single literal data property whose name can be written directly.
 * @param {TSESTree.Expression} branch - One branch of the conditional.
 */
function getLiteralProperty(branch) {
    if (branch.type !== 'ObjectExpression' || branch.properties.length !== 1) {
        return undefined;
    }

    const [property] = branch.properties;

    if (
        property.type !== 'Property' ||
        property.computed ||
        property.kind !== 'init' ||
        property.key.type !== 'Identifier' ||
        property.key.name === '__proto__' ||
        property.value.type !== 'Literal'
    ) {
        return undefined;
    }

    return { key: property.key, value: property.value };
}

/**
 * Keeps an always-present property in the same position and preserves its literal values.
 * @param {import('eslint').SourceCode} sourceCode - The file containing the spread.
 * @param {ObjectOrPropSpread} spread - The spread reported by the rule.
 * @param {import('eslint').Rule.RuleFixer} fixer - The fixer for the report.
 */
function inlineAlwaysPresentProperty(sourceCode, spread, fixer) {
    if (spread.type !== 'SpreadElement' || spread.argument.type !== 'ConditionalExpression') {
        return null;
    }

    const { test, consequent, alternate } = spread.argument;
    const whenTrue = getLiteralProperty(consequent);
    const whenFalse = getLiteralProperty(alternate);
    // The parsers expose the same spread node to ESLint's comment API.
    const sourceSpread = /** @type {Parameters<import('eslint').SourceCode['getCommentsInside']>[0]} */ (spread);

    if (
        test.type !== 'Identifier' ||
        !whenTrue ||
        !whenFalse ||
        whenTrue.key.name !== whenFalse.key.name ||
        sourceCode.getCommentsInside(sourceSpread).length > 0
    ) {
        return null;
    }

    const testText = sourceCode.getText(test);
    const trueText = sourceCode.getText(whenTrue.value);
    const falseText = sourceCode.getText(whenFalse.value);

    return fixer.replaceTextRange(spread.range, `${whenTrue.key.name}: ${testText} ? ${trueText} : ${falseText}`);
}

/** @satisfies {import('eslint').Rule.RuleModule} */
const noConditionalObjectSpread = {
    meta: {
        type: 'problem',
        schema: [],
        fixable: 'code',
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
                    context.report({
                        node,
                        messageId: ASSIGN_FIELDS_MESSAGE_ID,
                        fix: (fixer) => inlineAlwaysPresentProperty(context.sourceCode, spread, fixer),
                    });
                }
            },
        };
    },
};

export default noConditionalObjectSpread;
