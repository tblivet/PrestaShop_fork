#!/usr/bin/env node
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Does every <twig:ui:*> component have a test that uses all its props? A test uses a component when it renders its tag
// or builds its class (its own test, or its parent's: NavPane is tested with Nav). A prop is tested when one of these
// tests passes it on the tag, names it as an array key ('type' => …) or reads it (->type). StoryMarkupTest does not
// count: it only says the story and the component agree.
// It finds a forgotten test, not a weak one: whether each case is checked is for the reviews (ui-storybook-keeper).
// Usage: node ui/.ai/bin/test-parity.mjs — exit 1 with the gaps.
import {readdirSync, readFileSync} from 'node:fs';
import {basename, dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const read = (dir, end) => readdirSync(join(repo, dir), {recursive: true})
  .filter((file) => file.endsWith(end))
  .sort()
  .map((file) => ({file: join(dir, file), text: readFileSync(join(repo, dir, file), 'utf8')}));

const tests = ['Unit', 'Integration']
  .flatMap((suite) => read(`tests/${suite}/PrestaShopBundle/Twig/Component/Ui`, 'Test.php'))
  .filter(({file}) => basename(file) !== 'StoryMarkupTest.php');
const gaps = [];
let checked = 0;

for (const {file, text: php} of read('src/PrestaShopBundle/Twig/Component/Ui', '.php')) {
  const name = php.match(/#\[AsTwigComponent\('(ui:[\w:]+)'/)?.[1];

  if (!name) {
    continue;
  }

  checked += 1;
  // The opening tag, its quoted values included: a value may hold a ">"
  const tag = new RegExp(String.raw`<twig:${name}(?=[\s/>])(?:"[^"]*"|'[^']*'|[^>"'])*>`, 'g');
  const built = new RegExp(String.raw`\bnew ${basename(file, '.php')}\(`);
  const users = tests.filter(({text}) => text.match(tag) || built.test(text));

  if (users.length === 0) {
    gaps.push(`${name}: no test renders it or builds it (${file})`);
    continue;
  }

  const tags = users.flatMap(({text}) => text.match(tag) ?? []).join('\n');
  const code = users.filter(({text}) => built.test(text)).map(({text}) => text).join('\n');

  for (const [, prop] of php.matchAll(/^\s*public\s+(?!const|function)[\w?|\\[\]]+\s+\$(\w+)/gm)) {
    const onTag = new RegExp(String.raw`\s:?${prop}(?=[\s=/>])`);
    const inCode = new RegExp(String.raw`'${prop}'|->${prop}\b`);

    if (!onTag.test(tags) && !inCode.test(code)) {
      gaps.push(`${name}: prop "${prop}" is in no test (${users.map((user) => user.file).join(', ')})`);
    }
  }
}

if (gaps.length > 0) {
  console.log(`Twig components not fully tested:\n${gaps.join('\n')}`);
  process.exit(1);
}

console.log(`The ${checked} Twig components have a test, and every prop is in one.`);
