# Not Another Dock — Lookout

The page pairs a three-scene landscape with live dock demos, a silent trailer and Windows screenshots. Keep the trailer video-only and preserve the interactive examples.

## Files
- `index.html` the page. Each `<div class="screen">` is a small desktop with its own live dock.
- `dock.js` / `dock.css` the live dock: islands, magnify, widget menus, drag, Quick Settings, hidden tray icons, five glass styles. Options are explained at the top of `dock.js`.
- `demos.js` the bigger demos on top of those docks: the genie (same arithmetic as the app's `src/genie.rs`), typo search, window previews and the icon style picker. Their styles are at the end of `site.css`; the icon styles are at the end of `dock.css`.
- `site.js` handles glass selections and settings. `look.js` runs the hero, motion controls, dialogs and scroll effects. `studio.js` syncs the Playground controls and live desktop.
- Styles load in order from `dock.css`, `site.css`, `look.css` and `studio.css`. Keep the dock's shadow on each island so the glass can blur the landscape behind it.
- `img/` contains widget pictures and the Lookout layers. Index 0 is daylight, 1 sunset and 2 night. Keep the three lake JPEGs in sync with the hero. The previews draw these images onto a canvas, so test over HTTP.
- `fonts/` contains Bricolage Grotesque and Instrument Serif with their licenses. The dock uses Segoe UI.
- `media/` contains the silent trailer, settings tour and screenshots.

## Rules
- Never show a real app's icon or logo, in the docks, the pictures or the trailer. The apps are made up. Real names are fine where the text needs them (Excel in the search demo).
- Only the genie plays by itself, once, when it scrolls into view.
- Never show Liquid glass. Weather is London. Numbers are demo values, and the close says so.
- Phones: each dock drops islands (`data-hide-sm`) and apps (`data-apps-sm`) so icons stay a readable size.
- Reduced motion: no blob drift, no pop-ins, no wiggle; the dock still works, without animation.
