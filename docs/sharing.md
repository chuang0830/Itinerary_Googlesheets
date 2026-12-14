# Trip Sharing

Share is a floating button fixed to the bottom-right corner of the trip page. The menu does not include a duplicate sharing entry.

- The shared URL is always `origin/{spreadsheetId}`, without management subpaths, query parameters, or fragments.
- On supported browsers, Share directly opens the native system share sheet.
- Cancelling native sharing is not reported as an error. Unsupported browsers or other share failures fall back to a link-copy dialog.
- Copy success is shown only after a successful clipboard operation. When clipboard access is unavailable, the displayed URL can be selected and copied manually.
- The fallback dialog supports Escape, focus containment, and restoring focus when closed.
- Sharing does not change Google permissions, add editors, or write trip data.
- Localhost and loopback URLs are not usable by friends on their own devices; production links use the deployed site's origin.

Browser checks during development covered canonical links, copying, fallback dialogs, management-page links, and mobile layouts. System share recipients and outgoing messages remain under the user's control.
