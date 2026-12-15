/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';
import { announce } from './announcer';
import { showToast } from './toast';
import {
  type Line,
  type SampleData,
  type Token,
  missingRequired,
  moveChip,
  moveLine,
  parseFormat,
  pickedToken,
  placedFieldKeys,
  renderPreview,
  resolveToken,
  serializeLines,
} from './address-format-model';

// A <twig:ui:AddressFormatBuilder> (address_format_builder.html.twig): draws the lines of the hidden field's format from
// the line and field templates, and writes the format back to the field at every change. A field goes to the line chosen
// (its number button, or a click on the line), else to the last line when it is empty, else on a new line. Lines move
// by their grip (drag, or ArrowUp / ArrowDown), fields by drag or by the arrow keys on them (Left / Right in their line,
// Up / Down to the previous or next line); each move and insertion is announced. The raw template is read back when it
// loses the focus, when the visual editor is shown again and when the form is sent. The picker's fields are one tab
// stop (a roving tabindex, the arrow keys, Home and End between them). While the pointer drags, the builder shows where
// the drop lands: the lines as targets, a ghost field or a ghost line in place, a zone for a new line.

type Drag =
  | { kind: 'field'; object: string; field: string; source: HTMLElement }
  | { kind: 'chip'; line: number; chip: number; source: HTMLElement }
  | { kind: 'line'; line: number; source: HTMLElement };

type Focus = { ref: 'grip' | 'toggle'; line: number } | { ref: 'chip'; line: number; chip: number } | null;

// Where a drag drops: into a line before its field at `chip` (its count: at its end), between the lines (before line
// `line`, their count: after the last), or on a new line
type Place = { kind: 'into'; line: number; chip: number } | { kind: 'between'; line: number } | { kind: 'new-line' };

interface Box {
  top: number;
  bottom: number;
  left: number;
  right: number;
  middle: number;
}

// The lines (to the list) and each line's fields (to their line) as they were when the drag started. The ghosts move
// the real ones; the place is read on these, so a ghost never changes the place under the pointer (no flicker)
interface Layout {
  lines: Box[];
  chips: Box[][];
}

interface Builder {
  root: HTMLElement;
  input: HTMLInputElement;
  raw: HTMLTextAreaElement;
  list: HTMLElement;
  lines: Line[];
  // The line new fields go to
  selected: Line | null;
  drag: Drag | null;
  layout: Layout | null;
  // The place shown (its key), the last pointer seen and the frame that will show its place
  shown: string | null;
  pointer: { x: number; y: number; target: Element | null } | null;
  frame: number;
  // The picker's field that has the tab stop ("Object:field"), and its fields in their source order
  roving: string | null;
  pills: HTMLElement[];
  // The editor shown (the mode tabs), and the frame that reads the raw template back while it is typed
  mode: 'visual' | 'raw';
  typing: number;
  // The timer that says "No fields match your search." once a search settles
  searching: number;
  required: string[];
  sample: SampleData;
  // The missing fields the banner shows, redrawn and said only when they change
  missing: string | null;
}

const builders = new WeakMap<Element, Builder>();

// Milliseconds a search rests before "No fields match your search." is said
const SEARCH_SETTLE = 500;

const fieldName = (token: Pick<Token, 'object' | 'field'>): string => `${token.object} ${token.field}`;

// As a field shows: "firstname" for the Address's, "Country · name" for another object's
const shownName = (token: Pick<Token, 'object' | 'field'>): string =>
  token.object === 'Address' ? token.field : `${token.object} · ${token.field}`;

// "2 required fields missing", the banner's words without their colon
const missingWords = (builder: Builder, count: number): string => {
  const { psDataMissingOne, psDataMissingMany } = builder.root.dataset;

  return (count === 1 ? (psDataMissingOne ?? '') : format(psDataMissingMany, { '{count}': count })).replace(
    /\s*:\s*$/,
    ''
  );
};

const format = (pattern: string | undefined, values: Record<string, string | number>): string =>
  Object.entries(values).reduce((text, [key, value]) => text.replaceAll(key, String(value)), pattern ?? '');

// The %number% and %field% of a copied template: in its texts and accessible names
const fill = (element: Element, values: Record<string, string | number>): void => {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    node.textContent = format(node.textContent ?? '', values);
  }
  [element, ...element.querySelectorAll('[aria-label]')].forEach((labelled) => {
    const label = labelled.getAttribute('aria-label');

    if (label) {
      labelled.setAttribute('aria-label', format(label, values));
    }
  });
};

const copy = (builder: Builder, selector: string): HTMLElement | null => {
  const template = builder.root.querySelector(selector);
  const element =
    template instanceof HTMLTemplateElement ? document.importNode(template.content, true).firstElementChild : null;

  return element instanceof HTMLElement ? element : null;
};

// Its place among its siblings that match (a ghost in the list is not a line, nor one among the fields a field)
const indexIn = (element: Element | null, selector: string): number =>
  element?.parentElement
    ? [...element.parentElement.children].filter((child) => child.matches(selector)).indexOf(element)
    : -1;

const lineElements = (builder: Builder): HTMLElement[] => [
  ...builder.list.querySelectorAll<HTMLElement>(selectors.addressFormatLine),
];

// An empty format is one empty line, where fields can be dropped
const atLeastOneLine = (lines: Line[]): Line[] => (lines.length > 0 ? lines : [[]]);

const isRtl = (builder: Builder): boolean => getComputedStyle(builder.root).direction === 'rtl';

