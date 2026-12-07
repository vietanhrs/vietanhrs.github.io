# vietanhrs.github.io

Personal portfolio for Viet Anh Tran. Plain static HTML, CSS, and JavaScript.

Preview locally:

```bash
python3 -m http.server 4173
```

Then open `http://127.0.0.1:4173/`.

GitHub Actions publishes the site to GitHub Pages when changes land on `main`. The workflow assembles a `_site` directory and deploys it with `actions/deploy-pages`. Nothing in a pull request goes live until that pull request is merged.

Be Vietnam Pro is self-hosted under the SIL Open Font License (`assets/fonts/OFL.txt`).
