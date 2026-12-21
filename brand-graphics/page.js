(function(){
 const path='./brand-graphics/';
 const add=(tag,cls,words)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(words)e.textContent=words;return e};
 const link=(file,label)=>{const a=add('a','',label);a.href=path+file;a.download=file;return a};
 function section(parent,title,description){
  const s=add('section','bg-section');s.append(add('h3','',title),add('p','',description));parent.append(s);return s;
 }
 window.renderBrandGraphics=function(parent){
  const shell=add('section','brand-graphics');shell.setAttribute('aria-labelledby','brand-graphics-title');
  const lead=add('div','bg-intro'),copy=add('div');
  const heading=add('h2','','品牌图形素材');heading.id='brand-graphics-title';
  copy.append(add('p','bg-kicker','参考 VI V1.6.4 讨论稿 · 试用素材'),heading,add('p','','包含可复制的数字色值与可编辑 SVG 图标，适用于企业介绍、演示文稿和产品单页。'));
  const bundle=link('shuntian-brand-graphics.zip','下载完整素材包');bundle.className='bg-cta';bundle.href+='?v=3';
  lead.append(copy,bundle);
  const body=add('div','bg-body');const loading=add('p','','正在加载素材…');loading.setAttribute('role','status');
  body.append(loading);shell.append(lead,body);
  parent.insertBefore(shell,parent.querySelector('#files-in-category')||null);
  fetch(path+'catalog.json?v=3').then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{
   if(!shell.isConnected)return;
   body.replaceChildren();
   const colors=section(body,'数字色板','色值参考手册 1.11–1.12。辅助色用于区分产品线；印刷、喷绘和烤漆以实物打样为准。');
   const swatches=add('div','bg-swatches'),status=add('span','bg-copy-status');status.setAttribute('aria-live','polite');
   for(const [name,hex,usage] of data.palette){
    const b=add('button','bg-color');b.type='button';b.setAttribute('aria-label','复制 '+name+' '+hex);
    const chip=add('span','bg-chip');chip.style.backgroundColor=hex;
    const text=add('span','bg-color-text');text.append(add('strong','',name),add('code','',hex),add('span','',usage));b.append(chip,text);swatches.append(b);
    b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(hex);status.textContent='已复制 '+name+' '+hex;}catch{status.textContent='可手动复制色值 '+hex;}});
   }
   colors.append(swatches,status);
   const groups=[['线性图标','24 px 网格、2 px 圆角描边。产品线图标需搭配文字，不替代产品实物图。']];
   for(const [title,note] of groups){
    const s=section(body,title,note),icons=title==='线性图标';const cards=add('div',icons?'bg-icons':'bg-cards');
    for(const item of data.entries.filter(e=>e.kind===title)){
     const card=add('article',icons?'bg-icon':'bg-card');card.dataset.card=item.id;
     const preview=add('img');preview.alt='';preview.src=path+item.svg;preview.loading='lazy';
     const details=icons?card:add('div','bg-caption');const actions=add('div','bg-links');
     const svg=link(item.svg,'下载 SVG');svg.setAttribute('aria-label','下载 SVG：'+item.title);actions.append(svg);
     if(item.png){const png=link(item.png,'下载 PNG');png.setAttribute('aria-label','下载 PNG：'+item.title);actions.append(png)}
     card.append(preview);details.append(add('h4','',item.title));
     if(!icons)details.append(add('small','',item.format),add('p','',item.note));
     details.append(actions);
     if(!icons)card.append(details);
     cards.append(card);
    }
    s.append(cards);
   }
  }).catch(()=>{if(shell.isConnected)loading.textContent='素材目录加载失败，请刷新重试。';if(shell.isConnected&&!loading.isConnected)body.replaceChildren(loading)});
 }
})();
