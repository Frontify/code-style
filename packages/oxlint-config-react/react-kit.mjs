/* (c) Copyright Frontify Ltd., all rights reserved. */

import eslintReactKit from '@eslint-react/kit';
import { jsxShorthandBoolean } from '@frontify/eslint-config-basic/rules/jsx-shorthand-boolean.mjs';

export default eslintReactKit().use(jsxShorthandBoolean).getPlugin();