// The line chosen for the next fields: its grip pressed (a toggle), its look in CSS
const updateSelection = (builder: Builder): void => {
  builder.list.querySelectorAll(selectors.addressFormatMoveLine).forEach((grip, index) => {
    grip.setAttribute('aria-pressed', String(builder.lines[index] === builder.selected));
  });
  // The tray says where its fields go: the template (raw mode), the line chosen with a way back to the end, or the end
  const title = builder.root.querySelector(selectors.addressFormatPickerTitle);
  const help = builder.root.querySelector(selectors.addressFormatPickerHelp);
  const release = builder.root.querySelector(selectors.addressFormatReleaseLine);
  const raw = builder.mode === 'raw';
  const chosen = builder.selected && !raw ? builder.lines.indexOf(builder.selected) : -1;
  const { psDataPickerTitle, psDataPickerTitleLine, psDataPickerTitleRaw, psDataPickerHelp, psDataPickerHelpRaw } =
    builder.root.dataset;

  if (title) {
    title.textContent = raw
      ? (psDataPickerTitleRaw ?? '')
      : chosen >= 0
        ? format(psDataPickerTitleLine, { '%number%': chosen + 1 })
        : (psDataPickerTitle ?? '');
  }
  if (help) {
    help.textContent = (raw ? psDataPickerHelpRaw : psDataPickerHelp) ?? '';
  }
  if (release instanceof HTMLElement) {
    release.hidden = chosen < 0;
  }
};

// The raw template: a token inserted at the caret (or over the selection), spaced from its neighbours; the caret after it
const spaced = (text: string, start: number, end: number, token: string): { value: string; caret: number } => {
  const before = text.slice(0, start);
  const after = text.slice(end);
  const lead = before === '' || /\s$/.test(before) ? '' : ' ';
  const trail = after === '' || /^\s/.test(after) ? '' : ' ';

  return { value: `${before}${lead}${token}${trail}${after}`, caret: before.length + lead.length + token.length };
};

const toggleSelection = (builder: Builder, line: number): void => {
  const chosen = builder.lines[line] ?? null;

  builder.selected = builder.selected === chosen ? null : chosen;
  updateSelection(builder);
  announce(
    builder.selected
      ? format(builder.root.dataset.psDataLineChosen, { '%number%': line + 1 })
      : (builder.root.dataset.psDataLineReleased ?? '')
  );
};

const renderLines = (builder: Builder): void => {
  const lines = builder.lines.map((line, index) => {
    const element = copy(builder, selectors.addressFormatLineTemplate);

    if (!element) {
      return null;
    }
    fill(element, { '%number%': index + 1 });
    const chips = element.querySelector(selectors.addressFormatChips);

    line.forEach((token) => {
      const chip = copy(builder, selectors.addressFormatChipTemplate);

      if (!chip) {
        return;
      }
      const object = chip.querySelector(selectors.addressFormatChipObject);
      const separator = chip.querySelector(selectors.addressFormatChipSeparator);
      const field = chip.querySelector(selectors.addressFormatChipField);
      const isAddress = token.object === 'Address';

      // The Address's field alone (its object empty: the chip's colour, in CSS); another object's before it
      if (object && field && separator instanceof HTMLElement) {
        object.textContent = isAddress ? '' : token.object;
        separator.hidden = isAddress;
        field.textContent = token.field === '' ? token.raw : token.field;
      }
      fill(chip, { '%field%': fieldName(token) });
      chips?.append(chip);
    });
    const empty = element.querySelector(selectors.addressFormatLineEmpty);

    if (empty instanceof HTMLElement) {
      empty.hidden = line.length > 0;
    }

    return element;
  });

  builder.list.replaceChildren(...lines.filter((line): line is HTMLElement => line !== null));
  updateSelection(builder);
};

const renderPreviewPane = (builder: Builder): void => {
  const preview = builder.root.querySelector(selectors.addressFormatPreview);
  const empty = builder.root.querySelector(selectors.addressFormatPreviewEmpty);
  const lines = renderPreview(builder.lines, builder.sample);

  if (!(preview instanceof HTMLElement) || !(empty instanceof HTMLElement)) {
    return;
  }
  // A field the sample customer has no value for shows its name, dimmed (CSS)
  preview.replaceChildren(
    ...lines.map((parts) => {
      const line = document.createElement('div');

      parts.forEach((part, index) => {
        if (index > 0) {
          line.append(' ');
        }
        if (part.placeholder) {
          const name = document.createElement('span');

          name.className = 'ps-address-format-builder__placeholder';
          name.textContent = part.text;
          line.append(name);
        } else {
          line.append(part.text);
        }
      });

      return line;
    })
  );
  preview.hidden = lines.length === 0;
  empty.hidden = lines.length > 0;
};

const renderMissing = (builder: Builder): void => {
  const missing = missingRequired(builder.lines, builder.required);
  const banner = builder.root.querySelector(selectors.addressFormatMissing);
  const count = builder.root.querySelector(selectors.addressFormatMissingCount);
  const list = builder.root.querySelector(selectors.addressFormatMissingFields);
  const { psDataMissingOne, psDataMissingMany } = builder.root.dataset;

  // A tab counts its object's required fields missing
  builder.root.querySelectorAll(selectors.addressFormatObject).forEach((tab) => {
    const marker = tab.querySelector(selectors.addressFormatObjectMissing);
    const number = tab.querySelector(selectors.addressFormatObjectMissingCount);
    const words = tab.querySelector(selectors.addressFormatObjectMissingText);
    const object = tab instanceof HTMLElement ? tab.dataset.psDataObject : undefined;
    const missed = missing.filter((required) => resolveToken(required).object === object).length;

    if (marker instanceof HTMLElement && number && words) {
      marker.hidden = missed === 0;
      number.textContent = String(missed);
      words.textContent = missed > 0 ? missingWords(builder, missed) : '';
    }
  });

  if (!(banner instanceof HTMLElement) || !count || !list || builder.missing === missing.join('\n')) {
    return;
  }
  // Said when a field goes missing (not when the page opens, nor while the raw template is typed): the banner is not a
  // live region, it shows before it would speak
  const before = builder.missing ? builder.missing.split('\n').length : 0;

  if (builder.missing !== null && builder.mode === 'visual' && missing.length > before) {
    announce(
      `${missingWords(builder, missing.length)}: ${missing.map((field) => fieldName(resolveToken(field))).join(', ')}`
    );
  }
  builder.missing = missing.join('\n');
  banner.hidden = missing.length === 0;
  count.textContent =
    missing.length === 1 ? (psDataMissingOne ?? '') : format(psDataMissingMany, { '{count}': missing.length });
  list.replaceChildren(
    ...missing.flatMap((field) => {
      const item = copy(builder, selectors.addressFormatMissingTemplate);
      const button = item?.querySelector(selectors.addressFormatInsertMissing);

      if (!item || !(button instanceof HTMLElement)) {
        return [];
      }
      fill(item, { '%field%': shownName(resolveToken(field)) });
      button.dataset.psDataField = field;

      return [item];
    })
  );
};

