/* (c) Copyright Frontify Ltd., all rights reserved. */

import noConditionalObjectSpread from './no-conditional-object-spread.mjs';
import noInlineParamType from './no-inline-param-type.mjs';
import noPositionalBooleanFlags from './no-positional-boolean-flags.mjs';
import noUncheckedJsonCast from './no-unchecked-json-cast.mjs';

export default {
    meta: { name: '@frontify/eslint-config-basic/rules' },
    rules: {
        'no-conditional-object-spread': noConditionalObjectSpread,
        'no-inline-param-type': noInlineParamType,
        'no-positional-boolean-flags': noPositionalBooleanFlags,
        'no-unchecked-json-cast': noUncheckedJsonCast,
    },
};
