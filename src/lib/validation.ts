/** Accepts 10-digit Indian mobiles, optionally prefixed with +91 / 91 / 0. */
export function phoneError(value: string) {
  const digits = value.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  if (!digits) return 'Please enter your phone number so we can confirm on WhatsApp.';
  if (digits.length !== 10) return 'Enter a 10-digit mobile number, e.g. 98765 43210.';
  return undefined;
}
