(function(){
 const base='./event-archive/';
 const add=(t,c,v)=>{const n=document.createElement(t);if(c)n.className=c;if(v)n.textContent=v;return n};
 const external=(href,txt)=>{const a=add('a','ea-link',txt);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a};
 const internal=(href,txt)=>{const a=add('a','ea-link',txt);a.href=href;return a};
 const route=(kind,id)=>'#activity-'+kind+'='+id;
 function header(parent,title){const h=add('h3','ea-subtitle',title);parent.append(h);return h}
 function headingWithCount(parent,label,count){
  const row=add('div','ea-section-heading');row.append(add('h3','ea-subtitle',label),add('span','ea-meta',count));parent.append(row);
 }
 function materials(target,e,sheet){
  const photos=e.materials.filter(d=>d.image), articles=e.materials.filter(d=>!d.image);
  const layout=add('div','ea-material-workspace');
  const pane=add('section','ea-image-pane'), side=add('section','ea-reference-pane');
  headingWithCount(pane,'活动视觉与现场',photos.length+' 张');
  const figure=add('figure','ea-feature-photo'), imageLink=external(photos[0].image,''), image=add('img'), caption=add('figcaption','ea-feature-caption');
  const text=add('div','ea-feature-copy'), title=add('h4'), description=add('p','ea-description'), phase=add('span','ea-phase-label'), index=add('span','ea-photo-position');
  index.setAttribute('aria-live','polite');imageLink.className='ea-photo';imageLink.append(image);
  const source=external(photos[0].url,'查看作品');
  text.append(title,description);caption.append(text,source);
  const frame=add('div','ea-photo-frame');frame.append(imageLink,phase,index);
  figure.append(frame,caption);pane.append(figure);
  const filters=add('div','ea-material-filters');filters.setAttribute('role','group');filters.setAttribute('aria-label','物料类别');
  const picks=add('div','ea-thumbs');picks.setAttribute('role','group');picks.setAttribute('aria-label','切换图片');
  function showPhoto(i){
   const d=photos[i];image.src=d.image;image.alt=d.title;imageLink.href=d.image;imageLink.setAttribute('aria-label','打开大图：'+d.title);
   title.textContent=d.title;description.textContent=d.note;phase.textContent=d.group||d.phase;source.href=d.url;source.textContent=d.kind==='作品集'?'查看原作品':'对应报道';index.textContent=(i+1)+' / '+photos.length;
   picks.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  }
  photos.forEach((d,i)=>{
   const b=add('button','ea-thumb');b.type='button';b.dataset.group=d.group||d.phase;
   const img=add('img');img.src=d.image;img.alt='';img.loading='lazy';
   b.append(img,add('span','',d.title));b.addEventListener('click',()=>showPhoto(i));picks.append(b);
  });
  const groups=[...new Set(photos.map(x=>x.group||x.phase))];
  for(const group of ['全部',...groups]){
   const b=add('button','ea-material-filter',group);b.type='button';b.setAttribute('aria-pressed',String(group==='全部'));
   b.addEventListener('click',()=>{
    filters.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
    picks.querySelectorAll('button').forEach(el=>{el.hidden=group!=='全部'&&el.dataset.group!==group});
    showPhoto(group==='全部'?0:photos.findIndex(x=>(x.group||x.phase)===group));
   });filters.append(b);
  }
  pane.insertBefore(filters,figure);pane.append(picks);showPhoto(0);
  headingWithCount(side,'活动传播档案',articles.length+' 篇');
  const list=add('ul','ea-article-list');
  for(const d of articles){
   const row=add('li'),text=add('div','ea-article-text'),t=external(d.url,d.title);
   t.className='ea-document-title';text.append(add('span','ea-phase-label',d.phase),t,add('p','ea-description',d.note));
   row.append(text);list.append(row);
  }
  side.append(list);
  const tools=add('section','ea-archive-tools');
  tools.append(add('h3','ea-subtitle','归档工具'),sheet);
  side.append(tools);
  layout.append(pane,side);target.append(layout);
 }
 function reviews(target,e){
  const overview=add('div','ea-review-overview');
  const verdict=add('section','ea-verdict');
  const lead=e.id==='shanghai-ldes'?'展台落地与传播已核实':'讨论、发布、参观均完成';
  verdict.append(add('p','ea-verdict-label','复盘结论'),add('h3','ea-verdict-head',lead),add('p','ea-verdict-detail',e.verdict));
  const verified=add('section','ea-evidence');
  verified.append(add('h3','ea-subtitle','已核实成果'));
  const results=add('ul','ea-result-list');
  for(const [label,result] of e.evidence){
   const item=add('li'), copy=add('div','ea-result-copy');copy.append(add('strong','',label),add('p','',result));
   item.append(copy);results.append(item);
  }
  verified.append(results);overview.append(verdict,verified);target.append(overview);
  header(target,'执行过程与工作产出');
  const steps=add('div','ea-timeline');
  const labels=add('div','ea-timeline-header');
  labels.append(add('span','','阶段'),add('span','','实际开展'),add('span','','对应产出'));
  steps.append(labels);
  for(const [phase,title,work,effect] of e.stages){
   const row=add('article','ea-timeline-row'),task=add('div','ea-timeline-task'),outcome=add('div','ea-timeline-result');
   task.append(add('h4','',title),add('p','',work));outcome.append(add('p','',effect));
   row.append(add('span','ea-phase-label',phase),task,outcome);steps.append(row);
  }
  target.append(steps);
  const columns=add('div','ea-review-columns');
  for(const [title,rows,css] of [['下次改进',e.improvements,'ea-improvements'],['待内部核对',e.gaps,'ea-open-items']]){
   const block=add('section','ea-review-column '+css);header(block,title);
   const list=add('dl','ea-notes');for(const [k,v] of rows){list.append(add('dt','',k),add('dd','',v));}block.append(list);columns.append(block);
  }
  target.append(columns);
 }
 window.renderEventArchive=function(parent,kind){
  if(!parent)return;
  const isMaterials=kind==='materials';
  const shell=add('section','event-archive');shell.setAttribute('aria-labelledby','event-archive-title');
  const intro=add('div','ea-titlebar'),titleGroup=add('div');
  const title=add('h2','section-title',isMaterials?'活动物料':'活动复盘');title.id='event-archive-title';titleGroup.append(title);
  const sheet=isMaterials?internal(base+'materials-template.xlsx','下载物料台账模板'):null;
  if(sheet){sheet.className='ea-download';sheet.download='活动物料台账模板.xlsx';}
  intro.append(titleGroup);
  const pick=add('div','ea-pick');pick.setAttribute('role','group');pick.setAttribute('aria-label','切换活动');
  const body=add('div','ea-event'),pending=add('p','ea-meta','正在加载…');pending.setAttribute('role','status');
  body.append(pending);shell.append(intro,pick,body);
  parent.insertBefore(shell,parent.querySelector('#files-in-category')||null);
  parent.classList.add('ea-custom-detail');
  const existingText=parent.querySelector('.page-body');if(existingText)parent.append(existingText);
  fetch(base+'events.json?v=4').then(r=>{if(!r.ok)throw Error();return r.json()}).then(events=>{
   if(!shell.isConnected)return;
   function show(e){
    pick.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.event===e.id)));
    body.replaceChildren();
    const h=add('div','ea-event-head');
    const top=add('div','ea-event-top'), info=add('div','ea-event-info');
    info.append(add('h3','ea-event-name',e.title),add('p','ea-meta',e.date+' · '+e.place+' · '+e.role));
    top.append(info);h.append(top);
    body.append(h);
    if(isMaterials)materials(body,e,sheet);else reviews(body,e);
   }
   for(const e of events){
    const b=add('button','ea-pick-button');b.type='button';b.setAttribute('aria-label',e.title);b.append(add('span','',e.title),add('small','',e.date.slice(5)));b.dataset.event=e.id;b.addEventListener('click',()=>{
     history.replaceState(history.state,'',location.pathname+location.search+route(kind,e.id));show(e);
    });pick.append(b);
   }
   const parsed=location.hash.match(/^#activity-(?:materials|reviews)=([a-z-]+)$/);
   show(events.find(e=>e.id===parsed?.[1])||events[0]);
  }).catch(()=>{if(shell.isConnected){pending.textContent='资料暂时无法加载，请刷新重试。';body.replaceChildren(pending);}});
 };
})();
