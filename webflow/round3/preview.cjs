// Local-only design fixture and native template export. No account, cookies or env files.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const site = 'https://blbd.webflow.io';
function component(filename, mocks = {}) {
  const full = path.join(root, filename);
  const code = ts.transpileModule(read(filename), {compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
  }}).outputText;
  const exports = {};
  function local(id) {
    if (Object.hasOwn(mocks,id)) return mocks[id];
    if (id.endsWith('.css')) return {};
    if (id === 'next/link') return {default:'a'};
    if (id === '@/lib/env') return {SITE_URL:site};
    if (id === '@/lib/supabase/client') return {createClient:()=>({})};
    if (id.startsWith('@/') || id.startsWith('.')) {
      const base = id.startsWith('@/') ? 'src/' + id.slice(2) : path.relative(root,path.resolve(path.dirname(full),id));
      return component(base + (fs.existsSync(path.join(root,base+'.tsx')) ? '.tsx' : '.ts'), mocks);
    }
    return require(id);
  }
  new Function('require','exports',code)(local,exports);
  return exports;
}
function dashboard(profile = {}, fixtureGoals) {
  const {RoundDashboard} = component('src/components/round3/RoundDashboard.tsx');
  const member = {id:'fixture',display_name:'Jonas Goldstein',created_at:'2026-10-29T12:00:00Z',
    membership_tier:'free',is_public:true,show_goals_publicly:true,...profile};
  const goals = [{id:'one',title:'Go to India',position:1,category:'living',target_date:'2030-01-28',description:'Yoga'}];
  const posts = [
    {title:'Collaboration with like-minded people',slug:'breaking-the-stigma-mental-health-awareness',summary:'Connect with people who share your goals.'},
    {title:'Connection and community through events',slug:'embracing-entrepreneurship-the-rise-of-gen-z-entrepreneurs',summary:'Meet other members in person and online.'},
  ];
  const html = renderToStaticMarkup(React.createElement(RoundDashboard,{member,goals:fixtureGoals ?? goals,comments:[],posts}));
  return html.slice(html.indexOf('<main>'));
}
const server = http.createServer((req,res)=>{
  const file = new URL(req.url,'http://localhost').pathname;
  if (/^\/round3\/[\w.-]+\.(png|svg|ttf|css)$/.test(file)) {
    const src = path.join(root,'public',file);
    if (fs.existsSync(src)) {
      res.setHeader('Content-Type', {png:'image/png',svg:'image/svg+xml',ttf:'font/ttf',css:'text/css'}[file.split('.').pop()]);
      return res.end(fs.readFileSync(src));
    }
  }
  if (!['/','/dashboard','/export','/export/dashboard'].includes(file)) {res.writeHead(404);return res.end();}
  const dash = file.endsWith('/dashboard');
  res.setHeader('Content-Type','text/html; charset=utf-8');
  const css = dash ? read('src/app/globals.css')+read('public/round3/dashboard.css') : read('public/round3/home.css');
  res.end(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>BLBD · ${dash?'Dashboard':'Home'} · Round 3</title>
    <style>body{margin:0}</style><link rel="stylesheet" href="/round3/theme.css"><style>${css}</style>
    <body>${dash?dashboard():read('webflow/round3/home.html')}
    ${file.startsWith('/export')?'<script>'+read('webflow/round3/export.js')+'</script>':''}</body></html>`);
});
const port = Number(process.argv[2] || 4371);
module.exports = {dashboard,component};
if (require.main === module) server.listen(port,'127.0.0.1',()=>console.log('Home and dashboard previews at http://127.0.0.1:' + port + '/ and /dashboard'));
