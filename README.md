# Precision website

The source for the Precision marketing, setup guide, support, release notes, privacy, license, and about pages.
The site is built with [domstack](https://domstack.net) and [mine.css](https://mine-css.neocities.org), with Light and Dark styles following the system appearance.

## Develop

Install dependencies with `npm install`.
Run the local development server with `npm start`.
Run the Node, TypeScript, ESLint, build, and Playwright checks with `npm test`.
Run the Playwright browser checks alone with `npm run test:playwright`.

## Build

Run `npm run build` to generate the static site in `public/`.
Run `npm run preview` to serve a production build locally.

## Deploy

The GitHub Actions workflow deploys the built site to Neocities.
Add the site API key as the `NEOCITIES_API_TOKEN` repository secret, then run the workflow from Actions or push to its configured branch.
