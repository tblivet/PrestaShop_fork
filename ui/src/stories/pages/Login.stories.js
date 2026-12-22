/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Page example: the sign-in page (Login/Ui/login.html.twig, in Layout/Ui/login_layout.html.twig).
import loginTemplate from '../../../../src/PrestaShopBundle/Resources/views/Admin/Login/Ui/login.html.twig?raw';
import announcer from '../announcer';
import button from '../button';
import flashMessages from '../flash-messages';
import iconButton from '../icon-button';
import { clusterClasses, stackClasses } from '../layouts/layout-classes';
import link from '../link';
import passwordField from '../password-field';
import { markup } from '../twig-snippet';

const stack = (props, ...content) => `<div class="${stackClasses(props)}${props.class ? ` ${props.class}` : ''}">${content.join('')}</div>`;
const cluster = (props, ...content) => `<div class="${clusterClasses(props)}${props.class ? ` ${props.class}` : ''}">${content.join('')}</div>`;

// What the kit form theme renders on this page: the label, the field, then the slot the browser's check fills
const field = ({
  id, name = id, type, label, required, invalid = null, placeholder, autocomplete, describedBy = [], attributes = '', class: extraClass = '',
}) => {
  const input = `<input type="${type}" id="${id}" name="${name}" required="required" class="${extraClass}form-control" data-required-message="${required}"${invalid ? ` data-invalid-message="${invalid}"` : ''} placeholder="${placeholder}" autocomplete="${autocomplete}" aria-describedby="${[...describedBy, `${id}_client_error`].join(' ')}"${attributes}>`;

  return `<div class="ps-login__form-group">
    <label for="${id}" class="form-label required">${label}</label>
    ${type === 'password' ? passwordField({ inputId: id, label }, markup(input)).html : input}
    <div class="invalid-feedback" id="${id}_client_error" role="status" data-ps-target="client-error" data-ps-data-required="${required}" data-ps-data-invalid="${invalid ?? 'Invalid email address.'}"></div>
  </div>`;
};

const EMAIL = {
  type: 'email', label: 'Email address', required: 'Enter your email address.', invalid: 'Enter a valid email address, like name@example.com.', placeholder: 'name@example.com', autocomplete: 'email',
};

const form = ({ attributes, hidden }, ...content) => `<form method="post" ${attributes} class="ps-login__form${hidden ? ' d-none' : ''}" data-ps-action="submit-once validate" novalidate="novalidate">${stack({ gap: 'lg' }, ...content)}</form>`;

const title = (text) => `<h1 class="ps-login__title" data-ps-ref="panel-title">${text}</h1>`;

const signInForm = ({ hidden, messages }) => form(
  { attributes: 'action="/login" id="login_form" data-ps-ref="login-form"', hidden },
  stack({}, title('Sign in to your back office'), hidden ? '' : messages),
  stack(
    {},
    field({ ...EMAIL, id: 'email' }),
    field({
      id: 'passwd', type: 'password', label: 'Password', required: 'Enter your password.', placeholder: 'Password', autocomplete: 'current-password',
    }),
    '<div class="ps-login__form-group"><div class="form-check"><input type="checkbox" id="stay_logged_in" name="stay_logged_in" class="form-check-input" value="1"><label class="form-check-label" for="stay_logged_in">Stay signed in</label></div></div>',
    button({ label: 'Sign in', type: 'submit', id: 'submit_login', name: 'submit_login' }).html,
    `<div class="ps-login__form-group text-end">${button({
      label: 'Forgot your password?', variant: 'link', id: 'forgot-password-link', class: 'link-secondary small p-0', 'aria-controls': 'forgot_password_form', 'data-ps-action': 'show-forgot-password',
    }).html}</div>`,
  ),
);

const RESET = 'request_password_reset';

const forgotPasswordForm = ({ hidden, messages }) => form(
  { attributes: `name="${RESET}" action="/request-password-reset" id="forgot_password_form" data-ps-ref="forgot-password-form"`, hidden },
  stack(
    {},
    title('Forgot your password?'),
    hidden ? '' : messages,
    `<p class="ps-login__intro small text-body-secondary text-center" id="${RESET}_email_forgot_intro">Enter your email address and we'll send you a link to reset your password.</p>`,
  ),
  stack(
    {},
    field({
      ...EMAIL, id: `${RESET}_email_forgot`, name: `${RESET}[email_forgot]`, class: 'email-input ', describedBy: [`${RESET}_email_forgot_intro`], attributes: ' data-ps-ref="forgot-password-email"',
    }),
    cluster(
      { justify: 'end', stackBelow: 'sm' },
      button({
        label: 'Cancel', variant: 'secondary', id: `${RESET}_buttons_cancel`, name: `${RESET}[buttons][cancel]`, 'data-ps-action': 'cancel-forgot-password',
      }).html,
      button({ label: 'Send reset link', type: 'submit', id: `${RESET}_buttons_submit_login`, name: `${RESET}[buttons][submit_login]` }).html,
    ),
  ),
);

