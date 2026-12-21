# BLBD Round 3 beta

| Page | Figma desktop | Figma mobile | Published from |
| --- | --- | --- | --- |
| [Home](https://blbd.webflow.io/) | [2023-3](https://www.figma.com/design/qpSrEqHaFlRJGrnoWpnaDy/BLBD?node-id=2023-3) | [2023-668](https://www.figma.com/design/qpSrEqHaFlRJGrnoWpnaDy/BLBD?node-id=2023-668) | Webflow beta |
| [Member dashboard](https://blbd-git-feat-admin-portal-illi1s-projects.vercel.app/dashboard) | [2023-368](https://www.figma.com/design/qpSrEqHaFlRJGrnoWpnaDy/BLBD?node-id=2023-368) | [2023-1033](https://www.figma.com/design/qpSrEqHaFlRJGrnoWpnaDy/BLBD?node-id=2023-1033) | Vercel Preview |

Home is editable in Webflow. Keep `home.html` in sync with Designer changes.
The [dashboard template](https://blbd.design.webflow.com/?locale=en&pageId=6ad905e4f5abb8b13b1666e2) is a draft with sample content. Keep it unpublished. Its links lead to the portal, where `src/components/round3/RoundDashboard.tsx` renders account data and handles interactions.

Both Webflow templates load `public/round3/theme.css` and their own page stylesheet from the beta branch URL. The portal imports the theme and dashboard styles directly. Keep shared colors, type, navigation and footer styles in the theme. Check both sides of the 767px breakpoint. Deploy asset changes before publishing any Webflow markup that depends on them.

## Checks from the repository root

- `node webflow/round3/preview.cjs` serves Home and a static dashboard at [localhost](http://127.0.0.1:4371/) and [/dashboard](http://127.0.0.1:4371/dashboard). The previews use real link and form targets.
- `/export` and `/export/dashboard` prepare editable Webflow clipboard data. Preserve literal anchor attributes and check published URLs after import.
- `node scripts/verify-round3.mjs` checks local member fixtures. Add `--live` for read-only checks of published links, form destination, sign-in scripts, access redirects and draft exclusions. These checks never submit forms or change member data.
- Run `npm run build` before committing. Follow the repository release instructions and check all pending changes before any site-wide Webflow publication.
