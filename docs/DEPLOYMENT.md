# Deployment Guide

## GitHub Pages Deployment

This project is configured to deploy automatically to GitHub Pages using GitHub Actions.

### Prerequisites

1. Enable GitHub Pages in repository settings
2. Set source to "GitHub Actions"
3. Ensure the repository is public (or you have GitHub Pro/Team)

### Automatic Deployment

The project uses GitHub Actions workflow (`.github/workflows/deploy.yml`) that:
1. Builds the project using Bun
2. Uploads the `dist` folder as a Pages artifact
3. Deploys to GitHub Pages

### Manual Deployment

1. Build the project:
   ```bash
   bun run build
   ```

2. The `dist` folder contains the static files ready for deployment

3. For GitHub Pages:
   - Push the `dist` folder contents to the `gh-pages` branch, or
   - Use GitHub Actions (recommended)

### Important Notes

- The `coi-serviceworker.js` file must be in the `public` folder (copied to `dist` during build)
- Ensure the service worker is properly registered in `index.html`
- Test crossOriginIsolated state after deployment

### Verification

After deployment, verify:
1. `window.crossOriginIsolated === true` in browser console
2. `SharedArrayBuffer` is available
3. Service worker is registered
4. Application loads and functions correctly

