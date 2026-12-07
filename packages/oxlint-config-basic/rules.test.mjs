/* (c) Copyright Frontify Ltd., all rights reserved. */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const oxlint = fileURLToPath(new URL('bin/oxlint', import.meta.resolve('oxlint/package.json')));
const preset = new URL('./index.mjs', import.meta.url);

function lint(t, files, options = []) {
    const directory = mkdtempSync(join(tmpdir(), 'frontify-oxlint-'));
    t.after(() => rmSync(directory, { recursive: true, force: true }));
    symlinkSync(fileURLToPath(new URL('./node_modules', preset)), join(directory, 'node_modules'), 'junction');

    const config = join(directory, 'oxlint.config.mjs');
    writeFileSync(
        config,
        `import preset from '${preset.href}';
export default { extends: [preset], options: { typeAware: false } };`,
    );
    for (const [name, source] of Object.entries(files)) {
        writeFileSync(join(directory, name), source);
    }

    const { status, stdout, stderr } = spawnSync(
        process.execPath,
        [oxlint, '--config', config, '--format', 'json', ...options, ...Object.keys(files)],
        { cwd: directory, encoding: 'utf8' },
    );

    assert.ok(status === 0 || status === 1, stderr);
    assert.match(stdout, /^\s*\{/u, stderr || stdout);

    return { directory, diagnostics: JSON.parse(stdout).diagnostics };
}

test('preserves branch scope and comments when removing else', async (t) => {
    const file = 'scope.mjs';
    const { directory, diagnostics } = lint(
        t,
        {
            [file]: `const value = 10;
export function read(flag) {
    if (flag) {
        return value;
    } else /* Keep this comment. */ {
        const value = 5;
        return value;
    }
}`,
        },
        ['--fix'],
    );
    const path = join(directory, file);
    const fixed = readFileSync(path, 'utf8');
    assert.doesNotMatch(fixed, /else/u);
    assert.match(fixed, /Keep this comment/u);
    assert.ok(!diagnostics.some(({ code }) => code === 'frontify-oxlint(no-else-return)'));

    const { read } = await import(pathToFileURL(path));
    assert.equal(read(true), 10);
    assert.equal(read(false), 5);
});

test('checks exact nested defaults and native directive reasons', (t) => {
    const { diagnostics } = lint(t, {
        'defaults.ts': `/** Returns the argument. */
export function summary(value: string) { return value; }

/** Returns a nested label. */
export function missing({ inner: { label = 'expected' } }: { inner: { label?: string } }) { return label; }

/**
 * Returns a label.
 * @default 'wrong'
 */
export function wrong(label = 'expected') { return label; }

/**
 * Returns a label.
 * @default {}
 * @default 'expected'
 */
export const correct = ({ label = 'expected' } = {}) => label;

// oxlint-disable-next-line no-unused-vars
const unjustified = 1;
// oxlint-disable-next-line no-unused-vars -- This is a control.
const justified = 1;
`,
    });

    assert.deepEqual(diagnostics.map(({ code }) => code).sort(), [
        'frontify-oxlint(require-default-value)',
        'frontify-oxlint(require-default-value)',
        'frontify-oxlint(require-directive-reason)',
    ]);
});

test('applies the same test and story exemptions to current source extensions', (t) => {
    const source = 'export function fixture(one, two, three, four) { return [one, two, three, four]; }';
    const { diagnostics } = lint(t, {
        'fixture.mts': source,
        'fixture.test.mts': source,
        'fixture.stories.cts': source,
        'fixture.spec.mjs': source,
        'fixture.test.cjs': source,
    });

    assert.deepEqual(
        diagnostics.filter(({ code }) => code === 'eslint(max-params)').map(({ filename }) => filename),
        ['fixture.mts'],
    );
});
