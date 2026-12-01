export type ThemeMode = 'light' | 'dark' | 'system';

export type AccentPresetId =
  | 'teal'
  | 'blue'
  | 'emerald'
  | 'indigo'
  | 'amber'
  | 'slate'
  | 'rose'
  | 'custom';

export interface ThemePreferences {
  mode: ThemeMode;
  accent: AccentPresetId;
  customColor: string;
}

export interface AccentPreset {
  id: Exclude<AccentPresetId, 'custom'>;
  label: string;
  hex: string;
}

export const THEME_STORAGE_KEY = 'vbr_theme_prefs_v1';

export const ACCENT_PRESETS: AccentPreset[] = [
  { id: 'teal', label: 'Petróleo VBR', hex: '#0f766e' },
  { id: 'blue', label: 'Azul Industrial', hex: '#1d4ed8' },
  { id: 'emerald', label: 'Verde Esmeralda', hex: '#047857' },
  { id: 'indigo', label: 'Índigo Técnico', hex: '#4338ca' },
  { id: 'amber', label: 'Âmbar Engenharia', hex: '#b45309' },
  { id: 'slate', label: 'Grafite', hex: '#334155' },
  { id: 'rose', label: 'Carmim', hex: '#be123c' },
];

export const DEFAULT_THEME_PREFS: ThemePreferences = {
  mode: 'light',
  accent: 'teal',
  customColor: '#0f766e',
};

function isValidHexColor(hex: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(hex);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = isValidHexColor(hex) ? hex.slice(1) : '0f766e';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${clamp(r)}${clamp(g)}${clamp(b)}`;
}

function mixColors(
  base: [number, number, number],
  target: [number, number, number],
  weight: number
): string {
  return rgbToHex(
    base[0] * (1 - weight) + target[0] * weight,
    base[1] * (1 - weight) + target[1] * weight,
    base[2] * (1 - weight) + target[2] * weight
  );
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function ensureDarkBaseForWhiteText(
  rgb: [number, number, number]
): [number, number, number] {
  let current: [number, number, number] = [...rgb];
  // Guarantee WCAG AA contrast >= 4.5:1 against white text (luminance <= 0.175)
  for (let i = 0; i < 10; i++) {
    if (relativeLuminance(current) <= 0.175) break;
    current = [
      Math.round(current[0] * 0.84),
      Math.round(current[1] * 0.84),
      Math.round(current[2] * 0.84),
    ];
  }
  return current;
}

export function buildAccentScale(baseHex: string): Record<string, string> {
  const rawRgb = hexToRgb(baseHex);
  const baseRgb = ensureDarkBaseForWhiteText(rawRgb);
  const white: [number, number, number] = [255, 255, 255];
  const black: [number, number, number] = [10, 15, 28];

  return {
    '--color-teal-50': mixColors(baseRgb, white, 0.93),
    '--color-teal-100': mixColors(baseRgb, white, 0.85),
    '--color-teal-200': mixColors(baseRgb, white, 0.72),
    '--color-teal-300': mixColors(rawRgb, white, 0.56),
    '--color-teal-400': mixColors(rawRgb, white, 0.4),
    '--color-teal-500': mixColors(baseRgb, white, 0.2),
    '--color-teal-600': mixColors(baseRgb, white, 0.08),
    '--color-teal-700': rgbToHex(baseRgb[0], baseRgb[1], baseRgb[2]),
    '--color-teal-800': mixColors(baseRgb, black, 0.18),
    '--color-teal-900': mixColors(baseRgb, black, 0.34),
    '--color-teal-950': mixColors(baseRgb, black, 0.52),
  };
}

export function loadThemePreferences(): ThemePreferences {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return DEFAULT_THEME_PREFS;
    const parsed = JSON.parse(raw) as Partial<ThemePreferences>;
    const mode: ThemeMode =
      parsed.mode === 'light' || parsed.mode === 'dark' || parsed.mode === 'system'
        ? parsed.mode
        : DEFAULT_THEME_PREFS.mode;
    const validPreset = ACCENT_PRESETS.some((p) => p.id === parsed.accent);
    const accent: AccentPresetId =
      parsed.accent === 'custom' || validPreset
        ? (parsed.accent as AccentPresetId)
        : DEFAULT_THEME_PREFS.accent;
    const customColor =
      typeof parsed.customColor === 'string' && isValidHexColor(parsed.customColor)
        ? parsed.customColor
        : DEFAULT_THEME_PREFS.customColor;

    return { mode, accent, customColor };
  } catch {
    return DEFAULT_THEME_PREFS;
  }
}

export function saveThemePreferences(prefs: ThemePreferences): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignorar restrições de armazenamento privado
  }
}

export function resolveIsDark(mode: ThemeMode): boolean {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
}

export function getActiveAccentHex(prefs: ThemePreferences): string {
  if (prefs.accent === 'custom') {
    return isValidHexColor(prefs.customColor)
      ? prefs.customColor
      : DEFAULT_THEME_PREFS.customColor;
  }
  const found = ACCENT_PRESETS.find((p) => p.id === prefs.accent);
  return found ? found.hex : DEFAULT_THEME_PREFS.customColor;
}

export function applyThemePreferences(prefs: ThemePreferences): boolean {
  const isDark = resolveIsDark(prefs.mode);
  const root = document.documentElement;

  if (isDark) {
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
  }

  const activeHex = getActiveAccentHex(prefs);
  const scale = buildAccentScale(activeHex);
  for (const [varName, value] of Object.entries(scale)) {
    root.style.setProperty(varName, value);
  }

  return isDark;
}
