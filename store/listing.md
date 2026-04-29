# Fuzzy — Chrome Web Store listing

## Name
Fuzzy

## Short description (≤132 chars)
Fast fuzzy switcher for tabs, bookmarks, history, and web search. Press Alt+Space, then 1-9 or f-j-d-k to jump.

## Category
Productivity

## Language
English (Australia)

## Detailed description

Fuzzy is a keyboard-first overlay for switching tabs, opening bookmarks, jumping into history, or running a web search — all from one prompt.

**How it works**

- Press `Alt+Space` (configurable at `chrome://extensions/shortcuts`).
- Jump mode opens by default. Press a single letter on the home row (`f j d k s l a ;`) or a number (`1`–`9 0`) to jump to that result instantly — no typing required.
- Press `space` to enter search mode and fuzzy-filter across open tabs, bookmarks, and the last sixty days of history.
- Press `Enter` to open the top result, `⌘+Enter` for a new tab, `Esc` to close.
- `⌥1`–`⌥9` work in either mode.

**Why it's fast**

Native `chrome.*` APIs only — no AppleScript, no shell sqlite, no remote calls. Tabs activate without leaving the keyboard, and the search index is rebuilt only when the popup opens.

**Privacy**

Fuzzy reads your tabs, history, and bookmarks locally and never sends them anywhere. It loads favicons from Google's public favicon service the same way Chrome itself does. There is no analytics or telemetry.

Full privacy policy: https://abosnjakovic.github.io/Fuzzy/privacy/

## Permissions justification

- `tabs` — list and activate open tabs.
- `history` — read recent history for fuzzy search.
- `bookmarks` — read the bookmark tree.
- `storage` — store user preferences (search engine choice, future).
- Host permissions — none beyond favicon fetches from `google.com/s2/favicons`.

## Keywords

tab switcher, fuzzy search, productivity, keyboard, vim, tiling, raycast, alfred, bookmarks, history

## Screenshots

See `store/screenshot-*.png` (1280×800, dark theme).

## Promo tile

`store/promo-tile-440x280.png`.