// A field already placed cannot be added again: aria-disabled (the focus stays on it), the check icon (CSS)
const fieldKey = (pill: HTMLElement): string => `${pill.dataset.psDataObject}:${pill.dataset.psDataField}`;

// The picker's fields shown: the chosen object's, or every matching one while searching
const shownFields = (builder: Builder): HTMLElement[] => {
  const picker = builder.root.querySelector(selectors.addressFormatPicker);
  const tab = builder.root.querySelector(selectors.addressFormatActiveObject);
  const active = tab ? document.getElementById(tab.getAttribute('aria-controls') ?? '') : null;
  const panes =
    picker instanceof HTMLElement && picker.dataset.psState === 'searching'
      ? [...builder.root.querySelectorAll<HTMLElement>(selectors.addressFormatObjectFields)].filter(
          (pane) => !pane.hidden
        )
      : [active].filter((pane): pane is HTMLElement => pane instanceof HTMLElement);

  return panes.flatMap((pane) =>
    [...pane.querySelectorAll<HTMLElement>(selectors.addressFormatAddField)].filter(
      (pill) => !pill.parentElement?.hidden
    )
  );
};

// One tab stop for the fields: the last one focused while it shows, else the first that can be added. A field already
// placed stays reachable (inert): it says "Already in the format", and the focus stays on a field just added
const updateRoving = (builder: Builder): void => {
  const fields = shownFields(builder);
  const current =
    fields.find((pill) => fieldKey(pill) === builder.roving) ??
    fields.find((pill) => pill.getAttribute('aria-disabled') !== 'true') ??
    fields[0];

  builder.root.querySelectorAll<HTMLElement>(selectors.addressFormatAddField).forEach((pill) => {
    pill.tabIndex = pill === current ? 0 : -1;
  });
};

// A pane's placed list and its label show while one of its placed fields shows (a search may hide them all)
// A list (and the placed fields' group) takes no room in its pane while none of its fields shows: every field placed,
// none placed, or a search hiding them all; and when no field shows at all, the panel says so
const updatePlacedLists = (builder: Builder): void => {
  const shows = (list: Element | null): boolean =>
    list ? [...list.children].some((item) => item instanceof HTMLElement && !item.hidden) : false;

  builder.root.querySelectorAll(selectors.addressFormatObjectFields).forEach((pane) => {
    const addable = pane.querySelector(selectors.addressFormatAddable);
    const group = pane.querySelector(selectors.addressFormatPlacedGroup);

    if (addable instanceof HTMLElement) {
      addable.hidden = !shows(addable);
    }
    if (group instanceof HTMLElement) {
      group.hidden = !shows(pane.querySelector(selectors.addressFormatPlaced));
    }
  });
  const noMatch = builder.root.querySelector(selectors.addressFormatNoMatch);

  if (noMatch instanceof HTMLElement) {
    noMatch.hidden = shownFields(builder).length > 0;
  }
};

// Each pane lists the fields to add, then the ones already placed (moved between the two lists, in their source
// order): a placed one is inert (aria-disabled), its words for screen readers in it
const renderPicker = (builder: Builder): void => {
  const placed = placedFieldKeys(builder.lines);

  builder.pills.forEach((pill) => {
    const isPlaced = placed.has(fieldKey(pill));
    const pane = pill.closest(selectors.addressFormatObjectFields);
    const list = pane?.querySelector(isPlaced ? selectors.addressFormatPlaced : selectors.addressFormatAddable);
    const item = pill.parentElement;

    pill.draggable = !isPlaced;
    if (isPlaced) {
      pill.setAttribute('aria-disabled', 'true');
    } else {
      pill.removeAttribute('aria-disabled');
    }
    if (list && item) {
      list.append(item);
    }
  });
  updatePlacedLists(builder);
  updateRoving(builder);
};

// Where the focus goes when this field, just added, moves to the placed list: the next field to add, else the one
// before, else the search of the tray
const afterAdding = (builder: Builder, pill: HTMLElement): HTMLElement | null => {
  const item = pill.parentElement;
  const siblings = item?.parentElement
    ? [...item.parentElement.children].filter((sibling) => sibling instanceof HTMLElement && !sibling.hidden)
    : [];
  const index = item ? siblings.indexOf(item) : -1;
  const next = siblings[index + 1] ?? siblings[index - 1];
  const button = next?.querySelector<HTMLElement>(selectors.addressFormatAddField);

  return button ?? builder.root.querySelector<HTMLElement>(selectors.addressFormatSearch);
};

const focusOn = (builder: Builder, focus: Focus): void => {
  const line = focus ? lineElements(builder)[focus.line] : null;

  if (!focus || !line) {
    return;
  }
  const selector = {
    grip: selectors.addressFormatMoveLine,
    toggle: selectors.addressFormatMoveLine,
    chip: selectors.addressFormatMoveChip,
  }[focus.ref];
  const target = line.querySelectorAll<HTMLElement>(selector)[focus.ref === 'chip' ? focus.chip : 0];

  target?.focus();
};

const render = (builder: Builder, focus: Focus = null): void => {
  if (builder.selected && !builder.lines.includes(builder.selected)) {
    builder.selected = null;
  }
  renderLines(builder);
  builder.input.value = serializeLines(builder.lines);
  renderPreviewPane(builder);
  renderMissing(builder);
  renderPicker(builder);
  focusOn(builder, focus);
};

const setFormat = (builder: Builder, text: string): void => {
  builder.lines = atLeastOneLine(parseFormat(text));
  builder.raw.value = text;
  render(builder);
};

const commitRaw = (builder: Builder): void => {
  builder.lines = atLeastOneLine(parseFormat(builder.raw.value));
  render(builder);
};

