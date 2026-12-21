# Editing BLBD beta

Open [BLBD BETA in Webflow](https://blbd.design.webflow.com/) and confirm the staging domain is **blbd.webflow.io**. The live site and the member portal share content.

| To change | Where to edit | Where it appears |
| --- | --- | --- |
| Mission, story, contact and membership introductions | Home, About Us and Join in the Pages panel | The corresponding public pages |
| Membership heading, introduction and plan taglines | Home → Membership section | Home, member checkout and the dashboard plan summaries |
| Article title, summary, thumbnail, featured image and body | CMS → Blog Posts | Journal, article pages, member journal and dashboard |
| Categories | CMS → Blog Categories | Article labels and category pages |
| Journal introduction, navigation and newsletter links | Blog or Blog Posts Template in Pages | The relevant page or template |
| Privacy information | Privacy Policy in Pages | The signup link and public footers |

## Publishing an article

1. Open **Blog Posts** and create or edit the item. Keep an existing article's slug when updating it so links and member comments stay connected.
2. Add a title, short summary, thumbnail, featured image and article body. Choose a category if applicable. Check the image crop on both mobile and desktop.
3. Publish the approved item to beta. The [journal](https://blbd.webflow.io/blog) lists published posts without a demo category filter. The two articles that were already editorial drafts remain drafts until approved.
4. Check the public article and the member journal. The portal caches published copy for five minutes. New content can take an additional refresh after revalidation.

## Important boundaries

- Keep tier names, prices and benefits aligned with billing. Changing text in Webflow does not change a Stripe charge or grant access to a feature.
- Profile data, goal progress, comments, permission changes, subscriber lists, email sends and billing stay in the authenticated portal.
- The privacy page is interim. Replace it with approved policy text before a public launch.
- Use the visible sections in the Navigator. Hidden legacy wrappers are rollback copies. Leave the old admin, member, template and demo pages in draft.
- A full site publish can include unrelated edits. Check pending changes and select only the Webflow staging domain for beta releases.

## Technical notes

The shared CSS is in `public/round3` and `src/app/round-portal.css`. Public pages load the stylesheet through the registered BLBDBetaPublicTheme header. Home and the two auth pages keep their dedicated styles. Native content remains editable in Webflow even when Designer does not load external CSS.

The beta server reads published Home copy and uses published Journal markup when API credentials are unavailable. Keep `.r-pricing`, the tier headings, `.blog-item-link`, the summary's `.text-size-regular` class and the article's rich text block intact. The fallback extracts text and links back to the fully formatted Webflow article. It never imports executable markup. Run `node scripts/verify-webflow-content.mjs` and `node scripts/verify-round3.mjs --live` after publication. Test local route fixtures with `node scripts/verify-member-pages.mjs`.

The Webflow backup taken before the public refresh is `6b289e9a6c731b3f8edeeb76`. Preserve any subsequent edits before considering a restore.
