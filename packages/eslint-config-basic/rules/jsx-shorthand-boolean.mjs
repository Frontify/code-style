/* (c) Copyright Frontify Ltd., all rights reserved. */

// @ts-check

/** @returns {import('@eslint-react/kit').RuleFunction} */
export function jsxShorthandBoolean() {
    return (context) => ({
        JSXAttribute(node) {
            const { value } = node;
            if (
                // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
                value?.type === 'JSXExpressionContainer' &&
                // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
                value.expression.type === 'Literal' &&
                'value' in value.expression &&
                value.expression.value === true
            ) {
                context.report({
                    node,
                    message: 'Use shorthand syntax for boolean JSX props instead of `={true}`.',
                    fix(fixer) {
                        if (context.sourceCode.getCommentsInside(node).length > 0) {
                            return null;
                        }

                        const range = /** @type {[number, number]} */ ([node.name.range[1], value.range[1]]);
                        const adjacent = node.parent.attributes.some((attribute) => attribute.range[0] === range[1]);

                        if (adjacent) {
                            return fixer.replaceTextRange(range, ' ');
                        }

                        return fixer.removeRange(range);
                    },
                });
            }
        },
    });
}
