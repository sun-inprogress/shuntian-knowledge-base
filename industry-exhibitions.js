(function(){
 const score=e=>10*(e.size+e.impact);
 const impactLabels={5:'跨产业或垂直旗舰',4:'行业专业平台',3:'细分技术交流'};
 const compare={
  composite:(a,b)=>score(b)-score(a)||b.impact-a.impact||b.size-a.size||a.date.localeCompare(b.date),
  size:(a,b)=>b.size-a.size||b.impact-a.impact||a.date.localeCompare(b.date),
  impact:(a,b)=>b.impact-a.impact||b.size-a.size||a.date.localeCompare(b.date)
 };
 function action(e){return '<span class="expo-action">'+esc(e.action)+'</span>';}
 function row(e,i,current){
  return '<li><button type="button" data-expo-id="'+esc(e.id)+'" aria-pressed="'+(e.id===current)+'" aria-controls="expo-detail"><span class="expo-rank">'+String(i+1).padStart(2,'0')+'</span><span class="expo-row-text"><strong>'+esc(e.short)+'</strong><small>'+esc(e.date+' · '+e.type)+'</small></span><span class="expo-row-score">'+score(e)+'</span></button></li>';
 }
 function detail(e,rank,tracks){
  return '<div class="expo-detail-head"><div class="expo-tags"><span>当前排序 '+rank+'</span><span>'+esc(e.type)+'</span><span>'+esc(e.fit)+'</span></div>'+
   '<h3 tabindex="-1">'+esc(e.name)+'</h3><p>2026 · '+esc(e.date+'　|　'+e.place)+'</p><div class="expo-tracks">'+e.tracks.map(t=>'<span>'+esc(tracks.get(t))+'</span>').join('')+'</div></div>'+
   '<div class="expo-detail-body"><dl class="expo-scores"><div><dt>综合分</dt><dd>'+score(e)+'<small> / 100</small></dd></div><div><dt>规模</dt><dd>'+e.size+'<small> / 5</small></dd></div><div><dt>行业影响</dt><dd>'+e.impact+'<small> / 5</small></dd></div></dl>'+
   '<div class="expo-metrics">'+e.metrics.map(([k,v,n])=>'<div><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong><small>'+esc(n)+'</small></div>').join('')+'</div>'+
   '<div class="expo-explain"><h4>行业影响</h4><p><b>'+esc(impactLabels[e.impact]||'行业交流')+'：</b>'+esc(e.why)+'</p><h4>与顺天装备的关联</h4><p>'+esc(e.match)+'</p><h4>参与建议</h4><p>'+action(e)+'</p></div>'+
   '<div class="expo-sources"><strong>资料来源</strong>'+e.sources.map(([label,href])=>/^https:\/\//.test(href)?'<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':'').join('')+'</div></div>';
 }
 window.renderIndustryExhibitions=async function(parent){
  const box=document.createElement('section');box.className='expo-directory';box.innerHTML='<h2 class="section-title">行业展会</h2><p role="status">正在加载展会…</p>';
  parent.querySelector('.page-body').insertAdjacentElement('afterend',box);
  try{
   const response=await fetch('./industry-exhibitions.json?v=1');if(!response.ok)throw Error();
   const d=await response.json();if(!box.isConnected)return;
   const tracks=new Map(d.tracks);let filter='all', selected='',rows=[];
   box.innerHTML='<h2 class="section-title">行业展会</h2><div class="expo-overview"><p>2026 年代表性会展 · 国内为主，补充海外对标</p><span>已收录 '+d.entries.length+' 项</span></div>'+
    '<div class="expo-toolbar"><div class="expo-filters" role="group" aria-label="按业务筛选">'+[['all','全部'],...d.tracks].map(([id,label])=>'<button type="button" data-expo-filter="'+esc(id)+'" aria-pressed="'+(id==='all')+'">'+esc(label)+'</button>').join('')+
    '</div><label>排序 <select aria-label="展会排序"><option value="composite">规模与影响综合</option><option value="size">展会规模优先</option><option value="impact">行业影响优先</option></select></label></div>'+
    '<details class="expo-method"><summary>评分口径</summary><p>规模与行业影响各占 50%，每项按 1–5 档评估。综合分为两项档位之和乘以 10。综合同分先看影响，再看规模、展期；按单项排序时，另一项为次序依据。业务相关性单独标注，不计分。</p><p>规模优先取公开展后数据，缺少时注明展前口径；面积与展商数分别参照 20 万／3,000、10 万／2,000、5 万／500、2 万／200 的档位，面积与展商数有其一达到可入相应档。会议及无可比面积、展商数的小型会展计 1 档。联合展数字注明统计范围，参会人数、展位数不折算成展商数。</p><p>行业影响参考主办机构、行业覆盖、重点参展方、论坛与报告发布情况，是知识库的选展判断，不是官方排名。核对日期：'+esc(d.checked)+'。</p></details>'+
    '<div class="expo-layout"><section class="expo-index" aria-label="展会榜单"><div class="expo-index-head"><strong>展会榜单</strong><span>综合分</span></div><ol></ol></section><article id="expo-detail" class="expo-detail" aria-label="展会详情"></article></div>';
   const index=box.querySelector('.expo-index ol'),panel=box.querySelector('.expo-detail'),select=box.querySelector('select'),filters=box.querySelector('.expo-filters');
   function render(){
    rows=d.entries.filter(e=>filter==='all'||e.tracks.includes(filter)).sort(compare[select.value]||compare.composite);
    if(!rows.some(e=>e.id===selected))selected=rows[0]?.id;
    index.innerHTML=rows.map((e,i)=>row(e,i,selected)).join('');
    const rank=rows.findIndex(e=>e.id===selected);
    panel.innerHTML=rank>=0?detail(rows[rank],rank+1,tracks):'<p class="expo-detail-body">暂无相关展会。</p>';
   }
   filters.addEventListener('click',ev=>{
    const b=ev.target.closest('[data-expo-filter]');if(!b)return;
    filter=b.dataset.expoFilter;selected='';
    filters.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    render();
   });
   select.addEventListener('change',()=>{selected='';render();});
   index.addEventListener('click',ev=>{
    const b=ev.target.closest('[data-expo-id]');if(!b)return;
    const rank=rows.findIndex(e=>e.id===b.dataset.expoId);if(rank<0)return;
    selected=rows[rank].id;
    index.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    panel.innerHTML=detail(rows[rank],rank+1,tracks);
    if(window.matchMedia('(max-width:780px)').matches)panel.querySelector('h3')?.focus();
   });
   render();
  }catch{if(box.isConnected)box.innerHTML='<h2 class="section-title">行业展会</h2><p class="error-text" role="status">行业展会暂时无法加载，请刷新页面重试。</p>';}
 };
})();