// To the line chosen, else to the last line when it is empty, else on a new line; returns the line's index
const append = (builder: Builder, token: Token): number => {
  const last = builder.lines[builder.lines.length - 1];

  if (builder.selected && builder.lines.includes(builder.selected)) {
    builder.selected.push(token);

    return builder.lines.indexOf(builder.selected);
  }
  if (last && last.length === 0) {
    last.push(token);

    return builder.lines.length - 1;
  }
  builder.lines.push([token]);

  return builder.lines.length - 1;
};

const added = (builder: Builder, token: Token, line: number): string =>
  format(builder.root.dataset.psDataFieldAdded, { '%field%': fieldName(token), '%line%': line + 1 });

const moved = (builder: Builder, token: Token | undefined, line: number, position: number): void => {
  if (token) {
    announce(
      format(builder.root.dataset.psDataFieldMoved, {
        '%field%': fieldName(token),
        '%line%': line + 1,
        '%position%': position + 1,
      })
    );
  }
};

const search = (builder: Builder): void => {
  const input = builder.root.querySelector(selectors.addressFormatSearch);
  const picker = builder.root.querySelector(selectors.addressFormatPicker);
  const noMatch = builder.root.querySelector(selectors.addressFormatNoMatch);

  if (!(input instanceof HTMLInputElement) || !(picker instanceof HTMLElement) || !(noMatch instanceof HTMLElement)) {
    return;
  }
  const term = input.value.trim().toLowerCase();
  let found = false;

  // Searching, every object's fields show under its name (CSS), the ones that do not match hidden; the panel says when
  // none matches
  picker.dataset.psState = term ? 'searching' : 'browsing';
  picker.querySelectorAll<HTMLElement>(selectors.addressFormatObjectFields).forEach((fields) => {
    let shown = 0;

    fields.querySelectorAll<HTMLElement>(selectors.addressFormatAddField).forEach((pill) => {
      const matches = !term || (pill.dataset.psDataField ?? '').toLowerCase().includes(term);

      if (pill.parentElement) {
        pill.parentElement.hidden = !matches;
      }
      shown += matches ? 1 : 0;
    });
    fields.hidden = shown === 0;
    found = found || shown > 0;
  });
  updatePlacedLists(builder);
  updateRoving(builder);
  // Said once the search settles, not at every key
  window.clearTimeout(builder.searching);
  builder.searching = window.setTimeout(() => {
    if (term && !found) {
      announce(noMatch.textContent?.trim() ?? '');
    }
  }, SEARCH_SETTLE);
};

const box = (rect: DOMRect, origin: DOMRect): Box => ({
  top: rect.top - origin.top,
  bottom: rect.bottom - origin.top,
  left: rect.left - origin.left,
  right: rect.right - origin.left,
  middle: (rect.left + rect.right) / 2 - origin.left,
});

// A collapsed source (data-ps-state="dragging") is measured on its ghost, which stands in its place
const rectOf = (builder: Builder, element: Element): DOMRect => {
  const ghost = builder.root.querySelector(selectors.addressFormatGhost);

  return (
    element instanceof HTMLElement && element.dataset.psState === 'dragging' && ghost ? ghost : element
  ).getBoundingClientRect();
};

const measure = (builder: Builder): Layout => {
  const origin = builder.list.getBoundingClientRect();
  const lines = lineElements(builder);

  return {
    lines: lines.map((line) => box(rectOf(builder, line), origin)),
    chips: lines.map((line) => {
      const lineRect = rectOf(builder, line);

      return [...line.querySelectorAll(selectors.addressFormatChip)].map((chip) =>
        box(rectOf(builder, chip), lineRect)
      );
    }),
  };
};

// The place under the pointer. A line goes between the lines whose middle it passed; a field goes into the line under
// the pointer, before the first field whose middle it has not passed (in reading order), at the end when the pointer
// is not on a row of fields
const placeAt = (builder: Builder, drag: Drag, x: number, y: number, target: Element): Place | null => {
  if (target.closest(selectors.addressFormatNewLine)) {
    return drag.kind === 'line' ? null : { kind: 'new-line' };
  }
  if (!builder.list.contains(target) || !builder.layout) {
    return null;
  }
  const origin = builder.list.getBoundingClientRect();

  if (drag.kind === 'line') {
    return {
      kind: 'between',
      line: builder.layout.lines.filter((line) => (line.top + line.bottom) / 2 < y - origin.top).length,
    };
  }
  const lines = lineElements(builder);
  const over = lines.findIndex((line) => {
    const { top, bottom } = line.getBoundingClientRect();

    return y >= top && y < bottom;
  });
  const first = lines[0]?.getBoundingClientRect().top ?? 0;
  const line = over >= 0 ? over : y < first ? 0 : lines.length - 1;
  const element = lines[line];

  if (!element) {
    return null;
  }
  const rect = element.getBoundingClientRect();
  const chips = builder.layout.chips[line] ?? [];
  const pointerX = x - rect.left;
  const pointerY = y - rect.top;
  const rtl = isRtl(builder);
  const onRow = chips.some((chip) => pointerY >= chip.top && pointerY < chip.bottom);
  const edge = rtl ? Math.max(...chips.map((chip) => chip.right)) : Math.min(...chips.map((chip) => chip.left));

  if (!onRow || (rtl ? pointerX > edge : pointerX < edge)) {
    return { kind: 'into', line, chip: chips.length };
  }

  return {
    kind: 'into',
    line,
    chip: chips.filter(
      (chip) =>
        chip.bottom <= pointerY || (chip.top <= pointerY && (rtl ? chip.middle > pointerX : chip.middle < pointerX))
    ).length,
  };
};

const clearMarks = (builder: Builder): void => {
  builder.root.querySelectorAll<HTMLElement>(selectors.addressFormatDropMark).forEach((element) => {
    delete element.dataset.psState;
  });
};

const mark = (element: Element | undefined, state: string): void => {
  if (element instanceof HTMLElement && element.dataset.psState !== 'dragging') {
    element.dataset.psState = state;
  }
};

