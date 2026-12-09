/* (c) Copyright Frontify Ltd., all rights reserved. */

import { defineConfig } from '@frontify/oxfmt-config';

export default defineConfig({
    // The published ESLint configs keep their Prettier formatting and `import-x/order` sorting.
    ignorePatterns: ['pnpm-lock.yaml', 'packages/eslint-config-*'],
});
