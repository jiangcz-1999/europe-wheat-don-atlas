(function(){
 'use strict';
 let D=window.DON_DATA;const publishedData=D,G=window.DON_GEOMETRY,L=window.DON_LOGIC,Q=window.DON_SENSITIVITY,E=window.DON_EXPERIMENT,layers=window.DON_LAYERS,$=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';let experiment=null;
 if(!D||!G||!L||!layers||!Q||!E){$('mapTitle').textContent='The data could not be loaded. Keep the website folder together and reopen index.html.';return;}
 const labels={combined:'Combined change',temperature:'Temperature contribution',precipitation:'Precipitation contribution',interaction:'Interaction contribution'};
 const colours={temperature:'#E4AEA2',precipitation:'#E3D3D6',interaction:'#B39299',combined:'#9D554B'};
 const supportNames={main_direct_supported:'In-country data support',si_external_analogue_supported:'External climate analogue',limited_support_extrapolation:'Limited-support extrapolation'};
 const params=new URLSearchParams(location.search);
 const nearest=(a,v)=>a.reduce((best,x,i)=>Math.abs(x-v)<Math.abs(a[best]-v)?i:best,0);
 const state={mode:params.get('mode')==='published'?'published':'sensitivity',ti:nearest(Q.temperature,params.has('temperature')?Number(params.get('temperature')):2),pi:nearest(Q.precipitation,params.has('rainfall')?Number(params.get('rainfall')):-10),scenario:L.scenarioKeys.includes(params.get('scenario'))?params.get('scenario'):'ssp585',metric:L.componentKeys.includes(params.get('metric'))?params.get('metric'):'combined',country:D.countries.some(c=>c.name===params.get('country'))?params.get('country'):'Romania',showCells:params.get('cells')==='1',highlight:true};
 const svg=(tag,attrs,parent=$('map'))=>{const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));parent.append(el);return el;};
 const signed=(v,n=2)=>Math.abs(v)<.5*Math.pow(10,-n)?(0).toFixed(n):(v>0?'+':'−')+Math.abs(v).toFixed(n);
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 const hits=new Map(),overlays=new Map();
 $('map').setAttribute('viewBox',`0 0 ${G.width} ${G.height}`);$('map').setAttribute('preserveAspectRatio','xMidYMid meet');
 const defs=svg('defs',{}),clip=svg('clipPath',{id:'studyCountryClip'},defs);
 for(const sh of G.shapes)if(sh.analysed)svg('path',{d:sh.path},clip);
 for(const sh of G.shapes)svg('path',{d:sh.path,class:'map-country'+(sh.analysed?' analysed':'')});
 const surface=svg('image',{x:0,y:0,width:G.width,height:G.height,'clip-path':'url(#studyCountryClip)',preserveAspectRatio:'none',id:'surface'});
 for(const sh of G.shapes)svg('path',{d:sh.path,fill:'none',stroke:'#59615D','stroke-width':.6,'vector-effect':'non-scaling-stroke','pointer-events':'none'});
 const supportGroup=svg('g',{'aria-hidden':'true'});
 for(const sh of G.shapes)if(sh.analysed){const p=svg('path',{d:sh.path,class:'support-outline',visibility:'hidden'},supportGroup);overlays.set(sh.country,p);}
 const pointGroup=svg('g',{'aria-hidden':'true'});for(const cell of G.cells){const p=svg('circle',{cx:cell.x,cy:cell.y,r:2.4,class:'model-point'},pointGroup);const title=svg('title',{},p);title.textContent=`${cell.country}: ${cell.id}`;}
 for(const sh of G.shapes)if(sh.analysed){const p=svg('path',{d:sh.path,class:'map-hit',tabindex:0,role:'button','aria-label':sh.country,'aria-pressed':'false'});hits.set(sh.country,p);p.addEventListener('click',()=>select(sh.country));p.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(sh.country);}});p.addEventListener('pointermove',e=>tooltip(e,sh.country));p.addEventListener('pointerleave',()=>$('tooltip').hidden=true);}
 for(const c of D.countries){const opt=document.createElement('option');opt.value=c.name;opt.textContent=c.name;$('countrySelect').append(opt);}
 const bins=['<−3','−3 to −2','−2 to −1','−1 to −0.25','−0.25 to 0.25','0.25 to 1','1 to 2','2 to 3','≥3'];
 for(let i=0;i<L.palette.length;i++){const div=document.createElement('div');div.className='legend-bin';const swatch=document.createElement('i');swatch.style.background=L.palette[i];const label=document.createElement('span');label.textContent=bins[i];div.append(swatch,label);$('legendBins').append(div);}
 for(const b of document.querySelectorAll('[data-scenario]'))b.addEventListener('click',()=>{state.scenario=b.dataset.scenario;state.mode='published';render();});
 for(const b of document.querySelectorAll('[data-mode]'))b.addEventListener('click',()=>{state.mode=b.dataset.mode;render();});
 $('temperature').max=Q.temperature.length-1;$('rainfall').max=Q.precipitation.length-1;
 $('tempMin').textContent=Q.temperature[0]+'°C';$('tempMax').textContent='+'+Q.temperature.at(-1)+'°C';$('rainMin').textContent=Q.precipitation[0]+'%';$('rainMax').textContent='+'+Q.precipitation.at(-1)+'%';
 let frame=null;function sliderChanged(){state.ti=+$('temperature').value;state.pi=+$('rainfall').value;state.mode='sensitivity';if(frame===null)frame=requestAnimationFrame(()=>{frame=null;render();});}
 $('temperature').addEventListener('input',sliderChanged);$('rainfall').addEventListener('input',sliderChanged);
 $('baseline').addEventListener('click',()=>{state.ti=Q.zeroT;state.pi=Q.zeroP;render();});
 $('metric').addEventListener('change',e=>{state.metric=e.target.value;render();});$('countrySelect').addEventListener('change',e=>select(e.target.value));
 $('showCells').addEventListener('change',e=>{state.showCells=e.target.checked;render();});
 $('clearCountry').addEventListener('click',()=>{state.highlight=false;updateHighlights();});
 $('reset').addEventListener('click',()=>{Object.assign(state,{mode:'sensitivity',ti:nearest(Q.temperature,2),pi:nearest(Q.precipitation,-10),scenario:'ssp585',metric:'combined',country:'Romania',showCells:false,highlight:true});render();});
 function updateUrl(){try{const p=new URLSearchParams({mode:state.mode,scenario:state.scenario,metric:state.metric,country:state.country});if(state.mode==='sensitivity'){p.set('temperature',Q.temperature[state.ti]);p.set('rainfall',Q.precipitation[state.pi]);}if(state.showCells)p.set('cells','1');history.replaceState(null,'','?'+p);}catch(_){}}
 function select(name){state.country=name;state.highlight=true;details();updateHighlights();updateUrl();}
 function updateHighlights(){for(const [country,p] of hits){const on=country===state.country&&state.highlight;p.classList.toggle('selected',on);p.setAttribute('aria-pressed',String(on));}document.querySelectorAll('#comparisonTable tbody tr').forEach(tr=>tr.classList.toggle('selected',tr.dataset.country===state.country));}
 function render(){
  experiment=state.mode==='sensitivity'?E.evaluate(publishedData,state.scenario,state.ti,state.pi):null;D=experiment?experiment.data:publishedData;
  const sc=D.scenarios[state.scenario],s=L.summary(D,state.scenario,state.metric);surface.setAttribute('href',experiment?E.draw(experiment,state.metric):layers[`${state.scenario}_${state.metric}`]);
  $('sliderControls').hidden=!experiment;$('scenarioLabel').hidden=Boolean(experiment);document.querySelector('.scenario').hidden=Boolean(experiment);
  for(const b of document.querySelectorAll('[data-mode]')){const on=b.dataset.mode===state.mode;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));}
  $('temperature').value=state.ti;$('rainfall').value=state.pi;$('tempValue').textContent=signed(Q.temperature[state.ti]);$('rainValue').textContent=signed(Q.precipitation[state.pi],0);
  $('temperature').setAttribute('aria-valuetext',Q.temperature[state.ti]+' degrees Celsius');$('rainfall').setAttribute('aria-valuetext',Q.precipitation[state.pi]+' percent precipitation change');
  $('comparisonTitle').textContent=experiment?'Country responses under the adjusted climate':'The same country, four climate futures';document.querySelector('.comparison-card .detail-heading p').textContent=experiment?'The selected temperature and rainfall changes, applied to all model grid locations.':'Combined response changes relative to the corresponding current prediction.';document.querySelector('.comparison-card .eyebrow').textContent=experiment?'COMPARE THE COUNTRIES':'COMPARE THE PATHWAYS';
  $('metric').value=state.metric;$('countrySelect').value=state.country;$('showCells').checked=state.showCells;pointGroup.setAttribute('visibility',state.showCells?'visible':'hidden');
  for(const b of document.querySelectorAll('[data-scenario]')){const on=b.dataset.scenario===state.scenario;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));}
  $('mapTitle').textContent=labels[state.metric];$('mapSubtitle').textContent=`${sc.label} · Relative to current prediction`;
  $('summaryTitle').textContent=state.metric==='combined'?'European combined change':`European ${state.metric} contribution`;
  $('europeChange').textContent=signed(s.value)+' pp';$('increaseCount').textContent=`${s.increases} / ${D.metadata.countries}`;$('decreaseCount').textContent=`${s.decreases} / ${D.metadata.countries}`;
  $('increaseHint').textContent=labels[state.metric];$('decreaseHint').textContent=labels[state.metric];$('areaTotal').textContent=(s.areaHa/1e6).toFixed(2)+' Mha';
  for(const c of D.countries){const p=overlays.get(c.name);if(p)p.setAttribute('visibility',c.scenarios[state.scenario].support==='main_direct_supported'?'hidden':'visible');const hit=hits.get(c.name);if(hit)hit.setAttribute('aria-label',`${c.name}, ${labels[state.metric].toLowerCase()} ${signed(c.scenarios[state.scenario][state.metric])} percentage points`);}
  $('tooltip').hidden=true;drawProfile();details();table();updateHighlights();updateUrl();
 }
 function drawProfile(){
  const el=$('profile');el.replaceChildren();const rect=el.getBoundingClientRect(),mapRect=$('map').getBoundingClientRect();const width=Math.max(78,rect.width),height=rect.height||mapRect.height,pad=30,plotWidth=width-pad-12,limit=L.profileLimit(D,state.metric);
  const displayHeight=Math.min(mapRect.height,mapRect.width*G.height/G.width),offset=(mapRect.height-displayHeight)/2,py=y=>offset+y*displayHeight/G.height;
  el.setAttribute('viewBox',`0 0 ${width} ${height}`);el.setAttribute('preserveAspectRatio','none');
  const x=v=>pad+(v/limit+1)*plotWidth/2;
  svg('line',{x1:x(0),x2:x(0),y1:0,y2:height,stroke:'#aaa3a2','stroke-width':1,'stroke-dasharray':'4 4'},el);
  for(const tick of G.latitudeTicks){svg('line',{x1:pad,x2:pad+plotWidth,y1:py(tick.y),y2:py(tick.y),stroke:'#ece9e9','stroke-width':1},el);svg('text',{x:pad-4,y:py(tick.y)+4,'text-anchor':'end',fill:'#6b686a','font-size':13},el).textContent=tick.latitude+'°';}
  const rows=L.interpolateInternal(D.scenarios[state.scenario].profile,state.metric);let d='',started=false;
  for(const r of rows){if(r.value===null){started=false;continue;}d+=(started?'L':'M')+x(r.value).toFixed(3)+','+py(r.y).toFixed(3);started=true;}
  svg('path',{d,fill:'none',stroke:'#9D554B','stroke-width':2,'vector-effect':'non-scaling-stroke'},el);
  for(const v of [-limit,0,limit]){svg('text',{x:x(v),y:height-24,'text-anchor':'middle',fill:'#6b686a','font-size':13},el).textContent=v;}
  el.setAttribute('aria-label',`${labels[state.metric]}, wheat-distribution-weighted by latitude, under ${D.scenarios[state.scenario].label}`);
 }
 function details(){
  const c=D.countries.find(c=>c.name===state.country),v=c.scenarios[state.scenario];$('countrySelect').value=c.name;
  $('countryName').textContent=c.name;$('countryContext').textContent=`${(c.areaHa/1e6).toFixed(2)} Mha wheat harvested area · ${c.cells} model grid ${c.cells===1?'cell':'cells'}`;
  $('supportStatus').textContent=experiment?`Joint climate support: ${v.coverage.toFixed(0)}%`:supportNames[v.support]||v.support;$('countryCurrent').textContent=c.current.toFixed(2)+'%';$('countryFuture').textContent=v.future.toFixed(2)+'%';$('countryChange').textContent=signed(v.combined)+' pp';$('futureScenario').textContent=experiment?'Adjusted climate':D.scenarios[state.scenario].label;
  $('futureLabel').textContent=experiment?'Adjusted prediction':'Future prediction';$('changeDefinition').textContent=experiment?'Adjusted minus current · pp':'Future minus current · pp';
  const rows=$('contributionRows');rows.replaceChildren();const limit=Math.max(.1,...L.componentKeys.map(k=>Math.abs(v[k])))*1.1;
  for(const comp of L.componentKeys){const row=document.createElement('div');row.className='component-row';const name=document.createElement('span');name.textContent=comp==='combined'?'Combined':comp[0].toUpperCase()+comp.slice(1);const track=document.createElement('div');track.className='component-track';const fill=document.createElement('span');fill.className='component-fill';fill.style.background=colours[comp];fill.style.left=(50+Math.min(0,v[comp])/limit*50)+'%';fill.style.width=Math.abs(v[comp])/limit*50+'%';track.append(fill);const num=document.createElement('span');num.className='component-number';num.textContent=signed(v[comp]);row.append(name,track,num);rows.append(row);}
  const strongest=['temperature','precipitation','interaction'].sort((a,b)=>Math.abs(v[b])-Math.abs(v[a]))[0];
  $('countryFinding').textContent=`Under ${D.scenarios[state.scenario].label}, the modelled response in ${c.name} ${v.combined>0?'increases':v.combined<0?'decreases':'is unchanged'}${Math.abs(v.combined)>0?' by '+Math.abs(v.combined).toFixed(2)+' percentage points':''}. The largest absolute contribution is from ${strongest==='interaction'?'the temperature–precipitation interaction':strongest}, at ${signed(v[strongest])} percentage points.`;
 }
 function table(){
  const tbody=document.querySelector('#comparisonTable tbody');tbody.replaceChildren();const headings=document.querySelectorAll('#comparisonTable thead th');
  const titles=experiment?['Country','Current (%)','Adjusted (%)','Change (pp)','Joint support (%)']:['Country','SSP1–2.6','SSP2–4.5','SSP3–7.0','SSP5–8.5'];headings.forEach((h,i)=>h.textContent=titles[i]);
  document.querySelector('.table-note').textContent=experiment?'Country responses use the original grid weights. European summaries use national wheat harvested area. Select a country for details.':'Values are percentage-point changes. Select a row to inspect a country. Countries are ordered by change under the selected pathway.';
  for(const c of [...D.countries].sort((a,b)=>b.scenarios[state.scenario].combined-a.scenarios[state.scenario].combined)){
   const row=document.createElement('tr');row.dataset.country=c.name;const name=document.createElement('td');const btn=document.createElement('button');btn.type='button';btn.className='country-row-button';btn.textContent=c.name;btn.addEventListener('click',()=>select(c.name));name.append(btn);row.append(name);
   if(experiment){const v=c.scenarios[state.scenario];for(const [i,value] of [c.current,v.future,v.combined,v.coverage].entries()){const cell=document.createElement('td');cell.textContent=i===2?signed(value):value.toFixed(2);if(i===2)cell.className=value>1e-10?'value-positive':value< -1e-10?'value-negative':'';row.append(cell);}}
   else for(const sc of L.scenarioKeys){const value=c.scenarios[sc].combined,cell=document.createElement('td');cell.textContent=signed(value);cell.className=(value>1e-10?'value-positive':value< -1e-10?'value-negative':'')+(sc===state.scenario?' selected-scenario':'');row.append(cell);}row.addEventListener('click',()=>select(c.name));tbody.append(row);
  }
 }
 function tooltip(event,name){const c=D.countries.find(c=>c.name===name),v=c.scenarios[state.scenario],tip=$('tooltip');tip.replaceChildren();const title=document.createElement('strong');title.textContent=c.name;const text=document.createElement('div');text.textContent=`${labels[state.metric]}: ${signed(v[state.metric])} pp`;const hint=document.createElement('small');hint.textContent='Country summary · Select for details';tip.append(title,text,hint);tip.hidden=false;const r=$('mapWrap').getBoundingClientRect();tip.style.left=Math.max(7,Math.min(event.clientX-r.left+12,r.width-tip.offsetWidth-7))+'px';tip.style.top=Math.max(7,Math.min(event.clientY-r.top+12,r.height-tip.offsetHeight-7))+'px';}
 function download(name,content,type){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);}
 $('exportSvg').addEventListener('click',()=>{
  const map=$('map').cloneNode(true);map.setAttribute('xmlns',NS);map.setAttribute('width',G.width);map.setAttribute('height',G.height);for(const e of map.querySelectorAll('.map-hit'))e.remove();
  const style=svg('style',{},map);style.textContent='.map-country{fill:#f0f0ef;stroke:#59615D;stroke-width:.6}.map-country.analysed{fill:#f6f5f2}.support-outline{fill:none;stroke:#743e39;stroke-width:.7;stroke-dasharray:3 3}.model-point{fill:white;stroke:#323a40;stroke-width:1.2}';
  const body=new XMLSerializer().serializeToString(map).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
  const legend=L.palette.map((c,i)=>`<rect x="${30+i*104}" y="${G.height+91}" width="101" height="14" fill="${c}"/><text x="${80+i*104}" y="${G.height+124}" text-anchor="middle" font-size="12">${escape(bins[i])}</text>`).join('');
  const doc=`<svg xmlns="${NS}" width="${G.width}" height="${G.height+165}" viewBox="0 0 ${G.width} ${G.height+165}"><rect width="100%" height="100%" fill="white"/><text x="30" y="27" font-family="Arial,sans-serif" font-size="20">${escape(D.scenarios[state.scenario].label+' · '+labels[state.metric])}</text><g transform="translate(0,42)">${body}</g><g font-family="Arial,sans-serif" fill="#302c2c">${legend}<text x="30" y="${G.height+150}" font-size="13">Change in modelled response (pp). Eurostat GISCO 2024; SPAM2020 V2R2. EPSG:3035.</text></g></svg>`;
  download(experiment?`European_DON_T${experiment.temperature}_P${experiment.precipitation}_${state.metric}.svg`:`European_DON_${state.scenario}_${state.metric}.svg`,doc,'image/svg+xml');
 });
 render();new ResizeObserver(()=>drawProfile()).observe($('mapWrap'));
 window.getDONView=()=>({mode:state.mode,temperature:experiment?.temperature??null,precipitation:experiment?.precipitation??null,scenario:state.scenario,metric:state.metric,country:state.country,summary:L.summary(D,state.scenario,state.metric),rows:L.evaluate(D,state.scenario,state.metric).map(c=>({country:c.name,value:c.value,current:c.current,future:c.future,support:c.support}))});
})();
