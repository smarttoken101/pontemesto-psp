import { formatISO } from 'date-fns';

export function isoNow(): string {
  return formatISO(new Date());
}

export function maskValue(value: string, visible = 4): string {
  if (!value) {
    return '';
  }
  const tail = value.slice(-visible);
  return `${'*'.repeat(Math.max(0, value.length - visible))}${tail}`;
}

