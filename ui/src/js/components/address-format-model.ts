/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

// The address format of a country, as <twig:ui:AddressFormatBuilder> edits it: lines of space-separated tokens,
// `Object:field` or a bare `field`. A bare token is always the Address's, as the legacy parser reads it
// (AddressFormat::_checkLiableAssociation): a bare `firstname` is `Address:firstname`, a customer's first name is
// `Customer:firstname`. Punctuation around a token (`city,`) is not part of its field, as the server reads it
// (AddressFormat::_CLEANING_REGEX_): it stays in the format and in the preview. Pure functions, ported from new-theme's
// addressFormatModel.ts (the old theme's Vue builder).

export type ObjectKey = string;

export interface Token {
  object: ObjectKey;
  field: string;
  // As written in the format, punctuation included: kept for the tokens read from it
  raw: string;
  // The punctuation written before and after the field (`,` in `city,`)
  before: string;
  after: string;
}

// One part of a preview line: a sample value, or the field's name when the sample customer has none for it
export interface PreviewPart {
  text: string;
  placeholder: boolean;
}

export type Line = Token[];

export interface SampleData {
  [object: string]: { [field: string]: string };
}

export function resolveToken(raw: string): Token {
  const trimmed = raw.trim();
  // The server's separators are any character but a word character, `:` and `_`
  const [, before = '', name = '', after = ''] = /^([^\w:]*)([\w:]*)(.*)$/u.exec(trimmed) ?? [];

  if (name.includes(':')) {
    const [object = '', field = ''] = name.split(':');

    return { object, field, raw: trimmed, before, after };
  }

  return { object: 'Address', field: name, raw: trimmed, before, after };
}

// How a field picked in the builder is written: bare for the Address, `Object:field` for the others
export function preferredRaw(object: ObjectKey, field: string): string {
  return object === 'Address' ? field : `${object}:${field}`;
}

export function pickedToken(object: ObjectKey, field: string): Token {
  return { object, field, raw: preferredRaw(object, field), before: '', after: '' };
}

// Empty lines stay, as empty arrays: a blank line the user added is kept
export function parseFormat(text: string): Line[] {
  if (text === '') {
    return [];
  }

  return text.split('\n').map((line) =>
    line
      .split(/\s+/)
      .filter(Boolean)
      .map((token) => resolveToken(token))
  );
}

export function serializeLines(lines: Line[]): string {
  return lines.map((line) => line.map((token) => token.raw).join(' ')).join('\n');
}

// The address lines of the sample customer, each value with its punctuation. A field the sample customer has no entry
// for shows its name (a placeholder); an empty value is left out with its punctuation, and so is a line left empty
export function renderPreview(lines: Line[], sample: SampleData): PreviewPart[][] {
  return lines
    .map((line) =>
      line.flatMap((token): PreviewPart[] => {
        if (token.field === '') {
          return [];
        }
        const value = sample[token.object]?.[token.field];

        if (value === undefined) {
          const name = token.object === 'Address' ? token.field : `${token.object} ${token.field}`;

          return [{ text: `${token.before}${name}${token.after}`, placeholder: true }];
        }

        return value === '' ? [] : [{ text: `${token.before}${value}${token.after}`, placeholder: false }];
      })
    )
    .filter((parts) => parts.length > 0);
}

// The required entries not placed yet. A bare entry needs the Address's field (`Customer:firstname` does not count for
// `firstname`), a prefixed one exactly that object's
export function missingRequired(lines: Line[], requiredFields: string[]): string[] {
  const placed = placedFieldKeys(lines);

  return requiredFields.filter((required) => {
    const { object, field } = resolveToken(required);

    return !placed.has(`${object}:${field}`);
  });
}

// "Object:field" of every field placed
export function placedFieldKeys(lines: Line[]): Set<string> {
  return new Set(
    lines
      .flat()
      .filter((token) => token.field !== '')
      .map((token) => `${token.object}:${token.field}`)
  );
}

// Moves a line before the line at `to` (the line count: last); returns its new index
export function moveLine(lines: Line[], from: number, to: number): number {
  if (from === to || from < 0 || to < 0 || from >= lines.length) {
    return from;
  }
  const [moved] = lines.splice(from, 1);
  const index = Math.max(0, Math.min(lines.length, to > from ? to - 1 : to));

  lines.splice(index, 0, moved);

  return index;
}

// Moves a field before the field at `toChip` of line `toLine`, or to its end (null); returns its new index in that line
export function moveChip(
  lines: Line[],
  fromLine: number,
  fromChip: number,
  toLine: number,
  toChip: number | null = null
): number {
  const source = lines[fromLine];
  const target = lines[toLine];

  if (!source || !target || !source[fromChip]) {
    return fromChip;
  }
  if (fromLine === toLine && (toChip === null || toChip === fromChip || toChip === fromChip + 1)) {
    return fromChip;
  }
  const [token] = source.splice(fromChip, 1);

  if (toChip === null) {
    target.push(token);

    return target.length - 1;
  }
  const index = fromLine === toLine && toChip > fromChip ? toChip - 1 : toChip;

  target.splice(index, 0, token);

  return index;
}
