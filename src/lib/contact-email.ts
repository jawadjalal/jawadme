export function isGmail(email: string) {
  return /@gmail\.com\.?$/i.test(email.trim());
}
