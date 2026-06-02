(() => {
'use strict';

const { lanes, data, links } = window.AIPANORAMA_DATA || {};
const laneById = new Map((lanes || []).map(lane => [lane.id, lane]));

function showFatal(error) {
  console.error(error);
  const stage = document.getElementById('stageWrap');
  if (!stage) return;
  stage.classList.add('render-error');
  stage.innerHTML = '<div class="fatal"><h2>鍥捐氨娓叉煋澶辫触</h2><pre></pre></div>';
  stage.querySelector('pre').textContent = error && error.stack ? error.stack : String(error);
}

try {
  if (!lanes || !data || !links) {
    throw new Error('AIPANORAMA_DATA is missing. Check js/data.js load order.');
  }


// 大画布参数配置优化
const W = 8500, laneH = 360, top = 140, left = 420, right = 850, H = top + laneH*lanes.length + 230;
const minY=1934, maxY=2026;
const nodeById = new Map();
data.forEach(d=>{ nodeById.set(d[0], {id:d[0], label:d[1], year:d[2], lane:d[3], desc:d[4]}); });
const laneIndex = Object.fromEntries(lanes.map((l,i)=>[l.id,i]));

function x(year){return left + (year-minY)/(maxY-minY)*(W-left-right)}
function y(lane){return top + laneIndex[lane]*laneH + laneH/2}
function getLane(lane) {
  return laneById.get(lane) || { id: lane, name: lane || '未知车道', short: '', color: '#64748b' };
}
function color(lane){return getLane(lane).color}

const svg = document.getElementById('map');
svg.removeAttribute('viewBox');
const defs = document.createElementNS('http://www.w3.org/2000/svg','defs');
defs.innerHTML = `
  <marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="strokeWidth"><path d="M0,1 L7,4 L0,7 z" fill="#475569"/></marker>
  <marker id="arrowRed" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="strokeWidth"><path d="M0,1 L7,4 L0,7 z" fill="#dc2626"/></marker>
`;
svg.appendChild(defs);

const viewport = document.createElementNS('http://www.w3.org/2000/svg','g'); viewport.id='viewport'; svg.appendChild(viewport);
const bg = document.createElementNS('http://www.w3.org/2000/svg','g'); viewport.appendChild(bg);

// 渲染时间轴网格背景
for(let yr=1940; yr<=2020; yr+=10){
  const xx=x(yr); const nextYr = Math.min(2026, yr+10);
  const r=document.createElementNS('http://www.w3.org/2000/svg','rect'); r.setAttribute('x',xx); r.setAttribute('y',90); r.setAttribute('width',x(nextYr)-xx); r.setAttribute('height',laneH*lanes.length+36); r.setAttribute('fill', yr%20===0?'#f8fafc':'#ffffff'); r.setAttribute('opacity','.85'); bg.appendChild(r);
  const ln=document.createElementNS('http://www.w3.org/2000/svg','line'); ln.setAttribute('x1',xx); ln.setAttribute('x2',xx); ln.setAttribute('y1',86); ln.setAttribute('y2',top+laneH*lanes.length); ln.setAttribute('class','decadeLine'); bg.appendChild(ln);
  const tx=document.createElementNS('http://www.w3.org/2000/svg','text'); tx.setAttribute('x',xx+10); tx.setAttribute('y',116); tx.setAttribute('class','decade'); tx.textContent=yr+'s'; bg.appendChild(tx);
}

// 补充2020至2026边界线
const borderX2026 = x(2026);
const ln2026=document.createElementNS('http://www.w3.org/2000/svg','line'); ln2026.setAttribute('x1',borderX2026); ln2026.setAttribute('x2',borderX2026); ln2026.setAttribute('y1',86); ln2026.setAttribute('y2',top+laneH*lanes.length); ln2026.setAttribute('class','decadeLine'); bg.appendChild(ln2026);

lanes.forEach((l,i)=>{
  const yy=top+i*laneH; const rr=document.createElementNS('http://www.w3.org/2000/svg','rect'); rr.setAttribute('x',0); rr.setAttribute('y',yy); rr.setAttribute('width',W); rr.setAttribute('height',laneH); rr.setAttribute('fill',l.color); rr.setAttribute('class','laneBg'); bg.appendChild(rr);
  const line=document.createElementNS('http://www.w3.org/2000/svg','line'); line.setAttribute('x1',0); line.setAttribute('x2',W); line.setAttribute('y1',yy); line.setAttribute('y2',yy); line.setAttribute('stroke','#e2e8f0'); bg.appendChild(line);
  
  const n=document.createElementNS('http://www.w3.org/2000/svg','circle'); n.setAttribute('cx',42); n.setAttribute('cy',yy+laneH/2-10); n.setAttribute('r',16); n.setAttribute('fill',l.color); bg.appendChild(n);
  const num=document.createElementNS('http://www.w3.org/2000/svg','text'); num.setAttribute('x',42); num.setAttribute('y',yy+laneH/2-5); num.setAttribute('fill','#fff'); num.setAttribute('font-size','14'); num.setAttribute('font-weight','900'); num.setAttribute('text-anchor','middle'); num.textContent=i+1; bg.appendChild(num);
  
  const t=document.createElementNS('http://www.w3.org/2000/svg','text'); t.setAttribute('x',72); t.setAttribute('y',yy+laneH/2-14); t.setAttribute('class','laneLabel'); t.setAttribute('fill',l.color); t.textContent=l.name; bg.appendChild(t);
  const d=document.createElementNS('http://www.w3.org/2000/svg','text'); d.setAttribute('x',72); d.setAttribute('y',yy+laneH/2+12); d.setAttribute('class','laneDesc'); d.textContent=l.short; bg.appendChild(d);
});

// 核心大标题
const title=document.createElementNS('http://www.w3.org/2000/svg','text'); title.setAttribute('x',W/2); title.setAttribute('y',44); title.setAttribute('text-anchor','middle'); title.setAttribute('font-size','30'); title.setAttribute('font-weight','900'); title.setAttribute('fill','#0f172a'); title.textContent='人工智能与智能科学发展历史交互全景图 (Comprehensive Edition)'; bg.appendChild(title);

// 大历史寒冬及复兴波峰带区域高亮
function addBand(label, y1, y2, yr1, yr2, fill){ const r=document.createElementNS('http://www.w3.org/2000/svg','rect'); r.setAttribute('x',x(yr1)); r.setAttribute('y',y1); r.setAttribute('width',x(yr2)-x(yr1)); r.setAttribute('height',y2-y1); r.setAttribute('fill',fill); r.setAttribute('opacity','.09'); viewport.appendChild(r); const t=document.createElementNS('http://www.w3.org/2000/svg','text'); t.setAttribute('x',(x(yr1)+x(yr2))/2); t.setAttribute('y',y1+22); t.setAttribute('text-anchor','middle'); t.setAttribute('class','bandLabel'); t.textContent=label; viewport.appendChild(t); }
addBand('🍂 第一次 AI 寒冬 (1974—1980)', top+laneH*0, top+laneH*6, 1974, 1980, '#ef4444');
addBand('🍂 第二次 AI 寒冬 (1987—1993)', top+laneH*0, top+laneH*6, 1987, 1993, '#ef4444');
addBand('⚡ 深度学习破晓与黄金复兴 (2006—2019)', top+laneH*2, top+laneH*10, 2006, 2019, '#22c55e');
addBand('🔮 预训练大模型与大对齐时代 (2020—至今)', top+laneH*7, top+laneH*11, 2020, 2026, '#3b82f6');

const linkLayer=document.createElementNS('http://www.w3.org/2000/svg','g'); linkLayer.id='links'; viewport.appendChild(linkLayer);
const nodeLayer=document.createElementNS('http://www.w3.org/2000/svg','g'); nodeLayer.id='nodes'; viewport.appendChild(nodeLayer);

const NODE_H = 46;
const NODE_GAP = 24;
const ROW_OFFSETS = [-132, -44, 44, 132];

function nodeWidth(label){
  return Math.max(168, Math.min(280, Array.from(label).length * 13 + 36));
}

function buildNodeLayout(){
  const layout = new Map();
  lanes.forEach(lane => {
    const rowEnds = ROW_OFFSETS.map(() => -Infinity);
    const entries = data
      .filter(d => d[3] === lane.id)
      .map(d => ({ id: d[0], label: d[1], year: d[2], baseX: x(d[2]), width: nodeWidth(d[1]) }))
      .sort((a,b) => a.baseX - b.baseX || a.id.localeCompare(b.id));

    entries.forEach(entry => {
      let best = null;
      ROW_OFFSETS.forEach((offset, row) => {
        const minCenter = rowEnds[row] + NODE_GAP + entry.width / 2;
        const cx = Math.max(entry.baseX, minCenter);
        const shift = cx - entry.baseX;
        const rowPenalty = Math.abs(offset) * 0.2;
        const score = shift + rowPenalty;
        if(!best || score < best.score) best = { row, offset, cx, score };
      });
      rowEnds[best.row] = best.cx + entry.width / 2;
      layout.set(entry.id, {
        x: best.cx,
        y: y(lane.id) + best.offset,
        offset: best.offset,
        width: entry.width,
        height: NODE_H,
      });
    });
  });
  return layout;
}

const nodeLayout = buildNodeLayout();

// 精准贝塞尔曲线连接算法（彻底修复旧版连线不垂直贴近节点中枢的缺陷）
function pathBetween(a,b,type){ 
  const la=nodeLayout.get(a.id), lb=nodeLayout.get(b.id);
  const sx=(la?.x ?? x(a.year)) + ((la?.width ?? 136) / 2), sy=la?.y ?? y(a.lane); 
  const tx=(lb?.x ?? x(b.year)) - ((lb?.width ?? 136) / 2), ty=lb?.y ?? y(b.lane); 
  const dx=Math.max(70, Math.abs(tx-sx)*.45); 
  return `M ${sx} ${sy} C ${sx+dx} ${sy}, ${tx-dx} ${ty}, ${tx} ${ty}`; 
}

links.forEach(([s,t,type])=>{ 
  const a=nodeById.get(s), b=nodeById.get(t); if(!a||!b)return; 
  const p=document.createElementNS('http://www.w3.org/2000/svg','path'); 
  p.setAttribute('d',pathBetween(a,b,type)); 
  p.setAttribute('class','rel '+type); 
  p.setAttribute('stroke', type==='inherit'?'#475569': type==='influence'?'#2563eb': type==='merge'?'#16a34a':'#e11d48'); 
  p.setAttribute('marker-end','url(#arrow)'); p.dataset.s=s; p.dataset.t=t; p.dataset.type=type; linkLayer.appendChild(p); 
});

data.forEach(d=>{ 
  const [id,label,year,lane,desc]=d; const g=document.createElementNS('http://www.w3.org/2000/svg','g'); 
  g.setAttribute('class','node'); g.dataset.id=id; g.dataset.lane=lane; g.dataset.label=label; g.dataset.year=year; 
  const layout = nodeLayout.get(id) || { x:x(year), y:y(lane), width:nodeWidth(label), height:NODE_H };
  g.setAttribute('transform',`translate(${layout.x},${layout.y})`); 
  
  const w=layout.width; const h=layout.height; 
  const r=document.createElementNS('http://www.w3.org/2000/svg','rect'); 
  r.setAttribute('x',-w/2); r.setAttribute('y',-h/2); r.setAttribute('width',w); r.setAttribute('height',h); r.setAttribute('rx',8); r.setAttribute('fill','#fff'); r.setAttribute('stroke',color(lane)); 
  g.appendChild(r); 
  
  const text=document.createElementNS('http://www.w3.org/2000/svg','text'); text.setAttribute('x',0); text.setAttribute('y',-6); text.setAttribute('fill',color(lane)); 
  text.textContent=Array.from(label).length>18?Array.from(label).slice(0,17).join('')+'…':label; g.appendChild(text); 
  
  const yr=document.createElementNS('http://www.w3.org/2000/svg','text'); yr.setAttribute('x',0); yr.setAttribute('y',13); yr.setAttribute('class','year'); yr.textContent=year; 
  g.appendChild(yr); g.addEventListener('click',()=>selectNode(id)); nodeLayer.appendChild(g); 
});

// 筛选功能
const filters = document.getElementById('filters');
lanes.forEach(l=>{ const lab=document.createElement('label'); lab.className='filter'; lab.innerHTML=`<input type="checkbox" data-lane="${l.id}" checked><span class="sw" style="background:${l.color}"></span><span><b>${l.name}</b></span>`; filters.appendChild(lab); });
filters.addEventListener('change',applyFilters);
const searchInput=document.getElementById('search'); searchInput.addEventListener('input',applyFilters);

function getVisibleLanes(){return new Set([...document.querySelectorAll('#filters input:checked')].map(x=>x.dataset.lane));}

function applyFilters(){ 
  const q=searchInput.value.trim().toLowerCase(); const lanesSet=getVisibleLanes(); const matched=[]; 
  document.querySelectorAll('.node').forEach(n=>{ 
    const d=nodeById.get(n.dataset.id); const visible=lanesSet.has(d.lane); 
    const hit=!q || (d.label+d.desc+d.year+getLane(d.lane).name).toLowerCase().includes(q); 
    n.classList.toggle('hidden',!visible); n.classList.toggle('dim', visible && q && !hit); n.classList.toggle('highlight', visible && q && hit); if(visible&&q&&hit) matched.push(d); 
  }); 
  document.querySelectorAll('.rel').forEach(p=>{ 
    const a=nodeById.get(p.dataset.s), b=nodeById.get(p.dataset.t); 
    const visible=lanesSet.has(a.lane)&&lanesSet.has(b.lane); p.classList.toggle('hidden',!visible); p.classList.toggle('dim', !!q); 
  }); 
  renderResults(matched,q); 
}

function renderResults(list,q){ 
  const box=document.getElementById('results'); if(!q){box.textContent='输入关键词后自动检索匹配节点。'; return;} 
  if(!list.length){box.textContent='未检索到相关算法或里程碑。'; return;} 
  box.innerHTML=list.slice(0,50).map(d=>`<div class="miniItem" data-id="${d.id}"><b>${d.year}</b> · ${d.label} <span style="font-size:10px;color:#64748b;float:right;">${getLane(d.lane).name.slice(3,8)}</span></div>`).join(''); 
  box.querySelectorAll('.miniItem').forEach(el=>el.onclick=()=>selectNode(el.dataset.id)); 
}

// 核心节点多维度关系聚焦高亮算法
function selectNode(id){ 
  const d=nodeById.get(id); document.querySelectorAll('.node').forEach(n=>n.classList.toggle('highlight',n.dataset.id===id)); 
  document.querySelectorAll('.rel').forEach(p=>{ 
    const hit=p.dataset.s===id||p.dataset.t===id; p.classList.toggle('highlight',hit); p.classList.toggle('dim',!hit); 
    if(hit)p.setAttribute('marker-end','url(#arrowRed)'); else p.setAttribute('marker-end','url(#arrow)'); 
  }); 
  const incoming=links.filter(l=>l[1]===id).map(l=>nodeById.get(l[0])).filter(Boolean); 
  const outgoing=links.filter(l=>l[0]===id).map(l=>nodeById.get(l[1])).filter(Boolean); 
  const cross=[...incoming,...outgoing].filter(n=>n.lane!==d.lane); 
  
  document.getElementById('detail').innerHTML=`
    <h2>${d.label}</h2>
    <div class="meta">⏱️ 诞生年代：${d.year}年 &nbsp;&nbsp; 📂 所属范式：${getLane(d.lane).name}</div>
    <div class="desc"><b>技术内涵与核心科学贡献：</b><br>${d.desc}</div>
    <h3 style="font-size:12px;margin:14px 0 6px;color:#1e3a8a;">⛓️ 前置数理来源 / 核心技术演进源头：</h3>
    <ul>${incoming.length?incoming.map(n=>`<li><b>${n.year}</b> - ${n.label}</li>`).join(''):'<li>根节点（暂无显式前置依赖项）</li>'}</ul>
    <h3 style="font-size:12px;margin:12px 0 6px;color:#1e3a8a;">🎯 后续延伸技术 / 深远衍生模型网络：</h3>
    <ul>${outgoing.length?outgoing.map(n=>`<li><b>${n.year}</b> - ${n.label}</li>`).join(''):'<li>叶节点（暂无显式后续演进项）</li>'}</ul>
    <h3 style="font-size:12px;margin:12px 0 6px;color:#1e3a8a;">🌐 跨学派、跨范式交织融合纽带：</h3>
    <ul>${cross.length?cross.map(n=>`<li><span class="pill">${getLane(n.lane).name.slice(3,10)}</span> ${n.label}</li>`).join(''):'<li>该算法主要在本研究流派内部闭环垂直演化。</li>'}</ul>
  `; 
  centerOn(d); 
}

// 缩放控制底盘代码
let scale=1.35, tx=12, ty=18; function applyTransform(){viewport.setAttribute('transform',`translate(${tx},${ty}) scale(${scale})`)} applyTransform();

function zoomAt(factor,cx,cy){ 
  const pt=svg.createSVGPoint(); pt.x=cx; pt.y=cy; const inv=svg.getScreenCTM().inverse(); const loc=pt.matrixTransform(inv); 
  const wx=(loc.x-tx)/scale, wy=(loc.y-ty)/scale; scale=Math.max(.08,Math.min(10.0,scale*factor)); tx=loc.x-wx*scale; ty=loc.y-wy*scale; applyTransform(); 
}

svg.addEventListener('wheel',e=>{e.preventDefault(); zoomAt(e.deltaY<0?1.12:.88,e.clientX,e.clientY);},{passive:false});
let drag=false,last=[0,0]; svg.addEventListener('mousedown',e=>{drag=true;last=[e.clientX,e.clientY]}); window.addEventListener('mouseup',()=>drag=false); 
window.addEventListener('mousemove',e=>{if(!drag)return; const dx=e.clientX-last[0], dy=e.clientY-last[1]; tx+=dx; ty+=dy; last=[e.clientX,e.clientY]; applyTransform();});

function stageCenter(){ const rect=svg.getBoundingClientRect(); return { x: rect.left + rect.width/2, y: rect.top + rect.height/2 }; }
document.getElementById('zoomIn').onclick=()=>{ const c=stageCenter(); zoomAt(1.45,c.x,c.y); }; 
document.getElementById('zoomOut').onclick=()=>{ const c=stageCenter(); zoomAt(.72,c.x,c.y); }; 
document.getElementById('reset').onclick=()=>{scale=1.35;tx=12;ty=18;applyTransform();}; 
function fitToScreen(){ const wrap=document.getElementById('stageWrap').getBoundingClientRect(); scale=Math.min(wrap.width/W, wrap.height/H)*0.95; tx=10; ty=20; applyTransform(); }
document.getElementById('fit').onclick=fitToScreen;

function centerOn(d){ 
  const wrap=document.getElementById('stageWrap').getBoundingClientRect(); 
  const layout = nodeLayout.get(d.id);
  const cx=layout?.x ?? x(d.year), cy=layout?.y ?? y(d.lane); scale=Math.max(scale,1.65); 
  tx=wrap.width/2 - cx*scale; ty=wrap.height/2 - cy*scale; applyTransform(); 
}

function installPanelResizers(){
  const rootStyle = document.documentElement.style;
  const layout = document.querySelector('.layout');
  const left = document.querySelector('aside.left');
  const right = document.querySelector('aside.right');
  const handles = document.querySelectorAll('.resize-handle');
  if(!layout || !left || !right || !handles.length) return;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  handles.forEach(handle => {
    handle.addEventListener('pointerdown', event => {
      event.preventDefault();
      const panel = handle.dataset.resizePanel;
      const startX = event.clientX;
      const startLeft = left.getBoundingClientRect().width;
      const startRight = right.getBoundingClientRect().width;
      const layoutWidth = layout.getBoundingClientRect().width;
      const maxPanel = Math.max(260, Math.floor(layoutWidth * 0.45));

      document.body.classList.add('resizing-panels');
      handle.setPointerCapture(event.pointerId);

      const onMove = moveEvent => {
        const delta = moveEvent.clientX - startX;
        if(panel === 'left'){
          rootStyle.setProperty('--left-width', `${clamp(startLeft + delta, 220, maxPanel)}px`);
        } else {
          rootStyle.setProperty('--right-width', `${clamp(startRight - delta, 260, maxPanel)}px`);
        }
      };

      const onUp = upEvent => {
        document.body.classList.remove('resizing-panels');
        handle.releasePointerCapture(upEvent.pointerId);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
  });
}

installPanelResizers();
applyFilters();

} catch (error) {
  showFatal(error);
}
})();
