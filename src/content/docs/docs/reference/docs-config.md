---
title: docs.config.ts
description: Every option in src/config/docs.config.ts.
intro: Tabs, groups, links, home steps, strings and a few switches.
type: reference
sidebar:
  order: 1
---

| Option | Type | What it does |
| --- | --- | --- |
| `badge` | `string` | Small label next to the logo ("Docs") |
| `tabs[]` | `DocsTab` | `id`, `label`, `groups` (group ids) and optional `landing` (path below `/docs/`) |
| `groups[]` | `DocsGroup` | `id` (folder name), `title`, `description`, `icon` (lucide, shown in the sidebar and on the home card), `popular` (links on the home card) |
| `headerLinks[]` | `DocsHeaderLink` | Text links in the header (at the bottom of the sidebar on small screens): `label`, `href`, optional `primary` for a filled button |
| `startHref` | `string` | Target of the button in the start card on the docs home |
| `steps[]` | `DocsStep` | Numbered steps in the start card: `title`, `text`, `href` |
| `links[]` | `DocsLink` | Icon links at the bottom of the sidebar: `icon` (lucide), `label`, `href` |
| `ui` | per locale | Interface strings: home title, tagline and start card, page actions, feedback widget, content-type labels |
| `untranslated` | `string[]` | Paths below `/docs/` that exist in the default locale only |
| `helpHref` | `string` | Target of "Still need help?" |

`Localized` values are objects keyed by locale (`{ en: "Guides" }`); with more locales TypeScript requires every key.

The file must stay erasable TypeScript (no enums): `scripts/validate-docs.mjs` imports it directly.

See [Tabs and groups](/docs/guides/tabs-and-groups/) and [Add a language](/docs/guides/add-a-language/).
