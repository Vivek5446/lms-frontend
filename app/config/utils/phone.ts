export function normalizePhoneNumber(value: unknown): string {
  const phone = String(value ?? "").trim();
  if (!/^\+?[\d\s().-]*$/.test(phone)) return phone;

  const digits = phone.replace(/\D/g, "");
  if (/^0\d{10}$/.test(digits)) return digits.slice(1);
  if (/^91\d{10}$/.test(digits)) return digits.slice(2);
  return digits;
}

export function isValidPhoneNumber(value: unknown): boolean {
  return /^[6-9]\d{9}$/.test(normalizePhoneNumber(value));
}
