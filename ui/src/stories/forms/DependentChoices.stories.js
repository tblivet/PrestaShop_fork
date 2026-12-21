/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// A form row whose select lists the choices of another field's value: ui/src/js/components/dependent-choices.ts. Not a
// Twig component: a page puts the hooks on the row with form_row(…, {row_attr: {…}}), which the kit theme passes to
// <twig:ui:FormRow>
import formRow from '../form-row';

// The states the tax rule page loads (admin_tax_rules_states_for_country), answered here after a short wait so the
// row's busy state shows
const STATES = {
  21: [{ id_state: '4', name: 'Alabama' }, { id_state: '5', name: 'Alaska' }, { id_state: '6', name: 'Arizona' }],
  4: [{ id_state: '89', name: 'Alberta' }, { id_state: '90', name: 'British Columbia' }],
};
const fakeStates = () => {
  if (window.fetch.isStatesFake) {
    return;
  }
  const realFetch = window.fetch.bind(window);
  const fake = (input, init) => {
    const match = String(input).match(/\/story\/states\/(\d+)$/);

    if (!match) {
      return realFetch(input, init);
    }

    // Mexico's states fail to load, as a lost connection or an expired session would
    return new Promise((resolve) => {
      setTimeout(() => resolve(match[1] === '145'
        ? new Response('', { status: 500 })
        : new Response(JSON.stringify(STATES[match[1]] ?? []), { headers: { 'Content-Type': 'application/json' } })), 500);
    });
  };
  fake.isStatesFake = true;
  window.fetch = fake;
};

const select = (id, options, selected = '') => `<select id="${id}" name="form[${id}]" class="form-select">${options
  .map(([value, label]) => `<option value="${value}"${value === selected ? ' selected' : ''}>${label}</option>`).join('')}</select>`;

const COUNTRIES = [['0', 'All countries'], ['8', 'France'], ['21', 'United States'], ['4', 'Canada'], ['145', 'Mexico']];

const form = (country) => {
  fakeStates();
  const states = STATES[country] ?? [];

  return `<form class="ps-stack" onsubmit="return false">${[
    formRow({ label: 'Country', inputId: 'country', content: select('country', COUNTRIES, country) }).html,
    formRow({
      label: 'State',
      inputId: 'state',
      content: select('state', [['', 'All'], ...states.map((state) => [state.id_state, state.name])]),
      'data-ps-ref': 'dependent-choices',
      'data-ps-data-controlled-by': 'country',
      'data-ps-data-url': '/story/states/{value}',
      'data-ps-data-value-key': 'id_state',
      'data-ps-data-label-key': 'name',
      'data-ps-data-loaded-for': country,
      'data-ps-data-error-message': 'The states could not be loaded. Choose the country again.',
      ...(states.length ? {} : { hidden: 'hidden' }),
    }).html,
  ].join('')}</form>`;
};

export default {
  title: 'Forms/DependentChoices',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: on the row of the select whose choices depend on another field, `{{ form_row(form.state, {row_attr: {\'data-ps-ref\': \'dependent-choices\', \'data-ps-data-controlled-by\': form.country.vars.id, \'data-ps-data-url\': statesUrl, \'data-ps-data-value-key\': \'id_state\', \'data-ps-data-label-key\': \'name\', \'data-ps-data-loaded-for\': form.country.vars.value}|merge(form.state.vars.choices is empty ? {hidden: \'hidden\'} : {})}) }}`. The server renders the choices of the value the page opens with, and the row `hidden` when there are none, so it does not show then disappear.',
          '**Hooks**: `data-ps-ref="dependent-choices"` on the row; `data-ps-data-controlled-by`: the id of the field it follows; `data-ps-data-url`: the URL of the choices as a JSON list, with `{value}` for that field\'s value; `data-ps-data-value-key` and `data-ps-data-label-key`: the keys of each item (default `value` and `label`); `data-ps-data-loaded-for`: the value the choices were rendered for; `data-ps-data-error-message`: what to say when they cannot be loaded.',
          '**Behaviour** (`dependent-choices.ts`): when the field changes, the choices load again: meanwhile the select keeps only its empty first option (its placeholder) and is disabled, the row `aria-busy`; then the row is hidden while there are no choices, its select still posting the empty value. A failed load keeps the row shown, the select invalid with the error message under it, read at once. A newer change wins over a load still running. Back from the history with another value restored, the choices load again.',
          '**Do**: a country and its states, any list narrowed by another field. **Don\'t**: use it to show or disable a row from a switch (FieldDependency does that), or chain a dependent row on another dependent row.',
        ].join('\n\n'),
      },
    },
  },
};

export const WithChoices = {
  render: () => form('21'),
  parameters: { docs: { description: { story: 'United States: its states are listed. Choose Canada: the list loads again; France: the State row is hidden; Mexico: the load fails and says so under the field.' } } },
};

export const WithoutChoices = {
  render: () => form('0'),
  parameters: { docs: { description: { story: 'All countries: no state, the row is rendered hidden. Choose United States: the State row shows with its states.' } } },
};
