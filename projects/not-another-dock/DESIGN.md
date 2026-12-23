# Not Another Dock v2: "Playground"

A light, playful page with live docks, a silent trailer and Windows screenshots. Keep the trailer video-only and preserve the interactive examples.

## Files
- `index.html` the page. Each `<div class="screen">` is a small desktop with its own live dock.
- `dock.js` / `dock.css` the live dock: islands, magnify, widget menus, drag, Quick Settings, hidden tray icons, five glass styles. Options are explained at the top of `dock.js`.
- `demos.js` the bigger demos on top of those docks: the genie (same arithmetic as the app's `src/genie.rs`), typo search, window previews and the icon style picker. Their styles are at the end of `site.css`; the icon styles are at the end of `dock.css`.
- `site.js` / `site.css` the page around it: scroll pop-ins, glass chips, the fake Settings window that drives the last dock.
- `img/` widget pictures and the orchid wallpaper. App icons are shapes in `dock.js` (`ART`).
- `media/trailer.mp4` is filmed from the live docks, so it shows the same made-up apps.

## Tokens
| Name | Value | Use |
|---|---|---|
| paper | `#fbf7f1` | page |
| ink | `#1d1a24` | text, dark band, primary button |
| ink-2 | `#4a4456` | body copy |
| lilac / sky / peach / mint / butter | `#e9d9ff` `#d6ecff` `#ffe1d6` `#e2f7dd` `#fff1c2` | section tiles |
| blobs | `#c98bff` `#7cc4ff` `#ffb38a` | drifting background, close card gradient |

Type: Bricolage Grotesque (800 headlines, 600 UI, 400 body) with Instrument Serif italic for the second half of each headline. The dock itself uses Segoe UI, like Windows.

## Rules
- Never show a real app's icon or logo, in the docks, the pictures or the trailer. The apps are made up. Real names are fine where the text needs them (Excel in the search demo).
- Tiles and stickers sit slightly tilted and straighten on hover. Buttons have a hard offset shadow and press down.
- Every section's dock shows one feature. Hint stickers change to a thank-you when the visitor tries it.
- Buttons that drive a dock sit under it in the same tile, so the result is in view.
- Only the genie plays by itself, once, when it scrolls into view.
- Never show Liquid glass. Weather is London. Numbers are demo values, and the close says so.
- Phones: each dock drops islands (`data-hide-sm`) and apps (`data-apps-sm`) so icons stay a readable size.
- Reduced motion: no blob drift, no pop-ins, no wiggle; the dock still works, without animation.
