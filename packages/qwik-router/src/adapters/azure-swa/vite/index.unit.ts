import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, assert, test, vi } from 'vitest';

const mocked = vi.hoisted(() => ({
  generate: undefined as undefined | ((opts: any) => Promise<void>),
}));

vi.mock('../../shared/vite', () => ({
  viteAdapter: (opts: any) => {
    mocked.generate = opts.generate;
    return [];
  },
}));

import { azureSwaAdapter } from './index';

afterEach(() => {
  mocked.generate = undefined;
});

test('writes v4 package.json and does not emit function.json', async () => {
  azureSwaAdapter();

  assert.ok(mocked.generate, 'expected adapter generate hook to be captured');

  const rootDir = await fs.promises.mkdtemp(join(tmpdir(), 'qwik-azure-swa-'));
  const serverOutDir = join(rootDir, 'azure-functions', 'render');
  const clientPublicOutDir = join(rootDir, 'dist');

  try {
    await fs.promises.mkdir(clientPublicOutDir, { recursive: true });

    await mocked.generate!({
      outputEntries: ['entry.azure-swa.abc123.mjs'],
      serverOutDir,
      clientOutDir: clientPublicOutDir,
      clientPublicOutDir,
      basePathname: '/',
      routes: [],
      warn: () => {},
      error: () => {},
    });

    const serverPackageJson = JSON.parse(
      await fs.promises.readFile(join(serverOutDir, 'package.json'), 'utf-8')
    );

    assert.equal(serverPackageJson.type, 'module');
    assert.equal(serverPackageJson.main, 'entry.azure-swa.abc123.mjs');
    assert.equal(serverPackageJson.dependencies['@azure/functions'], '^4.0.0');
    assert.equal(fs.existsSync(join(serverOutDir, 'function.json')), false);
    assert.equal(fs.existsSync(join(clientPublicOutDir, 'index.html')), true);
  } finally {
    await fs.promises.rm(rootDir, { recursive: true, force: true });
  }
});

test('throws when the azure-swa entry output is missing', async () => {
  azureSwaAdapter();

  assert.ok(mocked.generate, 'expected adapter generate hook to be captured');

  const rootDir = await fs.promises.mkdtemp(join(tmpdir(), 'qwik-azure-swa-'));
  const serverOutDir = join(rootDir, 'azure-functions', 'render');
  const clientPublicOutDir = join(rootDir, 'dist');

  try {
    await fs.promises.mkdir(clientPublicOutDir, { recursive: true });

    await assert.rejects(async () => {
      await mocked.generate!({
        outputEntries: ['entry.other-target.mjs'],
        serverOutDir,
        clientOutDir: clientPublicOutDir,
        clientPublicOutDir,
        basePathname: '/',
        routes: [],
        warn: () => {},
        error: () => {},
      });
    });
  } finally {
    await fs.promises.rm(rootDir, { recursive: true, force: true });
  }
});
