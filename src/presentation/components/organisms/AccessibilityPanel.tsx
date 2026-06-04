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
  acromatomia: 'Acromatomia',
  acromatopsia: 'Acromatopsia',
  deuteranomalia: 'Deuteranomalia',
  protanopia: 'Protanopia',
  protanomalia: 'Protanomalia',
  deuteranopia: 'Deuteranopia',
  tritanomalia: 'Tritanomalia',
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
    <section className="bg-white border rounded-lg shadow-[var(--cps-shadow-1)] p-6">
      <div className="mb-5 border-b border-[var(--cps-gray-light)] pb-4">
        <p className="text-xs font-semibold uppercase text-[var(--cps-red-base)]">
          Centro Paula Souza
        </p>
        <h2 className="mt-1 text-lg font-semibold">Acessibilidade</h2>
      </div>

      <fieldset className="flex flex-col gap-4">
        <legend className="sr-only">Preferências visuais</legend>

        <label className="flex items-center justify-between gap-4 rounded-lg border border-[var(--cps-gray-light)] px-4 py-3">
          <span>Fonte grande</span>
          <input type="checkbox" checked={largeFont} onChange={onLargeFontChange} />
        </label>

        <label className="flex items-center justify-between gap-4 rounded-lg border border-[var(--cps-gray-light)] px-4 py-3">
          <span>Alto contraste</span>
          <input type="checkbox" checked={highContrast} onChange={onHighContrastChange} />
        </label>

        <label className="flex flex-col gap-2 rounded-lg border border-[var(--cps-gray-light)] px-4 py-3" htmlFor={colorVisionModeId}>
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
      </fieldset>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onRestoreDefaults}
          className="rounded-lg px-4 py-2 border border-[var(--cps-gray-light)] text-[var(--cps-red-base)] hover:bg-[var(--cps-silver-base)]"
        >
          Restaurar padrão
        </button>
      </div>
    </section>
  );
}
