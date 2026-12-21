// Loaded only by the local preview. Export editable Webflow elements and classes.
// Keep the dashboard draft anonymous. All account actions use the protected portal.
(() => {
  const beta = '693b4fc98a599c12cbf30e36';
  const portal = 'https://blbd-git-feat-admin-portal-illi1s-projects.vercel.app';
  const dashboard = location.pathname.endsWith('/dashboard');
  const root = document.querySelector('main');
  const nodes = [], styles = [], cache = new Map();
  const uid = () => crypto.randomUUID();
  const style = (name, parent) => {
    const key = parent + '/' + name;
    if (!cache.has(key)) {
      const item = { _id:uid(), fake:false, type:'class', name, namespace:'',
        comb:parent ? '&' : '',styleLess:'', variants:{}, children:[], origin:null, selector:null };
      styles.push(item);
      cache.set(key,item);
      if (parent) styles.find(s=>s._id===parent).children.push(item._id);
    }
    return cache.get(key)._id;
  };
  const tagTypes = { h1:'Heading',h2:'Heading',h3:'Heading',p:'Paragraph',div:'Block',
    a:'Link',br:'LineBreak',li:'ListItem',ul:'List',ol:'List',section:'Section' };
  function convert(el) {
    const _id = uid();
    if (el.nodeType===3) {
      if (!el.nodeValue.trim() && (el.nodeValue.includes('\n') || !el.parentElement.matches('h1,h2,h3,p,span,div.r-note'))) return;
      nodes.push({_id,text:true,v:el.nodeValue});
      return _id;
    }
    if (el.nodeType!==1) return;
    const tag = el.localName;
    const type = tagTypes[tag] || 'DOM';
    const classes=[];
    for (const name of el.classList) classes.push(style(name,classes.at(-1)));
    const attributes = [...el.attributes].filter(a=>a.name!=='class').map(({name,value})=>({
      name, value: ['src','srcset'].includes(name) && value.startsWith('/') ? portal + value : value
    }));
    const data = {tag,displayName:el.classList[0] || '',attr:{id:el.id},xattr:attributes.filter(a=>a.name!=='id' && a.name!=='href'),
      search:{exclude:false},visibility:{conditions:[],keepInHtml:{tag:'False',val:{}}}};
    if (type==='DOM') Object.assign(data,{attributes,slot:'',text:el.childNodes.length===1 && el.firstChild.nodeType===3,xattr:[]});
    if (type==='Block') data.text=el.childNodes.length===1 && el.firstChild.nodeType===3;
    if (type==='List') data.list={type:tag==='ol'?'ordered':'list',unstyled:true};
    if (type==='Link') {
      const href = el.getAttribute('href');
      data.link={mode:'external',href}; data.attr.href=href;
      data.button=false; data.block=el.children.length>0?'block':''; data.eventIds=[];
    }
    const node = {_id,type,tag,classes,children:[],data:type==='LineBreak'?{sym:{inst:'LineBreak'}}:data};
    nodes.push(node);
    node.children = [...el.childNodes].map(convert).filter(Boolean);
    return _id;
  }
  if (dashboard) {
    root.className='r-member-template';
    // This is a signed-out design surface, never a second member session.
    root.querySelectorAll('.avatar').forEach(el=>{
      el.textContent='BL';
      el.className='r-avatar ' + (el.closest('.r-account') ? 'r-avatar-small' : 'r-avatar-large');
      el.removeAttribute('style');
    });
    root.querySelector('.r-profile h3').textContent='BLBD member';
    root.querySelector('.r-profile small').textContent='Sign in to see your profile';
    root.querySelector('.r-account summary span').textContent='Member';
    root.querySelector('.r-hello span:last-child').textContent='friend.';
    root.querySelectorAll('button').forEach(button=>{
      const a=document.createElement('a');
      a.href=portal + (button.matches('.r-switch')?'/profile':'/dashboard');
      if (button.textContent==='Sign out') {
        button.textContent='Sign in';
        a.href='https://blbd.webflow.io/log-in';
      }
      a.className=button.className + ' r-member-action';
      a.innerHTML=button.innerHTML;
      if (button.getAttribute('aria-label')) a.setAttribute('aria-label',button.getAttribute('aria-label'));
      button.replaceWith(a);
    });
    root.querySelectorAll('a[href^="/"]').forEach(a=>a.href=portal + a.getAttribute('href'));
  }
  for (const sheet of ['theme',dashboard?'dashboard':'home']) {
    const link=document.createElement('link');
    link.rel='stylesheet'; link.href=portal+'/round3/'+sheet+'.css';
    root.append(link);
  }
  convert(root);
  const payload={nodes,styles,assets:[],ix1:[],ix2:{interactions:[],events:[],actionLists:[]},expandUserComponents:false};
  const meta={droppedLinks:0,dynBindRemovedCount:0,dynListBindRemovedCount:0,paginationRemovedCount:0,
    universalBindingsRemovedCount:0,unlinkedSymbolCount:0,codeComponentsRemovedCount:0,richTextComponentsStripped:false,sourceSiteId:beta};
  const output=document.createElement('textarea');
  output.setAttribute('aria-label','Webflow template');
  output.value=JSON.stringify({type:'@webflow/XscpData',payload,meta});
  document.body.replaceChildren(output);
})();
