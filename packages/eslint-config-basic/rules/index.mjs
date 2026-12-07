/* (c) Copyright Frontify Ltd., all rights reserved. */

import noConditionalObjectSpread from './no-conditional-object-spread.mjs';
import noInlineParamType from './no-inline-param-type.mjs';

export default {
    meta: { name: '@frontify/eslint-config-basic/rules' },
    rules: {
        'no-conditional-object-spread': noConditionalObjectSpread,
        'no-inline-param-type': noInlineParamType,
    },
};
