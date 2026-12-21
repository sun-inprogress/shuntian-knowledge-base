const industryInsightGroups=['行业专业媒体','专业机构','政府机构'];
function validIndustryInsight(row){
 const str=x=>typeof x==='string'&&x.trim().length>0;
 if(!row||!str(row.id)||!/^[-a-z0-9]+$/.test(row.id)||!industryInsightGroups.includes(row.group)||!['title','topic','type','publisher','author','sourceTitle','evidence','rationale','boundary','interpretation'].every(k=>str(row[k]))||!/^\d{4}-\d{2}(?:-\d{2})?$/.test(row.date)||!Array.isArray(row.watch)||!row.watch.length||!row.watch.every(str))return false;
 try{
  const u=new URL(row.url);
  return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&['paper.people.com.cn','m.cnfin.com','www.nature.com','www.cnesa.org','www.iea.org','www.nea.gov.cn','www.ndrc.gov.cn','www.miit.gov.cn','rmi.org'].includes(u.hostname);
 }catch{return false;}
}
function insightDetailMarkup(row){
 return '<div class="insight-detail-head"><div class="insight-meta"><span>'+esc(row.group)+'</span><span>'+esc(row.topic)+'</span><span>'+esc(row.type)+'</span><time datetime="'+esc(row.date)+'">'+esc(row.date)+'</time></div><h3 id="industry-insight-title">'+esc(row.title)+'</h3><p>'+esc(row.publisher)+' · '+esc(row.author)+'</p></div><div class="insight-detail-body"><section><h4>核心判断</h4><p>'+esc(row.evidence)+'</p></section><section><h4>为什么这么判断</h4><p>'+esc(row.rationale)+'</p></section><section class="insight-boundary"><h4>适用条件与限制</h4><p>'+esc(row.boundary)+'</p></section><section class="insight-interpretation"><h4>顺天装备阅读参考</h4><p>'+esc(row.interpretation)+'</p></section><section><h4>值得跟踪</h4><ul>'+row.watch.map(w=>'<li>'+esc(w)+'</li>').join('')+'</ul></section><div class="insight-source"><span>查看原文</span><a target="_blank" rel="noopener noreferrer" href="'+esc(row.url)+'">'+esc(row.sourceTitle)+'</a></div></div>';
}
async function renderIndustryInsights(parent){
 const root=document.createElement('section');root.className='industry-insights';root.setAttribute('aria-label','行业观点');
 root.innerHTML='<p class="status-text" role="status">正在加载行业观点…</p>';parent.querySelector('.page-body').insertAdjacentElement('afterend',root);
 try{
  const result=await fetch('./industry-insights.json?v=3');if(!result.ok)throw Error();
  const raw=await result.json(),seen=new Set();if(!Array.isArray(raw))throw Error();
  const rows=raw.filter(r=>validIndustryInsight(r)&&!seen.has(r.id)&&seen.add(r.id)).sort((a,b)=>b.date.localeCompare(a.date));
  if(!root.isConnected)return;
  if(!rows.length){root.textContent='暂无观点。';return;}
  const groups=['全部观点',...industryInsightGroups];
  root.innerHTML='<div class="insight-toolbar"><div class="insight-filters" role="group" aria-label="按发布来源筛选">'+groups.map((g,i)=>'<button type="button" aria-pressed="false" data-insight-filter="'+i+'">'+esc(g)+' <span>'+(i?rows.filter(r=>r.group===g).length:rows.length)+'</span></button>').join('')+'</div></div><div class="insight-layout"><div class="insight-directory"><h3>观点目录</h3><div class="insight-list" role="group" aria-label="选择观点"></div></div><article class="insight-detail" tabindex="-1" aria-labelledby="industry-insight-title" id="industry-insight-current"></article></div>';
  const list=root.querySelector('.insight-list'),detail=root.querySelector('.insight-detail');
  let selectedFilter=0,selectedId='';
  function show(row,focus){
   if(!row)return;
   selectedId=row.id;
   list.querySelectorAll('button[data-insight-id]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.insightId===row.id)));
   detail.innerHTML=insightDetailMarkup(row);
   if(focus){detail.focus({preventScroll:true});if(detail.getBoundingClientRect().top>window.innerHeight*.55)detail.scrollIntoView({block:'start'});}
  }
  function filter(i){
   selectedFilter=i;
   root.querySelectorAll('button[data-insight-filter]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.insightFilter)===i)));
   const items=rows.filter(r=>!i||r.group===groups[i]);
   list.innerHTML=items.map(r=>'<button type="button" data-insight-id="'+esc(r.id)+'" aria-controls="industry-insight-current" aria-pressed="false"><span>'+esc(r.publisher)+' · '+esc(r.date)+'</span><strong>'+esc(r.title)+'</strong></button>').join('');
   show(items.find(r=>r.id===selectedId)||items[0],false);
  }
  root.addEventListener('click',event=>{
   const tab=event.target.closest('button[data-insight-filter]');
   if(tab){const i=Number(tab.dataset.insightFilter);if(i!==selectedFilter&&groups[i])filter(i);return;}
   const pick=event.target.closest('button[data-insight-id]');if(pick)show(rows.find(r=>r.id===pick.dataset.insightId),true);
  });
  filter(0);
 }catch{if(root.isConnected)root.innerHTML='<p class="status-text error-text" role="status">行业观点暂时无法加载，请刷新重试。</p>';}
}
