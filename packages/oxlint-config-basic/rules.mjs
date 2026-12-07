/* (c) Copyright Frontify Ltd., all rights reserved. */

import iterateJsdoc from 'eslint-plugin-jsdoc/iterateJsdoc.js';

const STATEMENT_LISTS = new Set(['BlockStatement', 'Program', 'StaticBlock', 'SwitchCase']);
const NATIVE_DIRECTIVE = /^\s*oxlint-(?:disable(?:-next-line|-line)?|enable)(?=\s|$)/u;
const DIRECTIVE_REASON = /\s-{2,}\s+\S/u;

function alwaysReturns(statement) {
    switch (statement.type) {
        case 'ReturnStatement':
            return true;
        case 'BlockStatement':
            return statement.body.some(alwaysReturns);
        case 'IfStatement':
            return (
                Boolean(statement.alternate) &&
                alwaysReturns(statement.consequent) &&
                alwaysReturns(statement.alternate)
            );
        default:
            return false;
    }
}

const noElseReturn = {
    meta: {
        fixable: 'code',
        messages: { unnecessaryElse: 'Remove the unnecessary else after a return.' },
    },
    create(context) {
        return {
            IfStatement(node) {
                if (!STATEMENT_LISTS.has(node.parent.type)) {
                    return;
                }

                let branch = node;

                while (branch.alternate && alwaysReturns(branch.consequent)) {
                    const { alternate } = branch;

                    if (alternate.type === 'IfStatement') {
                        branch = alternate;
                        continue;
                    }

                    context.report({
                        node: alternate,
                        messageId: 'unnecessaryElse',
                        fix(fixer) {
                            if (branch.consequent.type !== 'BlockStatement' || alternate.type !== 'BlockStatement') {
                                return null;
                            }

                            const elseToken = context.sourceCode.getTokenBefore(alternate);

                            return fixer.remove(elseToken);
                        },
                    });
                    return;
                }
            },
        };
    },
};

const requireDirectiveReason = {
    meta: {
        messages: { missingReason: 'Add a reason after -- in this Oxlint directive.' },
    },
    create(context) {
        return {
            Program() {
                for (const comment of context.sourceCode.getAllComments()) {
                    const directive = NATIVE_DIRECTIVE.exec(comment.value);

                    if (directive && !DIRECTIVE_REASON.test(comment.value.slice(directive[0].length))) {
                        context.report({ loc: comment.loc, messageId: 'missingReason' });
                    }
                }
            },
        };
    },
};

function collectDefaults(parameter, defaults) {
    switch (parameter.type) {
        case 'AssignmentPattern':
            defaults.push(parameter.right);
            collectDefaults(parameter.left, defaults);
            return;
        case 'ObjectPattern':
            for (const property of parameter.properties) {
                if (property.type === 'Property') {
                    collectDefaults(property.value, defaults);
                }
            }

            return;
        case 'ArrayPattern':
            for (const item of parameter.elements) {
                if (item) {
                    collectDefaults(item, defaults);
                }
            }

            return;
        case 'TSParameterProperty':
            collectDefaults(parameter.parameter, defaults);
            return;
    }
}

const requireDefaultValue = iterateJsdoc(
    ({ context, node, report, utils }) => {
        const defaults = [];

        for (const parameter of node.params) {
            collectDefaults(parameter, defaults);
        }

        if (defaults.length === 0) {
            return;
        }

        const tags = utils.getTags('default').map((tag) => tag.description.replaceAll('\r\n', '\n').trim());

        for (const [index, value] of defaults.entries()) {
            const expected = context.sourceCode.getText(value);

            if (tags[index] !== expected.replaceAll('\r\n', '\n').trim()) {
                report(`Write @default ${expected} for the default in parameter order.`);
            }
        }

        if (tags.length > defaults.length) {
            report('Remove @default tags that do not document a parameter default.');
        }
    },
    {
        contextDefaults: true,
        meta: { schema: [], type: 'problem' },
    },
);

export default {
    meta: { name: '@frontify/oxlint-config-basic/rules' },
    rules: {
        'no-else-return': noElseReturn,
        'require-directive-reason': requireDirectiveReason,
        'require-default-value': requireDefaultValue,
    },
};
