const videoTopicStages=[
 {name:'阶段一',title:'行业系统认知',goal:'用产业链、市场格局和政策框架解释这个赛道。',groups:['宏观趋势','产业链地图','市场格局','政策解读']},
 {name:'阶段二',title:'产品与工艺认知',goal:'先看懂产品结构，再沿工序追到装备与检验点。建议按液流电池、氢能产品、制造工艺的顺序发布。',groups:['液流电池与极板','燃料电池与电解槽','制造工艺与检测']},
 {name:'阶段三',title:'选型与交付验证',goal:'从一张需求单讲到验收交接。先讲怎么选、怎么比，再讲怎么试、怎么验。',groups:['需求定义与选型','验证与交付']}
];
function videoTopicMarkup(rows,groups){
 return groups.map((group,i)=>{
  const set=rows.filter(row=>row.group===group);if(!set.length)return '';
  return '<section class="video-topic-group" id="video-topic-group-'+i+'" tabindex="-1"><h3>'+esc(group)+' <span>'+set.length+' 条</span></h3><div class="video-topic-grid">'+set.map(row=>
   '<article class="video-topic-card"><div class="video-topic-meta"><span>'+esc(row.id)+'</span><span>'+row.seconds+' 秒</span></div><h4>'+esc(row.title)+'</h4><p class="video-topic-hook"><strong>开场钩子</strong>'+esc(row.hook)+'</p><dl><dt>讲述要点</dt><dd>'+esc(row.focus)+'</dd><dt>画面建议</dt><dd>'+esc(row.visual)+'</dd></dl><ul aria-label="话题标签">'+row.tags.map(t=>'<li>#'+esc(t)+'</li>').join('')+'</ul></article>'
  ).join('')+'</div></section>';
 }).join('');
}
async function renderVideoTopics(parent){
 const root=document.createElement('section');root.className='video-topics';root.setAttribute('aria-label','视频选题与规划');
 root.innerHTML='<p class="status-text" role="status">正在加载选题…</p>';parent.querySelector('.page-body').insertAdjacentElement('afterend',root);
 try{
  const res=await fetch('./video-topics.json?v=2');if(!res.ok)throw Error();
  const data=await res.json(),seen=new Set(),str=x=>typeof x==='string'&&x.trim().length>0;
  if(!Array.isArray(data))throw Error();
  const rows=data.filter(row=>row&&/^[A-I][1-9]$/.test(row.id)&&Number.isInteger(row.stage??1)&&videoTopicStages[(row.stage??1)-1]?.groups.includes(row.group)&&['title','hook','focus','visual'].every(k=>str(row[k]))&&Number.isInteger(row.seconds)&&row.seconds>0&&Array.isArray(row.tags)&&row.tags.every(str)&&!seen.has(row.id)&&seen.add(row.id));
  if(!root.isConnected)return;
  if(!rows.length){root.textContent='暂无视频选题。';return;}
  root.innerHTML='<div class="video-topic-stages" role="group" aria-label="选择规划阶段">'+videoTopicStages.map((stage,i)=>'<button type="button" data-topic-stage="'+i+'" aria-pressed="false" aria-controls="video-topic-current"><span>'+esc(stage.name)+' · '+rows.filter(r=>(r.stage??1)===i+1).length+' 条</span><strong>'+esc(stage.title)+'</strong></button>').join('')+'</div><div id="video-topic-current" tabindex="-1"></div>';
  const panel=root.querySelector('#video-topic-current');
  function show(i){
   const stage=videoTopicStages[i];if(!stage)return;
   root.querySelectorAll('button[data-topic-stage]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.topicStage)===i)));
   const entries=rows.filter(row=>(row.stage??1)===i+1);
   const index=stage.groups.map((g,j)=>{const n=entries.filter(row=>row.group===g).length;return n?'<a href="#video-topic-group-'+j+'" data-topic-jump="'+j+'">'+esc(g)+' <span>'+n+'</span></a>':''}).join('');
   panel.innerHTML='<div class="video-topic-overview"><div><h3>'+esc(stage.name+'：'+stage.title)+'</h3><p>'+esc(stage.goal)+'</p><p>抖音短视频 · 无真人出镜 · 产业图解与配音</p></div><span>'+entries.length+' 条选题</span></div><nav class="video-topic-index" aria-label="选题分类">'+index+'</nav>'+videoTopicMarkup(entries,stage.groups);
  }
  root.addEventListener('click',event=>{
   const stage=event.target.closest('button[data-topic-stage]');
   if(stage){if(stage.getAttribute('aria-pressed')!=='true')show(Number(stage.dataset.topicStage));return;}
   const link=event.target.closest('a[data-topic-jump]');if(!link)return;
   const target=panel.querySelector(link.getAttribute('href'));if(!target)return;
   event.preventDefault();target.focus({preventScroll:true});target.scrollIntoView({block:'start'});
  });
  show(0);
 }catch{if(root.isConnected)root.innerHTML='<p class="status-text error-text" role="status">视频选题暂时无法加载，请刷新页面重试。</p>';}
}
