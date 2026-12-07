/* (c) Copyright Frontify Ltd., all rights reserved. */

// @ts-check

/** @import { SourceCode, JSSyntaxElement } from 'eslint' */
/** @import { TSESTree } from '@typescript-eslint/types' */

const ASSERTION_TYPES = /** @type {const} */ (['TSAsExpression', 'TSTypeAssertion']);
const ASSERTION_SELECTOR = ASSERTION_TYPES.join(', ');
const EXPRESSION_WRAPPERS = new Set([
    'ChainExpression',
    'ParenthesizedExpression',
    'TSNonNullExpression',
    'TSSatisfiesExpression',
]);
const JSON_GLOBAL = 'JSON';
const JSON_PARSE = 'parse';
const FETCH_GLOBAL = 'fetch';
const RESPONSE_GLOBAL = 'Response';
const RESPONSE_JSON = 'json';
const VALIDATE_JSON_MESSAGE_ID = 'validateJson';

/** @typedef {Extract<TSESTree.Node, { type: (typeof ASSERTION_TYPES)[number] }>} TypeAssertion */

/**
 * Follows wrappers that do not validate the value.
 * @param {TSESTree.Node | null | undefined} node - The expression under inspection.
 */
function unwrapValue(node) {
    let value = node;

    while (value) {
        if (value.type === 'AwaitExpression') {
            value = value.argument;
            continue;
        }

        if (value.type === 'TSAsExpression' || value.type === 'TSTypeAssertion') {
            if (value.typeAnnotation.type !== 'TSUnknownKeyword') {
                break;
            }

            value = value.expression;
            continue;
        }

        if ('expression' in value && typeof value.expression === 'object' && EXPRESSION_WRAPPERS.has(value.type)) {
            value = value.expression;
            continue;
        }

        break;
    }

    return value;
}

/**
 * Resolves a name at its use site so a local definition can shadow a global.
 * @param {SourceCode} sourceCode - The scope API shared by ESLint and Oxlint.
 * @param {TSESTree.Identifier} identifier - The identifier to resolve.
 */
function findBinding(sourceCode, identifier) {
    /** @type {import('eslint').Scope.Scope | null} */
    let scope = sourceCode.getScope(identifier);

    while (scope) {
        const binding = scope.set.get(identifier.name);

        if (binding) {
            return binding;
        }

        scope = scope.upper;
    }

    return undefined;
}

/**
 * Checks that the expected built-in name has no local definition.
 * @param {SourceCode} sourceCode - The rule's source code.
 * @param {TSESTree.Node} node - The expression or type name to check.
 * @param {string} name - The built-in identifier.
 */
function isGlobal(sourceCode, node, name) {
    return node.type === 'Identifier' && node.name === name && !findBinding(sourceCode, node)?.defs.length;
}

/**
 * Identifies a call to the built-in fetch API.
 * @param {SourceCode} sourceCode - The rule's source code.
 * @param {TSESTree.Node | null | undefined} node - A possible call to fetch.
 */
function isFetch(sourceCode, node) {
    const call = unwrapValue(node);

    return call?.type === 'CallExpression' && isGlobal(sourceCode, call.callee, FETCH_GLOBAL);
}

/**
 * Identifies browser responses from a Response annotation or a direct fetch result.
 * @param {SourceCode} sourceCode - The rule's source code.
 * @param {TSESTree.Node} node - The receiver of the JSON read.
 */
function isResponse(sourceCode, node) {
    if (isFetch(sourceCode, node)) {
        return true;
    }

    const receiver = unwrapValue(node);

    if (receiver?.type !== 'Identifier') {
        return false;
    }

    const [definition, another] = findBinding(sourceCode, receiver)?.defs ?? [];

    if (!definition || another) {
        return false;
    }

    // The TypeScript parser adds annotations to scope identifiers.
    const name = /** @type {TSESTree.Identifier} */ (definition.name);
    const annotation = name.typeAnnotation?.typeAnnotation;

    if (annotation?.type === 'TSTypeReference' && isGlobal(sourceCode, annotation.typeName, RESPONSE_GLOBAL)) {
        return true;
    }

    if (
        definition.type !== 'Variable' ||
        definition.parent.kind !== 'const' ||
        definition.node.id.type !== 'Identifier'
    ) {
        return false;
    }

    // Scope definitions use ESTree types, but the initializer can contain TypeScript wrappers.
    const declaration = /** @type {TSESTree.VariableDeclarator} */ (definition.node);

    return isFetch(sourceCode, declaration.init);
}

/**
 * Recognizes direct reads from JSON.parse or a known web response.
 * @param {SourceCode} sourceCode - The rule's source code.
 * @param {TSESTree.Node} node - The operand of an assertion.
 */
function isJsonRead(sourceCode, node) {
    const call = unwrapValue(node);

    if (call?.type !== 'CallExpression' || call.callee.type !== 'MemberExpression') {
        return false;
    }

    const { computed, object, property } = call.callee;
    let method;

    if (!computed && property.type === 'Identifier') {
        method = property.name;
    }

    if (computed && property.type === 'Literal') {
        method = property.value;
    }

    return (
        (method === JSON_PARSE && isGlobal(sourceCode, object, JSON_GLOBAL)) ||
        (method === RESPONSE_JSON && isResponse(sourceCode, object))
    );
}

/** @satisfies {import('eslint').Rule.RuleModule} */
const noUncheckedJsonCast = {
    meta: {
        type: 'problem',
        schema: [],
        messages: {
            [VALIDATE_JSON_MESSAGE_ID]: 'Keep parsed JSON unknown until a runtime check validates its shape.',
        },
    },
    create(context) {
        return {
            /**
             * Reports an assertion that assigns a type to unchecked JSON.
             * @param {JSSyntaxElement} node - The assertion matched by the selector.
             */
            [ASSERTION_SELECTOR](node) {
                // The selector matches only TypeScript nodes with an assertion operand and type.
                const assertion = /** @type {TypeAssertion} */ (node);

                if (
                    assertion.typeAnnotation.type !== 'TSUnknownKeyword' &&
                    isJsonRead(context.sourceCode, assertion.expression)
                ) {
                    context.report({ node, messageId: VALIDATE_JSON_MESSAGE_ID });
                }
            },
        };
    },
};

export default noUncheckedJsonCast;