const social = (network, icon, href) => iconButton({
  icon, label: `PrestaShop on ${network}`, variant: 'link', size: 'sm', href, target: '_blank', rel: 'noopener noreferrer', class: 'link-secondary',
}).html;

// login_layout.html.twig, shared by the sign-in, password reset and required actions pages
const loginLayout = (...content) => `<main class="ps-page ps-page--bg-subtle ps-page--login ps-login">
  ${link({ label: 'Back to PrestaShop', href: '/', back: true, class: 'small ps-login__back' }).html}
  ${stack(
    { gap: 'xl', class: 'ps-login__container' },
    `<div class="card ps-login__card">${stack(
      { class: 'card-body ps-login__card-body' },
      '<div class="ps-login__logo-big text-center"><img class="img-fluid" src="/prestashop.svg" alt="PrestaShop" width="185" height="20"></div>',
      ...content,
    )}</div>`,
    stack(
      { gap: 'lg', class: 'ps-login__footer' },
      `<div class="ps-login__copyright small text-center">${link({
        label: '© PrestaShop™ 2007-2026 - All rights reserved', href: 'https://www.prestashop-project.org', external: true, class: 'link-secondary ps-login__copyright-link',
      }).html}</div>`,
      cluster(
        { gap: 'xs', justify: 'center', class: 'ps-login__social' },
        social('X', 'brand:twitter-x', 'https://x.com/PrestaShop'),
        social('Facebook', 'brand:facebook', 'https://www.facebook.com/prestashop'),
        social('GitHub', 'brand:github', 'https://github.com/PrestaShop/PrestaShop'),
      ),
    ),
  )}
</main>`;

// "Show code" is the page's own template, and LoginStoryTest compares the story with what that template renders
const loginPage = ({ forgotPassword = false, flashes = {} } = {}) => {
  const messages = flashMessages({ flashes }).html;
  const html = loginLayout(
    signInForm({ hidden: forgotPassword, messages }),
    forgotPasswordForm({ hidden: !forgotPassword, messages }),
  );

  return {
    render: () => html,
    parameters: {
      layout: 'fullscreen',
      docs: { story: { inline: false, height: '44rem' } },
      // Without the license comment
      twig: () => loginTemplate.replace(/^\{#[\s\S]*?#\}\s*/, ''),
      twigParity: () => ({
        template: '@PrestaShop/Admin/Login/Ui/login.html.twig',
        context: { showRequestPasswordResetForm: forgotPassword },
        // The page's live region comes from the layout; in Storybook, from the preview
        html: html + announcer().html,
        session: { flashes },
      }),
    },
  };
};

export default {
  title: 'Pages/Login',
  parameters: {
    docs: {
      description: {
        component: [
          'The sign-in page, outside the back office\'s frame: `Login/Ui/login.html.twig`, in the layout it shares with the password reset and required actions pages (`Layout/Ui/login_layout.html.twig`).',
          '**The layout** gives the link back to the shop, the card with the logo, the copyright and the social links, and prints what modules add to the page (`displayAdminLogin`). A page fills two blocks: `login_title` (the document title) and `login_content`.',
          '**Two forms** share the card, sign in and forgot password, one shown at a time. "Forgot your password?" is a button, since it changes the card in place. The page\'s script does it (`login_form_ui` in new-theme): it does nothing here.',
          '**The fields** are placed one by one with `form_label()`, `form_widget()` and `form_errors()`: in this narrow card they do not use the rows of the back office\'s forms (see Pages/Form for those).',
          '**Messages** (wrong password, link sent, failure) go under the title of the form shown, with `<twig:ui:FlashMessages/>`. A wrong email and a wrong password give the same message, so nobody can find out which emails have an account.',
        ].join('\n\n'),
      },
    },
  },
};

export const Default = loginPage();

export const WithError = loginPage({ flashes: { error: ['The email address or password is incorrect.'] } });

export const ForgotPassword = loginPage({ forgotPassword: true });
