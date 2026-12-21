(function(){
 const facts=(items)=>items.map(([name,desc])=>'<div><dt>'+esc(name)+'</dt><dd>'+esc(desc)+'</dd></div>').join('');
 function stageMarkup(s,i){
  return '<section class="ap-phase" id="ap-phase-'+i+'" aria-labelledby="ap-phase-title-'+i+'"><div class="ap-phase-head"><span aria-hidden="true">0'+(i+1)+'</span><div><h4 tabindex="-1" id="ap-phase-title-'+i+'">'+esc(s.label)+'</h4><p>'+esc(s.window)+'</p></div></div><ol class="ap-tasks">'+s.tasks.map(([when,title,what,out])=>'<li><p class="ap-when">'+esc(when)+'</p><div><h5>'+esc(title)+'</h5><p>'+esc(what)+'</p><p class="ap-output"><b>交付：</b>'+esc(out)+'</p></div></li>').join('')+'</ol></section>';
 }
 function projectDetail(p){
  const pr=p.project;
  return '<div class="ap-project-head"><span class="ap-pill">'+esc(p.kind)+'</span><h3 id="ap-title" tabindex="-1">'+esc(p.title)+'</h3><p class="ap-meta">'+esc(p.date)+'<span>｜</span>'+esc(p.place)+'</p><p>'+esc(p.summary)+'</p></div>'+
   '<section class="ap-project-section" aria-labelledby="ap-results"><h4 id="ap-results">已确认成果</h4><div class="ap-result-grid">'+pr.outcomes.map(([title,body,source])=>'<div><span>'+esc(source)+'</span><h5>'+esc(title)+'</h5><p>'+esc(body)+'</p></div>').join('')+'</div></section>'+
   '<section class="ap-project-section ap-project-gallery'+(pr.gallery.length===3?' ap-gallery-three':'')+'" aria-label="'+esc(pr.galleryLabel||'展前设计与现场落地')+'">'+pr.gallery.map(([img,title])=>'<figure><img src="'+esc(img)+'" alt="'+esc(title)+'" width="780" height="332"><figcaption><strong>'+esc(title)+'</strong></figcaption></figure>').join('')+'</section>'+
   '<section class="ap-project-section ap-fact"><h4>活动档案</h4><dl>'+facts(p.facts)+'</dl></section>'+
   '<section class="ap-project-section" aria-labelledby="ap-workflow"><h4 id="ap-workflow">全流程工作拆解</h4><p class="ap-workflow-note">公开可见的工作和成果已标明；其余是可用于下次执行的做法与效果口径，不作为本届实绩。</p>'+
   '<nav class="ap-project-jump" aria-label="工作阶段">'+pr.timeline.map(([phase,chain],i)=>'<button type="button" data-ap-stage="'+i+'" aria-controls="ap-phase-'+i+'"><small>0'+(i+1)+'</small><strong>'+esc(phase)+'</strong><span>'+esc(chain)+'</span></button>').join('')+'</nav></section>'+
   '<div class="ap-project-section">'+pr.phases.map((phase,i)=>'<section class="ap-phase ap-project-phase" id="ap-phase-'+i+'" aria-labelledby="ap-phase-title-'+i+'"><div class="ap-phase-head"><span aria-hidden="true">0'+(i+1)+'</span><div><h4 tabindex="-1" id="ap-phase-title-'+i+'">'+esc(phase.label)+'</h4><p>'+esc(phase.window)+'</p></div></div><ol class="ap-project-steps">'+phase.steps.map(([n,title,work,output,effect])=>'<li><div class="ap-step-title"><span class="ap-step-index" aria-hidden="true">'+esc(n)+'</span><h5>'+esc(title)+'</h5></div><dl>'+facts([['做了什么／执行做法',work],['交付物',output],['效果／复盘价值',effect]])+'</dl></li>').join('')+'</ol></section>').join('')+'</div>'+
   '<section class="ap-project-section ap-metrics" aria-labelledby="ap-metrics-title"><h4 id="ap-metrics-title">成效怎么核对</h4><div class="ap-metric-list">'+pr.metrics.map(([title,body,source])=>'<div><strong>'+esc(title)+'</strong><p>'+esc(body)+'</p><small>'+esc(source)+'</small></div>').join('')+'</div></section>';
 }
 function detail(p){
  if(p.project)return projectDetail(p);
  return '<div class="ap-hero"><div class="ap-headtext"><span class="ap-pill">'+esc(p.kind)+'</span><h3 id="ap-title" tabindex="-1">'+esc(p.title)+'</h3><p class="ap-meta">'+esc(p.date)+'<span>｜</span>'+esc(p.place)+'</p><p class="ap-lead">'+esc(p.summary)+'</p></div><figure><img src="'+esc(p.cover)+'" width="780" height="332" alt="'+esc(p.caption)+'"><figcaption>'+esc(p.caption)+'</figcaption></figure></div>'+
   '<section class="ap-fact"><h4>活动实录</h4><dl>'+facts(p.facts)+'</dl></section>'+
   '<nav class="ap-jump" aria-label="方案阶段">'+p.stages.map((s,i)=>'<button type="button" data-ap-stage="'+i+'" aria-controls="ap-phase-'+i+'"><span aria-hidden="true">0'+(i+1)+'</span> '+esc(s.label)+'</button>').join('')+'</nav>'+
   '<section class="ap-objectives"><h4>执行目标</h4><dl>'+facts(p.objectives)+'</dl></section>'+
   '<div class="ap-phases" aria-label="执行安排">'+p.stages.map(stageMarkup).join('')+'</div>'+
   p.sections.map(([label,items])=>'<details class="ap-supplement"><summary>'+esc(label)+'</summary><dl>'+facts(items)+'</dl></details>').join('')+
   '<footer class="ap-sources"><h4>原文与资料来源</h4><ul>'+p.sources.filter(([,url])=>/^https:\/\//.test(url)).map(([label,url])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a></li>').join('')+'</ul></footer>';
 }
 window.renderActivityPlans=async function(parent){
  const root=document.createElement('section');
  root.className='activity-plans';
  root.innerHTML='<h2 class="section-title">活动方案</h2><p role="status">正在加载方案…</p>';
  parent.querySelector('.page-body').insertAdjacentElement('afterend',root);
  try {
   const r=await fetch('./activity-plans.json?v=3');if(!r.ok)throw Error();
   const plans=await r.json();if(!root.isConnected)return;
   root.innerHTML='<h2 class="section-title">活动方案</h2><div class="ap-select" role="group" aria-label="选择活动方案">'+plans.map((p,i)=>'<button type="button" data-ap-plan="'+i+'" aria-controls="ap-detail" aria-pressed="'+String(i===0)+'"><span class="ap-date">'+esc(p.date)+'</span><strong>'+esc(p.label)+'</strong><small>'+esc(p.kind)+'</small></button>').join('')+'</div><article id="ap-detail" aria-labelledby="ap-title"></article>';
   const panel=root.querySelector('#ap-detail');
   function choose(i){root.querySelectorAll('[data-ap-plan]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));panel.innerHTML=detail(plans[i]);}
   root.addEventListener('click',e=>{
    const plan=e.target.closest('[data-ap-plan]');
    if(plan){const i=Number(plan.dataset.apPlan);choose(i);if(location.hash.startsWith("#activity-plans"))history.replaceState(history.state,"",location.pathname+location.search+"#activity-plans="+plans[i].id);return;}
    const stage=e.target.closest('[data-ap-stage]');
    if(stage){const section=root.querySelector('#ap-phase-'+stage.dataset.apStage);if(section){section.querySelector('h4').focus({preventScroll:true});section.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}}
   });
   choose(Math.max(0,plans.findIndex(p=>location.hash==="#activity-plans="+p.id)));
  } catch {if(root.isConnected)root.innerHTML='<h2 class="section-title">活动方案</h2><p class="error-text" role="status">方案暂时无法加载，请刷新页面重试。</p>';}
 };
})();
