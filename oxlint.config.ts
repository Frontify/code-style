/* (c) Copyright Frontify Ltd., all rights reserved. */

import basicConfig from '@frontify/oxlint-config-basic';
import { defineConfig } from 'oxlint';

export default defineConfig({
    extends: [basicConfig],
    jsPlugins: ['eslint-plugin-notice'],
    overrides: [
        {
            files: ['**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
            rules: {
                'notice/notice': [
                    'error',
                    {
                        template: '/* (c) Copyright Frontify Ltd., all rights reserved. */\n\n',
                        messages: {
                            whenFailedToMatch: 'No Frontify copyright header set.',
                        },
                    },
                ],
            },
        },
    ],
});
