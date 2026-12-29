# maltson.com

[Arthur Maltson’s personal site](https://maltson.com/): a professional profile and speaking archive built with Hugo.

## Local development

```sh
mise install
mise run serve   # Preview at http://localhost:1313/
mise run build   # Generate the production site in public/
mise run test    # Run build checks and Chromium regression tests
```

The site uses Source Serif 4 and Inter with a dark slate palette and blue accents. The local **Preview design** picker lets you try alternatives without changing the production design.

Only the test task needs Node and Playwright. It installs the locked test dependencies and headless Chromium, and mocks YouTube so the browser tests don’t depend on external playback. On Linux, you may need [Playwright’s system dependencies](https://playwright.dev/docs/browsers#install-system-dependencies).

## Updating content

- Edit `content/_index.md` for the homepage introduction and `content/about.md` for the bio.
- Add one Markdown file per talk in `content/speaking/`. Put the abstract in the body and a short sharing description in `description`. List conferences under `events` and use labelled URLs in `recordings` and `slides`.
- Reorder the Speaking page in `data/speaking.json` using filenames without `.md`. Unlisted talks appear alphabetically at the end. The homepage has its own selection: set `featured: true` and use `weight` to control the order.
- The speaking archive shows YouTube previews on wider screens and compact recording links on phones. Talk pages preview every YouTube recording, and the original links still work without JavaScript.

## Deployment

[The GitHub Pages workflow](.github/workflows/pages.yml) runs the tests and builds the site on pull requests. Successful builds from `main` publish `public/` to [maltson.com](https://maltson.com/). To redeploy, run the workflow manually against `main` from the Actions tab. Generated files are not tracked in Git.

## What’s next

Add writing and RSS when there’s something to publish. Revisit syndication later, keeping it separate from the site build.
