/* Course rules are shared by the interface and the progression checks. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.XianCourseCore = api;
})(typeof window === 'object' ? window : globalThis, function () {
  const stages = [
    {name:'观察现象，提出猜想', lesson:1, minutes:5, type:'单选 · 开放预测', task:'观察静止释放的小车经过斜面和平面的过程，辨认测量起点，并写下你的猜想。', materials:[['观察提示','小车从斜面上静止释放，进入水平面后逐渐减速。留意释放位置变化时，水平面上的运动有什么不同。'],['测量约定','释放高度 h 是小车相对水平面的竖直高度；停止距离 d 从斜面与平面的连接处量到停止位置。斜面路程不计入 d。']]},
    {name:'自由探索，寻找影响因素',lesson:1,minutes:7,type:'工具实验 · 观察记录',task:'进入配套工具完成至少两次实验，改变一个你感兴趣的条件，再回到这里记录观察。',materials:[['工具操作卡','点击“搭建一套示例”快速开始，也可以自己拖动组装。双击器材修改释放高度、材质或长度；实验结束后点击“结束实验”，保留器材继续探究。'],['探索问题','你可以比较不同释放高度、平面材质、小车质量或重力环境。先观察，不必急于得出公式。光滑平面和零重力也值得比较。']]},
    {name:'控制变量，设计记录表',lesson:1,minutes:8,type:'多选 · 表格与坐标设计',task:'确定自变量和因变量，选择控制条件，自己设置坐标范围、分度值以及至少四个不同的释放高度。检查通过后把空表存入 xian助教。',materials:[['公平比较','本轮只研究释放高度对停止距离的影响。保持平面材质、小车质量、重力环境、斜面角度和长度不变；每次从静止释放。'],['记录设计提示','横轴通常表示主动改变的量，纵轴表示测得的结果。轴要有物理量和单位；分度均匀，量程覆盖数据。设计至少四个高度，建议先使用示例器材可达到的 0.1–1.9 m。']]},
    {name:'对照实验，收集证据',lesson:1,minutes:12,type:'工具实验 · 数据表',task:'按表中的高度逐一实验。在实验室打开助教填写停止距离，至少取得四个不同高度的数据，再返回课程核查。可以增加重复测量。',materials:[['实验记录卡','同一组对照实验保持平面材质、质量、重力、斜面角度和长度不变。每次真正停止后记录水平距离；10秒结束但尚未停止的记录不能当作停止距离。'],['数据填写说明','xian助教保留本次实验读数。可一键填入，也可手动输入读数；提交时会与实际完成的实验记录核对。第一次有效记录确定本组控制条件。']]},
    {name:'读图归纳，建立关系',lesson:1,minutes:8,type:'数据作图 · 数值填空 · 解释',task:'查看数据点，比较各组 d/h，估计比例系数 k，判断变量关系，并用数据解释你的结论。',materials:[['从数据到关系','同一条件下，若 d/h 大致相同，图像接近经过原点的直线，可以写为 d = kh。k 是该组条件下的比例系数，不是所有材质通用的常数。'],['模型说明','工具采用光滑斜面、质点滑动与理想连接模型，忽略空气阻力和车轮转动能。真实实验可能有误差，结论应说明适用条件。']]},
    {name:'阶段测验，理解原理',lesson:2,minutes:5,type:'单选 · 多选',task:'完成能量转化、正比例关系和模型边界三个问题；全部答对后进入应用阶段。',materials:[['能量线索','下滑时重力势能转化为动能；粗糙平面上的摩擦使机械能转化为内能。比较运动结果时要同时检查条件。'],['关系的边界','有重力且水平面有摩擦时，本模型可得到 d = h/μ。质量在公式中约去；μ改变时 k 也改变。零重力静止释放不启动，光滑平面不能得到有限停止距离。']]},
    {name:'反向推算，制定停车方案',lesson:2,minutes:7,type:'计算填空 · 条件判断',task:'用第一课时测得的 k，计算让小车在水平面 3.00 m 处停止需要的高度，先保存预测，再进入实验室。',materials:[['反向推算卡','已知 d = kh，目标距离为 d目标时，释放高度 h = d目标/k。单位统一为 m。此时保持第一课时的平面材质及其他控制条件。'],['成功标准','停车中心为连接处外 3.00 m，允许偏差 ±0.15 m。目标看的是小车最终停止位置，不是运动中途经过的位置。']]},
    {name:'停车挑战，用实验验证',lesson:2,minutes:12,type:'工具挑战 · 证据解释',task:'按已保存的预测高度与原控制条件实验，使小车最终停在 2.85–3.15 m 内。将验证记录带回课程并解释预测与结果的关系。',materials:[['验证清单','先检查实验条件与第一课时一致，再设置预测高度。工具中的课程目标区域会标出车位；完成后在助教查看是否满足条件。'],['结果分析卡','记录预测高度、实际高度和停止距离。若未达标，检查高度输入、材质、距离起点，以及实验是否真正停止。修改方案应先返回上一阶段重新计算。']]},
    {name:'更换材质，迁移验证',lesson:2,minutes:10,type:'迁移实验 · 再建模',task:'改用一种新平面材质，至少用两个不同高度重新测量，估计新 k 并预测 3.00 m 停车高度，再完成一次验证。',materials:[['迁移任务卡','选择与原材质不同的粗糙平面，其他条件不变。先进行两个高度的探究实验，再填写新 k 与预测高度，最后单独做一次停车验证。'],['反思提示','更换材质后，原来的 k 还能用吗？比较新旧数据的 d/h。若摩擦更大，相同高度的停止距离通常更短。实验室可查看各材质参数。']]},
    {name:'整理证据，完成学习报告',lesson:2,minutes:6,type:'反思短答 · 学习报告',task:'整理一条有数据支持的发现和一条仍想研究的问题，提交后生成包含数据表、图像和挑战记录的学习报告。',materials:[['报告写作卡','说明改变了什么、保持了什么，用至少一组实际数据支持结论；再说明模型限制或尚待验证的问题。'],['报告内容','报告会收录阶段成果、原始实验记录、数据表、坐标图、两次停车验证和你的反思。开放回答仅检查提交完整性，保留给师生讨论。']]}
  ];
  const near = (a,b,t=.015) => Number.isFinite(Number(a)) && Number.isFinite(Number(b)) && Math.abs(Number(a)-Number(b)) <= t;
  const number = v => v !== '' && v !== null && v !== undefined && Number.isFinite(Number(v));
  const sameConditions = (a,b) => ['friction','mass','gravity','rampAngle','rampLength'].every(k=>near(a[k],b[k],.0001));
  const usable = r => r && r.stopped && r.enteredPlane && r.gravity>0 && r.friction>0 && r.distance>0 && number(r.height);
  const validRuns = s => (s.runs||[]).filter(r=>r.attempt===s.attempt);
  function blank() {return {version:1,attempt:'attempt-'+Date.now()+'-'+Math.random().toString(36).slice(2),started:false,enabled:false,unlocked:0,view:0,completed:[],drafts:{},runs:[],table:null,baseline:null,updated:null};}
  function designErrors(d) {
    const errors=[];
    if(d.x!=='height'||d.y!=='distance') errors.push('横轴应表示主动改变的释放高度 h，纵轴应表示测得的停止距离 d。');
    if(d.unitX!=='m'||d.unitY!=='m') errors.push('本课程统一使用 m 记录高度和距离，请检查两轴单位。');
    for(const axis of ['x','y']) {
      const max=Number(d[axis+'Max']), step=Number(d[axis+'Step']);
      if(!number(d[axis+'Max'])||!number(d[axis+'Step'])||max<=0||step<=0||max/step<3||max/step>24||Math.abs(max/step-Math.round(max/step))>.0001) errors.push((axis==='x'?'横':'纵')+'轴量程应为正数，分度值能整除量程，形成3–24格。');
    }
    const heights=(d.heights||[]).map(Number);
    if(heights.length<4||heights.length>8||heights.some((h,i)=>!number(d.heights[i])||h<=0||h>7.2)||new Set(heights).size!==heights.length) errors.push('请设计4–8个互不相同的正高度，且不超过工具可达到的7.2 m。');
    if(heights.some(h=>h>Number(d.xMax)))errors.push('横轴量程要覆盖所有计划高度。');
    const expected=['material','mass','gravity','ramp'];
    if(!expected.every(k=>(d.controls||[]).includes(k))||(d.controls||[]).length!==expected.length)errors.push('应控制平面材质、小车质量、重力环境和斜面结构；释放高度是自变量，不应保持不变。');
    return errors;
  }
  function verifiedCells(s) {
    const used=new Set(); const runs=validRuns(s); const cells=[];
    for(const row of s.table?.rows||[])for(const cell of row.cells||[]) {
      const r=runs.find(r=>r.id===cell.runId);
      if(!r||used.has(r.id)||!usable(r)||!near(r.height,row.height,.006)||!near(r.distance,cell.value,.015)||!s.baseline||!sameConditions(r,s.baseline)||r.stage!==3)return null;
      used.add(r.id); cells.push({row,cell,run:r});
    }
    return cells;
  }
  function measuredK(s) {
    const cells=verifiedCells(s);
    if(!cells?.length)return null;
    return cells.reduce((sum,{run})=>sum+run.height*run.distance,0)/cells.reduce((sum,{run})=>sum+run.height**2,0);
  }
  function check(index,s,d=s.drafts[index]||{}) {
    const errors=[]; const runs=validRuns(s);const text=(v,min)=>typeof v==='string'&&v.trim().length>=min;
    if(index===0) {
      if(d.origin!=='junction')errors.push('停止距离从斜面与平面的连接处起算。');
      if(!text(d.prediction,8))errors.push('请用至少8个字记录你的预测和理由，猜想可以在后续修正。');
    }
    if(index===1) {
      const rs=runs.filter(r=>r.stage===1);
      if(rs.length<2||!rs.some(r=>!near(r.height,rs[0].height,.006)||!sameConditions(r,rs[0])))errors.push('请在本阶段完成至少两次实验，并实际改变至少一个条件。');
      if(!text(d.observation,12))errors.push('请用至少12个字写明改变的条件和观察到的现象。');
    }
    if(index===2)errors.push(...designErrors(d));
    if(index===3) {
      const cells=verifiedCells(s);
      if(!s.table||s.table.rows.length<4||s.table.rows.some(r=>!r.cells.length)||!cells) errors.push('每个计划高度至少记录一次有效停止实验，数值须对应不同的真实实验记录，且控制条件一致。');
      if(cells?.some(c=>c.run.distance>Number(s.table.design.yMax)))errors.push('部分停止距离超出纵轴量程，请在下方扩大纵轴范围后再提交。');
    }
    if(index===4) {
      const k=measuredK(s);
      if(!number(d.k)||!k||Math.abs(Number(d.k)-k)>k*.05)errors.push('用每行的 d/h 或图像斜率估计 k，输入值与实验数据的偏差应在5%以内。');
      if(d.relation!=='proportional')errors.push('请重新比较 d/h：该组条件下应为 d = kh 的正比例关系。');
      if(!text(d.explanation,15))errors.push('请用至少15个字，引用数据说明你为什么这样判断。');
      else {const cells=verifiedCells(s)||[];const numericEvidence=(d.explanation.match(/\d+(?:\.\d+)?/g)||[]).map(Number);if(!cells.some(c=>numericEvidence.some(n=>near(n,c.run.height,.015))&&numericEvidence.some(n=>near(n,c.run.distance,.025))))errors.push('解释中请引用同一组实际的高度和距离数值。');}
    }
    if(index===5) {
      if(d.energy!=='thermal')errors.push('能量题：粗糙平面的摩擦使机械能转化为内能。');
      if(d.double!=='double')errors.push('关系题：条件相同且 d = kh 时，高度加倍，停止距离也加倍。');
      if((d.limits||[]).sort().join(',')!=='friction,gravity')errors.push('边界题：零重力和完全光滑的平面不能直接套用有限停止距离结论；本模型的质量变化不会改变 k。');
    }
    if(index===6) {
      const k=Number(s.drafts[4]?.k);
      if(!number(d.height)||!k||!near(d.height,3/k,.025))errors.push('请用你测得的 k 计算 h = 3.00/k，允许高度计算偏差0.025 m。');
      if(d.condition!=='same')errors.push('停车预测需要保持原平面材质和其他控制条件。');
    }
    if(index===7) {
      if(!parkingRun(s))errors.push('尚无符合预测高度、原控制条件且最终停在2.85–3.15 m内的本阶段实验。');
      if(!text(d.analysis,15))errors.push('请用至少15个字说明预测与实验结果的关系。');
    }
    if(index===8) {
      const material={iron:.1,wood:.3,leather:.5}[d.material];
      if(!material||near(material,s.baseline?.friction,.0001))errors.push('请选择与第一课时不同的粗糙平面材质。');
      const rs=runs.filter(r=>r.stage===8&&usable(r)&&near(r.friction,material,.0001)&&sameExceptFriction(r,s.baseline));
      const calibration=rs.filter(r=>!d.planAt||r.createdAt<=d.planAt);
      if(new Set(calibration.map(r=>r.height.toFixed(3))).size<2)errors.push('先在新材质上用至少两个不同高度测量，再保存新预测。');
      const k=calibration.length?calibration.reduce((a,r)=>a+r.distance/r.height,0)/calibration.length:null;
      if(!number(d.k)||!k||Math.abs(Number(d.k)-k)>k*.05)errors.push('新 k 应由新材质数据的 d/h 估计，误差在5%内。');
      if(!number(d.height)||!k||!near(d.height,3/k,.025))errors.push('请根据新 k 计算新的停车高度。');
      if(!d.planAt||!rs.some(r=>r.createdAt>d.planAt&&near(r.height,d.height,.025)&&near(r.distance,3,.15)))errors.push('保存新预测后，再单独进行一次新材质停车验证。');
      if(!text(d.reflection,15))errors.push('请用至少15个字比较新旧材质下规律的变化。');
    }
    if(index===9){if(!text(d.finding,20))errors.push('请用至少20个字写一条有实验数据支持的发现。');if(!text(d.question,10))errors.push('请用至少10个字写下模型限制或新的研究问题。');}
    return errors;
  }
  function sameExceptFriction(a,b){return b&&['mass','gravity','rampAngle','rampLength'].every(k=>near(a[k],b[k],.0001));}
  function parkingRun(s){const d=s.drafts[6]||{};return validRuns(s).findLast(r=>r.stage===7&&usable(r)&&s.baseline&&sameConditions(r,s.baseline)&&r.createdAt>d.planAt&&near(r.height,d.height,.025)&&near(r.distance,3,.15));}
  function complete(s,index,d) {
    if(!s.started||index!==s.unlocked||s.completed.includes(index))return ['只能提交当前已解锁且尚未完成的阶段。'];
    const errors=check(index,s,d);if(errors.length)return errors;
    s.drafts[index]=JSON.parse(JSON.stringify(d));
    if(index===6)s.drafts[6].planAt=Date.now();
    if(index===2){s.table={design:JSON.parse(JSON.stringify(d)),rows:d.heights.map(h=>({height:Number(h),cells:[]}))};s.baseline=null;}
    s.completed.push(index);s.unlocked=Math.min(9,index+1);s.view=s.unlocked;s.updated=Date.now();return [];
  }
  return {stages,blank,check,complete,designErrors,verifiedCells,measuredK,near,sameConditions,sameExceptFriction,usable,parkingRun,validRuns};
});
