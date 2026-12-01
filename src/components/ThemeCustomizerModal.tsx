import { useEffect } from 'react';
import { Check, Monitor, Moon, Palette, RotateCcw, Sun, X } from 'lucide-react';
import {
  ACCENT_PRESETS,
  DEFAULT_THEME_PREFS,
  getActiveAccentHex,
  type ThemeMode,
  type ThemePreferences,
} from '../utils/theme';

interface ThemeCustomizerModalProps {
  isOpen: boolean;
  prefs: ThemePreferences;
  resolvedDark: boolean;
  onChange: (next: ThemePreferences) => void;
  onClose: () => void;
}

const MODE_OPTIONS: {
  id: ThemeMode;
  label: string;
  icon: typeof Sun;
}[] = [
  { id: 'light', label: 'Claro', icon: Sun },
  { id: 'dark', label: 'Escuro', icon: Moon },
  { id: 'system', label: 'Automático', icon: Monitor },
];

export function ThemeCustomizerModal({
  isOpen,
  prefs,
  resolvedDark,
  onChange,
  onClose,
}: ThemeCustomizerModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeHex = getActiveAccentHex(prefs);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 no-print"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="theme-customizer-title"
    >
      <div
        className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300">
              <Palette className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="theme-customizer-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                Tema e Cores do Aplicativo
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Alterne entre modo claro/escuro e personalize a cor principal do sistema.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configurações de tema"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Light / Dark / System Mode */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Modo de exibição
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              Ativo: {resolvedDark ? 'Escuro' : 'Claro'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
            {MODE_OPTIONS.map(({ id, label, icon: Icon }) => {
              const active = prefs.mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChange({ ...prefs, mode: id })}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-slate-950 text-teal-700 dark:text-teal-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Preset Accent Colors */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Paleta de cores principal
            </span>
            <span className="font-mono uppercase text-slate-500 dark:text-slate-400">
              {activeHex}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ACCENT_PRESETS.map((preset) => {
              const selected = prefs.accent === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...prefs,
                      accent: preset.id,
                      customColor: preset.hex,
                    })
                  }
                  className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                    selected
                      ? 'border-teal-700 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/50 text-slate-900 dark:text-slate-100'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-white"
                    style={{ backgroundColor: preset.hex }}
                  >
                    {selected && (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    )}
                  </span>
                  <span className="truncate">{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Color Picker */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Cor personalizada
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Escolha qualquer tonalidade para botões, links e destaques.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 cursor-pointer">
            <input
              type="color"
              aria-label="Selecionar cor personalizada"
              value={activeHex}
              onChange={(e) =>
                onChange({
                  ...prefs,
                  accent: 'custom',
                  customColor: e.target.value,
                })
              }
              className="h-6 w-7 cursor-pointer border-0 bg-transparent p-0"
            />
            <span className="font-mono text-xs font-semibold uppercase text-slate-700 dark:text-slate-200">
              {activeHex}
            </span>
          </label>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
          <button
            type="button"
            onClick={() => onChange(DEFAULT_THEME_PREFS)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Restaurar padrão</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-teal-700 px-5 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
          >
            Aplicar e fechar
          </button>
        </div>
      </div>
    </div>
  );
}
