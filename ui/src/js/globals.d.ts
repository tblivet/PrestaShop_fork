/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import type * as Bootstrap from 'bootstrap';

declare global {
  // A jQuery plugin ($(…).modal()), with the Constructor and noConflict Bootstrap adds to it
  type JQueryPlugin = ((...args: never[]) => unknown) & { Constructor?: unknown; noConflict?: () => unknown };

  // The part of TinyMCE 4 the kit uses (rich-text.ts)
  type TinyMceConfig = Record<string, unknown>;
  interface TinyMceEditor {
    getContent: () => string;
    getBody: () => HTMLElement;
    getContainer: () => HTMLElement;
    focus: () => void;
    on: (events: string, listener: () => void) => void;
  }

  interface Window {
    // The employee's language (head_tag.html.twig)
    iso_user?: string;
    tinymce?: { init: (config: TinyMceConfig) => void };
    tinyMCEPreInit?: { base: string; suffix: string };
    // A module's own TinyMCE settings
    defaultTinyMceConfig?: TinyMceConfig;
    // The back office's shared components, when a page loads them
    prestashop?: { component?: { EventEmitter?: { emit: (event: string, data: unknown) => void } } };
    // The kit's Bootstrap, shared with the back-office bundles (main.ts)
    bootstrap: typeof Bootstrap;
    // The back office's jQuery, when a page loads it (compat/jquery-plugins.ts)
    jQuery?: { fn: Record<string, JQueryPlugin | undefined> };
  }
}

export {};
