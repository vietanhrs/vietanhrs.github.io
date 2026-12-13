# Archived: terminal portfolio

Historical notes only. See IMPLEMENTATION.md for the current design.

A web portfolio inspired by Ghostty, not a terminal emulator. Native links only; prompts are read-only section labels, not simulated executable commands. No application preference/storage, theatrical narrative, or background scene remains.

Desktop: 8px window margin, 36px quiet titlebar, full remaining viewport height. Left/right panes separated by one vertical divider; profile and file navigation left, complete career/achievements/skills/equipment/contact right. Both scroll regions are keyboard focusable. Below 720px they stack and use ordinary page scrolling. No resize handles or fake window controls; decorative dots are aria-hidden.

## Sources (retrieved 2026-11-22)
- Ghostty dependency manifest, exact source revision: https://github.com/ghostty-org/ghostty/blob/6d244209978e599277904ff3ced7b8a2ebcc528d/build.zig.zon — iterm2_themes is Ghostty's bundled theme dependency.
- Gruvbox Dark Ghostty theme: https://github.com/mbadolato/iTerm2-Color-Schemes/blob/452b0ba35405b07833008c2d01441f6cb41136d1/ghostty/Gruvbox%20Dark
- Native window/split options: https://ghostty.org/docs/config/reference and https://github.com/ghostty-org/ghostty/blob/6d244209978e599277904ff3ced7b8a2ebcc528d/src/config/Config.zig

Exact theme: background #282828, foreground/cursor #ebdbb2, cursor text #282828, selection background #665c54, selection foreground #ebdbb2; all 16 ANSI entries copied as CSS tokens. The #32302f titlebar / #504945 divider are restrained Gruvbox-adjacent web chrome choices, not asserted native pixel measurements. Ghostty chrome varies by platform; this is a macOS-like approximation. No inactive-pane dimming is applied because this is readable portfolio content, not a terminal focus simulation.

Source Code Pro is actually self-hosted: existing Latin + Vietnamese variable WOFF2 files, weight 500, 200–900 supported. public/fonts/README.md records Fontsource URLs and upstream Adobe repository; public/fonts/LICENSE.md contains SIL OFL 1.1. FontTools verified family, variable axes, and Vietnamese name glyph coverage. Files unchanged.

## Checks
npm run build; npm run typecheck; npm run lint; npm run test:portfolio; git diff --check.
The test is explicitly offline source + React server-render verification, not browser interaction. Browser policy denied local preview previously; no route/browser workaround is authorized. No fresh screenshots. Old social-preview PNG was removed along with stale image metadata rather than misrepresenting the new split layout. A permitted screenshot can be generated with scripts/social-preview.mjs after authorization; the script's flag alone is not permission.

Independent review required before commit. Current parent: 2ada6537fa7862110b95f6112e9fcd3631599231. Original separate checkout untouched.
