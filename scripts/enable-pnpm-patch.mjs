import fs from 'node:fs';

const workspaceYaml = `packages:
  - .

patchedDependencies:
  react-strict-dom@0.0.55: patches/react-strict-dom@0.0.55.patch
`;

fs.writeFileSync('pnpm-workspace.yaml', workspaceYaml);
console.log('Enabled pnpm patchedDependencies for react-strict-dom@0.0.55.');
