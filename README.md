# OnePlot

One CSV. One Click. One Perfect Plot.

OnePlot is a frontend-only tool for generating journal-ready scatter plots with linear regression, Pearson `r`, `R^2`, and SVG export.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## GitHub Pages Deployment

This repository includes a GitHub Actions workflow at `.github/workflows/deploy-pages.yml`.

1. Push this project to a GitHub repository.
2. In GitHub, open `Settings > Pages`.
3. Set `Source` to `GitHub Actions`.
4. Push to `main` branch (or run workflow manually). Deployment runs automatically.

### Base Path Handling

`vite.config.ts` is configured for GitHub Pages:

- Project Pages (`https://<user>.github.io/<repo>/`) -> base path becomes `/<repo>/`
- User/Org Pages (`https://<user>.github.io/`) -> base path remains `/`
- Local development/build -> base path `/`

Optional override:

```bash
BASE_PATH=/custom/subpath/ npm run build
```
