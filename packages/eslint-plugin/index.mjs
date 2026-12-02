/* (c) Copyright Frontify Ltd., all rights reserved. */

import jsxShorthandBoolean from './rules/jsx-shorthand-boolean.mjs';
import noConditionalObjectSpread from './rules/no-conditional-object-spread.mjs';
import noInlineParamType from './rules/no-inline-param-type.mjs';
import noPositionalBooleanFlags from './rules/no-positional-boolean-flags.mjs';

export default {
    meta: {
        name: '@frontify/eslint-plugin',
    },
    rules: {
        'jsx-shorthand-boolean': jsxShorthandBoolean,
        'no-conditional-object-spread': noConditionalObjectSpread,
        'no-inline-param-type': noInlineParamType,
        'no-positional-boolean-flags': noPositionalBooleanFlags,
    },
};
