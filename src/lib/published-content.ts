import 'server-only';
import { DomUtils, parseDocument } from 'htmlparser2';
import { betaIsIsolated } from './admin/environment';
import type { WebflowPost } from './webflow';
import { TIERS, TIER_ORDER } from './tiers';
import type { MembershipTier } from './types';

// The beta Preview has no CMS API credential. Only consume public, published
// markup from the verified site, never arbitrary URLs, embeds or raw HTML.
const origin = 'https://blbd.webflow.io';
async function published(path: string) {
  if (!betaIsIsolated()) return null;
  try {
    const response = await fetch(origin + path, {
      redirect: 'error', signal: AbortSignal.timeout(3500),
      next: { revalidate: 300, tags: ['webflow-cms'] },
    });
    if (!response.ok) return null;
    const page = parseDocument(await response.text());
    return DomUtils.findOne(node => node.attribs['data-wf-site'] === '693b4fc98a599c12cbf30e36', page.children);
  } catch { return null; }
}

type Element = NonNullable<Awaited<ReturnType<typeof published>>>;
const has = (el: Element, name: string) => el.attribs.class?.split(/\s+/).includes(name) ?? false;
const byClass = (el: Element, name: string) => DomUtils.findOne(node => has(node, name), el.children);
function text(el: Element | null) {
  return el ? DomUtils.textContent(el).replace(/\s+/g, ' ').trim() : '';
}

export type PlanCopy = {
  heading: string;
  intro: string;
  taglines: Partial<Record<MembershipTier,string>>;
};
export async function publishedPlans(): Promise<PlanCopy | null> {
  const page = await published('/');
  const pricing = page && byClass(page, 'r-pricing');
  if (!pricing) return null;
  const taglines: PlanCopy['taglines'] = {};
  for (const el of DomUtils.findAll(n => n.name === 'article', pricing.children)) {
    const title = text(DomUtils.findOne(n => n.name === 'h3', el.children));
    const id = TIER_ORDER.find(key => TIERS[key].name === title);
    if (id) taglines[id] = text(DomUtils.findOne(n => n.name === 'p', el.children)).slice(0,140);
  }
  return {
    heading: text(DomUtils.findOne(n => n.name === 'h2', pricing.children)).slice(0,85),
    intro: text(DomUtils.findOne(n => n.name === 'p', pricing.children)).slice(0,350),
    taglines,
  };
}

export async function publishedJournal(): Promise<WebflowPost[]> {
  const page = await published('/blog');
  if (!page) return [];
  const posts = new Map<string,WebflowPost>();
  for (const link of DomUtils.findAll(n => n.name === 'a' && has(n, 'blog-item-link'), page.children)) {
    const slug = /^\/blog-posts\/([a-z0-9-]+)$/.exec(link.attribs.href)?.[1];
    const title = text(DomUtils.findOne(n => /^h[23]$/.test(n.name), link.children));
    if (!title || !slug || posts.has(slug)) continue;
    const src = DomUtils.findOne(n => n.name === 'img', link.children)?.attribs.src;
    const image = src?.startsWith('https://cdn.prod.website-files.com/') ? src : null;
    posts.set(slug,{ id: slug, slug, title, summary: text(byClass(link,'text-size-regular')) || null,
      thumbnailUrl: image, mainImageUrl: image, bodyHtml: null, publishedAt: null, featured: false });
  }
  return Array.from(posts.values());
}

export async function articleParagraphs(slug: string) {
  if (!/^[a-z0-9-]+$/.test(slug)) return [];
  const page = await published('/blog-posts/' + slug);
  const content = page && byClass(page, 'w-richtext');
  if (!content) return [];
  return DomUtils.findAll(n => /^(p|h[1-6]|li|blockquote)$/.test(n.name), content.children)
    .map(n => ({heading: n.name.startsWith('h'), value: text(n)})).filter(n => n.value);
}
