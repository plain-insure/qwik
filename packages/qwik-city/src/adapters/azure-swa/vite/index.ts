import type { StaticGenerateRenderOptions } from '@builder.io/qwik-city/static';
import { type ServerAdapterOptions, viteAdapter } from '../../shared/vite';
import { join } from 'node:path';
import fs from 'node:fs';

/** @public */
export function azureSwaAdapter(opts: AzureSwaAdapterOptions = {}): any {
  const env = process?.env;
  return viteAdapter({
    name: 'azure-swa',
    origin: env?.ORIGIN ?? env?.URL ?? 'https://yoursitename.region.2.azurestaticapps.net',
    ssg: opts.ssg,
    cleanStaticGenerated: true,

    async generate({ outputEntries, serverOutDir, clientPublicOutDir }) {
      await fs.promises.mkdir(serverOutDir!, { recursive: true });

      const azureSwaModulePath = outputEntries.find(
        (entryName) => entryName.indexOf('entry.azure-swa') === 0
      );

      // Azure Functions v4: package.json with main field pointing to entry file
      const serverPackageJsonPath = join(serverOutDir!, 'package.json');
      const serverPackageJsonCode = JSON.stringify(
        {
          type: 'module',
          main: azureSwaModulePath || 'index.mjs',
        },
        null,
        2
      );
      await fs.promises.writeFile(serverPackageJsonPath, serverPackageJsonCode);

      // Note: function.json is not needed in Azure Functions v4
      // The function registration is handled programmatically in the entry file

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
export type { StaticGenerateRenderOptions };
