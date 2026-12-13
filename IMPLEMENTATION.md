# Portfolio implementation

The React SPA uses Vite, React Router and TypeScript. Edit the records in
`src/lib/portfolio.ts`; keep each experience paired with its stable `id`
fragment. Existing links like `/#teko` open the corresponding panel.

The [layout reference](https://www.worldquant.com/who-we-are/) inspired the
black masthead, gray experience index, orange disclosures, carousel and footer.
The masthead is 116px tall (102.5px below 768px). Organization and
certification marks live in `public/marks`. The five competition medals use
the award records; only Workbench retains the abstract line studies.

Each ticker is one native button. Its repeated visual text is hidden from
assistive technology after the first copy. Hover, keyboard focus and open
panels stop movement. The pause control shows one wrapped copy everywhere.
Below 768px or with reduced motion, the same static presentation is automatic.
Enter/Space toggle a panel, Escape closes it. The square opens a modal menu.

## Local verification

Run `bun install --frozen-lockfile`, `bun run typecheck`, `bun run lint` and
`bun run build`. Serve the build with
`bun run preview --host 127.0.0.1 --port 4175 --strictPort`. In another shell
run `bun run test:portfolio` with Chrome available. Set CHROME_PATH, BASE_URL
or EVIDENCE_DIR to override the executable, preview URL or screenshot folder.
For an authorized local preview, regenerate the social image with
`PREVIEW_POLICY_APPROVED=yes bun run social:preview`, then rebuild.

The terminal design notes and older scripts document previous designs only.
The CI deployment still uses npm ci with the existing package-lock.json.
