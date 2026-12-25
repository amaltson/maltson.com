# maltson.com

Arthur Maltson’s professional profile and speaking archive. Hugo renders the site from Markdown without a separate JavaScript or CSS build tool.

## Preview

```sh
mise install
mise exec -- hugo server
```

Open <http://localhost:1313/> and expand **Preview design** beneath the navigation. Fonts, palette and appearance can be changed independently. Choices are saved in this browser, not committed to the site. The picker is only included when running `hugo server`.

To check the production build locally:

```sh
mise exec -- hugo --minify --panicOnWarning
```

The generated `public/` directory isn’t tracked. The redesign branch does not deploy anywhere.

## Roadmap

1. Professional profile and speaking archive, including a design preview.
2. Writing templates and RSS, if and when there’s something to publish.
3. Pick a host, verify existing URLs and plan the domain cutover.
4. Revisit syndication once there’s enough publishing to justify it. Keep social distribution separate from the site build.

## Content

Edit the introduction in `content/_index.md` and the bio in `content/about.md`. In `content/speaking/`, keep one Markdown file per talk. List the conferences under `events` and keep confirmed `recordings` and `slides` as labelled URLs. The homepage’s selected talks and the speaking archive preview the first recording when it’s on YouTube; talk pages preview every YouTube recording. Players load when selected, and the original links still work without JavaScript. When one deck was used at multiple events, list it once. Put the full abstract in the Markdown body and keep the front matter `description` short for metadata. Set `featured: true` and a `weight` to select and order homepage talks.

Talk information came from Arthur’s recording links, the legacy site, [Speaker Deck](https://speakerdeck.com/amaltson), and public event pages.

The previous Jekyll site was based on Elle Kasai’s [ResumeCards](https://github.com/ellekasai/resumecards).
