import type { SsgRenderOptions } from 'packages/qwik-router/src/ssg';
import fs from 'node:fs';
import { join } from 'node:path';
import { type ServerAdapterOptions, viteAdapter } from '../../shared/vite';

/** @public */
export function azureSwaAdapter(opts: AzureSwaAdapterOptions = {}): any {
  const env = process?.env;
  return viteAdapter({
    name: 'azure-swa',
    origin: env?.ORIGIN ?? env?.URL ?? 'https://yoursitename.region.2.azurestaticapps.net',
    ssg: opts.ssg,
    cleanStaticGenerated: true,

    async generate({ outputEntries, serverOutDir, clientPublicOutDir }) {
      const azureSwaModulePath = outputEntries.find(
        (entryName) => entryName.indexOf('entry.azure-swa') === 0
      );
      if (!azureSwaModulePath) {
        throw new Error('Unable to find the Azure SWA server entry output.');
      }

      const serverPackageJsonPath = join(serverOutDir!, 'package.json');
      const serverPackageJsonCode = JSON.stringify(
        {
          type: 'module',
          main: azureSwaModulePath,
          dependencies: {
            '@azure/functions': '^4.0.0',
          },
        },
        null,
        2
      );
      await fs.promises.mkdir(serverOutDir!, { recursive: true });
      await fs.promises.writeFile(serverPackageJsonPath, serverPackageJsonCode);

      // Azure SWA needs an index.html in the dist folder (otherwise it won't deploy)
      if (!fs.existsSync(join(clientPublicOutDir, 'index.html'))) {
        await fs.promises.writeFile(join(clientPublicOutDir, 'index.html'), '');
      }
    },
  });
}

/** @public */
export interface AzureSwaAdapterOptions extends ServerAdapterOptions {}

/** @public */
export type { SsgRenderOptions };
