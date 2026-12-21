// Read-only check of the same public Webflow markup the isolated beta portal reads.
import assert from 'node:assert/strict';
import preview from '../webflow/round3/preview.cjs';
import { parseHTML } from 'linkedom';

const site = 'https://blbd.webflow.io';
const feed = preview.component('src/lib/published-content.ts', {
  'server-only': {}, './admin/environment': {betaIsIsolated: () => true},
});
const plans=await feed.publishedPlans();
assert.ok(plans?.heading && plans?.intro);
assert.equal(Object.keys(plans.taglines).length,4);
const posts=await feed.publishedJournal();
assert.ok(posts.length,'The public journal should have at least one article.');
assert.equal(new Set(posts.map(p=>p.slug)).size,posts.length);
for (const post of posts.slice(0,3)) {
  const body=await feed.articleParagraphs(post.slug);
  assert.ok(body.length,post.slug);
}
for(const path of ['/blog','/author','/join','/privacy-policy','/blog-posts/'+posts[0].slug,'/checkout','/reset-password']) {
  const response=await fetch(site+path);
  assert.equal(response.status,200,path);
  const {document:d}=parseHTML(await response.text());
  assert.equal(d.documentElement.getAttribute('data-wf-site'),'693b4fc98a599c12cbf30e36');
  assert.ok(d.querySelector('script[src*="blbdbetapublictheme"]'),path);
  assert.equal(d.querySelectorAll('.bb-nav').length,1,path);
  assert.equal(d.querySelectorAll('.bb-foot').length,1,path);
  assert.equal(d.querySelectorAll('.navbar-component,.footer').length,0,path);
  assert.equal(d.querySelector('.bb-brand').getAttribute('href'),'/');
  assert.equal(d.querySelector('.bb-actions a').getAttribute('href'),'/log-in');
  assert.doesNotMatch(d.title,/Starfire|Webflow Memberships/i);
}
console.log('PASS public membership copy, journal feed, article text and native beta templates');
