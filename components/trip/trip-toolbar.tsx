'use client';

import type { ReactNode } from 'react';
import { AccountAvatar } from '@/components/auth/account-avatar';
import { RefreshIcon } from '@/components/shared/refresh-icon';
import { TripMenu } from './trip-menu';
import { useTripLanguage } from './trip-language';

type TripToolbarProps = {
  spreadsheetId: string;
  tripName?: string;
  returnTo: string;
  brandHref?: string;
  editing: boolean;
  busy: boolean;
  loading?: boolean;
  blocked: boolean;
  needsLogin: boolean;
  needsAuthorization: boolean;
  showSignIn?: boolean;
  canEdit: boolean;
  onCancel: () => void;
  onSave: () => void | Promise<unknown>;
  onEdit: () => void | Promise<unknown>;
  onRefresh: () => void | Promise<unknown>;
  viewActions?: ReactNode;
};

export function TripToolbar({
  spreadsheetId,
  tripName,
  returnTo,
  brandHref = `/${spreadsheetId}`,
  editing,
  busy,
  loading = false,
  blocked,
  needsLogin,
  needsAuthorization,
  showSignIn = true,
  canEdit,
  onCancel,
  onSave,
  onEdit,
  onRefresh,
  viewActions,
}: TripToolbarProps) {
  const { t } = useTripLanguage();
  const actionDisabled = loading || busy;
  return (
    <header className="topbar trip-topbar">
      <div className="topbar-left">
        <TripMenu spreadsheetId={spreadsheetId} disabled={editing || busy} tripName={tripName} />
        <a className="brand" href={brandHref}>
          {'TRAVEL'}
          <span>&nbsp;</span>
          {'PLANNER'}
        </a>
      </div>
      <div className="top-actions">
        {editing ? (
          <>
            <button
              type="button"
              className="button button-quiet"
              disabled={busy}
              onClick={onCancel}
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              className="button button-primary"
              disabled={busy || blocked}
              onClick={() => {
                void onSave();
              }}
            >
              {t('done')}
            </button>
          </>
        ) : (
          <>
            {viewActions}
            {showSignIn && (needsLogin || needsAuthorization) && (
              <form action="/api/auth/signin" method="post">
                <input type="hidden" name="returnTo" value={returnTo} />
                <button type="submit" className="button button-primary" disabled={actionDisabled}>
                  {needsLogin ? t('googleSignIn') : t('completeSignIn')}
                </button>
              </form>
            )}
            {canEdit && (
              <button
                type="button"
                className="button button-primary"
                disabled={actionDisabled}
                onClick={() => {
                  void onEdit();
                }}
              >
                {t('edit')}
              </button>
            )}
            <button
              type="button"
              className="button refresh-button"
              aria-label={t('refresh')}
              title={t('refresh')}
              disabled={actionDisabled}
              onClick={() => {
                void onRefresh();
              }}
            >
              <RefreshIcon />
            </button>
          </>
        )}
        <AccountAvatar />
      </div>
    </header>
  );
}
