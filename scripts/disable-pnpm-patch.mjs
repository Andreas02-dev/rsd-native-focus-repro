import fs from 'node:fs';

const workspaceYaml = `packages:
  - .
`;

fs.writeFileSync('pnpm-workspace.yaml', workspaceYaml);
console.log('Disabled pnpm patchedDependencies.');
