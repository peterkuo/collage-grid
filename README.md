# Collage Grid

A minimalist, watermark-free 2–9 photo collage maker and whitespace layout tool for phones, tablets, and desktops. Runs 100% locally in your browser with zero ads, zero logins, and zero uploads.

## Features

- **Flexible 2–9 photo grids**: 6–8 harmonious Swiss-inspired layouts per photo count with mathematically uniform inner gaps and outer margins.
- **Instant interactive preview**: Opens with serene procedural editorial sample scenes so you can explore layouts, spacing, corners, and colors right away.
- **Reframe directly on the canvas**: Tap any photo to zoom, drag to pan, rotate 90°, flip horizontally, replace, swap positions, or remove (minimum 2 photos). Drag and drop image files straight onto the canvas.
- **Clean styling & high-res export**: Choose from 8 aspect ratios (`1:1`, `4:5`, `9:16`, `3:4`, `4:3`, `3:2`, `2:3`, `16:9`), adjust gap/margin/rounded corners, pick calm editorial swatches, custom color, transparent background, or subtle shadows, and export crisp PNG, JPEG, or WebP (`1×` / `2×` / `3×`, iOS-safe canvas area cap at 13 MP).
- **Private & mobile-safe**: Photos are resized safely in memory (`≤ 1800 px` long edge) for smooth iOS Safari performance and never leave your device.
- **Undo & share**: Supports Undo (`Ctrl/⌘+Z`) and top-layer Undo toasts on destructive edits. Share the exported collage directly on supported devices, or copy a readable layout summary and preset link (no photo data included).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/collage-grid/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and photos. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. If you have uploaded photos in progress, the installed app will avoid force-reloading over your work.

With the page focused, press `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a fixed standalone HTML copy that never updates itself.

For iPhone and iPad, use Safari’s Share menu → **Add to Home Screen**. For Android phones and tablets, open Chrome’s menu → **Install** or **Add to Home screen**. Launch once online to cache the app.

## Languages

During **Beta** (`v001 · Beta`), the interface provides complete English and Traditional Chinese (`zh-TW`), plus key German and Arabic labels for layout and RTL checks (other locales fall back to English). All 18 localized public directory names are configured in `tools/directory-names.json`. Automatic mode follows the browser’s primary language or falls back to English.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Open [the preview](http://127.0.0.1:4173/). Before publishing to GitHub Pages, follow the shared repository’s GH publisher workflow and verify the live site.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md) · [Rights](docs/RIGHTS.md)
