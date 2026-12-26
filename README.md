# precision-web

A static site built with [DOMStack](https://github.com/bcomnes/domstack).

## Development

```sh
npm start
```

## Tests

```sh
npm test
```

Runs ESLint, Node tests, and TypeScript checks.
Add individual checks as `test:*` scripts to include them in `npm test`.

## Production preview

```sh
npm run preview
```

Builds and serves production output without watching for changes.

## Production build

```sh
npm run build
```

The generated site is written to `public/`.
With default setup, `src/layouts/` and `src/globals/` contain customizable DOMStack defaults.
If setup used `--no-install`, run `npm install`, `npx domstack eject --language ts --framework none --css mine --yes`, and `npm install` to eject them and install their dependencies.
Eject checks existing integration settings before writing; run it before customizing the generated defaults.
This setup requires a DOMStack release supporting `domstack eject --language ts|js --framework none|preact|react --css mine|tailwind|none --yes`.

## Neocities deployment

Get your site's API key from https://neocities.org/settings/YOUR-SITE#api_key and add it as the repository Actions secret `NEOCITIES_API_TOKEN`.
Never commit the key.
Commit and push this project, including `.github/workflows/neocities.yml`.
The workflow runs on pushes to `main` and can also be run manually from the Actions tab.
Change the branch in the workflow if your default branch has another name.
CI uses Node.js 24 and `npm install`, so it also works before a lockfile is committed.
For reproducible installs, commit a `package-lock.json` and change the install step to `npm ci`, or adapt the workflow to your chosen package manager and lockfile.

The workflow builds `public/` and uploads it with [bcomnes/deploy-to-neocities@v3](https://github.com/bcomnes/deploy-to-neocities).
This action uses [async-neocities](https://github.com/bcomnes/async-neocities), which is the underlying npm API client and interactive CLI, not the action name.
No extra npm deployment dependency is required for the generated workflow.
Only new or changed files are uploaded; `cleanup: false` preserves remote files absent from the build.
Enable cleanup only if you intend to delete those remote files.
Set `neocities_supporter: true` only for a paid Supporter account when you want to upload otherwise unsupported file types.
Neocities deployments are not atomic; the workflow serializes deployments without cancelling an in-progress upload.
