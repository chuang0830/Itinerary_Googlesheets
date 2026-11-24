'use client';

import { THEMES } from '@/lib/trip/create-schema';
import { themeKeys } from '@/lib/trip/translations';
import { useTripLanguage } from './trip-language';
export function ThemeSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (color: (typeof THEMES)[number]['value']) => void;
}) {
  const { t } = useTripLanguage();
  return (
    <fieldset className="theme-options">
      <legend>{t('themeColor')}</legend>
      {THEMES.map((theme) => (
        <label className="theme-option" key={theme.value}>
          <input
            type="radio"
            name="themeColor"
            value={theme.value}
            checked={value.toLowerCase() === theme.value}
            onChange={() => onChange(theme.value)}
          />
          <span className="theme-swatch" style={{ background: theme.value }} />
          {t(themeKeys[theme.value])}
        </label>
      ))}
    </fieldset>
  );
}
