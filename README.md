# Trần Việt Anh — portfolio

[vietanhrs.github.io](https://vietanhrs.github.io/) is a client-rendered Rust/Yew application. Trunk builds the static site, including the WebAssembly module and its JavaScript loader. No Node.js runtime or frontend JS framework is needed to build or serve it.

## Develop

Install [rustup](https://rustup.rs/). From the repository root:

```sh
cargo install trunk --version 0.21.14 --locked
trunk serve --open
```

Rustup reads `rust-toolchain.toml` for the Rust version and Wasm target. Trunk downloads the matching wasm-bindgen CLI on first use. Cargo optimizes for size with link-time optimization; the additional Binaryen pass is disabled. If your shell exports `NO_COLOR=1`, unset it for Trunk 0.21.14 or set it to `true`.

- Edit portfolio content in `src/portfolio.json`. It is compiled into the binary, not fetched at runtime. The WorldQuant copy changes at the recorded start time (Unix milliseconds).
- `src/main.rs` composes the sections and manages navigation, motion and slides. `src/row.rs` handles disclosures, fragment links and keyboard focus. `src/art.rs` renders SVG illustrations and Lucide icons (see `LUCIDE-LICENSE`).
- `src/index.css` contains the original responsive styles and animations. Keep the eight track copies in sync with the CSS travel distance.
- Metadata lives in `index.html`. Trunk copies `public/` to the output root, including fonts, marks, résumé and the GitHub Pages 404 redirect. Keep root-relative URLs for this user site.

## Verify and build

```sh
cargo fmt --check
cargo test --locked
cargo check --locked --target wasm32-unknown-unknown
trunk build --release --locked
python3 -m http.server 4175 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4175/ or a deep link such as http://127.0.0.1:4175/#teko. Serve over HTTP, not file URLs. Python's static server does not automatically serve the custom 404 document for missing paths.

Optional browser regression suite (Node.js 20+, Chrome or Chromium) in a second terminal:

```sh
npm ci
CHROME_PATH=/usr/bin/google-chrome-stable npm test
```

Override `BASE_URL` and `EVIDENCE_DIR` to change the preview URL and screenshot directory. The suite covers desktop and mobile layouts, reduced motion, keyboard controls, navigation, slides, logo loading and the résumé.

## Deploy

The Pages workflow builds on pushes to main or manual dispatch and uploads only `dist/`. Use GitHub Actions as the Pages source. Unknown paths pass through `public/404.html`; the home document restores same-origin paths for Yew's not-found view. With session storage disabled the fallback returns home.
