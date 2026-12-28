import { site } from './site';

/** The page colour, for the browser's own bars. Matches --page in global.css. */
export const themeColor = { light: '#ebedef', dark: '#0a0d10' };

/** The hero's colour as hex, for the same bars. Matches --field in global.css. */
export const fieldColor = (() => {
  const [, chroma, hue] = site.accent.match(/[\d.]+/g)!.map(Number) as [number, number, number];
  const angle = (hue * Math.PI) / 180;
  const a = chroma * 1.1 * Math.cos(angle);
  const b = chroma * 1.1 * Math.sin(angle);
  const l = (0.515 + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (0.515 - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (0.515 - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const channels = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((linear) => {
    const value = linear <= 0.0031308 ? linear * 12.92 : 1.055 * linear ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, value)) * 255);
  });
  return `#${channels.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
})();
