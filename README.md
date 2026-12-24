# astro-starlight-starter

A docs-site starter: **Astro 7 + Starlight** with a full-height icon sidebar and a top bar with tabs.

**Live demo: https://starlight-starter.pages.dev**

- Full-height **sidebar** (logo, search, an icon per section, language menu, links), a **top bar** with **tabs** (Guide | Reference), your links and a light/dark toggle, breadcrumbs, and an "On this page" column
- A **home page** with a start card, steps and icon cards; **groups** with landing pages, content types (overview, quickstart, how-to, tutorial, reference) with a type filter
- **Copy page** button (Markdown), "Open in ChatGPT / Claude", print / save as PDF, and previous / next arrows on every article
- A **"Was this helpful?"** widget backed by a Cloudflare Pages Function (Resend)
- Inter for text and Geist Mono for code (self-hosted), violet accent that you can swap in one place, light + dark, WCAG AA checked
- Strict hash-based CSP, `pnpm validate:docs` (frontmatter + links), unit, axe and CSP tests, Lighthouse budgets

## Use it

1. Click **Use this template** on GitHub, or `gh repo create my-docs --template milzamsz/astro-starlight-starter`.
2. `pnpm install && pnpm dev`
3. Edit `src/config/site.config.ts` (name, and `url`: it is the demo address until you change it) and `src/config/docs.config.ts` (tabs, groups, header links, home steps, strings).
4. Replace the articles in `src/content/docs/docs/<group>/` (each group needs an `index.mdx`).
5. Set your brand color in `src/styles/starlight.css` (`--docs-accent`, `--docs-accent-text`, `--docs-accent-contrast`).

```bash
pnpm dev            # http://localhost:4321
pnpm lint           # oxlint, eslint, stylelint, astro check, validate:docs, secret scan
pnpm test           # unit tests
pnpm build && pnpm test:e2e   # layout, axe (light + dark), CSP, search
pnpm cf:deploy      # wrangler pages deploy dist
```

The docs under `/docs` explain every option. Requirements: Node 26, pnpm 12.

## License

MIT
