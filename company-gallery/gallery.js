(function(){
 const path='./company-gallery/';
 const kinds=['全部','厂区外景','生产车间','办公与展陈'];
 window.renderCompanyGallery=function(parent){
  if(!parent)return;
  const shell=document.createElement('section');
  shell.className='company-gallery';shell.setAttribute('aria-labelledby','company-gallery-title');
  shell.innerHTML='<div class="file-heading"><h2 class="section-title" id="company-gallery-title">企业形象图库</h2></div><div class="cg-toolbar"><div class="cg-filters" role="group" aria-label="按场景筛选"></div><p class="cg-count" role="status">正在加载照片…</p></div><div class="cg-grid"></div><dialog class="cg-dialog" aria-labelledby="cg-preview-title"><header><h3 id="cg-preview-title"></h3><form method="dialog"><button class="cg-close" aria-label="关闭大图">关闭</button></form></header><img alt=""><section><p class="cg-preview-summary"></p><div class="cg-links"><a class="cg-preview-file" target="_blank" rel="noopener">打开官网版大图</a><a class="cg-preview-source" target="_blank" rel="noopener">查看来源</a></div></section></dialog>';
  parent.insertBefore(shell,parent.querySelector('#files-in-category')||null);
  const filters=shell.querySelector('.cg-filters'),grid=shell.querySelector('.cg-grid'),count=shell.querySelector('.cg-count'),dialog=shell.querySelector('dialog');
  function visit(entry){
   dialog.querySelector('h3').textContent=entry.title;
   const image=dialog.querySelector('img');image.src=path+entry.photo;image.alt=entry.title;
   dialog.querySelector('.cg-preview-summary').textContent=entry.summary+' · '+entry.width+' × '+entry.height+' px';
   dialog.querySelector('.cg-preview-file').href=path+entry.photo;dialog.querySelector('.cg-preview-source').href=entry.source;
   if(typeof dialog.showModal==='function')dialog.showModal();else window.open(path+entry.photo,'_blank','noopener');
  }
  function create(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el}
  function draw(entries,kind){
   const items=kind==='全部'?entries:entries.filter(entry=>entry.kind===kind);
   filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===kind)));
   grid.replaceChildren();
   items.forEach((entry,i)=>{
    const card=create('figure','cg-card');
    const open=create('button','cg-image-button');open.type='button';open.setAttribute('aria-label','查看大图：'+entry.title);open.addEventListener('click',()=>visit(entry));
    const img=create('img');img.src=path+entry.thumb;img.alt='';img.width=entry.width;img.height=entry.height;img.loading=i>2?'lazy':'eager';img.decoding='async';open.append(img);
    const caption=create('figcaption');
    caption.append(create('h3','',entry.title),create('p','cg-meta',entry.place+' · '+entry.kind+' · 官网发布'),create('p','',entry.summary));
    card.append(open,caption);grid.append(card);
   });
   count.textContent=items.length+' 张照片';
  }
  fetch(path+'items.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(entries=>{
   if(!shell.isConnected)return;
   for(const kind of kinds.filter(k=>k==='全部'||entries.some(e=>e.kind===k))){
    const button=create('button','cg-filter',kind);button.type='button';button.dataset.kind=kind;button.addEventListener('click',()=>draw(entries,kind));filters.append(button);
   }
   draw(entries,'全部');
  }).catch(()=>{if(shell.isConnected)count.textContent='照片暂时无法加载，请刷新重试。'});
 };
})();
