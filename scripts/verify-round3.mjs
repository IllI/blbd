// Read-only checks for the published beta and a local, synthetic member view.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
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
      const auth=documentOf(await response.text());
      const form=auth.querySelector('form[data-wf-user-form-type]');
      assert.equal(form?.dataset.wfUserFormType,url==='/log-in'?'login':'signup');
      for(const [id,file,controller] of [
        ['blbdbetapasswordloader','password-bootstrap','blbd-auth.js'],
        ['blbdbetasocialloader','social-bootstrap','blbd-social.js'],
        ['blbdbetaauthlayout','auth-layout',null],
      ]) {
        const scripts=[...auth.querySelectorAll('script[src]')].filter(s=>s.src.toLowerCase().includes(id));
        assert.equal(scripts.length,1,url+' '+id);
        const src=new URL(scripts[0].src);
        assert.equal(src.origin,'https://cdn.prod.website-files.com');
        const loader=await fetch(src);
        assert.ok(loader.ok,id+' HTTP '+loader.status);
        const source=await loader.text();
        const expected=readFileSync(new URL('../webflow/portal-migration/'+file+'.js',import.meta.url),'utf8');
        assert.equal(source.replaceAll('\r\n','\n').trim(),expected.replaceAll('\r\n','\n').trim());
        if(!controller) {
          assert.ok(auth.head.contains(scripts[0]));
          assert.equal((await fetch(portal+'/round3/auth.css')).status,200);
          continue;
        }
        const target=source.match(/script\.src = '([^']+)'/)?.[1];
        assert.equal(target,portal+'/'+controller);
        const script=await fetch(target,{headers:{Origin:site},redirect:'error'});
        assert.equal(script.status,200,controller);
        assert.ok(['*',site].includes(script.headers.get('access-control-allow-origin')));
        const hash=createHash('sha256').update(new Uint8Array(await script.arrayBuffer())).digest('base64');
        assert.ok(source.includes("script.integrity = 'sha256-"+hash+"'"),controller+' integrity');
      }
    }
  }
  for(const path of ['/members/dashboard','/admin/newsletter','/admin/portal','/admin/accounts']) {
    assert.equal((await fetch(site+path,{redirect:'manual'})).status,404);
  }
  console.log('PASS live beta Home links, form target, auth loaders, portal guard and draft exclusions');
}
