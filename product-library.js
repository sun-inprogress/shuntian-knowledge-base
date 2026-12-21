const productLibraryPages=['产品资料库','全部产品文档','产品参数查询','高清图片库','视频素材库'];
const productLibraryLinks=[['产品分类','产品目录'],['全部产品文档','产品文档'],['产品参数查询','产品参数'],['高清图片库','产品图片'],['视频素材库','产品视频']];
const productMediaImage=/\.(?:jpe?g|png|webp|gif|bmp|tiff?)$/i;
const productMediaVideo=/\.(?:mp4|mov|webm|m4v|avi|mkv)$/i;
function isProductDocument(f){return f.group==='产品与技术'&&!productMediaImage.test(f.filename||'')&&!productMediaVideo.test(f.filename||'')&&!['产品应用案例','应用案例'].includes(f.category)}
function productFileMatch(f,q){return [f.name,f.filename,f.description,f.category].some(x=>String(x||'').toLowerCase().includes(q))}
function productResourceRow(f){return '<div class="product-resource-row"><p>'+esc(f.name||'产品资料')+' · '+esc(f.category||'产品资料')+'</p>'+rowFile(f)+'</div>'}
const productManualGroups=['储能液流电池行业装备','氢能燃料电池行业装备'];
function productManualSearchKey(value){return value.normalize('NFKC').toLowerCase().replace(/\s+/g,'')}
async function loadProductManuals(){
 const result=await fetch('./product-manuals/index.json',{cache:'no-cache'});
 if(!result.ok)throw Error('产品说明书暂时无法加载。');
 const rows=await result.json(),ids=new Set();
 if(!Array.isArray(rows))throw Error('产品说明书目录格式有误。');
 return rows.map(row=>{
  const {id,title,group,filename,url}=row;
  const target=new URL(url,location.href);
  if(typeof id!=='string'||!id||ids.has(id)||typeof title!=='string'||typeof filename!=='string'||!productManualGroups.includes(group)||target.origin!==location.origin||!target.pathname.startsWith(new URL('./product-manuals/',location.href).pathname))throw Error('产品说明书目录格式有误。');
  ids.add(id);
  return {id,title,group,filename,url:target.pathname};
 });
}
function productManualGroupMarkup(rows,term){
 const query=productManualSearchKey(term),visible=rows.filter(row=>[row.title,row.filename,row.group].some(value=>productManualSearchKey(value).includes(query)));
 return productManualGroups.map((group,i)=>{
  const docs=visible.filter(row=>row.group===group);
  if(!docs.length)return '';
  return '<section class="product-manual-group" aria-labelledby="product-manual-group-'+i+'"><h4 id="product-manual-group-'+i+'">'+esc(group)+' <span>'+docs.length+' 份</span></h4><div class="product-manual-cards">'+
   docs.map(row=>{
    const number=String(rows.filter(x=>x.group===group).findIndex(x=>x.id===row.id)+1).padStart(2,'0');
    return '<article class="product-manual-row"><div class="product-manual-info"><span class="product-manual-number">'+number+'</span><h5>'+esc(row.title)+'</h5></div>'+
     '<div class="product-manual-actions"><a class="product-manual-action" href="./product-manuals/pdf/'+encodeURIComponent(row.id)+'.pdf" target="_blank" rel="noopener noreferrer" aria-label="'+esc('预览：'+row.title)+'">预览</a>'+
     '<a class="product-manual-action product-manual-download" href="'+esc(row.url)+'" download="'+esc(row.filename)+'" aria-label="'+esc('下载：'+row.title)+'">下载</a></div></article>';
   }).join('')+'</div></section>';
 }).join('');
}
const productVideoGroups=['储能液流电池装备','氢燃料电池装备','PEM/AEM 制氢装备','碱性电解制氢装备','航空航天装备','其他行业装备'];
function productVideoOfficialUrl(value,kind){
 try{
  const u=new URL(value);
  if(u.protocol!=='https:'||u.username||u.password||u.port||!['www.cnshuntian.com','www.shuntian-equipment.com'].includes(u.hostname))return '';
  if(kind==='media'&&!/^\/data\/upload\/main\/\d{8}\/[\w-]+\.mp4$/i.test(u.pathname))return '';
  if(kind==='poster'&&!/^\/data\/(?:watermark|upload)\/main\/\d{8}\/[\w-]+\.(?:jpe?g|png|webp)$/i.test(u.pathname))return '';
  return u.href;
 }catch{return ''}
}
function productVideoMarkup(rows){
 return productVideoGroups.map((group,i)=>{
  const found=rows.filter(v=>v.group===group);
  if(!found.length)return '';
  return '<section class="product-video-group" aria-labelledby="product-video-group-'+i+'"><h3 id="product-video-group-'+i+'">'+esc(group)+' <span>'+found.length+' 条</span></h3><div class="product-video-grid">'+found.map(v=>
   '<article class="product-video-card"><video controls playsinline preload="none"'+(v.poster?' poster="'+esc(v.poster)+'"':'')+' aria-label="'+esc(v.title)+'" src="'+esc(v.media)+'"></video><div class="product-video-card-info"><h4>'+esc(v.title)+'</h4><a href="'+esc(v.source)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc('官网来源：'+v.title)+'">'+(new URL(v.source).pathname==='/video/'?'官网视频库':'官网产品页')+'</a><a class="product-video-fallback" href="'+esc(v.media)+'" target="_blank" rel="noopener noreferrer" hidden>打开原视频</a></div></article>'
  ).join('')+'</div></section>';
 }).join('');
}
async function renderProductVideos(box){
 box.classList.add('product-videos-page');
 box.innerHTML='<h2 class="section-title">产品视频</h2><div class="library-content" aria-live="polite">正在加载产品视频…</div>';
 const list=box.querySelector('.library-content');
 const [official,uploads]=await Promise.allSettled([
  fetch('./official-product-videos.json?v=1').then(r=>{if(!r.ok)throw Error();return r.json()}).then(rows=>{
   if(!Array.isArray(rows))throw Error();
   const seen=new Set();
   return rows.flatMap(row=>{
    if(!row||typeof row.title!=='string'||!productVideoGroups.includes(row.group))return [];
    const media=productVideoOfficialUrl(row.media,'media'),poster=productVideoOfficialUrl(row.poster,'poster'),source=productVideoOfficialUrl(row.source,'source');
    if(!media||!source||seen.has(media))return [];
    seen.add(media);
    return [{title:row.title,group:row.group,media,poster,source,keywords:Array.isArray(row.keywords)?row.keywords.filter(x=>typeof x==='string'):[]}];
   });
  }),
  loadFiles()
 ]);
 if(!box.isConnected)return;
 const rows=official.status==='fulfilled'?official.value:[];
 const files=uploads.status==='fulfilled'?uploads.value.filter(f=>f.group==='产品与技术'&&(productMediaVideo.test(f.filename||'')||['产品视频','视频素材库'].includes(f.category))):[];
 function paint(){
  const cards=productVideoMarkup(rows);
  list.innerHTML=(official.status==='rejected'?'<p class="source-note">官网视频暂时无法加载，请稍后刷新。</p>':'')+cards+
   (files.length?'<section class="product-video-group"><h3>已上传视频 <span>'+files.length+' 条</span></h3>'+files.map(productResourceRow).join('')+'</section>':'')+
   (uploads.status==='rejected'?'<p class="source-note">已上传视频暂时无法加载。</p>':'')+
   (!cards&&!files.length&&official.status==='fulfilled'&&uploads.status==='fulfilled'?'<div class="empty">暂无产品视频。</div>':'');
 }
 list.addEventListener('play',event=>{
  if(event.target.tagName==='VIDEO')list.querySelectorAll('video').forEach(video=>{if(video!==event.target)video.pause()});
 },true);
 list.addEventListener('error',event=>{
  if(event.target.tagName==='VIDEO'){const link=event.target.closest('.product-video-card')?.querySelector('.product-video-fallback');if(link)link.hidden=false;}
 },true);
 paint();
}
async function renderProductLibrary(item){
 const parent=content.querySelector('.details');
 parent.replaceChildren();
 const box=document.createElement('section');box.className=item==='全部产品文档'?'product-library product-docs-page':'product-library';
 if(item==='全部产品文档')box.setAttribute('aria-label',itemLabel(item,'产品与技术'));
 parent.append(box);
 if(item==='产品参数查询')return renderProductParameters(box);
 if(item==='视频素材库')return renderProductVideos(box);
 if(item==='产品资料库'){
  box.innerHTML='<h2 class="section-title">产品资料库</h2><p class="cert-intro">按产品、文档、参数和素材类型查找资料。</p><div class="cards category-grid">'+productLibraryLinks.map(([key,label])=>'<button class="card" data-open="产品与技术" data-item="'+esc(key)+'"><span class="card-icon category-card-icon">'+categoryIcon(key)+'</span><strong>'+esc(label)+'</strong><small>查看相关资料</small></button>').join('')+'</div>';
  return;
 }
 const lead=item==='全部产品文档'?'':'<h2 class="section-title">'+esc(itemLabel(item,'产品与技术'))+'</h2>';
 box.innerHTML=lead+'<div class="library-content" aria-live="polite">正在加载资料…</div>';
 const list=box.querySelector('.library-content'),search=box.querySelector('input');
 try{
  let fileError=false,manualError=false;
  const [products,files,manuals]=await Promise.all([
   item==='高清图片库'?fetch('./brochure-products/products.json').then(r=>{if(!r.ok)throw Error('产品资料加载失败');return r.json()}):[],
   loadFiles().catch(()=>{fileError=true;return []}),
   item==='全部产品文档'?loadProductManuals().catch(()=>{manualError=true;return []}):[]
  ]);
  if(!box.isConnected)return;
  function paint(){
   const q=search?.value.trim().toLowerCase()||'';
   if(item==='高清图片库'){
    const images=products.flatMap(p=>[...new Set([...(p.photos||[]),...(!p.photos?.length&&p.image?[p.image]:[])])].filter(src=>p.id!=='storage-3-0'||!/^\.\/product-photos\/storage-3-0-[1-4]\.jpg$/.test(src)).map((src,i)=>({src,title:p.name+' · 图片 '+(i+1),product:p.name}))).filter(x=>(x.title+' '+x.product).toLowerCase().includes(q));
    const uploads=files.filter(f=>f.group==='产品与技术'&&productMediaImage.test(f.filename||'')&&productFileMatch(f,q));
    list.innerHTML=(fileError?'<p class="source-note">上传的素材暂时无法加载。</p>':'')+'<div class="product-image-grid">'+images.map(x=>'<figure><a href="'+esc(x.src)+'" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="'+esc(x.src)+'" alt="'+esc(x.title)+'"></a><figcaption>'+esc(x.product)+'</figcaption></figure>').join('')+uploads.map(f=>'<figure><a href="/api/preview?id='+encodeURIComponent(f.id)+'" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="/api/preview?id='+encodeURIComponent(f.id)+'" alt="'+esc(f.filename||f.name)+'"></a><figcaption>'+esc(f.name||f.filename)+'</figcaption></figure>').join('')+'</div>'+(images.length||uploads.length?'':'<div class="empty">暂无图片。</div>');
    return;
   }
   if(fileError&&item!=='全部产品文档'){list.innerHTML='<div class="empty">资料加载失败，请稍后刷新重试。</div>';return}
   let rows=files.filter(f=>f.group==='产品与技术');
   if(item==='全部产品文档')rows=rows.filter(isProductDocument);
   rows=rows.filter(f=>productFileMatch(f,q));
   if(item==='全部产品文档'){
    const manualSections=productManualGroupMarkup(manuals,q);
    const shown=manuals.filter(row=>[row.title,row.filename,row.group].some(v=>productManualSearchKey(v).includes(productManualSearchKey(q)))).length;
    const total=manuals.length+files.filter(isProductDocument).length;
    const docsCount=manualError?'':('<span class="product-doc-count">'+(q?(shown+rows.length)+' / ':'')+total+' 份</span>');
    list.innerHTML='<section class="library-group product-doc-results"><div class="product-doc-section-head"><h3>产品文档</h3>'+docsCount+'</div>'+
     (manualSections|| (manualError?'<p class="source-note">产品说明书暂时无法加载，请稍后刷新重试。</p>':''))+
     (fileError?'<p class="source-note">已上传的产品文档暂时无法加载。</p>':rows.map(productResourceRow).join(''))+
     (!fileError&&!manualError&&!manualSections&&!rows.length?'<p class="product-doc-empty">暂未收录产品文档。</p>':'')+'</section>';
   }
  }
  search?.addEventListener('input',paint);paint();
 }catch(e){if(box.isConnected)list.textContent=e.message||'资料加载失败，请稍后重试。'}
}
