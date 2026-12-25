# maltson.com

Arthur Maltson’s professional profile and speaking archive. Hugo renders the site from Markdown without a separate JavaScript or CSS build tool.

## Local development

```sh
mise install
mise run serve   # local preview
mise run build   # production output in public/
mise run test    # build checks and browser regression tests
```

The site uses Source Serif 4 and Inter with the cool slate and blue palette in dark mode. Open <http://localhost:1313/> and expand **Preview design** beneath the navigation to try alternatives. Preview choices are saved in this browser and do not change the production design. The picker is only included when running `hugo server`.

Only the test task needs Node and Playwright; mise resolves Node 24 on demand, and the test task installs the locked test dependencies and Chromium. The suite builds into a temporary directory and uses a local preview server, with YouTube requests mocked so tests don’t depend on third-party playback. On Linux, Playwright may also require system packages; see its [browser setup instructions](https://playwright.dev/docs/browsers#install-system-dependencies).

The generated `public/` directory isn’t tracked.

## Deployment

[The Pages workflow](.github/workflows/pages.yml) runs the tests and builds the site on pull requests. Successful builds from `main` publish `public/` to GitHub Pages. You can also run the workflow manually against `main` from the Actions tab.

In **Settings → Pages**, set **Source** to **GitHub Actions**, keep the custom domain set to `maltson.com`, and leave **Enforce HTTPS** enabled. The existing DNS records stay at Hover; switching the build source does not change where the domain points. After a cutover, verify the homepage, `/speaking/`, and a talk page on `https://maltson.com/`.

## Roadmap

1. Professional profile and speaking archive, including a design preview.
2. Writing templates and RSS, if and when there’s something to publish.
3. Publish the Hugo build on GitHub Pages and verify the domain cutover.
4. Revisit syndication once there’s enough publishing to justify it. Keep social distribution separate from the site build.

## Content

Edit the introduction in `content/_index.md` and the bio in `content/about.md`. In `content/speaking/`, keep one Markdown file per talk. List the conferences under `events` and keep confirmed `recordings` and `slides` as labelled URLs. The homepage’s selected talks and the speaking archive preview the first recording when it’s on YouTube; talk pages preview every YouTube recording. Players load when selected, and the original links still work without JavaScript. When one deck was used at multiple events, list it once. Put the full abstract in the Markdown body and keep the front matter `description` short for metadata. Set `featured: true` and a `weight` to select and order homepage talks.

To reorder the Speaking page, move talk slugs up or down in `data/speaking.json`. The slug is the filename without `.md`. Talks not listed there still appear at the end, alphabetically by title. The homepage’s featured order is unaffected.

Talk information came from Arthur’s recording links, the legacy site, [Speaker Deck](https://speakerdeck.com/amaltson), and public event pages.

The previous Jekyll site was based on Elle Kasai’s [ResumeCards](https://github.com/ellekasai/resumecards).
