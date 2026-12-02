(() => {
  const surfaces = {smooth:{name:'完全光滑',mu:0,color:'#a1c9df'},iron:{name:'铁质',mu:0.1,color:'#869dae'},wood:{name:'木制',mu:0.3,color:'#c89a69'},leather:{name:'皮革制',mu:0.5,color:'#a06d77'}};
  const cars = {wood:{name:'木制',mass:.5,color:'#e7b16c'},iron:{name:'铁制',mass:1.2,color:'#aabdcf'}};
  const environments = {earth:{name:'地球（真实）',g:9.8,icon:'◉'},earthIdeal:{name:'地球（理想）',g:10,icon:'◎'},moon:{name:'月球',g:1.62,icon:'◐'},sun:{name:'太阳',g:274,icon:'☀'},space:{name:'太空',g:0,icon:'✦'}};
  let parts, env, mode, time, duration, model, events, selected, drag, raf, stamp, tabName, category, view;
  let planeLinked, cartLinked;
  let completedResult = null;
  const $ = id => document.getElementById(id);
  const f = n => Number(n).toFixed(2);
  const rad = p => p.angle*Math.PI/180;
  const rampEnd = r => ({x:r.x+r.length*70*Math.cos(rad(r)),y:r.y+r.length*70*Math.sin(rad(r))});
  const rampHeight = r => r.length*Math.sin(rad(r));
  window.labMarkup = () => `<div class="editor"><div class="editor-heading"><div><a href="#learn-tools" class="editor-back">返回配套工具</a><h1>小车运动实验室</h1><span class="project-name">释放位置与停止距离</span></div><button id="model-info">计算原理</button></div><div class="editor-workspace"><section class="viewer"><div class="viewer-toolbar"><span>实验演示</span><span id="assembly-status">等待搭建</span><div class="viewer-actions"><button id="fit-view">适应画布</button><button id="detach">解除选中组合</button><button id="delete-part">删除选中</button></div></div><div id="lab-stage"><svg id="lab-scene" viewBox="0 0 1200 600" aria-label="可拖动组装的实验画布"></svg><div class="canvas-empty" id="canvas-empty"><span>＋</span><b>从右侧选择器材，拖入实验台</b><small>自由移动 · 接触连接 · 双击调整</small></div><div id="lab-tooltip" hidden></div><div class="canvas-status"><span id="env-status">地球（真实） · g = 9.80 m/s²</span><span id="motion-status">自由搭建</span></div></div></section><aside class="asset-panel"><div class="asset-tabs"><button data-tab="equipment" class="active">实验器材</button><button data-tab="environment">实验环境</button></div><div id="asset-content"></div><section id="experiment-results" role="dialog" aria-modal="false" aria-labelledby="results-title" hidden></section></aside></div><section class="editor-timeline"><div class="transport"><div><button id="run-lab" class="primary">开始实验</button><button id="pause-lab" hidden>暂停</button><button id="show-results" hidden>实验数据</button><span id="run-note">点击灰色按钮查看开始条件</span></div><strong id="lab-clock">00.00 <small>s</small></strong></div><div class="timeline-body"><div class="track-title">运动记录<span id="track-note">完成实验后可拖动回看</span></div><div class="tracks"><div class="ruler" id="lab-ruler"></div><div class="record-track"><div id="recorded-track"></div><div id="event-layer"></div><div id="playhead"></div></div><input id="lab-scrub" type="range" min="0" max="10000" value="0" disabled aria-label="回放实验时间"></div></div><div class="timeline-footer"><span id="experiment-summary">将斜面底端与平面左端接触，再把小车放到斜面上。</span><span>长度单位 m · 时间单位 s</span></div></section></div>`;
  const LAB_KEY = 'xian.parking.lab.v1';
  function persistLab() {
    if (!parts) return;
    try { localStorage.setItem(LAB_KEY, JSON.stringify({parts,env,custom:environments.custom,planeLinked,cartLinked,view,mode:mode==='done'?'done':'setup',completedResult:mode==='done'?completedResult:null,model:mode==='done'?model:null,duration,time:mode==='done'?time:0,events:mode==='done'?events:[]})); } catch {}
  }
  window.resetCourseLab = () => { cancelAnimationFrame(raf); parts=null; completedResult=null; try { localStorage.removeItem(LAB_KEY); } catch {} };
  window.disposeLab = () => {persistLab();cancelAnimationFrame(raf); document.querySelectorAll('.lab-modal-overlay').forEach(x=>x.remove());};
  window.initLab = () => {
    completedResult=null;parts={};env='earth';mode='setup';time=0;duration=10;model=null;events=[];selected=null;drag=null;tabName='equipment';category=null;planeLinked=false;cartLinked=false;view={x:0,y:0,w:1200,h:600};
    try {
      const saved=JSON.parse(localStorage.getItem(LAB_KEY));
      if(saved?.parts&&saved.view){parts=saved.parts; if(saved.custom)environments.custom=saved.custom; env=environments[saved.env]?saved.env:'earth';planeLinked=!!saved.planeLinked;cartLinked=!!saved.cartLinked;view=saved.view;if(saved.mode==='done'&&saved.model&&saved.completedResult){mode='done';model=buildModel();duration=saved.duration;time=saved.time;events=saved.events;completedResult=saved.completedResult;}}
    } catch {}
    renderAssets();draw();update();bind();
    if(mode==='done')showResults();
  };
  function mutable(){return mode==='setup';}
  function bind(){
    document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tabName=b.dataset.tab;category=null;renderAssets();});
    $('model-info').onclick=showModel;
    $('show-results').onclick=showResults;
    $('fit-view').onclick=()=>{fitView();draw();};
    $('delete-part').onclick=()=>{if(!mutable()||!selected)return;if(selected==='ramp'){planeLinked=false;cartLinked=false;}if(selected==='plane')planeLinked=false;if(selected==='cart')cartLinked=false;delete parts[selected];selected=null;draw();update();};
    $('detach').onclick=()=>{if(!mutable())return;if(selected==='cart')cartLinked=false;else {planeLinked=false;cartLinked=false;}draw();update();};
    $('run-lab').onclick=()=>{if(mode==='done'){hideResults();return confirmEnd();}if(mode==='running'||mode==='paused')return;if(!checks().every(c=>c.ok))return showChecks();start();};
    $('pause-lab').onclick=()=>{if(mode==='running'){mode='paused';cancelAnimationFrame(raf);}else if(mode==='paused'){mode='running';stamp=performance.now();raf=requestAnimationFrame(tick);}update();};
    $('lab-scrub').oninput=e=>{if(mode!=='done')return;time=duration*Number(e.target.value)/10000;draw();updateTimeline();};
    bindTimeline();
    $('asset-content').addEventListener('scroll', () => {
      const backButton = $('asset-back');
      if (backButton) backButton.classList.toggle('is-floating', $('asset-content').scrollTop > 18);
    });
    const stage=$('lab-stage');stage.ondragover=e=>{if(mutable()){e.preventDefault();stage.classList.add('dragging-over');}};stage.ondragleave=()=>stage.classList.remove('dragging-over');
    stage.ondrop=e=>{e.preventDefault();stage.classList.remove('dragging-over');if(!mutable())return;try{const item=JSON.parse(e.dataTransfer.getData('text/plain'));addPart(item.kind,item.material,point(e));}catch{}};
    const svg=$('lab-scene');
    svg.onpointerdown=e=>{if(!mutable())return;const target=e.target.closest('[data-kind]');if(!target)return;const kind=target.dataset.kind,p=parts[kind];selected=kind;const pos=point(e);drag={kind,start:pos,orig:Object.fromEntries(Object.entries(parts).map(([k,v])=>[k,{...v}]))};$('lab-tooltip').hidden=true;svg.querySelectorAll('.lab-object').forEach(n=>n.classList.toggle('selected',n.dataset.kind===kind));};
    svg.onpointermove=e=>{if(drag){const pos=point(e),dx=pos.x-drag.start.x,dy=pos.y-drag.start.y;if(Math.hypot(dx,dy)<2&&!drag.moved)return;if(!drag.moved)svg.setPointerCapture(e.pointerId);drag.moved=true;const {kind,orig}=drag;let group=[kind];if(kind==='ramp'){if(planeLinked)group.push('plane');if(cartLinked)group.push('cart');}if(kind==='plane'&&planeLinked){group.push('ramp');if(cartLinked)group.push('cart');}if(kind==='cart'&&cartLinked){const r=parts.ramp;const t=Math.max(.04,Math.min(.98,((pos.x-r.x)*Math.cos(rad(r))+(pos.y-r.y)*Math.sin(rad(r)))/(r.length*70)));parts.cart.height=(1-t)*rampHeight(r);alignCart();}else group.forEach(k=>{parts[k].x=orig[k].x+dx;parts[k].y=orig[k].y+dy;});draw();return;}const node=e.target.closest('[data-kind]');if(node&&mode!=='running')showTooltip(node.dataset.kind,e);else $('lab-tooltip').hidden=true;};
    svg.onpointerup=()=>{if(!drag)return;const kind=drag.kind,moved=drag.moved;drag=null;if(!moved)return;snap(kind);draw();update();};
    svg.onpointercancel=()=>{drag=null;};
    svg.onpointerleave=()=>{$('lab-tooltip').hidden=true;};
    svg.ondblclick=e=>{const target=e.target.closest('[data-kind]');if(target&&mutable())editPart(target.dataset.kind);};
  }
  function bindTimeline() {
    const tracks = $('lab-scrub').closest('.tracks');
    let activePointer = null;

    const seekToPointer = event => {
      const bounds = tracks.getBoundingClientRect();
      const fraction = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
      time = duration * fraction;
      draw();
      updateTimeline();
    };

    tracks.addEventListener('pointerdown', event => {
      if (mode !== 'done' || event.button !== 0 || activePointer !== null) return;
      if (event.target.closest('.time-event')) return;
      event.preventDefault();
      activePointer = event.pointerId;
      tracks.setPointerCapture(activePointer);
      $('lab-scrub').focus({ preventScroll: true });
      seekToPointer(event);
    });
    tracks.addEventListener('pointermove', event => {
      if (event.pointerId === activePointer) seekToPointer(event);
    });
    tracks.addEventListener('pointerup', event => {
      if (event.pointerId !== activePointer) return;
      seekToPointer(event);
      tracks.releasePointerCapture(activePointer);
      activePointer = null;
    });
    tracks.addEventListener('pointercancel', () => { activePointer = null; });
    tracks.addEventListener('lostpointercapture', () => { activePointer = null; });
  }
  function point(e){const p=$('lab-scene').createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform($('lab-scene').getScreenCTM().inverse());}
  function addPart(kind,material,pos){
    if(!mutable()||!['ramp','plane','cart'].includes(kind))return;
    if(parts[kind]){selected=kind;editPart(kind);return;}
    const defaults={ramp:{length:4,angle:30},plane:{material:material||'wood',length:8},cart:{material:material||'wood',height:1.5}};
    parts[kind]={...defaults[kind],x:pos?.x??(kind==='ramp'?160:kind==='plane'?570:180),y:pos?.y??(kind==='ramp'?180:kind==='plane'?390:140)};selected=kind;snap(kind);draw();update();
  }
  function alignCart(){if(!cartLinked)return;const r=parts.ramp,c=parts.cart;c.height=Math.min(rampHeight(r)*.98,Math.max(.01,c.height));const s=r.length-c.height/Math.sin(rad(r));c.x=r.x+s*70*Math.cos(rad(r));c.y=r.y+s*70*Math.sin(rad(r));}
  function snap(kind){
    const r=parts.ramp,p=parts.plane,c=parts.cart;
    if(r&&p&&!planeLinked&&(kind==='ramp'||kind==='plane')){const end=rampEnd(r);if(Math.hypot(p.x-end.x,p.y-end.y)<65){if(kind==='plane'){p.x=end.x;p.y=end.y;}else{r.x+=p.x-end.x;r.y+=p.y-end.y;}planeLinked=true;}}
    if(r&&c&&!cartLinked){const a=rad(r),dx=c.x-r.x,dy=c.y-r.y,s=(dx*Math.cos(a)+dy*Math.sin(a))/70,dist=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));if(s>=-.15&&s<=r.length+.15&&dist<50){cartLinked=true;c.height=Math.max(.01,(r.length-Math.max(0,Math.min(r.length,s)))*Math.sin(a));alignCart();}}
    if(cartLinked)alignCart();
  }
  function renderAssets(){
    document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tabName));
    const box=$('asset-content');
    box.scrollTop = 0;
    if(tabName==='environment'){
      box.innerHTML=`<div class="asset-subhead">实验环境</div><p class="asset-help">切换重力场，比较运动过程。</p><div class="env-list">${Object.entries(environments).map(([key,v])=>`<button data-env="${key}" class="env-choice ${env===key?'chosen':''}" ${!mutable()?'disabled':''}><i>${v.icon}</i><span><b>${v.name}</b><small>g = ${f(v.g)} m/s²</small></span>${key===env?'✓':''}</button>`).join('')}</div><label class="gravity-field">自定义重力加速度（m/s²）<input id="custom-gravity" type="number" min="0" max="300" step="0.01" value="${gravity()}" ${!mutable()?'disabled':''}></label><div class="environment-note">所有预设均忽略空气阻力。太阳采用表面重力的理想模型；太空采用均匀零重力模型，小车从静止释放后保持静止。</div><div class="model-link">地球（真实）9.80 · 地球（理想）10.00<br>月球 1.62 · 太阳 274.00<br><a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html" target="_blank" rel="noopener">NASA 月球参数</a> · <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html" target="_blank" rel="noopener">太阳参数</a></div>`;
      box.querySelectorAll('[data-env]').forEach(b=>b.onclick=()=>{env=b.dataset.env;renderAssets();update();draw();});
      $('custom-gravity').onchange=e=>{const n=Number(e.target.value);if(!Number.isFinite(n)||n<0||n>300){e.target.value=gravity();return;}environments.custom={name:'自定义',g:n,icon:'⊙'};env='custom';renderAssets();update();};return;
    }
    const names={ramp:'斜面',plane:'平面',cart:'小车'};
    if(!category){box.innerHTML=`<div class="asset-subhead">器材库 <span>3 类</span></div><p class="asset-help">选择器材类别，再拖入实验台。</p><div class="asset-categories">${Object.entries(names).map(([k,n])=>`<button class="asset-category" data-category="${k}"><span class="asset-symbol ${k}">${k==='ramp'?'◩':k==='plane'?'▰':'▣'}</span><b>${n}</b><small>${k==='ramp'?'光滑直斜面':k==='plane'?'4 种材质':'2 种材质'}</small></button>`).join('')}</div><div class="environment-note">器材可在画布内自由拖动。斜面低端接触平面左端时连接，小车接触斜面时吸附。组装后双击调整参数。</div><button id="demo-setup">搭建一套示例</button>`;box.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{category=b.dataset.category;renderAssets();});$('demo-setup').onclick=()=>{if(!mutable())return;env='earthIdeal';parts={ramp:{x:120,y:180,length:4,angle:30},plane:{x:0,y:0,material:'wood',length:8},cart:{x:0,y:0,material:'wood',height:1.5}};const end=rampEnd(parts.ramp);parts.plane.x=end.x;parts.plane.y=end.y;planeLinked=true;cartLinked=true;alignCart();selected='ramp';fitView();draw();update();};return;}
    const options=category==='ramp'?{smooth:{name:'完全光滑直斜面'}}:category==='plane'?surfaces:cars;
    box.innerHTML=`<button id="asset-back" type="button"><span class="asset-back-icon" aria-hidden="true">▦</span><span>返回器材库</span></button><div class="asset-subhead">${names[category]}</div><p class="asset-help">拖入画布，或点击添加。每类可放置一件。</p>${Object.entries(options).map(([k,v])=>`<button class="asset-item" draggable="${mutable()}" data-kind="${category}" data-material="${k}" title="${category==='cart'?'质量 '+v.mass+' kg':'摩擦系数 μ = '+(v.mu||0)}"><span class="asset-symbol ${category}">${category==='ramp'?'◩':category==='plane'?'▰':'▣'}</span><span><b>${v.name}${category==='cart'?'小车':category==='plane'?'平面':''}</b><small>${category==='cart'?'质量 '+f(v.mass)+' kg':'摩擦系数 μ = '+f(v.mu||0)}</small></span><i>⠿</i></button>`).join('')}`;
    $('asset-back').onclick=()=>{category=null;renderAssets();};box.querySelectorAll('.asset-item').forEach(b=>{b.ondragstart=e=>e.dataTransfer.setData('text/plain',JSON.stringify({kind:b.dataset.kind,material:b.dataset.material}));b.onclick=()=>addPart(b.dataset.kind,b.dataset.material);});
  }
  function gravity(){return environments[env].g;}
  function checks(){return [{name:'必要器材就位',ok:!!(parts.ramp&&parts.plane&&parts.cart),detail:`斜面 ${parts.ramp?'✓':'缺少'} · 平面 ${parts.plane?'✓':'缺少'} · 小车 ${parts.cart?'✓':'缺少'}`},{name:'器材组装完成',ok:planeLinked&&cartLinked,detail:`斜面与平面 ${planeLinked?'已连接':'未连接'} · 小车与斜面 ${cartLinked?'已连接':'未连接'}`},{name:'释放高度有效',ok:!!(parts.cart&&parts.ramp&&parts.cart.height>0&&parts.cart.height<=rampHeight(parts.ramp)),detail:'小车从斜面上静止释放，高度大于 0 且不超过斜面最高点。'}];}
  function modal(title,content,apply,submitLabel='保存参数'){const overlay=document.createElement('div');overlay.className='lab-modal-overlay';overlay.innerHTML=`<form class="lab-dialog"><button type="button" class="close-dialog" aria-label="关闭">×</button><h2>${title}</h2>${content}<div class="dialog-buttons"><button type="button" class="cancel-dialog">${apply?'取消':'关闭'}</button>${apply?'<button type="submit" class="primary">'+submitLabel+'</button>':''}</div></form>`;document.body.append(overlay);const close=()=>overlay.remove();overlay.querySelector('.close-dialog').onclick=close;overlay.querySelector('.cancel-dialog').onclick=close;overlay.onclick=e=>{if(e.target===overlay)close();};overlay.querySelector('form').onsubmit=e=>{e.preventDefault();if(!apply||apply(new FormData(e.target))!==false){close();draw();update();}};overlay.querySelector('button').focus();}
  function editPart(kind){const p=parts[kind];if(!p)return;const field=(name,label,value,min,max,step)=>`<label>${label}<input name="${name}" type="number" min="${min}" max="${max}" step="${step}" value="${value}" required></label>`;
    let content='';if(kind==='ramp')content=field('length','斜面长度（m）',p.length,1,8,.1)+field('angle','与平面的夹角（°）',p.angle,5,65,1)+'<p>完全光滑 · μ = 0。已连接的平面会跟随斜面低端对齐。</p>';
    if(kind==='plane')content=`<label>材质<select name="material">${Object.entries(surfaces).map(([k,v])=>`<option value="${k}" ${p.material===k?'selected':''}>${v.name} · μ = ${f(v.mu)}</option>`).join('')}</select></label>`+field('length','平面长度（m）',p.length,2,50,1)+'<p>达到平面末端后以水平轨道延伸段继续观察，直到停止或 10 秒。</p>';
    if(kind==='cart')content=`<label>材质与质量<select name="material">${Object.entries(cars).map(([k,v])=>`<option value="${k}" ${p.material===k?'selected':''}>${v.name} · ${f(v.mass)} kg</option>`).join('')}</select></label>`+(cartLinked?field('height','释放高度，相对平面（m）',f(p.height),.01,f(rampHeight(parts.ramp)*.99),.01):'<p>将小车拖到斜面上，组装后可设置释放高度。</p>');
    modal('调整'+({ramp:'斜面',plane:'平面',cart:'小车'}[kind])+'参数',content,data=>{if(kind==='ramp'){p.length=Number(data.get('length'));p.angle=Number(data.get('angle'));if(planeLinked)Object.assign(parts.plane,rampEnd(p));}else{p.material=data.get('material');if(kind==='plane')p.length=Number(data.get('length'));else if(cartLinked)p.height=Number(data.get('height'));}alignCart();renderAssets();});
  }
  function showChecks(){modal('开始实验前检查',`<p>点击灰色开始按钮可查看条件，悬停条目查看详情。</p>${checks().map(c=>`<div class="check-row ${c.ok?'ok':''}" title="${c.detail}" tabindex="0"><b>${c.ok?'✓':'○'} ${c.name}</b><small>${c.detail}</small></div>`).join('')}`);}
  function showModel(){modal('运动如何计算',`<div class="formula-note"><p>当前环境 <b>${environments[env].name}</b> · g = <b>${f(gravity())} m/s²</b></p><p>采用质点滑动模型，忽略空气阻力与车轮转动能。斜面完全光滑，连接处按速度大小连续的理想过渡处理。</p><p>斜面加速度 a = g sin θ<br>沿斜面路程 s = h / sin θ<br>到达平面速度 v = √(2gh)<br>平面减速度 a = μg<br>平面距离 d = v₀t − ½μgt²<br>停止距离 d = h / μ（g &gt; 0，μ &gt; 0）</p><p>材质摩擦系数是教学模拟预设，与真实接触面可能不同。该模型中质量会影响重力与摩擦力，但质量在加速度公式中约去。零重力时，静止释放的小车不会启动；光滑平面上保持匀速，10 秒结束观察。</p></div>`);}
  function buildModel(){const r=parts.ramp,c=parts.cart,p=parts.plane,g=gravity(),a=g*Math.sin(rad(r)),s=c.height/Math.sin(rad(r)),entry=g?Math.sqrt(2*s/a):Infinity,v=g?Math.sqrt(2*g*c.height):0,stop=g&&surfaces[p.material].mu?entry+v/(surfaces[p.material].mu*g):Infinity;return {g,a,s,entry,v,stop,mu:surfaces[p.material].mu};}
  function start(){model=buildModel();duration=Math.min(10,model.stop);time=0;events=[{t:0,label:'小车释放',color:'#b7a6ff'}];if(model.entry<=duration)events.push({t:model.entry,label:'进入平面',color:'#69cdbc'});events.push({t:duration,label:model.stop<=10?'小车停止':'10 秒强制结束',color:'#edb16c'});mode='running';fitView();renderAssets();stamp=performance.now();update();raf=requestAnimationFrame(tick);}
  function tick(now){if(mode!=='running'||!$('lab-scene'))return;time=Math.min(duration,time+(now-stamp)/1000);stamp=now;if(time>=duration){mode='done';captureResult();renderAssets();update();showResults();}draw();updateTimeline();if(mode==='running')raf=requestAnimationFrame(tick);}
  function state(atTime = time){if(!model)return {s:0,v:0,onRamp:true};if(atTime<model.entry)return {s:.5*model.a*atTime*atTime,v:model.a*atTime,onRamp:true};const t=Math.min(atTime-model.entry,model.mu&&model.g?model.v/(model.mu*model.g):Infinity);return {s:model.v*t-.5*model.mu*model.g*t*t,v:Math.max(0,model.v-model.mu*model.g*t),onRamp:false};}
  function captureResult() {
    const finalState = state(duration);
    completedResult = {
      gravity: model.g,
      mass: cars[parts.cart.material].mass,
      height: parts.cart.height,
      friction: model.mu,
      distance: finalState.onRamp ? 0 : Math.max(0, finalState.s),
      enteredPlane: duration >= model.entry,
      stopped: model.stop <= duration
    };
    completedResult.rampLength=parts.ramp.length;
    completedResult.rampAngle=parts.ramp.angle;
    completedResult.material=parts.plane.material;
    window.dispatchEvent(new CustomEvent('xian:lab-result', {detail:{...completedResult}}));
    persistLab();
  }

  function showResults() {
    if (mode !== 'done' || !completedResult) return;
    const panel = $('experiment-results');
    const result = completedResult;
    const rows = [
      ['重力加速度 g', f(result.gravity), 'm/s²'],
      ['小车质量', f(result.mass), 'kg'],
      ['小车释放高度', result.height.toFixed(3), 'm'],
      ['平面摩擦系数 μ', f(result.friction), ''],
      ['小车在平面上滑动的距离', result.distance.toFixed(3), 'm']
    ];
    let note = '距离从斜面与平面的连接处起算，为本次实验结束时的累计滑动距离。';
    if (!result.enteredPlane) {
      note = '观察结束时小车尚未进入平面，平面滑动距离为 0。';
    } else if (!result.stopped) {
      note += '10 秒观察结束时小车尚未停止。';
    }
    panel.innerHTML = `
      <div class="results-header">
        <div><span class="results-kicker">实验已完成</span><h2 id="results-title">本次实验数据</h2></div>
        <button type="button" class="results-close" aria-label="关闭实验数据">×</button>
      </div>
      <dl class="results-data">
        ${rows.map(([label, value, unit]) => `
          <div><dt>${label}</dt><dd>${value}<span>${unit}</span></dd></div>
        `).join('')}
      </dl>
      <p class="results-note">${note}</p>
      ${window.XianCourse?.getContext()?'<button type="button" data-course-action="open-table">打开 xian助教记录</button>':''}`;
    panel.hidden = false;
    $('asset-content').inert = true;
    document.querySelector('.asset-tabs').inert = true;
    panel.querySelector('.results-close').onclick = hideResults;
    panel.onkeydown = event => {
      if (event.key === 'Escape') hideResults();
    };
  }

  function hideResults() {
    const panel = $('experiment-results');
    if (!panel) return;
    const returnFocus = panel.contains(document.activeElement);
    panel.hidden = true;
    $('asset-content').inert = false;
    document.querySelector('.asset-tabs').inert = false;
    if (returnFocus) $('show-results').focus({ preventScroll: true });
  }
  function confirmEnd(){modal('结束本次实验？','<p>确认后清空时间轴，保留器材位置、组合关系和参数，回到实验前的状态。</p>',()=>{hideResults();completedResult=null;mode='setup';time=0;model=null;events=[];duration=10;renderAssets();return true;},'确认结束实验');}
  function update(){if(!$('run-lab'))return;persistLab();$('show-results').hidden=mode!=='done';const ready=checks().every(c=>c.ok),b=$('run-lab');b.textContent=mode==='done'?'结束实验':mode==='running'||mode==='paused'?'实验进行中':'开始实验';b.classList.toggle('unready',!ready);b.setAttribute('aria-disabled',String(!ready||mode==='running'||mode==='paused'));$('pause-lab').hidden=!['running','paused'].includes(mode);$('pause-lab').textContent=mode==='paused'?'继续播放':'暂停';$('run-note').textContent=mode==='setup'?(ready?'器材已连接，可以开始':'点击灰色按钮查看开始条件'):mode==='done'?'实验完成，可拖动回看':'正在记录运动过程';$('assembly-status').textContent=planeLinked&&cartLinked?'组合完成':planeLinked?'斜面与平面已连接':cartLinked?'小车已放上斜面':'自由搭建';$('env-status').textContent=`${environments[env].name} · g = ${f(gravity())} m/s² · 忽略空气阻力`;$('canvas-empty').hidden=Object.keys(parts).length>0;updateTimeline();}
  function updateTimeline(){if(!$('lab-clock'))return;$('lab-clock').innerHTML=`${f(time).padStart(5,'0')} <small>s</small>`;const scale=mode==='done'?duration:10;const percent=time/scale*100;$('recorded-track').style.width=percent+'%';$('playhead').style.left=percent+'%';$('lab-scrub').disabled=mode!=='done';$('lab-scrub').setAttribute('aria-valuetext',f(time)+' 秒，共 '+f(duration)+' 秒');$('lab-scrub').closest('.tracks').classList.toggle('can-scrub',mode==='done');$('lab-scrub').value=time/duration*10000;$('lab-ruler').innerHTML=Array.from({length:11},(_,i)=>`<span>${f(scale*i/10)}</span>`).join('');$('event-layer').innerHTML=events.filter(e=>mode==='done'||e.t<=time).map((e,i)=>`<button class="time-event" data-event="${i}" style="left:${e.t/scale*100}%;--event-color:${e.color}" title="${e.label} · ${f(e.t)} s"><span>${e.label}<small>${f(e.t)} s</small></span></button>`).join('');$('event-layer').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(mode!=='done')return;time=events[Number(b.dataset.event)].t;draw();updateTimeline();});$('track-note').textContent=mode==='done'?'拖动回看 · 点击事件跳转':mode==='setup'?'完成实验后可拖动回看':'实验记录中';$('motion-status').textContent=mode==='setup'?'拖动移动 · 双击调整':`${mode==='done'?'回放':mode==='paused'?'暂停':'播放'} · ${f(state().v)} m/s`;$('experiment-summary').textContent=mode==='done'?`记录结束 · ${f(duration)} s · ${model.stop<=10?'小车已停止':'已到观察时限'} · 平面滑动 ${completedResult ? completedResult.distance.toFixed(3) : '0.000'} m`:'将斜面底端与平面左端接触，再把小车放到斜面上。';}
  function fitView(){if(!Object.keys(parts).length)return;const pts=Object.values(parts).map(p=>({x:p.x,y:p.y}));if(parts.ramp)pts.push(rampEnd(parts.ramp));if(parts.plane)pts.push({x:parts.plane.x+parts.plane.length*70,y:parts.plane.y});if(model&&parts.plane){const endTime=Math.max(0,duration-model.entry);const d=Number.isFinite(endTime)?model.v*endTime-.5*model.mu*model.g*endTime*endTime:0;pts.push({x:parts.plane.x+Math.max(0,d)*70,y:parts.plane.y});}const minX=Math.min(...pts.map(p=>p.x))-100,maxX=Math.max(...pts.map(p=>p.x))+130,minY=Math.min(...pts.map(p=>p.y))-120,maxY=Math.max(...pts.map(p=>p.y))+120;view={x:minX,y:minY,w:Math.max(800,maxX-minX),h:Math.max(450,maxY-minY)};}
  function draw(){const svg=$('lab-scene');if(!svg)return;svg.setAttribute('viewBox',`${view.x} ${view.y} ${view.w} ${view.h}`);let html=`<defs><pattern id="labGrid" width="35" height="35" patternUnits="userSpaceOnUse"><path d="M35 0H0V35" fill="none" stroke="#8d9ab0" stroke-opacity=".08"/></pattern><linearGradient id="rampMetal" x2="0" y2="1"><stop stop-color="#d0d8e7"/><stop offset="1" stop-color="#60758f"/></linearGradient></defs><rect x="${view.x}" y="${view.y}" width="${view.w}" height="${view.h}" fill="url(#labGrid)"/>`;
    const r=parts.ramp,p=parts.plane,c=parts.cart;
    if(r){const end=rampEnd(r);html+=`<g data-kind="ramp" class="lab-object ${selected==='ramp'?'selected':''}"><path d="M${r.x} ${r.y+10}V${end.y+15}H${end.x}" fill="#526b8d" opacity=".12" stroke="#58708e" stroke-dasharray="5 6"/><path d="M${r.x} ${r.y}L${end.x} ${end.y}" stroke="url(#rampMetal)" stroke-width="10" stroke-linecap="round"/><path d="M${r.x} ${r.y}L${end.x} ${end.y}" stroke="#c4d2e8" stroke-width="2"/><circle cx="${end.x}" cy="${end.y}" r="7" fill="${planeLinked?'#6bd1b3':'#b9a9f2'}"/><text x="${r.x}" y="${r.y-25}">光滑斜面 · ${f(r.length)} m · ${r.angle}°</text></g>`;}
    if(p){const width=p.length*70;html+=`<g data-kind="plane" class="lab-object ${selected==='plane'?'selected':''}"><rect x="${p.x}" y="${p.y}" width="${width}" height="15" rx="3" fill="${surfaces[p.material].color}"/><path d="M${p.x} ${p.y}H${p.x+width}" stroke="#e2e7f4" stroke-width="2"/><path d="M${p.x+25} ${p.y+15}v25m${width-50} -25v25" stroke="#50627c" stroke-width="7"/><circle cx="${p.x}" cy="${p.y}" r="6" fill="${planeLinked?'#6bd1b3':'#b9a9f2'}"/><text x="${p.x+20}" y="${p.y+65}">${surfaces[p.material].name}平面 · μ ${f(surfaces[p.material].mu)}</text></g>`;if(model)html+=`<path d="M${p.x+width} ${p.y}h${view.w}" stroke="${surfaces[p.material].color}" stroke-width="3" stroke-dasharray="8 8" opacity=".5"/>`;}
    if(p&&window.XianCourse?.getContext()?.target){const target=window.XianCourse.getContext().target,x=p.x+(target-.15)*70;html+=`<g class="course-parking-zone" aria-label="停车目标：2.85至3.15米"><rect x="${x}" y="${p.y-60}" width="21" height="82" rx="3"/><path d="M${x+10.5} ${p.y-65}V${p.y+25}"/><text x="${x+10.5}" y="${p.y-80}" text-anchor="middle">停车目标 3.00 ± 0.15 m</text></g>`;}
    if(c){let x=c.x,y=c.y,angle=cartLinked&&r?r.angle:0;const s=state();if(model&&r&&p){if(s.onRamp){x=c.x+s.s*70*Math.cos(rad(r));y=c.y+s.s*70*Math.sin(rad(r));angle=r.angle;}else{x=p.x+s.s*70;y=p.y;angle=0;}}html+=`<g data-kind="cart" class="lab-object ${selected==='cart'?'selected':''}" transform="translate(${x},${y}) rotate(${angle})"><path d="M-18 -14h36v-17h-36z" fill="${cars[c.material].color}" stroke="#e5e3dc" stroke-width="1.5"/><rect x="-10" y="-40" width="20" height="10" rx="3" fill="${cars[c.material].color}"/><circle cx="-11" cy="-7" r="7" fill="#202b3b" stroke="#b5c7da" stroke-width="2"/><circle cx="11" cy="-7" r="7" fill="#202b3b" stroke="#b5c7da" stroke-width="2"/>${s.v>0?`<path d="M30 -25h48m-10-8 10 8-10 8" fill="none" stroke="#c1b1ff" stroke-width="3"/>`:''}<text x="-26" y="-53">${model?f(s.v)+' m/s':cars[c.material].name+'小车'}</text></g>`;}
    svg.innerHTML=html;
  }
  function showTooltip(kind,e){const p=parts[kind],tip=$('lab-tooltip');if(!p)return;const data=kind==='ramp'?`${p.length} m · ${p.angle}° · μ = 0`:kind==='plane'?`${surfaces[p.material].name} · μ = ${f(surfaces[p.material].mu)}`:`${f(cars[p.material].mass)} kg · ${f(model?state().v:0)} m/s`;tip.innerHTML=`<b>${{ramp:'斜面',plane:'平面',cart:'小车'}[kind]}</b><span>${data}</span><small>${mutable()?'双击调整参数 · 拖动移动':'实验记录已锁定，可查看状态'}</small>`;tip.hidden=false;const rect=$('lab-stage').getBoundingClientRect();tip.style.left=Math.min(rect.width-250,Math.max(8,e.clientX-rect.left+18))+'px';tip.style.top=Math.min(rect.height-100,Math.max(8,e.clientY-rect.top+15))+'px';}
})();
