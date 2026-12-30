export function isGmail(email: string) {
  return /@gmail\.com\.?$/i.test(email.trim());
}

export function validateContactEmail(input: HTMLInputElement | null) {
  input?.setCustomValidity(isGmail(input.value) ? "Please use an address other than @gmail.com." : "");
}
