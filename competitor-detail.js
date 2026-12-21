(function(){
 let previousCompany=false,requestId=0;
 function h(v){return esc(v)}
 function link(u,label){return `<a href="${h(u)}" target="_blank" rel="noopener noreferrer">${h(label)} ↗</a>`}
 function section(n,title,body){return `<section class="company-section"><h3>${n}. ${title}</h3>${body.filter(Boolean).map(p=>`<p>${p}</p>`).join('')}</section>`}
 async function showCompany(){
  if(!location.hash.startsWith('#competitor=')){if(previousCompany&&!location.hash){previousCompany=false;detail(competitorGroup,competitorItem)}return}
  previousCompany=true;const id=++requestId;let key;try{key=decodeURIComponent(location.hash.slice(12))}catch{return}
  current=competitorGroup;activeItem=competitorItem;expandedGroup=current;renderNav();content.innerHTML='<div class="empty">正在加载企业分析…</div>';
  try{
   const res=await fetch('./competitor-research.json');if(!res.ok)throw Error();const all=await res.json();if(id!==requestId||!previousCompany)return;const x=all.find(a=>a[0]+'|'+a[2]===key);if(!x||x.length<18)throw Error();
   const [industry,type,company,overview,relation,url,technology,market,comparison,,fullname,basic,tech,position,promotion,strategy,source1,source2]=x;
   const direct=type==='装备商',testOnly=company==='科威尔',equipment=direct||testOnly;
   const cite='';
   const scope=equipment?'智能装备与制造工艺':'电池、电堆或储能系统';
   const vs=equipment?'与顺天装备的主要交集体现在装备和工艺方案。双方产品的适用工况与项目配置具有差异。':'该企业主要提供电池、电堆或系统，顺天主要提供制造装备；双方在产业链上更多构成潜在供需或协同关系。';
   const digital=promotion.includes('行业媒体')||promotion.includes('行业蓝皮书')?'已收录的数字内容以行业资料和公开报道为主，报道可通过企业名称和产品领域检索；传播内容聚焦业务与设备应用。':'已收录的数字内容包括企业官网、公开报告或产品页面。产品名称、技术参数与应用案例构成可供检索和引用的内容入口。';
   let sections='';
   sections+=section('01','企业基本情况',[`<b>企业主体：</b>${h(fullname)}。${h(basic)}`,`<b>业务定位：</b>本报告将其归入${h(industry)}领域的${h(type)}，分析对象聚焦${h(scope)}。${h(overview)}`,cite]);
   sections+=section('02','产品与业务分析',[`<b>核心产品与工艺：</b>${h(tech)}`,`<b>产品体系与应用：</b>${h(technology)}`,`<b>主要应用：</b>${h(market)}`,cite]);
   sections+=section('03','技术与研发实力',[`<b>技术路径：</b>${h(tech)}`,`<b>研发与工程化：</b>${h(position)}`,`<b>分析：</b>${equipment?'其产品体现对工艺、设备与产线接口的组合能力；设备精度和产能以公开型号及对应配置为基础。':'其技术路线贯穿材料、核心部件或系统应用中的相关环节；材料体系和系统结构决定制造装备的工艺要求。'}`,cite]);
   sections+=section('04','市场与竞争地位',[`<b>产业定位：</b>${h(position)}`,`<b>与顺天装备的关系：</b>${h(relation)}`,`<b>竞争分析：</b>${h(vs)}`,cite]);
   sections+=section('05','品牌与宣传推广',[`<b>公开传播：</b>${h(promotion)}`,`<b>内容特点：</b>${h(position)}`,`<b>分析：</b>${equipment?'设备企业通过工艺流程、技术参数和项目案例向工业客户传达方案价值。':'电池与系统企业以技术路线、产品系列和场景项目展示其产业化能力。'}`,cite]);
   sections+=section('06','客户与销售渠道',[`<b>应用与目标市场：</b>${h(market)}`,`<b>公开业务线索：</b>${h(position)}`,`<b>产业链关系分析：</b>${h(vs)}`,cite]);
   sections+=section('07','数字化营销表现',[`<b>数字内容入口：</b>${h(promotion)}`,`<b>官网与内容观察：</b>${h(digital)}`,`<b>GEO内容分析：</b>${equipment?'围绕设备名称、生产工序、适用对象和具体技术参数组织内容，有利于形成清晰的企业与产品关联。':'围绕技术路线、产品系列、应用场景和项目案例组织内容，有利于形成清晰的企业与产品关联。'}这一观察基于内容结构，不代表流量或AI引用效果排名。`,cite]);
   sections+=section('08','优劣势与竞争策略',[`<b>竞争特点：</b>${h(strategy)}`,`<b>与顺天装备的重合与差异：</b>${h(vs)}`,`<b>业务侧重点：</b>${h(overview)}`,cite]);
   if(industry==='液流储能' && company==='先导智能'){
    sections='';
    sections+=section('01','企业基本情况',[
     '<b>企业主体：</b>无锡先导智能装备股份有限公司，是面向新能源领域的智能装备制造企业，业务涵盖锂电池、光伏、储能、氢能及智能物流等。',
     '<b>经营规模：</b>2025年公司营业收入144.43亿元，其中锂电池智能装备收入约94.71亿元，占总收入65.57%。上述数据为上市公司整体及其锂电业务口径。'
    ]);
    sections+=section('02','产品与业务分析',[
     '<b>液流电池产线：</b>采用桁架堆叠与视觉定位，覆盖端板组装、自动堆叠、压装、拧紧、翻转和气密检测，并配置物料流转及MES。',
     '<b>设备配置：</b>公开配置列示堆叠节拍8秒/片、堆叠精度±0.25毫米、压力精度1%FS、位移精度±0.1毫米；具体能力随工件、工况及项目配置而变化。'
    ]);
    sections+=section('03','技术与研发实力',[
     '<b>工艺方案：</b>采用桁架堆叠与视觉定位，并在工序中配置过程质量控制。标准模块包括端板组装、堆叠、物料流转、压装、拧紧、翻转和气密检测；来料预组装和下线对齐度检测属于可选配置。',
     '<b>研发投入：</b>2025年公司整体研发投入16.05亿元，累计拥有授权专利3592项；这一口径覆盖公司全部业务。'
    ]);
    sections+=section('04','市场与竞争地位',[
     '<b>行业地位：</b>先导智能是布局锂电、光伏及新型能源装备的上市智能装备企业。其2025年收入结构显示，锂电装备是公司主要业务；液流电池生产线属于其向新型储能装备延伸的产品。',
     '<b>竞争定位：</b>其液流产线与顺天装备的电堆组装及压装业务直接重叠。液流电池装备单项市占率或排名不能由公司整体营收推算。'
    ]);
    sections+=section('05','品牌与宣传推广',[
     '先导智能以智能制造整体解决方案为主要传播方向，官网设置产品、新闻和客户案例内容，通过工艺模块、设备参数及案例展示装备能力。'
    ]);
    sections+=section('06','客户与销售渠道',[
     '液流电池产线面向需要电堆自动装配和规模化生产的电池制造企业。公司2025年年度报告披露的设备制造业务销售模式为直销；该信息为公司整体口径。'
    ]);
    sections+=section('07','数字化营销表现',[
     '其液流电池产线设有独立产品页面，明确列出产线模块、设备特性和参数，便于围绕“液流电池生产线”“电堆堆叠”等产品与工艺术语形成检索入口。',
     '以上为公开页面结构观察，不代表搜索排名、网站流量或生成式引擎引用效果。'
    ]);
    sections+=section('08','与顺天装备的技术及产品对比',[
     '<b>先导智能的相对特点：</b>公开方案强调桁架堆叠、视觉定位、MES和物料流转的整线衔接；其跨锂电、光伏、储能等多业务布局和上市公司规模，体现较广的装备平台与研发资源。',
     '<b>顺天装备的相对特点：</b>公开业务覆盖液流电池电堆自动堆叠、伺服压装、气密检测及数据追溯，同时提供石墨双极板生产线，并发布一体化复合石墨双极板，形成装备与核心部件结合的产品布局。',
     '<b>竞争限制：</b>先导智能的液流产线披露了特定配置的堆叠参数；顺天产品覆盖多个不同工位与型号。由于缺少双方相同工件、工况和验收口径下的实测数据，无法客观判定堆叠精度、节拍、可靠性或成本孰优。顺天的石墨双极板产品可作为差异化业务方向，但这不代表已证实其材料性能优于先导或其他厂商。'
    ]);
   }
   // 公开资料：先导2023年年报、2024年MEA涂布机与捷氢案例、2026年氢能装备文章。
   if(industry==='氢燃料电池' && company==='先导智能 / 氢导智能'){
    sections='';
    sections+=section('01','企业基本情况',[
     '<b>企业主体：</b>无锡先导智能装备股份有限公司及其氢能装备子公司江苏氢导智能装备有限公司。先导于2018年进入燃料电池智能装备领域，2021年成立氢导智能。',
     '<b>业务定位：</b>围绕燃料电池、电解水制氢及测试，提供单机设备、产线和整体解决方案。'
    ]);
    sections+=section('02','产品与业务分析',[
     '<b>材料与膜电极：</b>业务覆盖PEM膜与气体扩散层制备、狭缝涂布、膜电极封装等；2024年公布的MEA涂布机配置，单层催化剂厚度偏差控制在±0.5μm以内，涂布线速度最高5m/min，边缘影响区域≤2mm。',
     '<b>电堆与系统：</b>公开业务还覆盖双极板整线集成、电堆组装、系统装配以及电堆、系统和耐久测试。不同设备的参数和配置分别适用。'
    ]);
    sections+=section('03','技术与研发实力',[
     '<b>连续涂布与封装：</b>2024年公开捷氢科技合作案例，采用间歇式卷对卷直接涂布，工艺从浆料制备、涂布衔接至七层产品压合下线。',
     '<b>装备认定与工艺控制：</b>燃料电池膜电极卷对卷封装成套装备于2022年获江苏省首台（套）重大装备认定；企业2026年介绍该设备过程能力达到CPK≥1.33、最高稳定生产速度10m/min。这与涂布机5m/min属于不同设备口径。'
    ]);
    sections+=section('04','市场与竞争地位',[
     '<b>行业位置：</b>先导智能是横跨锂电、储能、光伏和氢能的上市智能装备企业，氢导智能承担其氢能生产与测试装备业务。',
     '<b>业务深度：</b>其公开产品从膜材料、膜电极和双极板延伸至电堆组装、系统及测试，与顺天在膜电极涂布封装、双极板、电堆压装和气密检测环节存在直接交集。企业整体规模不能直接等同氢能装备市场份额。'
    ]);
    sections+=section('05','品牌与宣传推广',[
     '先导通过产品介绍、重大装备认定和客户案例传播氢能业务；内容着重展示卷对卷涂布、膜电极封装及燃料电池整线方案。'
    ]);
    sections+=section('06','客户与销售渠道',[
     '<b>公开客户案例：</b>2024年先导智能披露与捷氢科技合作建设膜电极卷对卷自动化产线。公司称该线已量产，并披露全面达成后的年产能为240万片；这一数字为该项目达成后的产能口径。',
     '<b>销售方式：</b>先导2025年年报披露公司设备制造业务采用直销；这是公司整体口径。'
    ]);
    sections+=section('07','数字化营销表现',[
     '先导官网将氢能装备、技术特性、客户案例与产品参数分别组织成页面，覆盖“膜电极卷对卷”“催化剂涂布”等产品和工艺术语，具备较清晰的公开信息入口。',
     '这一判断基于公开页面内容，不代表已测得的搜索流量、关键词排名或生成式引擎引用量。'
    ]);
    sections+=section('08','与顺天装备的技术及产品对比',[
     '<b>先导智能：</b>在公开方案中，连续涂布、卷对卷膜电极封装及从材料到系统测试的产线集成较为突出，并披露具体客户产线和设备配置数据。',
     '<b>顺天装备：</b>公开产品覆盖柔性与粉末石墨双极板自动化产线、膜电极涂布与热复合、燃料电池电堆组装、伺服压装及气密检测；其布局还延伸至液流电池复合石墨双极板。',
     '<b>客观比较：</b>先导公布的涂布精度、涂布速度与封装速度对应不同设备；顺天产品覆盖不同工位和配置。缺少同材料、幅宽、工艺及测试条件下的数据，不能据此判断两家在良率、节拍、成本或耐久性上的高低。'
    ]);
   }
   content.innerHTML=`<div class="company-detail"><button class="back" type="button" id="company-back">← 返回</button><div class="company-head"><span class="research-tag">${h(industry)} · ${h(type)}</span><h2>${h(company)}</h2><p>${h(overview)}</p></div>${sections}</div>`;
   document.querySelector('#company-back').addEventListener('click',()=>{previousCompany=false;history.pushState(null,'',location.pathname+location.search);detail(competitorGroup,competitorItem);window.scrollTo(0,0)});window.scrollTo(0,0);
  }catch(e){if(id===requestId)content.innerHTML='<div class="empty">企业分析加载失败，请返回竞争企业研究后重试。</div>'}
 }
 window.addEventListener('hashchange',showCompany);if(location.hash.startsWith('#competitor='))showCompany();
})();
