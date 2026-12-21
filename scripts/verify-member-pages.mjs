// Render the actual route and shell components in isolation. No session or API writes.
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {parseHTML} from 'linkedom';
import preview from '../webflow/round3/preview.cjs';
import {pathToFileURL} from 'node:url';

export const pages = ['checkout','goals','profile','community','settings','blog','admin','admin/accounts','admin/newsletter'];
export async function renderPage(route, admin = true) {
  assert.ok(pages.includes(route));
  const profile = {id:'fixture',display_name:'Example Member',membership_tier:'free',is_admin:admin,
    created_at:'2026-10-29T12:00:00Z',is_public:true,show_goals_publicly:true};
  const user = {id:'fixture',email:'fixture@example.invalid'};
  const query = {data:[],select(){return this},eq(){return this},order(){return this},limit(){return this}};
  const db = {from:()=>query};
  const mocks = {
    'next/navigation':{usePathname:()=>'/'+route,useRouter:()=>({})},
    '@/lib/admin/environment':{betaIsIsolated:()=>true},
    '@/lib/admin/auth':{requireAdmin:async()=>{}},
    '@/lib/admin/mail':{mailConfiguration:()=>({canSend:false})},
    '@/lib/supabase/server':{getSessionProfile:async()=>({user,profile}),createClient:async()=>db},
    '@/lib/supabase/admin':{createAdminClient:()=>db},
    '@/lib/published-content':{publishedPlans:async()=>null},
    '@/lib/webflow':{webflowConfigured:()=>false,getPublishedPosts:async()=>[{id:'sample',title:'Collaboration',slug:'sample',summary:'Working together on our goals.'}]},
  };
  const load = file=>preview.component('src/'+file+'.tsx',mocks);
  const {PortalShell}=load('components/layout/PortalShell');
  let children=await load('app/(portal)/'+route+'/page').default({searchParams:Promise.resolve({tier:'supporter'})});
  if(route.startsWith('admin')) children=await load('app/(portal)/admin/layout').default({children});
  return renderToStaticMarkup(React.createElement(PortalShell,{profile,email:user.email,roundDashboard:true,children}));
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  for(const route of pages) {
    const html=await renderPage(route);
    const {document:d}=parseHTML('<html><body>'+html+'</body></html>');
    assert.equal(d.querySelectorAll('main h1').length,1,route);
    assert.ok(d.querySelector('.member-top .r-logo'));
    assert.equal(d.querySelectorAll('.portal-nav').length,0);
    assert.ok(d.querySelector('a[href="/admin"]'));
    if (route.startsWith('admin')) assert.equal(d.querySelector('nav[aria-label="Administration"] [aria-current]')?.getAttribute('href'),'/'+route);
    if(route==='checkout') {
      assert.equal(d.querySelectorAll('.r-pricing article').length,4);
      assert.equal(d.querySelector('.r-pricing [data-selected] h2').textContent,'Supporter');
      assert.equal(d.querySelectorAll('.r-pricing button').length,3);
    }
  }
  assert.ok(!(await renderPage('checkout',false)).includes('href="/admin'));
  console.log('PASS member and admin route fixtures, plan choices and role-specific navigation');
}
