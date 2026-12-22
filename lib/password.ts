/** Password rules shared by the forms (live feedback) and the server actions (the real check). */
export const PASSWORD_RULES = [
  { id: 'len', label: 'Minimaal 8 tekens', test: (p: string) => p.length >= 8 },
  { id: 'letter', label: 'Een letter', test: (p: string) => /[A-Za-zÀ-ÿ]/.test(p) },
  { id: 'digit', label: 'Een cijfer', test: (p: string) => /\d/.test(p) },
  { id: 'sign', label: 'Een teken, zoals ! ? # of @', test: (p: string) => /[^A-Za-zÀ-ÿ0-9\s]/.test(p) },
] as const;

/** null when fine, else the message to show. */
export function passwordProblem(p: string): string | null {
  const missing = PASSWORD_RULES.filter((r) => !r.test(p));
  if (!missing.length) return null;
  return `Kies een sterker wachtwoord: minimaal 8 tekens, met een letter, een cijfer en een teken (zoals ! ? # of @).`;
}

/** 0 = empty, 1 = zwak, 2 = redelijk, 3 = sterk, 4 = heel sterk */
export function passwordScore(p: string): number {
  if (!p) return 0;
  const met = PASSWORD_RULES.filter((r) => r.test(p)).length;
  if (met < 4) return met <= 2 ? 1 : 2;
  const variety = Number(/[a-z]/.test(p) && /[A-Z]/.test(p));
  return p.length >= 12 || variety ? (p.length >= 12 && variety ? 4 : 3) : 3;
}