const ghostLabel = (builder: Builder, drag: Drag): string => {
  if (drag.kind === 'field') {
    return shownName(drag);
  }
  const token = drag.kind === 'chip' ? builder.lines[drag.line]?.[drag.chip] : undefined;

  return token ? shownName(token) : '';
};

// The place under the pointer, on screen: the line marked, a ghost field or line where the drop lands
const show = (builder: Builder, place: Place | null): void => {
  const key = JSON.stringify(place);
  const drag = builder.drag;

  if (key === builder.shown || !drag) {
    return;
  }
  builder.shown = key;
  builder.root.querySelectorAll(selectors.addressFormatGhost).forEach((ghost) => ghost.remove());
  clearMarks(builder);
  const lines = lineElements(builder);

  if (place?.kind === 'new-line') {
    mark(builder.root.querySelector(selectors.addressFormatNewLine) ?? undefined, 'drop-into');
  } else if (place?.kind === 'between') {
    const ghost = copy(builder, selectors.addressFormatGhostLineTemplate);
    const chips = ghost?.querySelector(selectors.addressFormatGhostChips);

    if (ghost) {
      // The moved line's fields, at full strength and without their hooks (the ghost is inert)
      if (drag.kind === 'line' && chips) {
        chips.append(
          ...[...drag.source.querySelectorAll(selectors.addressFormatChip)].map((chip) => {
            const clone = chip.cloneNode(true);

            if (clone instanceof Element) {
              [clone, ...clone.querySelectorAll(selectors.addressFormatHooked)].forEach((element) =>
                ['data-ps-ref', 'data-ps-action', 'data-ps-target'].forEach((name) => element.removeAttribute(name))
              );
            }

            return clone;
          })
        );
      }
      builder.list.insertBefore(ghost, lines[place.line] ?? null);
    }
  } else if (place?.kind === 'into') {
    const line = lines[place.line];
    const chips = line?.querySelector(selectors.addressFormatChips);
    const ghost = copy(builder, selectors.addressFormatGhostChipTemplate);

    mark(line, 'drop-into');
    if (chips && ghost) {
      ghost.textContent = ghostLabel(builder, drag);
      chips.insertBefore(ghost, chips.querySelectorAll(selectors.addressFormatChip)[place.chip] ?? null);
    }
  }
};

// A drag ended, dropped or not (Escape, outside): nothing of it stays
const finish = (builder: Builder): void => {
  cancelAnimationFrame(builder.frame);
  builder.frame = 0;
  builder.shown = null;
  builder.pointer = null;
  builder.layout = null;
  builder.root.querySelectorAll(selectors.addressFormatGhost).forEach((ghost) => ghost.remove());
  clearMarks(builder);
  if (builder.drag?.source.dataset.psState === 'dragging') {
    delete builder.drag.source.dataset.psState;
  }
  builder.drag = null;
  builder.root.dataset.psState = 'idle';
  lineElements(builder).forEach((line) => {
    line.draggable = false;
  });
};

// The field or line just dropped, lit up a moment (an animation in CSS, none with reduced motion)
const highlight = (element: Element | undefined): void => {
  if (!(element instanceof HTMLElement)) {
    return;
  }
  element.dataset.psState = 'dropped';
  window.setTimeout(() => {
    if (element.dataset.psState === 'dropped') {
      delete element.dataset.psState;
    }
  }, 700);
};

const chipAt = (builder: Builder, line: number, chip: number): Element | undefined =>
  lineElements(builder)[line]?.querySelectorAll(selectors.addressFormatChip)[chip];

const builderOf = (target: EventTarget | null): { builder: Builder; target: Element } | null => {
  const element = target instanceof Element ? target : null;
  const root = element?.closest(selectors.addressFormatBuilder);
  const builder = root ? builders.get(root) : undefined;

  return element && builder ? { builder, target: element } : null;
};

