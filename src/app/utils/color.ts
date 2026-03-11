/** Default primary RGB (theme.css light primary fallback). */
const DEFAULT_PRIMARY_RGB: [number, number, number] = [3, 2, 19];

/**
 * Converts a CSS color value to RGB tuple for jsPDF.
 * Supports hex (#xxx, #xxxxxx) and rgb(r,g,b). Otherwise returns default primary.
 */
export function parseColorToRgb(cssValue: string): [number, number, number] {
  const trimmed = (cssValue || '').trim();
  if (!trimmed) return DEFAULT_PRIMARY_RGB;

  // Hex: #RGB or #RRGGBB (and #RRGGBBAA we ignore alpha)
  const hexMatch = trimmed.match(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return [r, g, b];
  }

  // rgb(r, g, b) or rgba(r, g, b, a)
  const rgbMatch = trimmed.match(/^rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (rgbMatch) {
    return [
      Math.min(255, parseInt(rgbMatch[1], 10)),
      Math.min(255, parseInt(rgbMatch[2], 10)),
      Math.min(255, parseInt(rgbMatch[3], 10)),
    ];
  }

  return DEFAULT_PRIMARY_RGB;
}
