// Read-only checks for the published beta and a local, synthetic member view.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import preview from '../webflow/round3/preview.cjs';

const documentOf = html => parseHTML(html).document;
const render = (profile, goals) => documentOf(preview.dashboard(profile, goals));
const sample = render();
assert.equal(sample.querySelectorAll('main .r-slot').length,10);
assert.equal(sample.querySelectorAll('main .r-locked').length,6);
assert.equal(sample.querySelectorAll('main .r-empty').length,3);
assert.equal(sample.querySelectorAll('main [role=switch]').length,2);
assert.equal(sample.querySelectorAll('main a[href^="/admin"]').length,0);
assert.equal(sample.querySelectorAll('main .r-post').length,2);
assert.equal(sample.querySelector('main .r-goal strong').textContent,'Go to India');
const privateView = render({is_public:false,show_goals_publicly:false},[]);
assert.equal(privateView.querySelectorAll('.r-empty').length,4);
assert.equal(privateView.querySelectorAll('.r-switch[aria-checked=false]').length,2);
assert.ok(privateView.querySelectorAll('.r-switch')[1].hasAttribute('disabled'));
const supporter = render({membership_tier:'supporter',is_admin:true},[]);
assert.equal(supporter.querySelectorAll('.r-locked').length,0);
assert.equal(supporter.querySelectorAll('.r-empty').length,10);
assert.equal(supporter.querySelectorAll('a[href^="/admin"]').length,2);
assert.ok(supporter.querySelector('a[href="/community"]'));
console.log('PASS local dashboard fixtures, goal limits, profile privacy and account links');
if (process.argv.includes('--live')) {
  const site = 'https://blbd.webflow.io';
  const portal = 'https://blbd-git-feat-admin-portal-illi1s-projects.vercel.app';
  const home = documentOf(await (await fetch(site)).text());
  assert.equal(home.documentElement.getAttribute('data-wf-site'), '693b4fc98a599c12cbf30e36');
  const expected = documentOf(readFileSync(new URL('../webflow/round3/home.html',import.meta.url),'utf8'));
  const links = doc => [...doc.querySelectorAll('main a')].map(a=>a.getAttribute('href'));
  assert.deepEqual(links(home),links(expected));
  assert.equal(home.querySelectorAll('main').length,1);
  for (const href of links(home)) {
    if (href.startsWith('#')) assert.ok(home.getElementById(href.slice(1)));
  }
  const newsletter=home.querySelector('main form');
  assert.equal(newsletter.getAttribute('action'),portal+'/api/newsletter/subscribe');
  const anon=await fetch(portal+'/dashboard',{redirect:'manual'});
  assert.equal(anon.status,307);
  assert.equal(new URL(anon.headers.get('location'),portal).pathname,'/login');
  for(const url of ['/log-in','/sign-up','/blog']) {
    const response=await fetch(site+url);
    assert.equal(response.status,200);
    if(url!=='/blog') {
      const html=await response.text();
      assert.match(html,/blbdbetapasswordloader/i);
      assert.match(html,/blbdbetasocialloader/i);
    }
  }
  for(const path of ['/members/dashboard','/admin/newsletter','/admin/portal','/admin/accounts']) {
    assert.equal((await fetch(site+path,{redirect:'manual'})).status,404);
  }
  console.log('PASS live beta Home links, form target, auth loaders, portal guard and draft exclusions');
}
