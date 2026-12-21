/* 单品参数：按分类选择产品，直接查看已收录的参数。 */
async function renderProductParameters(box) {
 const categories = {all:'全部', storage:'液流电池', hydrogen:'氢能燃料电池'};
 const labels = {storage:'储能液流电池', hydrogen:'氢能燃料电池'};
 const note = '参数来自现有产品资料，具体配置以项目技术协议为准。';
 const heading = '<div class="pp-heading"><h2>产品参数</h2></div>';
 box.classList.add('pp-page');
 box.innerHTML = heading + '<p class="pp-empty" role="status">正在加载产品参数…</p>';

 let products;
 try {
  const response = await fetch('./brochure-products/products.json');
  if (!response.ok) throw new Error('加载失败');
  products = (await response.json()).filter(product => product.id && product.name &&
   Object.hasOwn(labels, product.kind) && Array.isArray(product.verifiedSpecs) && product.verifiedSpecs.length);
 } catch {
  if (box.isConnected) box.innerHTML = heading + '<p class="pp-empty" role="status">产品参数暂时无法加载，请刷新后重试。</p>';
  return;
 }
 if (!box.isConnected) return;

 const byId = new Map(products.map(product => [product.id, product]));
 let kind = 'all', active = null;
 box.innerHTML = heading + '<div class="pp-workspace">' +
  '<section class="pp-picker" aria-label="选择产品">' +
  '<div class="pp-filters" role="group" aria-label="产品分类">' +
  Object.entries(categories).map(([key,label]) => '<button type="button" data-pp-kind="'+key+'" aria-pressed="'+(key===kind)+'">'+label+'</button>').join('') +
  '</div><div class="pp-results" role="group" aria-label="匹配产品"></div></section>' +
  '<div class="pp-view" tabindex="-1" role="region" aria-label="产品规格参数"></div></div>';

 const picker = box.querySelector('.pp-picker');
 const list = box.querySelector('.pp-results');
 const view = box.querySelector('.pp-view');
 function paintDetail() {
  if (!active) {view.innerHTML = '<p class="pp-empty">暂无可显示的产品参数。</p>'; return;}
  view.innerHTML = '<article class="pp-detail"><div class="pp-detail-head"><p class="pp-kicker">'+labels[active.kind]+'</p>' +
   '<h3>'+esc(active.name)+'</h3></div>' +
   '<div class="pp-spec-head"><strong>规格参数</strong><span>'+active.verifiedSpecs.length+' 项</span></div>' +
   '<dl class="pp-specs">'+active.verifiedSpecs.map(([name,value]) =>
    '<div class="pp-spec-row"><dt>'+esc(name)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>' +
   '<p class="pp-note">'+note+'</p></article>';
 }
 function refresh(resetSelection = false) {
  const visible = products.filter(product => kind==='all'||product.kind===kind);
  if (resetSelection || !visible.includes(active)) active = visible[0] || null;
  box.querySelectorAll('[data-pp-kind]').forEach(button =>
   button.setAttribute('aria-pressed', button.dataset.ppKind===kind));
  list.innerHTML = visible.length ? visible.map(product =>
   '<button type="button" class="pp-result" data-pp-product="'+esc(product.id)+'" aria-current="'+(active?.id===product.id)+'">'+esc(product.name)+'</button>'
  ).join('') : '<p class="pp-empty">该分类暂无产品。</p>';
  list.scrollTop = 0;
  const selected = list.querySelector('[aria-current="true"]');
  if (selected && selected.offsetTop + selected.offsetHeight > list.clientHeight) list.scrollTop = selected.offsetTop;
  paintDetail();
 }
 box.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || !box.contains(button)) return;
  const {ppKind, ppProduct} = button.dataset;
  if (ppKind && ppKind!==kind) {kind=ppKind; refresh(true); return;}
  if (!ppProduct || !byId.has(ppProduct)) return;
  active=byId.get(ppProduct);
  list.querySelector('[aria-current="true"]')?.setAttribute('aria-current','false');
  button.setAttribute('aria-current','true');
  paintDetail();
  if (getComputedStyle(picker).position!=='sticky') {
   view.focus({preventScroll:true});
   view.scrollIntoView({block:'start',behavior:'auto'});
  }
 });
 refresh();
}
