/* (c) Copyright Frontify Ltd., all rights reserved. */

// @ts-check

/** @import { TSESTree } from '@typescript-eslint/types' */

const FUNCTION_TYPES = /** @type {const} */ (['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);
const FUNCTION_SELECTOR = `:matches(${FUNCTION_TYPES.join(', ')})`;
const CALLBACK_ANNOTATIONS = new Set(['TSFunctionType', 'TSTypeReference', 'TSTypeQuery', 'TSIndexedAccessType']);
const NAME_FLAGS_MESSAGE_ID = 'nameFlags';

/** @typedef {Extract<TSESTree.Node, { type: (typeof FUNCTION_TYPES)[number] }>} FunctionWithParameters */

/**
 * Recognizes boolean annotations and defaults through parameter syntax such as constructor properties.
 * @param {TSESTree.Parameter} parameter - The parameter as written in the signature.
 */
function isBooleanParameter(parameter) {
    let binding = parameter;

    if (binding.type === 'TSParameterProperty') {
        binding = binding.parameter;
    }

    let defaultValue;

    if (binding.type === 'AssignmentPattern') {
        defaultValue = binding.right;
        binding = binding.left;
    }

    if (binding.type !== 'Identifier') {
        return false;
    }

    const annotation = binding.typeAnnotation?.typeAnnotation;

    if (annotation) {
        return annotation.type === 'TSBooleanKeyword';
    }

    return defaultValue?.type === 'Literal' && typeof defaultValue.value === 'boolean';
}

/**
 * Recognizes explicit callback annotations without resolving types across modules.
 * @param {TSESTree.TypeNode | undefined} annotation - The type written next to the callback.
 */
function hasCallbackAnnotation(annotation) {
    if (!annotation) {
        return false;
    }

    return CALLBACK_ANNOTATIONS.has(annotation.type);
}

/**
 * Checks the return contract of the function that owns a return statement.
 * @param {TSESTree.Node} statement - The return statement.
 */
function hasDeclaredReturn(statement) {
    let owner = statement.parent;

    while (owner) {
        switch (owner.type) {
            case 'FunctionDeclaration':
            case 'FunctionExpression':
            case 'ArrowFunctionExpression':
                return Boolean(owner.returnType);
        }

        owner = owner.parent;
    }

    return false;
}

/**
 * Preserves signatures supplied at the callback's definition site.
 * @param {TSESTree.Node} expression - The function or a type wrapper around it.
 * @returns {boolean} Whether the definition site supplies the parameter contract.
 */
function hasCallbackContract(expression) {
    const parent = expression.parent;

    if (!parent) {
        return false;
    }

    switch (parent.type) {
        case 'CallExpression':
        case 'NewExpression':
            return parent.arguments.some((argument) => argument === expression);
        case 'JSXExpressionContainer':
            return parent.expression === expression && parent.parent.type === 'JSXAttribute';
        case 'VariableDeclarator':
            return (
                parent.init === expression &&
                parent.id.typeAnnotation?.typeAnnotation.type !== 'TSFunctionType' &&
                (hasCallbackAnnotation(parent.id.typeAnnotation?.typeAnnotation) ||
                    (expression.type === 'ObjectExpression' &&
                        parent.id.typeAnnotation?.typeAnnotation.type === 'TSTypeLiteral'))
            );
        case 'Property':
            return (
                parent.value === expression &&
                parent.parent.type === 'ObjectExpression' &&
                hasCallbackContract(parent.parent)
            );
        case 'MethodDefinition':
        case 'PropertyDefinition':
            return parent.value === expression && parent.override;
        case 'ReturnStatement':
            return parent.argument === expression && hasDeclaredReturn(parent);
        case 'ArrowFunctionExpression':
            return parent.body === expression && Boolean(parent.returnType);
        case 'TSAsExpression':
        case 'TSTypeAssertion':
        case 'TSSatisfiesExpression':
            return (
                parent.expression === expression &&
                (hasCallbackAnnotation(parent.typeAnnotation) ||
                    (expression.type === 'ObjectExpression' && parent.typeAnnotation.type === 'TSTypeLiteral') ||
                    hasCallbackContract(parent))
            );
        case 'TSNonNullExpression':
            return parent.expression === expression && hasCallbackContract(parent);
        default:
            // Only parents that supply a parameter contract can exempt a function.
            return false;
    }
}

/** @satisfies {import('eslint').Rule.RuleModule} */
const noPositionalBooleanFlags = {
    meta: {
        type: 'problem',
        schema: [],
        messages: {
            [NAME_FLAGS_MESSAGE_ID]: 'Group boolean parameters in a named options object.',
        },
    },
    create(context) {
        return {
            /**
             * Reports the second boolean parameter when the function owns its signature.
             * @param {import('eslint').JSSyntaxElement} node - The function matched by the selector.
             */
            [FUNCTION_SELECTOR](node) {
                // The selector limits the listener to functions with a parameter list.
                const functionNode = /** @type {FunctionWithParameters} */ (node);
                const [, secondFlag] = functionNode.params.filter(isBooleanParameter);

                if (!secondFlag || hasCallbackContract(functionNode)) {
                    return;
                }

                context.report({ node: secondFlag, messageId: NAME_FLAGS_MESSAGE_ID });
            },
        };
    },
};

export default noPositionalBooleanFlags;