const onClick = (event: MouseEvent): void => {
  const clicked = event.target instanceof Element ? event.target : null;

  // A click anywhere but on a line or on what adds a field lets go of the line chosen
  document.querySelectorAll(selectors.addressFormatBuilder).forEach((root) => {
    const builder = builders.get(root);

    if (
      builder?.selected &&
      !(clicked && root.contains(clicked) && clicked.closest(selectors.addressFormatKeepsLine))
    ) {
      builder.selected = null;
      updateSelection(builder);
    }
  });

  const found = builderOf(event.target);

  if (!found) {
    return;
  }
  const { builder, target } = found;
  const lineElement = target.closest(selectors.addressFormatLine);
  const line = lineElement ? indexIn(lineElement, selectors.addressFormatLine) : -1;
  const action = (selector: string): HTMLElement | null => target.closest<HTMLElement>(selector);

  if (action(selectors.addressFormatRemoveChip)) {
    const chip = indexIn(target.closest(selectors.addressFormatChip), selectors.addressFormatChip);

    const [removed] = builder.lines[line]?.splice(chip, 1) ?? [];
    const left = builder.lines[line]?.length ?? 0;

    render(builder, left > 0 ? { ref: 'chip', line, chip: Math.min(chip, left - 1) } : { ref: 'toggle', line });
    if (removed) {
      announce(format(builder.root.dataset.psDataFieldRemoved, { '%field%': fieldName(removed), '%line%': line + 1 }));
    }
  } else if (action(selectors.addressFormatRemoveLine)) {
    builder.lines.splice(line, 1);
    builder.lines = atLeastOneLine(builder.lines);
    render(builder, { ref: 'grip', line: Math.min(line, builder.lines.length - 1) });
    announce(format(builder.root.dataset.psDataLineRemoved, { '%number%': line + 1 }));
  } else if (lineElement && (action(selectors.addressFormatMoveLine) || !action(selectors.addressFormatLineControl))) {
    // The grip (a click, a tap, Enter or Space, a voice command; a drag fires no click) or the line's background (not
    // a field or a button) chooses the line
    toggleSelection(builder, line);
  } else if (action(selectors.addressFormatAddLine)) {
    builder.lines.push([]);
    render(builder);
  } else if (action(selectors.addressFormatAddField)) {
    const pill = action(selectors.addressFormatAddField);
    const { psDataObject: object = '', psDataField: field = '' } = pill?.dataset ?? {};

    if (pill?.getAttribute('aria-disabled') === 'true') {
      return;
    }
    const token = pickedToken(object, field);

    // Raw template shown: the token goes in the text, at the caret, and the text is read back as when typed
    if (builder.mode === 'raw') {
      const { value, caret } = spaced(
        builder.raw.value,
        builder.raw.selectionStart,
        builder.raw.selectionEnd,
        token.raw
      );

      builder.raw.value = value;
      commitRaw(builder);
      builder.raw.focus();
      builder.raw.setSelectionRange(caret, caret);
      announce(format(builder.root.dataset.psDataFieldAddedRaw, { '%field%': fieldName(token) }));

      return;
    }
    const index = append(builder, token);
    const next = pill && document.activeElement === pill ? afterAdding(builder, pill) : null;

    render(builder);
    if (next) {
      if (next.matches(selectors.addressFormatAddField)) {
        builder.roving = fieldKey(next);
        updateRoving(builder);
      }
      next.focus();
    }
    announce(added(builder, token, index));
  } else if (action(selectors.addressFormatReleaseLine)) {
    // "Add at the end instead": the line chosen is let go; the focus stays in the tray, on its fields
    builder.selected = null;
    updateSelection(builder);
    builder.pills.find((pill) => pill.tabIndex === 0)?.focus();
    announce(builder.root.dataset.psDataLineReleased ?? '');
  } else if (action(selectors.addressFormatInsertMissing)) {
    const button = action(selectors.addressFormatInsertMissing);
    const position = button
      ? [...builder.root.querySelectorAll(selectors.addressFormatInsertMissing)].indexOf(button)
      : -1;
    const token = resolveToken(button?.dataset.psDataField ?? '');
    const index = append(builder, token);

    render(builder);
    // The next missing field keeps the focus in the banner; once none is left, the field just placed
    const next = builder.root.querySelectorAll<HTMLElement>(selectors.addressFormatInsertMissing)[position];

    if (next) {
      next.focus();
    } else {
      focusOn(builder, { ref: 'chip', line: index, chip: (builder.lines[index]?.length ?? 1) - 1 });
    }
    announce(added(builder, token, index));
  } else if (action(selectors.addressFormatInsertAll)) {
    const messages = missingRequired(builder.lines, builder.required).map((required) => {
      const token = resolveToken(required);

      return { token, line: append(builder, token) };
    });
    const last = messages[messages.length - 1];

    render(builder, last ? { ref: 'chip', line: last.line, chip: (builder.lines[last.line]?.length ?? 1) - 1 } : null);
    announce(messages.map(({ token, line: index }) => added(builder, token, index)).join(' '));
  } else if (action(selectors.addressFormatReset)) {
    const { psDataDefaultFormat, psDataSavedFormat, psDataFormatDefaulted, psDataFormatUndone } = builder.root.dataset;
    const toDefault = action(selectors.addressFormatReset)?.dataset.psDataFormat === 'default';

    setFormat(builder, (toDefault ? psDataDefaultFormat : psDataSavedFormat) ?? '');
    showToast({ type: 'info', message: (toDefault ? psDataFormatDefaulted : psDataFormatUndone) ?? '' });
  } else if (action(selectors.addressFormatClear)) {
    // Asked first by the page's confirm dialog (data-ps-confirm), which clicks again once confirmed
    setFormat(builder, '');
    showToast({ type: 'info', message: builder.root.dataset.psDataFormatCleared ?? '' });
  } else if (action(selectors.addressFormatObject)) {
    // An object's tab ends the search
    const input = builder.root.querySelector(selectors.addressFormatSearch);

    if (input instanceof HTMLInputElement && input.value !== '') {
      input.value = '';
      search(builder);
    }
  }
};

const onKeydown = (event: KeyboardEvent): void => {
  const found = builderOf(event.target);

  if (!found) {
    return;
  }
  const { builder, target } = found;

  // Enter in the search would send the form
  if (target.matches(selectors.addressFormatSearch) && event.key === 'Enter') {
    event.preventDefault();

    return;
  }
  // The picker's fields: one tab stop, the arrow keys, Home and End between them
  if (target.matches(selectors.addressFormatAddField) && target instanceof HTMLElement) {
    const fields = shownFields(builder);
    const index = fields.indexOf(target);
    const rtl = isRtl(builder);
    const steps: Record<string, number> = {
      ArrowDown: 1,
      ArrowUp: -1,
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
    };
    const step = steps[event.key];
    let next: HTMLElement | undefined;

    if (step !== undefined) {
      next = fields[index + step];
    } else if (event.key === 'Home') {
      next = fields[0];
    } else if (event.key === 'End') {
      next = fields[fields.length - 1];
    } else {
      return;
    }
    event.preventDefault();
    if (next) {
      builder.roving = fieldKey(next);
      updateRoving(builder);
      next.focus();
    }

    return;
  }
  const line = indexIn(target.closest(selectors.addressFormatLine), selectors.addressFormatLine);

  if (target.matches(selectors.addressFormatMoveLine) && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
    event.preventDefault();
    const to = event.key === 'ArrowUp' ? line - 1 : line + 2;

    if (to < 0 || to > builder.lines.length) {
      return;
    }
    const index = moveLine(builder.lines, line, to);

    render(builder, { ref: 'grip', line: index });
    announce(format(builder.root.dataset.psDataLineMoved, { '%number%': index + 1 }));

    return;
  }
  if (!target.matches(selectors.addressFormatMoveChip)) {
    return;
  }
  const chip = indexIn(target.closest(selectors.addressFormatChip), selectors.addressFormatChip);
  const count = builder.lines[line]?.length ?? 0;
  const keys: Record<string, string> = isRtl(builder)
    ? { ArrowLeft: 'next', ArrowRight: 'previous' }
    : { ArrowLeft: 'previous', ArrowRight: 'next' };
  const step = keys[event.key] ?? { ArrowUp: 'up', ArrowDown: 'down' }[event.key];
  const destinations: Record<string, [number, number | null] | null> = {
    previous: chip > 0 ? [line, chip - 1] : null,
    next: chip < count - 1 ? [line, chip + 2] : null,
    up: line > 0 ? [line - 1, null] : null,
    down: line < builder.lines.length - 1 ? [line + 1, null] : null,
  };
  const destination = step ? destinations[step] : undefined;

  if (destination === undefined) {
    return;
  }
  event.preventDefault();
  if (destination === null) {
    return;
  }
  const [toLine, toChip] = destination;
  const token = builder.lines[line]?.[chip];
  const index = moveChip(builder.lines, line, chip, toLine, toChip);

  render(builder, { ref: 'chip', line: toLine, chip: index });
  moved(builder, token, toLine, index);
};

