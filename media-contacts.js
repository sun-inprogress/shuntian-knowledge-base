(function(){
 function link(label,href){
  if(!/^(https:\/\/|mailto:|tel:\+)/.test(href))return '';
  const external=href.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':'';
  return '<a href="'+esc(href)+'"'+external+'>'+esc(label)+'</a>';
 }
 function entry(e){
  return '<li class="mc-entry"><div class="mc-identity"><span class="mc-badge '+(e.tone==='editorial'?'mc-editorial':'')+'">'+esc(e.kind)+'</span><h4>'+esc(e.name)+'</h4></div>'+
   '<div class="mc-topic"><p>'+esc(e.angle)+'</p><p class="mc-note">'+esc(e.note)+'</p></div><div class="mc-links">'+e.links.map(([label,url])=>link(label,url)).join('')+'</div></li>';
 }
 function group(g){
  return '<section class="mc-group"><div class="mc-group-title"><h3>'+esc(g.label)+'</h3><p>'+esc(g.description)+'</p></div><ul role="list">'+g.entries.map(entry).join('')+'</ul></section>';
 }
 window.renderMediaContacts=async function(parent){
  const box=document.createElement('section');box.className='mc-directory';box.innerHTML='<h2 class="section-title">媒体联系人</h2><p role="status">正在加载媒体目录…</p>';
  parent.querySelector('.page-body').insertAdjacentElement('afterend',box);
  try{
   const r=await fetch('./media-contacts.json?v=2');if(!r.ok)throw Error();
   const d=await r.json();if(!box.isConnected)return;
   const total=d.groups.reduce((n,g)=>n+g.entries.length,0);
   const buttons=[{id:'all',label:'全部渠道',count:total},...d.groups.map(g=>({id:g.id,label:g.label,count:g.entries.length}))];
   const buttonMarkup=buttons.map(b=>'<button type="button" data-mc-filter="'+esc(b.id)+'" aria-pressed="'+(b.id==='all')+'">'+esc(b.label)+' <span>'+b.count+'</span></button>').join('');
   box.innerHTML='<h2 class="section-title">媒体联系人</h2>'+
    '<div class="mc-overview"><p>先按选题找渠道，再按入口用途对接。新闻线索、商业合作和联盟咨询分开处理。</p><time datetime="'+esc(d.checked)+'">核对日期 '+esc(d.checked)+'</time></div>'+
    '<div class="mc-filters" role="group" aria-label="按渠道类型筛选">'+buttonMarkup+'</div>'+
    '<div class="mc-results" aria-live="polite">'+d.groups.map(group).join('')+'</div>'+
    '<section class="mc-guide"><h3>按稿件选渠道</h3><div class="mc-guide-grid">'+d.guides.map(([title,body])=>'<div><h4>'+esc(title)+'</h4><p>'+esc(body)+'</p></div>').join('')+'</div>'+
    '<p class="mc-prep"><strong>投递准备：</strong>按平台要求命名；没有指定格式时，可用「【投稿】文章标题｜企业名称」。准备 Word 正文、简短摘要、可公开的图片与图注，并注明数据来源。涉及客户现场或项目数据，先确认对外使用权限。</p></section>';
   const filter=box.querySelector('.mc-filters'),list=box.querySelector('.mc-results');
   filter.addEventListener('click',event=>{
    const button=event.target.closest('[data-mc-filter]');if(!button)return;
    const key=button.dataset.mcFilter;
    filter.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    list.innerHTML=d.groups.filter(g=>key==='all'||g.id===key).map(group).join('');
   });
  }catch{if(box.isConnected)box.innerHTML='<h2 class="section-title">媒体联系人</h2><p class="error-text" role="status">媒体目录加载失败，请刷新页面重试。</p>';}
 };
})();
