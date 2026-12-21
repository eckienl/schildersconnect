import 'server-only';

/**
 * TIJDELIJK, alleen voor de testfase: inloggen zonder wachtwoord voor één adres.
 * Gaat vanzelf uit zodra er een live Mollie-sleutel staat. Voor de livegang dit bestand
 * en het gebruik in app/auth/actions.ts verwijderen.
 */
export const QUICK_LOGIN_EMAIL = 'brian.vaneck@hotmail.nl';

export function quickLoginOn() {
  return !(process.env.MOLLIE_API_KEY ?? '').startsWith('live_');
}
