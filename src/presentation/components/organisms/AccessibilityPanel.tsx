'use client';

import { type ChangeEvent, useId } from 'react';
import {
  COLOR_VISION_MODES,
  type ColorVisionMode,
} from '@/presentation/lib/accessibility';
import { useAccessibility } from '@/presentation/providers/AccessibilityProvider';

interface AccessibilityPanelProps {
  onPreferenceChange?: (message: string) => void;
}

const COLOR_VISION_LABELS: Record<ColorVisionMode, string> = {
  none: 'Desativado',
  protanopia: 'Protanopia',
  deuteranopia: 'Deuteranopia',
  tritanopia: 'Tritanopia',
};

const COLOR_VISION_OPTIONS = COLOR_VISION_MODES.map((value) => ({
  value,
  label: COLOR_VISION_LABELS[value],
}));

export function AccessibilityPanel({ onPreferenceChange }: AccessibilityPanelProps) {
  const colorVisionModeId = useId();
  const {
    colorVisionMode,
    highContrast,
    largeFont,
    restoreDefaults,
    setColorVisionMode,
    setHighContrast,
    setLargeFont,
  } = useAccessibility();

  const onLargeFontChange = (event: ChangeEvent<HTMLInputElement>) => {
    const enabled = event.target.checked;

    setLargeFont(enabled);
    onPreferenceChange?.(`Fonte grande ${enabled ? 'ativada' : 'desativada'}.`);
  };

  const onHighContrastChange = (event: ChangeEvent<HTMLInputElement>) => {
    const enabled = event.target.checked;

    setHighContrast(enabled);
    onPreferenceChange?.(`Alto contraste ${enabled ? 'ativado' : 'desativado'}.`);
  };

  const onColorVisionModeChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const mode = event.target.value as ColorVisionMode;
    const label = COLOR_VISION_OPTIONS.find((option) => option.value === mode)?.label ?? mode;

    setColorVisionMode(mode);
    onPreferenceChange?.(`Modo de daltonismo: ${label}.`);
  };

  const onRestoreDefaults = () => {
    restoreDefaults();
    onPreferenceChange?.('Preferências restauradas.');
  };

  return (
    <section className="bg-white border rounded-[30px] shadow-[var(--cps-shadow-1)] p-6">
      <h2 className="text-lg font-semibold mb-4">Acessibilidade</h2>

      <div className="flex flex-col gap-4">
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={largeFont} onChange={onLargeFontChange} />
          <span>Fonte grande</span>
        </label>

        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={highContrast} onChange={onHighContrastChange} />
          <span>Alto contraste</span>
        </label>

        <label className="flex flex-col gap-1" htmlFor={colorVisionModeId}>
          <span>Modo de daltonismo</span>
          <select
            id={colorVisionModeId}
            value={colorVisionMode}
            onChange={onColorVisionModeChange}
            className="rounded border border-[var(--cps-gray-light)] bg-white px-3 py-2"
          >
            {COLOR_VISION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={onRestoreDefaults}
          className="rounded px-4 py-2 border border-[var(--cps-gray-light)] hover:bg-[var(--cps-silver-base)]"
        >
          Restaurar padrão
        </button>
      </div>
    </section>
  );
}
