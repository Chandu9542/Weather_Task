import { defineConfig, type Plugin } from 'vitest/config';

function useRelativeAngularSpecPaths(): Plugin {
  return {
    name: 'use-relative-angular-spec-paths',
    config(config) {
      const include = config.test?.include;
      if (!include?.length) {
        return;
      }

      const root = (config.root ?? process.cwd()).replaceAll('\\', '/');
      const rootPrefix = `${root}/`;

      return {
        test: {
          include: include.map((entry) => {
            if (typeof entry !== 'string') {
              return entry;
            }

            const normalizedEntry = entry.replaceAll('\\', '/');
            return normalizedEntry.startsWith(rootPrefix)
              ? normalizedEntry.slice(rootPrefix.length)
              : normalizedEntry;
          }),
        },
      };
    },
  };
}

export default defineConfig({
  plugins: [useRelativeAngularSpecPaths()],
});
