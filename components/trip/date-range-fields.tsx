'use client';

import { useTripLanguage } from './trip-language';

type DateField = 'startDate' | 'endDate';
export function DateRangeFields({
  startDate,
  endDate,
  required = false,
  onChange,
}: {
  startDate?: string;
  endDate?: string;
  required?: boolean;
  onChange?: (field: DateField, value: string) => void;
}) {
  const { t } = useTripLanguage();
  return (
    <div className="date-fields">
      {(['startDate', 'endDate'] as const).map((field) => (
        <label key={field}>
          {t(field)}
          <input
            name={field}
            aria-label={t(field)}
            type="date"
            required={required}
            value={field === 'startDate' ? startDate : endDate}
            onChange={onChange ? (event) => onChange(field, event.target.value) : undefined}
          />
        </label>
      ))}
    </div>
  );
}
