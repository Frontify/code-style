/* (c) Copyright Frontify Ltd., all rights reserved. */

// @ts-check

/** @import { TSESTree } from '@typescript-eslint/types' */

const FUNCTION_NODES = [
    'FunctionDeclaration',
    'FunctionExpression',
    'ArrowFunctionExpression',
    'TSDeclareFunction',
    'TSEmptyBodyFunctionExpression',
    'TSFunctionType',
    'TSConstructorType',
    'TSMethodSignature',
    'TSCallSignatureDeclaration',
    'TSConstructSignatureDeclaration',
];
const FUNCTION_SIGNATURE = `:matches(${FUNCTION_NODES.join(', ')})`;
const TYPED_BINDING = ':matches(Identifier, ObjectPattern, ArrayPattern, RestElement)';
const INLINE_OBJECT_TYPE = 'TSTypeAnnotation.typeAnnotation > TSTypeLiteral.typeAnnotation';
const INLINE_PARAMETER_TYPE = [
    `${TYPED_BINDING}.params`,
    `AssignmentPattern.params > ${TYPED_BINDING}.left`,
    `TSParameterProperty.params > ${TYPED_BINDING}.parameter`,
    `TSParameterProperty.params > AssignmentPattern.parameter > ${TYPED_BINDING}.left`,
]
    .map((binding) => `${FUNCTION_SIGNATURE} > ${binding} > ${INLINE_OBJECT_TYPE}`)
    .join(', ');
const NAMED_TYPE_MESSAGE_ID = 'namedType';
const MAX_INLINE_MEMBERS = 2;
const MODULE_DECLARATIONS = new Set([
    'ImportDeclaration',
    'ExportNamedDeclaration',
    'ExportDefaultDeclaration',
    'ExportAllDeclaration',
]);
const SCALAR_PROPERTY_TYPES = new Set(['TSBooleanKeyword', 'TSNumberKeyword', 'TSStringKeyword']);

/**
 * Moves simple annotations whose types have no references to the function scope.
 * @param {import('eslint').SourceCode} sourceCode - The file containing the declaration.
 * @param {TSESTree.TSTypeLiteral} type - The parameter type to move.
 * @param {import('eslint').Rule.RuleFixer} fixer - The fixer for the report.
 * @param {Set<string>} aliases - Names claimed by fixes in the current pass.
 */
function extractType(sourceCode, type, fixer, aliases) {
    const binding = type.parent.parent;
    const declaration = binding?.parent;

    if (
        binding?.type !== 'Identifier' ||
        declaration?.type !== 'FunctionDeclaration' ||
        !declaration.id ||
        declaration.params.length !== 1 ||
        declaration.typeParameters
    ) {
        return null;
    }

    /** @type {TSESTree.FunctionDeclaration | TSESTree.ExportNamedDeclaration | TSESTree.ExportDefaultDeclaration} */
    let statement = declaration;

    if (
        declaration.parent.type === 'ExportNamedDeclaration' ||
        declaration.parent.type === 'ExportDefaultDeclaration'
    ) {
        statement = declaration.parent;
    }

    const program = statement.parent;

    if (program.type !== 'Program' || !program.body.some(({ type }) => MODULE_DECLARATIONS.has(type))) {
        return null;
    }

    // These TypeScript nodes extend the ESTree nodes consumed by ESLint's source API.
    const sourceStatement = /** @type {Parameters<import('eslint').SourceCode['getCommentsBefore']>[0]} */ (statement);
    const sourceDeclaration = /** @type {Parameters<import('eslint').SourceCode['getScope']>[0]} */ (declaration);

    if (
        sourceCode.getCommentsBefore(sourceStatement).length > 0 ||
        !type.members.every(
            (member) =>
                member.type === 'TSPropertySignature' &&
                !member.computed &&
                member.typeAnnotation &&
                SCALAR_PROPERTY_TYPES.has(member.typeAnnotation.typeAnnotation.type),
        )
    ) {
        return null;
    }

    const { name } = declaration.id;
    const alias = name.charAt(0).toUpperCase() + name.slice(1) + 'Options';
    const scope = sourceCode.getScope(sourceDeclaration).upper;

    if (
        !scope ||
        aliases.has(alias) ||
        scope.set.has(alias) ||
        scope.through.some((reference) => reference.identifier.name === alias)
    ) {
        return null;
    }

    aliases.add(alias);

    const typeText = sourceCode.text.slice(...type.range);

    return [
        fixer.insertTextBeforeRange(statement.range, `type ${alias} = ${typeText};\n\n`),
        fixer.replaceTextRange(type.range, alias),
    ];
}

/** @satisfies {import('eslint').Rule.RuleModule} */
const noInlineParamType = {
    meta: {
        type: 'problem',
        schema: [],
        fixable: 'code',
        messages: {
            [NAMED_TYPE_MESSAGE_ID]: 'Extract object parameter types with more than two members into a named type.',
        },
    },
    create(context) {
        const aliases = new Set();

        return {
            /**
             * Suggests a named type for the parameter.
             * @param {import('eslint').JSSyntaxElement} node - The inline object type written on the parameter.
             */
            [INLINE_PARAMETER_TYPE](node) {
                // The selector limits the listener to inline object type literals.
                const type = /** @type {TSESTree.TSTypeLiteral} */ (node);

                if (type.members.length <= MAX_INLINE_MEMBERS) {
                    return;
                }

                context.report({
                    node,
                    messageId: NAMED_TYPE_MESSAGE_ID,
                    fix: (fixer) => extractType(context.sourceCode, type, fixer, aliases),
                });
            },
        };
    },
};

export default noInlineParamType;
