# maltson.com

Arthur Maltson’s professional profile and speaking archive. Hugo renders the site from Markdown without a separate JavaScript or CSS build tool.

## Preview

```sh
mise install
mise exec -- hugo server
```

Open <http://localhost:1313/>. To check the production build locally:

```sh
mise exec -- hugo --minify --panicOnWarning
```

The generated `public/` directory isn’t tracked. The redesign branch does not deploy anywhere.

## Content

Edit the introduction in `content/_index.md` and the bio in `content/about.md`. In `content/speaking/`, keep one Markdown file per talk and add each delivery under `appearances`, newest first. The archive groups appearances by event year; omit the year when only a deck upload date is known. Only include confirmed recording and slide URLs. Set `featured: true` and a `weight` to select and order homepage talks; the homepage uses the first appearance.

Talk and profile information came from the legacy site, [Speaker Deck](https://speakerdeck.com/amaltson), and public event pages. LinkedIn did not expose the profile or Featured page to automated access, so the recording list may be incomplete.

The previous Jekyll site was based on Elle Kasai’s [ResumeCards](https://github.com/ellekasai/resumecards).
