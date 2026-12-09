const COUNTRY_HINT = /^(bangladesh|india|pakistan|united kingdom|uk|usa|united states)$/i;
const PLUS_CODE = /^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{0,3}$/i;

export function areaFromAddress(address: string | undefined | null): string {
  if (!address) return '';
  const parts = address
    .split(',')
    .map((p) => p.trim())
    .filter((p) => p && !PLUS_CODE.test(p));
  if (parts.length && COUNTRY_HINT.test(parts[parts.length - 1])) parts.pop();
  const last = parts[parts.length - 1] ?? '';
  return last
    .replace(/[-\s]*\b\d{3,}\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