// The builder being dragged in (one drag at a time)
let active: Builder | null = null;

const onDragStart = (event: DragEvent): void => {
  const found = builderOf(event.target);

  if (!found) {
    return;
  }
  const { builder, target } = found;
  const pill = target.closest<HTMLElement>(selectors.addressFormatAddField);
  const transfer = event.dataTransfer;
  let drag: Drag | null = null;

  if (pill) {
    const { psDataObject: object = '', psDataField: field = '' } = pill.dataset;

    if (pill.getAttribute('aria-disabled') === 'true') {
      event.preventDefault();

      return;
    }
    drag = { kind: 'field', object, field, source: pill };
    transfer?.setData('text/plain', pickedToken(object, field).raw);
  } else if (target instanceof HTMLElement && target.matches(selectors.addressFormatChip)) {
    const line = indexIn(target.closest(selectors.addressFormatLine), selectors.addressFormatLine);

    drag = { kind: 'chip', line, chip: indexIn(target, selectors.addressFormatChip), source: target };
  } else if (target instanceof HTMLElement && target.matches(selectors.addressFormatLine)) {
    drag = { kind: 'line', line: indexIn(target, selectors.addressFormatLine), source: target };
  }
  if (!drag) {
    return;
  }
  if (active) {
    finish(active);
  }
  active = builder;
  builder.drag = drag;
  builder.layout = measure(builder);
  if (drag.kind !== 'field') {
    transfer?.setData('text/plain', drag.source.textContent?.trim() ?? '');
  }
  if (transfer) {
    transfer.effectAllowed = drag.kind === 'field' ? 'copy' : 'move';
  }
  // Next frame, once the browser has taken the drag image: a moved field or line collapses and its ghost takes its slot
  // in the same frame (nothing jumps), then the places are measured again on the ghost. A field from the picker is a
  // copy: it stays as it is
  requestAnimationFrame(() => {
    if (builder.drag !== drag) {
      return;
    }
    builder.root.dataset.psState = `dragging-${drag.kind}`;
    if (drag.kind !== 'field') {
      drag.source.dataset.psState = 'dragging';
      show(
        builder,
        drag.kind === 'chip' ? { kind: 'into', line: drag.line, chip: drag.chip } : { kind: 'between', line: drag.line }
      );
      builder.layout = measure(builder);
    }
  });
};

// Where it can drop, read from the pointer once per frame
const onDragOver = (event: DragEvent): void => {
  const builder = active;
  const drag = builder?.drag;

  if (!builder || !drag) {
    return;
  }
  const target = event.target instanceof Element && builder.root.contains(event.target) ? event.target : null;
  const droppable =
    target !== null &&
    (builder.list.contains(target) ||
      (drag.kind !== 'line' && target.closest(selectors.addressFormatNewLine) !== null));

  if (droppable) {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = drag.kind === 'field' ? 'copy' : 'move';
    }
  }
  builder.pointer = { x: event.clientX, y: event.clientY, target: droppable ? target : null };
  if (!builder.frame) {
    builder.frame = requestAnimationFrame(() => {
      const pointer = builder.pointer;

      builder.frame = 0;
      if (builder.drag && pointer) {
        show(builder, pointer.target ? placeAt(builder, builder.drag, pointer.x, pointer.y, pointer.target) : null);
      }
    });
  }
};

const drop = (builder: Builder, drag: Drag, place: Place): void => {
  if (drag.kind === 'field') {
    const token = pickedToken(drag.object, drag.field);

    if (placedFieldKeys(builder.lines).has(`${drag.object}:${drag.field}`) || place.kind === 'between') {
      return;
    }
    if (place.kind === 'new-line') {
      builder.lines.push([token]);
    } else {
      builder.lines[place.line]?.splice(place.chip, 0, token);
    }
    const line = place.kind === 'new-line' ? builder.lines.length - 1 : place.line;

    render(builder);
    highlight(chipAt(builder, line, place.kind === 'new-line' ? 0 : place.chip));
    announce(added(builder, token, line));
  } else if (drag.kind === 'chip') {
    const token = builder.lines[drag.line]?.[drag.chip];

    if (!token || place.kind === 'between') {
      return;
    }
    let line = place.kind === 'new-line' ? builder.lines.length : place.line;
    let index = 0;

    if (place.kind === 'new-line') {
      builder.lines[drag.line]?.splice(drag.chip, 1);
      builder.lines.push([token]);
      line = builder.lines.length - 1;
    } else {
      index = moveChip(builder.lines, drag.line, drag.chip, place.line, place.chip);
    }
    render(builder);
    highlight(chipAt(builder, line, index));
    moved(builder, token, line, index);
  } else if (place.kind === 'between') {
    const index = moveLine(builder.lines, drag.line, place.line);

    render(builder);
    highlight(lineElements(builder)[index]);
    if (index !== drag.line) {
      announce(format(builder.root.dataset.psDataLineMoved, { '%number%': index + 1 }));
    }
  }
};

const onDrop = (event: DragEvent): void => {
  const builder = active;
  const drag = builder?.drag;
  const target = event.target instanceof Element ? event.target : null;

  if (!builder || !drag || !target || !builder.root.contains(target)) {
    return;
  }
  const place = placeAt(builder, drag, event.clientX, event.clientY, target);

  if (!place) {
    return;
  }
  event.preventDefault();
  finish(builder);
  active = null;
  drop(builder, drag, place);
};

