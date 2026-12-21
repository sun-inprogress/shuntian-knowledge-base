const wechatArticlePublisher='广州顺天装备制造有限公司';
const wechatArticleCategories=['产品技术','行业观察','行业政策','公司动态','项目案例','展会活动'];
function isWechatOriginal(value){
 if(typeof value!=='string'||/[\r\n]/.test(value))return false;
 try{
  const url=new URL(value);
  if(url.origin!=='https://mp.weixin.qq.com'||url.username||url.password)return false;
  if(/^\/s\/[A-Za-z0-9_-]+$/.test(url.pathname))return !url.search&&!url.hash;
  return url.pathname==='/s'&&url.searchParams.get('__biz')==='Mzk0NzYzOTEzNg=='&&/^\d+$/.test(url.searchParams.get('mid')||'')&&/^\d+$/.test(url.searchParams.get('idx')||'')&&/^[a-f0-9]{32}$/.test(url.searchParams.get('sn')||'');
 }catch{return false}
}
function wechatArticleMarkup(rows){
 return rows.map(row=>{
  const summary=row.summary?'<p class="wechat-article-summary">'+esc(row.summary)+'</p>':'';
  return '<li class="wechat-article-item"><a class="wechat-article-row" href="'+esc(row.url)+'" target="_blank" rel="noopener noreferrer"><div class="wechat-article-body"><h3>'+esc(row.title)+'</h3>'+summary+'</div><div class="wechat-article-meta"><span>'+esc(row.category)+'</span><time datetime="'+esc(row.date)+'">'+esc(row.date)+'</time></div><span class="wechat-article-action">查看微信原文</span></a></li>';
 }).join('');
}
async function renderWechatArticles(parent){
 const box=document.createElement('section');box.className='wechat-articles';box.setAttribute('aria-label','公众号文章索引');
 box.innerHTML='<p class="status-text" role="status">正在加载公众号文章…</p>';
 parent.querySelector('.page-body').insertAdjacentElement('afterend',box);
 try{
  const response=await fetch('./wechat-articles.json?v=2');if(!response.ok)throw Error();
  const data=await response.json(),seen=new Set();if(!Array.isArray(data))throw Error();
  const rows=data.filter(d=>d&&d.publisher===wechatArticlePublisher&&typeof d.title==='string'&&d.title.trim()&&wechatArticleCategories.includes(d.category)&&/^2026-\d{2}-\d{2}$/.test(d.date)&&d.date>='2026-03-01'&&isWechatOriginal(d.url)&&!seen.has(d.url)&&seen.add(d.url)).sort((a,b)=>b.date.localeCompare(a.date));
  if(!box.isConnected)return;
  if(!rows.length){box.innerHTML='<p class="status-text">暂无已收录文章。</p>';return}
  const counts=wechatArticleCategories.map(category=>rows.filter(row=>row.category===category).length);
  const filters=['全部文章',...wechatArticleCategories].map((label,i)=>{
   const count=i===0?rows.length:counts[i-1];
   return count?'<button type="button" data-wechat-filter="'+i+'" aria-pressed="'+(i===0)+'">'+esc(label)+' <span>'+count+'</span></button>':'';
  }).join('');
  box.innerHTML='<p class="wechat-article-count">'+esc(wechatArticlePublisher)+'<span>已收录 '+rows.length+' 篇</span></p><div class="wechat-article-filters" role="group" aria-label="按文章分类筛选">'+filters+'</div><ul class="wechat-article-list" role="list" aria-label="文章列表">'+wechatArticleMarkup(rows)+'</ul>';
  const filterBar=box.querySelector('.wechat-article-filters'), list=box.querySelector('.wechat-article-list');
  filterBar.addEventListener('click',event=>{
   const button=event.target.closest('[data-wechat-filter]');if(!button)return;
   const selected=Number(button.dataset.wechatFilter);
   filterBar.querySelectorAll('button').forEach(entry=>entry.setAttribute('aria-pressed',String(entry===button)));
   list.innerHTML=wechatArticleMarkup(selected?rows.filter(row=>row.category===wechatArticleCategories[selected-1]):rows);
  });
 }catch{if(box.isConnected)box.innerHTML='<p class="status-text error-text" role="status">公众号文章暂时无法加载，请刷新页面重试。</p>';}
}
