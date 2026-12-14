import {spawn} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

function run(command, args, label) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, {cwd: root, stdio: 'inherit', shell: process.platform === 'win32'});
    child.on('error', reject);
    child.on('close', code => {
      if (code === 0) resolvePromise();
      else reject(new Error(`${label} failed with exit code ${code}`));
    });
  });
}

const checkTargets = [
  'history.js',
  'panel.js',
  'sample.js',
  'server.mjs',
  'stage.js',
  'vite.config.js',
];

for (const file of checkTargets) {
  await run('node', ['--check', file], `node --check ${file}`);
}

await run('node', ['--test', 'history.test.cjs'], 'history.test.cjs');
await run('npm', ['run', 'build'], 'vite build');
console.log('デプロイ前の静的検証に合格しました。');