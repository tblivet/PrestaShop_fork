/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:Form> renders (form.html.twig) around a form fixture's fields, and its Twig call: for the settings
// card and the page examples
// trackChanges: what the leave dialog says, and the status its action bar shows while a change is not saved
const LEAVE = ' data-ps-data-leave-title="Leave this page?" data-ps-data-leave-message="Your changes are not saved. They will be lost if you leave." data-ps-data-leave-label="Leave page"';
const statusTemplate = '<template data-ps-ref="form-changes-template"><p class="ps-form-changes" data-ps-ref="form-changes-status" hidden>Unsaved changes</p></template>';

/**
 * @param {object} props fixture (a form fixture of ui/src/stories/fixtures), id, trackChanges as in Twig; route the
 *   route it is sent to and action its URL (none: the page itself)
 * @param {{html: string, twig: string}} content what is in the form
 */
export default function uiForm({ fixture, id, route = null, action = null, trackChanges = true }, content) {
  return {
    html: `<form name="${fixture.name}" method="post"${action ? ` action="${action}"` : ''} id="${id}" data-ps-action="submit-once${trackChanges ? ' track-changes' : ''} validate"${trackChanges ? LEAVE : ''} novalidate="novalidate">${trackChanges ? statusTemplate : ''}${content.html}</form>`,
    twig: `<twig:ui:Form :form="${fixture.variable}"${route ? ` route="${route}"` : ''} id="${id}"${trackChanges ? '' : ' :trackChanges="false"'}>\n  ${content.twig.replace(/\n/g, '\n  ')}\n</twig:ui:Form>`,
  };
}
