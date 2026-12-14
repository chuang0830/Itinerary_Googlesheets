# Trip Interface Language

The home page, sign-in prompt, and creation form default to English. Creation uses radio buttons for English or Traditional Chinese; the form and preview switch immediately.

The selected language is stored in the trip spreadsheet's Settings worksheet:

| Key      | Value           |
| -------- | --------------- |
| language | `en` or `zh-TW` |

Legacy trips without a language entry default to Traditional Chinese. Unknown language values are rejected rather than silently interpreted.

The trip page, date selector, itinerary editor, accommodation, transportation, sharing, and settings use that trip's language. Trips do not share language state. Names, subtitles, activities, hotels, cities, and user-entered links are preserved without automatic translation.

Worksheet names, headers, transportation Type values, and the `YYYY-MM-DD` date storage format do not change with interface language.

Settings changes follow Done / Cancel. Adding a language entry to an older spreadsheet preserves other settings and existing row positions. A per-trip browser hint can localize loading content before Sheets settings arrive; the spreadsheet remains authoritative.

## Translation Files and Keys

Components use stable English identifiers such as `t('tripName')`. Messages live in `lib/trip/locales/en.ts` and `lib/trip/locales/zh-TW.ts`. `TranslationKey` keeps the key sets aligned and catches missing identifiers.

Legacy API messages use the separate `localizeMessage` compatibility helper. User-entered content is not passed through translation functions.

Automated coverage includes creation, reading, legacy compatibility, invalid language rejection, settings writes, per-trip isolation, and localized output. Core language behavior has been accepted by the project owner.
