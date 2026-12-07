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
const GLOBAL_RECEIVER = 'globalThis';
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
 * Finds definitions in the namespace used by the reference.
 * @param {SourceCode} sourceCode - The file's scope API.
 * @param {TSESTree.Identifier} identifier - The name to resolve.
 * @param {'isTypeDefinition' | 'isVariableDefinition'} namespace - The definition kind the reference can use.
 */
function findDefinitions(sourceCode, identifier, namespace) {
    /** @type {import('eslint').Scope.Scope | null} */
    let scope = sourceCode.getScope(identifier);

    while (scope) {
        const definitions = scope.set
            .get(identifier.name)
            ?.defs.filter((definition) => Reflect.get(definition, namespace) !== false);

        if (definitions?.length) {
            return definitions;
        }

        scope = scope.upper;
    }

    return [];
}

/**
 * Reads a member name written as an identifier or literal.
 * @param {TSESTree.MemberExpression} member - The member access.
 */
function memberName(member) {
    if (member.computed && member.property.type === 'Literal') {
        return member.property.value;
    }

    if (!member.computed && member.property.type === 'Identifier') {
        return member.property.name;
    }

    return undefined;
}

/**
 * Checks a runtime global identifier or a direct member of globalThis.
 * @param {SourceCode} sourceCode - The file's scope API.
 * @param {TSESTree.Node} node - The runtime reference.
 * @param {string} name - The global name.
 */
function isGlobalValue(sourceCode, node, name) {
    if (node.type === 'Identifier') {
        return node.name === name && findDefinitions(sourceCode, node, 'isVariableDefinition').length === 0;
    }

    return (
        node.type === 'MemberExpression' &&
        memberName(node) === name &&
        node.object.type === 'Identifier' &&
        node.object.name === GLOBAL_RECEIVER &&
        findDefinitions(sourceCode, node.object, 'isVariableDefinition').length === 0
    );
}

/**
 * Identifies standard web responses by their local creation expression.
 * @param {SourceCode} sourceCode - The file's scope API.
 * @param {TSESTree.Node | null | undefined} node - A possible response creator.
 */
function createsResponse(sourceCode, node) {
    const expression = unwrapValue(node);

    if (expression?.type === 'NewExpression') {
        return isGlobalValue(sourceCode, expression.callee, RESPONSE_GLOBAL);
    }

    if (expression?.type !== 'CallExpression') {
        return false;
    }

    const { callee } = expression;

    return (
        isGlobalValue(sourceCode, callee, FETCH_GLOBAL) ||
        (callee.type === 'MemberExpression' &&
            memberName(callee) === RESPONSE_JSON &&
            isGlobalValue(sourceCode, callee.object, RESPONSE_GLOBAL))
    );
}

/**
 * Identifies browser responses from a Response annotation or a direct fetch result.
 * @param {SourceCode} sourceCode - The rule's source code.
 * @param {TSESTree.Node} node - The receiver of the JSON read.
 */
function isResponse(sourceCode, node) {
    if (createsResponse(sourceCode, node)) {
        return true;
    }

    const receiver = unwrapValue(node);

    if (receiver?.type !== 'Identifier') {
        return false;
    }

    const [definition, another] = findDefinitions(sourceCode, receiver, 'isVariableDefinition');

    if (!definition || another) {
        return false;
    }

    // The TypeScript parser adds annotations to scope identifiers.
    const name = /** @type {TSESTree.Identifier} */ (definition.name);
    const annotation = name.typeAnnotation?.typeAnnotation;

    if (
        annotation?.type === 'TSTypeReference' &&
        annotation.typeName.type === 'Identifier' &&
        annotation.typeName.name === RESPONSE_GLOBAL &&
        findDefinitions(sourceCode, annotation.typeName, 'isTypeDefinition').length === 0
    ) {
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

    return createsResponse(sourceCode, declaration.init);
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

    const { object } = call.callee;
    const method = memberName(call.callee);

    return (
        (method === JSON_PARSE && isGlobalValue(sourceCode, object, JSON_GLOBAL)) ||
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
