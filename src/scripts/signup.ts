import { validateSignup, type FieldErrors, type FieldName } from './validation';

const FIELDS: readonly FieldName[] = ['name', 'email'];

function initSignupForm(form: HTMLFormElement): void {
  const success = document.getElementById('signup-success');
  const submitButton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (!success || !submitButton) return;

  let hasSubmitted = false;

  const input = (field: FieldName): HTMLInputElement => {
    const el = form.elements.namedItem(field);
    if (!(el instanceof HTMLInputElement)) throw new Error(`Missing input: ${field}`);
    return el;
  };

  const showError = (field: FieldName, message: string | undefined): void => {
    const el = input(field);
    const errorEl = document.getElementById(`${field}-error`);
    if (!errorEl) return;
    errorEl.textContent = message ?? '';
    errorEl.hidden = !message;
    if (message) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
  };

  const showErrors = (errors: FieldErrors): void => {
    FIELDS.forEach((field) => showError(field, errors[field]));
  };

  // Clear a field's error as soon as the user fixes it.
  FIELDS.forEach((field) => {
    input(field).addEventListener('input', () => {
      if (input(field).getAttribute('aria-invalid') !== 'true') return;
      const errors = validateSignup({ name: input('name').value, email: input('email').value });
      showError(field, errors[field]);
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (hasSubmitted) return; // guards against double clicks / repeated Enter presses

    const errors = validateSignup({ name: input('name').value, email: input('email').value });
    showErrors(errors);

    const firstInvalid = FIELDS.find((field) => errors[field]);
    if (firstInvalid) {
      input(firstInvalid).focus();
      return;
    }

    hasSubmitted = true;
    submitButton.disabled = true;

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({event: "generate_lead", plan: "starter"});

    form.hidden = true;
    success.hidden = false;
    success.focus();
  });
}

const form = document.getElementById('signup-form');
if (form instanceof HTMLFormElement) initSignupForm(form);
