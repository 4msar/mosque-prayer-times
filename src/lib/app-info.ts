export const APP_VERSION = '1.0.0';

export const CONTACT_EMAIL = 'contact@mpt.life';

export function buildMailto(subject: string, body: string): string {
  const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return `mailto:${CONTACT_EMAIL}?${query}`;
}
