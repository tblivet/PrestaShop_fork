#!/usr/bin/env node
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The CI checks the kit can break, run before a push: node ui/.ai/bin/ci-checks.mjs [--base develop]
// The file checks read only what the branch changed since its base, uncommitted files included: what they report comes
// from the branch. The tests run with the security token in URLs, as in the CI (a local shop may turn it off).
// PHP runs in the docker service "prestashop-git"; elsewhere, KIT_PHP="" runs it on this machine.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const baseIndex = process.argv.indexOf('--base');
const base = baseIndex > 0 ? process.argv[baseIndex + 1] : 'develop';
const container = (process.env.KIT_PHP ?? 'docker compose exec -T -e _TOKEN_= prestashop-git').split(' ').filter(Boolean);

const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
const [since] = git('merge-base', base, 'HEAD');
const changed = [...new Set([...git('diff', '--name-only', since), ...git('ls-files', '--others', '--exclude-standard')])].filter(
  (file) => existsSync(resolve(root, file))
);
const php = changed.filter((file) => file.endsWith('.php'));
const themeDir = 'admin-dev/themes/new-theme/';
const scripts = changed.filter((file) => file.startsWith(themeDir) && /\.(js|ts|vue)$/.test(file)).map((file) => file.slice(themeDir.length));
const twig = changed.filter((file) => file.startsWith('src/PrestaShopBundle/Resources/views/') && file.endsWith('.twig'));

const run = (command, cwd = root) =>
  new Promise((done) => {
    const child = spawn(command[0], command.slice(1), { cwd, env: { ...process.env, _TOKEN_: '' } });
    let output = '';

    child.stdout.on('data', (data) => (output += data));
    child.stderr.on('data', (data) => (output += data));
    child.on('error', (error) => done({ ok: false, output: error.message }));
    child.on('close', (code) => done({ ok: code === 0, output }));
  });
const inPhp = (...args) => run([...container, 'php', '-d', 'memory_limit=-1', ...args]);
const phpunit = (suite, folder) => inPhp('vendor/bin/phpunit', '-c', `tests/${suite}/phpunit.xml`, folder);

// The tool reads the whole folder, build output included: only the branch's files count
const licenses = async () => {
  const { output } = await inPhp('vendor/bin/header-stamp', '--dry-run');
  const listed = new Set([...output.matchAll(/^ \* (\S+)$/gm)].map(([, file]) => file));
  const ours = changed.filter((file) => listed.has(file));

  // Its progress bar ends at 100%: without it, the tool did not run
  return /100%/.test(output) ? { ok: ours.length === 0, output: ours.join('\n') } : { ok: false, output };
};

// Checks of one group follow one another (the tests share a cache and a database); the groups run together
const groups = [
  [
    ['License headers', licenses],
    ['Twig style', () => twig.length === 0 || inPhp('vendor/bin/twig-cs-fixer', 'lint', ...twig)],
    ['PHP style', () => php.length === 0 || inPhp('vendor/bin/php-cs-fixer', 'fix', '--dry-run', '--diff', '--path-mode=intersection', '--config=.php-cs-fixer.dist.php', ...php)],
    ['PHPStan', () => php.length === 0 || inPhp('vendor/bin/phpstan', 'analyse', '--no-progress', '-c', 'phpstan.neon.dist', ...php)],
  ],
  [
    ['Kit integration tests', () => phpunit('Integration', 'tests/Integration/PrestaShopBundle/Twig')],
    ['Kit unit tests', () => phpunit('Unit', 'tests/Unit/PrestaShopBundle/Twig')],
  ],
  [
    ['Stories in sync', () => run(['node', 'ui/.ai/bin/story-parity.mjs'])],
    ['Tests in sync', () => run(['node', 'ui/.ai/bin/test-parity.mjs'])],
    ['Context rules', () => inPhp('.ai/bin/generate-context-rules.php', '--dry-run')],
    ['Kit SCSS lint', () => run(['npm', 'run', 'lint:scss'], resolve(root, 'ui'))],
    ['Kit types', () => run(['npm', 'run', 'typecheck'], resolve(root, 'ui'))],
    ['Back office theme SCSS lint', () => run(['npm', 'run', 'scss-lint'], resolve(root, themeDir))],
    ['Back office theme JS lint', () => scripts.length === 0 || run(['node', 'node_modules/eslint/bin/eslint.js', '-c', '.eslintrc.js', ...scripts], resolve(root, themeDir))],
  ],
];

console.log(`${changed.length} files changed since ${base} (${since.slice(0, 11)})`);
let failed = 0;

await Promise.all(
  groups.map(async (checks) => {
    for (const [name, check] of checks) {
      const result = await check();
      const ok = result === true || result.ok;

      console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}`);
      if (!ok) {
        failed += 1;
        console.log(result.output.trimEnd().split('\n').slice(-40).join('\n').replace(/^/gm, '     '));
      }
    }
  })
);
console.log(failed ? `${failed} to fix before pushing.` : 'Ready to push. Not run here: the full PHP suites, Behat and Playwright.');
process.exitCode = failed ? 1 : 0;
