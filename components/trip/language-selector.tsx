'use client';

import { useTripLanguage, type TripLanguage } from './trip-language';
const options = [
  { value: 'en', label: 'English' },
  { value: 'zh-TW', label: '繁體中文' },
] as const;
export function LanguageSelector({
  value,
  onChange,
  englishFirst = true,
}: {
  value: TripLanguage;
  onChange: (language: TripLanguage) => void;
  englishFirst?: boolean;
}) {
  const { t } = useTripLanguage();
  return (
    <fieldset className="theme-options">
      <legend>{t('languageLabel')}</legend>
      {(englishFirst ? options : [...options].reverse()).map((option) => (
        <label className="theme-option" key={option.value}>
          <input
            type="radio"
            name="language"
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
