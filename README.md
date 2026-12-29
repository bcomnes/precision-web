# Precision website

The source for the Precision marketing, setup guide, support, release notes, privacy, license, and about pages.
The site is built with [domstack](https://domstack.net) and [mine.css](https://mine-css.neocities.org), with Light and Dark styles following the system appearance.

## Screenshot

![Screenshot of Precision](https://neocities.org/site_screenshots/16/12/precisionbt/index.html.540x405.webp)

## Develop

Install dependencies with `npm install`.
Run the local development server with `npm start`.
Run the Node, TypeScript, ESLint, build, and Playwright checks with `npm test`.
Run the Playwright browser checks alone with `npm run test:playwright`.

## Build

Run `npm run build` to generate the static site in `public/`.
Run `npm run preview` to serve a production build locally.

## Screenshots

Showcase and inspector WebP images in `src/img/` are generated and validated from the sibling `../precision` repository via `make screenshots` and `make screenshots-check`.
See `../precision/docs/screenshots/README.md` for prerequisites, flags, and the capture matrix.

## Deploy

Run `npm run deploy` to build the site and upload changed files to Neocities without deleting remote files.
Run `npm run deploy:preview` to build the site and preview the upload without sending files.
The configured Neocities site name is `precisionbt`.
Set `NEOCITIES_API_TOKEN` in your shell to deploy locally, or authenticate with the interactive CLI once.
The GitHub Actions workflow continues to deploy on pushes to its configured branch and can also be run manually.
Keep API keys out of the repository.
