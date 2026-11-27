export const isHex = (color: string) => /^#[0-9a-f]{6}$/i.test(color);

/**
 * Text color for an accent fill: Paseo uses the page color (`onPage`), which on a light theme's bright accent can sit near 3:1, so the
 * theme's text color or white is taken when it reads better. Dark themes keep the page color.
 */
export const onAccent = (accent: string, onPage: string, text: string) =>
  [text, "#ffffff"].reduce((best, c) => (contrast(c, accent) > contrast(best, accent) ? c : best), onPage);

/** WCAG contrast ratio between two #rrggbb colors. */
export function contrast(a: string, b: string) {
  const lum = (h: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}
