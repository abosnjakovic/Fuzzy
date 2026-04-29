# Privacy Policy — Fuzzy

_Last updated: 2026-04-29_

Fuzzy is a browser extension that helps you switch tabs and open bookmarks, history items, and web searches from a single keyboard-driven prompt. This policy explains exactly what data the extension touches and what it does with it.

## Data we read

To do its job, Fuzzy uses the following Chrome extension APIs while the popup is open:

| API | What it returns | What we do with it |
|---|---|---|
| `chrome.tabs.query` | Open tab titles, URLs, favicons, window IDs | Listed in the popup so you can jump to a tab. |
| `chrome.history.search` | Recent history entries (last sixty days, capped at five hundred items) | Listed in the popup so you can re-open a page. |
| `chrome.bookmarks.getTree` | Your bookmark tree | Listed in the popup so you can open a bookmark. |
| `chrome.storage` | Future user preferences (e.g., default search engine) | Stored locally in the browser only. |

## Data we send

**None.** No tab titles, URLs, history items, bookmarks, or search queries ever leave your browser. There is no analytics, telemetry, or crash reporting.

The single network request the extension makes is to `https://www.google.com/s2/favicons` to render the small favicon next to a search result when the page hasn't already provided one. This is the same public favicon endpoint Chromium itself uses, and it receives only the bare hostname of the result (for example, `github.com`).

## Data we store

User preferences (search engine choice; reserved for future versions) are stored in your browser via `chrome.storage` and remain on your device.

## Third parties

Fuzzy does not embed third-party SDKs, advertising networks, or analytics tools.

## Permissions

The extension requests only the permissions it needs to surface tabs, bookmarks, and history in the popup. See the [Chrome Web Store listing](https://chromewebstore.google.com/) for the full permission justification.

## Changes

If a future version changes what data is read, sent, or stored, this page will be updated and the new "last updated" date above will reflect that change.

## Contact

Questions or concerns: open an issue at https://github.com/abosnjakovic/Fuzzy/issues.
