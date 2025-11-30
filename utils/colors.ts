/**
 * Converts a Hex color to HSL
 */
function hexToHSL(hex: string): { h: number; s: number; l: number } {
  let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { h: 0, s: 0, l: 0 }; // fallback

  let r = parseInt(result[1], 16);
  let g = parseInt(result[2], 16);
  let b = parseInt(result[3], 16);

  r /= 255;
  g /= 255;
  b /= 255;

  let max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s = 0,
    l = (max + min) / 2;

  if (max !== min) {
    let d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

/**
 * Converts HSL back to Hex
 */
function hslToHex(h: number, s: number, l: number): string {
  l /= 100;
  const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/**
 * Generates a color based on the level depth and base color.
 * It lightens and slightly shifts the hue to create a "fade out" effect.
 */
export const generateLevelColor = (baseColorHex: string, level: number): string => {
  if (level === 0) return baseColorHex;

  const { h, s, l } = hexToHSL(baseColorHex);

  // Logic:
  // Lightness increases with level (max 96%)
  // Saturation decreases slightly
  // Hue shifts slightly to make it dynamic (optional, keeping it subtle)

  const newL = Math.min(96, l + (level * 6)); // Lighten by 6% per level
  const newS = Math.max(20, s - (level * 2)); // Desaturate slightly

  return hslToHex(h, newS, newL);
};

export const getTextColorForBackground = (bgColorHex: string): string => {
    const { l } = hexToHSL(bgColorHex);
    return l > 60 ? '#1e293b' : '#f8fafc'; // Slate-800 or Slate-50
}