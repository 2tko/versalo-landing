export type FieldName = 'name' | 'email';
export type FieldErrors = Partial<Record<FieldName, string>>;

// Pragmatic check: one "@", no spaces, a dot in the domain, no empty labels.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

export function validateName(value: string): string | undefined {
  return value.trim() === '' ? 'Please enter your name.' : undefined;
}

export function validateEmail(value: string): string | undefined {
  const email = value.trim();
  if (email === '') return 'Please enter your email address.';
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return 'Please enter a valid email address, like name@store.com.';
  return undefined;
}

export function validateSignup(values: Record<FieldName, string>): FieldErrors {
  const errors: FieldErrors = {};
  const nameError = validateName(values.name);
  const emailError = validateEmail(values.email);
  if (nameError) errors.name = nameError;
  if (emailError) errors.email = emailError;
  return errors;
}
