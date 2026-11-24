'use client';

import type { TripSettings } from '@/lib/trip/types';
import type { TranslationKey } from '@/lib/trip/translations';
import { useTripLanguage } from './trip-language';
export function SettingsPreview({
  settings,
  label,
  ariaLabel,
  showPlaceholders = false,
}: {
  settings: Pick<TripSettings, 'tripName' | 'subtitle' | 'startDate' | 'endDate'>;
  label: TranslationKey;
  ariaLabel?: TranslationKey;
  showPlaceholders?: boolean;
}) {
  const { t } = useTripLanguage();
  return (
    <section
      className="day-summary settings-preview"
      aria-label={ariaLabel ? t(ariaLabel) : undefined}
    >
      <div className="summary-copy">
        <span className="summary-date">{t(label)}</span>
        <h2>{settings.tripName || t('tripName')}</h2>
        <p>{settings.subtitle || (showPlaceholders ? t('tripSubtitle') : '')}</p>
        <span className="summary-date">
          {settings.startDate || (showPlaceholders ? t('startDate') : '')} —{' '}
          {settings.endDate || (showPlaceholders ? t('endDate') : '')}
        </span>
      </div>
    </section>
  );
}
