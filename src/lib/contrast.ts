import { useEffect, useState } from 'react';

/** Parse #rgb / #rrggbb into 0–255 channels. */
export function hexToRgb(hex: string): [number, number, number] | null {
  const m = hex.trim().replace('#', '');
  const full = m.length === 3 ? m.split('').map((c) => c + c).join('') : m;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

/** WCAG 2.x relative luminance. */
export function relativeLuminance(hex: string) {
  const rgb = hexToRgb(hex);
  if (!rgb) return NaN;
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string) {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export const wcagThreshold = { normal: 4.5, large: 3, ui: 3 } as const;

/** Read a CSS custom property from :root; returns '' if it is not defined. */
export function readCssVar(name: string) {
  if (typeof window === 'undefined') return '';
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** Resolve either a raw hex or a `--token` to its live value. */
export function resolveColour(value: string, fallback?: string) {
  if (!value.startsWith('--')) return value;
  return readCssVar(value) || fallback || '';
}

/** Live values for a list of CSS variables, read after mount. */
export function useCssVars(names: string[]) {
  const [values, setValues] = useState<Record<string, string>>({});
  const key = names.join('|');
  useEffect(() => {
    const next: Record<string, string> = {};
    names.forEach((n) => { next[n] = readCssVar(n); });
    setValues(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return values;
}