// Dropped, cancelled (Escape) or dropped outside: everything the drag showed goes
const onDragEnd = (): void => {
  if (active) {
    finish(active);
    active = null;
  }
};

let listening = false;

const listen = (): void => {
  if (listening) {
    return;
  }
  listening = true;

  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onKeydown);
  document.addEventListener('input', (event) => {
    const found = builderOf(event.target);

    if (found?.target.matches(selectors.addressFormatSearch)) {
      search(found.builder);
    }
    if (!found || found.target !== found.builder.raw) {
      return;
    }
    const { builder } = found;

    // A field dropped from the tray lands where the browser put it (selected): spaced from its neighbours
    if (event instanceof InputEvent && event.inputType === 'insertFromDrop') {
      const { value, caret } = spaced(
        builder.raw.value,
        builder.raw.selectionStart,
        builder.raw.selectionEnd,
        builder.raw.value.slice(builder.raw.selectionStart, builder.raw.selectionEnd)
      );

      builder.raw.value = value;
      builder.raw.setSelectionRange(caret, caret);
    }
    // Typed: the tray's fields, its counters and the hidden field follow the text, once per frame
    if (!builder.typing) {
      builder.typing = requestAnimationFrame(() => {
        builder.typing = 0;
        commitRaw(builder);
      });
    }
  });
  // The field focused keeps the picker's tab stop
  document.addEventListener('focusin', (event) => {
    const found = builderOf(event.target);

    if (found?.target instanceof HTMLElement && found.target.matches(selectors.addressFormatAddField)) {
      found.builder.roving = fieldKey(found.target);
      updateRoving(found.builder);
    }
  });
  document.addEventListener('focusout', (event) => {
    const found = builderOf(event.target);

    if (found && found.target === found.builder.raw) {
      commitRaw(found.builder);
    }
  });
  // Bootstrap's tabs: the raw template shows the format; back to the visual editor, it is read
  document.addEventListener('shown.bs.tab', (event) => {
    const found = builderOf(event.target);

    if (found?.target.matches(selectors.addressFormatObject)) {
      updatePlacedLists(found.builder);
      updateRoving(found.builder);

      return;
    }
    if (!found?.target.matches(selectors.addressFormatMode)) {
      return;
    }
    const raw = found.target instanceof HTMLElement && found.target.dataset.psDataMode === 'raw';

    // The tray stays in both modes: with the raw template, its fields go into the text
    found.builder.mode = raw ? 'raw' : 'visual';
    if (raw) {
      found.builder.raw.value = serializeLines(found.builder.lines);
    } else {
      commitRaw(found.builder);
    }
    updateSelection(found.builder);
  });
  // The raw template being typed is sent as it is
  document.addEventListener(
    'submit',
    (event) => {
      if (event.target instanceof HTMLFormElement) {
        event.target.querySelectorAll(selectors.addressFormatBuilder).forEach((root) => {
          const builder = builders.get(root);
          const rawTab = root.querySelector(selectors.addressFormatRawMode);

          if (builder && rawTab?.getAttribute('aria-selected') === 'true') {
            commitRaw(builder);
          }
        });
      }
    },
    true
  );
  // Raw template shown: pressing a field of the tray leaves the focus in the text, so the click inserts it at the caret
  document.addEventListener('mousedown', (event) => {
    const found = builderOf(event.target);

    if (found?.builder.mode === 'raw' && found.target.closest(selectors.addressFormatAddField)) {
      event.preventDefault();
    }
  });
  // A line is dragged by its grip only
  document.addEventListener('pointerdown', (event) => {
    const grip = event.target instanceof Element ? event.target.closest(selectors.addressFormatMoveLine) : null;
    const line = grip?.closest(selectors.addressFormatLine);

    if (line instanceof HTMLElement) {
      line.draggable = true;
    }
  });
  document.addEventListener('dragstart', onDragStart);
  document.addEventListener('dragover', onDragOver);
  document.addEventListener('drop', onDrop);
  document.addEventListener('dragend', onDragEnd);
};

const parseJson = (text: string | undefined): unknown => {
  try {
    return JSON.parse(text ?? '');
  } catch {
    return null;
  }
};

const isSampleData = (value: unknown): value is SampleData =>
  value !== null &&
  typeof value === 'object' &&
  Object.values(value).every(
    (fields: unknown) =>
      fields !== null && typeof fields === 'object' && Object.values(fields).every((text) => typeof text === 'string')
  );

const setUp = (root: HTMLElement): void => {
  const input = root.querySelector(selectors.addressFormatInput);
  const raw = root.querySelector(selectors.addressFormatRaw);
  const list = root.querySelector(selectors.addressFormatLines);

  if (
    builders.has(root) ||
    !(input instanceof HTMLInputElement) ||
    !(raw instanceof HTMLTextAreaElement) ||
    !(list instanceof HTMLElement)
  ) {
    return;
  }
  const required = parseJson(root.dataset.psDataRequiredFields);
  const sample = parseJson(root.dataset.psDataSampleData);
  const builder: Builder = {
    root,
    input,
    raw,
    list,
    lines: atLeastOneLine(parseFormat(input.value)),
    selected: null,
    drag: null,
    layout: null,
    shown: null,
    pointer: null,
    frame: 0,
    roving: null,
    pills: [...root.querySelectorAll<HTMLElement>(selectors.addressFormatAddField)],
    // The tab the page opened on (the component's mode prop)
    mode:
      root.querySelector(selectors.addressFormatRawMode)?.getAttribute('aria-selected') === 'true' ? 'raw' : 'visual',
    typing: 0,
    searching: 0,
    required: Array.isArray(required) ? required.filter((field): field is string => typeof field === 'string') : [],
    sample: isSampleData(sample) ? sample : {},
    missing: null,
  };

  builders.set(root, builder);
  render(builder);
};

// The builders in scope, once each (the Storybook preview calls it again after each story)
export default function initAddressFormatBuilders(scope: ParentNode = document): void {
  listen();
  scope.querySelectorAll<HTMLElement>(selectors.addressFormatBuilder).forEach(setUp);
}
