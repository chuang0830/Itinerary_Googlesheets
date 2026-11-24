import assert from 'node:assert/strict';
import { test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { TripLanguageProvider } from '../components/trip/trip-language';
import { TripToolbar } from '../components/trip/trip-toolbar';
import { DateRangeFields } from '../components/trip/date-range-fields';
import { ThemeSelector } from '../components/trip/theme-selector';

Object.assign(globalThis, { React });
const id = 'a'.repeat(40);
const noop = () => {};
const defaults = {
  spreadsheetId: id,
  returnTo: `/${id}/settings`,
  editing: false,
  busy: false,
  blocked: false,
  needsLogin: false,
  needsAuthorization: false,
  canEdit: false,
  onCancel: noop,
  onSave: noop,
  onEdit: noop,
  onRefresh: noop,
};
function render(content: React.ReactNode) {
  return renderToStaticMarkup(
    React.createElement(TripLanguageProvider, { language: 'en', children: content }),
  );
}
test('shared toolbar preserves read-only controls and trip-specific sign-in destination', () => {
  const viewer = render(React.createElement(TripToolbar, defaults));
  assert.doesNotMatch(viewer, />Edit<|>Done<|action="\/api\/auth\/signin"/);
  const signedOut = render(React.createElement(TripToolbar, { ...defaults, needsLogin: true }));
  assert.match(signedOut, /action="\/api\/auth\/signin"/);
  assert.match(signedOut, new RegExp(`name="returnTo" value="/${id}/settings"`));
  assert.match(signedOut, /Sign in with Google/);
  assert.doesNotMatch(signedOut, />Edit</);
  const editor = render(React.createElement(TripToolbar, { ...defaults, canEdit: true }));
  assert.match(editor, />Edit</);
});
test('blocked editing keeps Cancel available and prevents saving, sign-in and view actions', () => {
  const html = render(
    React.createElement(TripToolbar, {
      ...defaults,
      editing: true,
      blocked: true,
      needsLogin: true,
      viewActions: React.createElement('span', {}, 'VIEW_ACTION'),
    }),
  );
  assert.match(html, /<button[^>]*disabled=""[^>]*>Done<\/button>/);
  assert.match(html, /<button(?![^>]*disabled)[^>]*>Cancel<\/button>/);
  assert.doesNotMatch(html, /VIEW_ACTION|action="\/api\/auth\/signin"|aria-label="Refresh"/);
});
test('shared date fields preserve native submission names, required inputs and values', () => {
  const html = render(
    React.createElement(DateRangeFields, {
      startDate: '2026-11-01',
      endDate: '2026-11-02',
      required: true,
      onChange: noop,
    }),
  );
  const inputs = html.match(/<input\b[^>]*>/g) || [];
  for (const [name, value] of [
    ['startDate', '2026-11-01'],
    ['endDate', '2026-11-02'],
  ]) {
    const input = inputs.find((element) => element.includes(`name="${name}"`));
    assert.ok(input);
    assert.ok(input.includes('type="date"'));
    assert.ok(input.includes('required=""'));
    assert.ok(input.includes(`value="${value}"`));
  }
});
test('shared theme selector renders localized labels and accepts an existing custom color', () => {
  const html = render(React.createElement(ThemeSelector, { value: '#123456', onChange: noop }));
  assert.match(html, /Forest green/);
  assert.match(html, /Ocean blue/);
  assert.doesNotMatch(html, /checked=""/);
});
