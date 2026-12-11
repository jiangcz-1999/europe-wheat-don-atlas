/* Frozen-model sensitivity results at exact slider nodes. No response scaling. */
(function(root){
 'use strict';
 const Q=root.DON_SENSITIVITY,R=root.DON_SENSITIVITY_RENDER,G=root.DON_GEOMETRY,L=root.DON_LOGIC;
 function decode(s,Type){const a=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return new Type(a.buffer);}
 const supported=decode(Q.supported,Uint8Array),indexes=decode(R.indices,Uint32Array),vertices=decode(R.vertices,Uint16Array),weights=decode(R.weights,Float32Array);
 const countries=new Map();for(let i=0;i<Q.cells.length;i++){const c=Q.cells[i];if(!countries.has(c.country))countries.set(c.country,[]);countries.get(c.country).push(i);}
 const canvas=document.createElement('canvas');canvas.width=R.width;canvas.height=R.height;const ctx=canvas.getContext('2d'),image=ctx.createImageData(R.width,R.height);
 const rgb=L.palette.map(c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)));
 let lastKey='',lastResult=null;
 function evaluate(base,scenario,ti,pi){
  const key=scenario+':'+ti+':'+pi;if(key===lastKey)return lastResult;
  const n=Q.cells.length,np=Q.precipitation.length,index=ti*np+pi,zero=Q.zeroT*np+Q.zeroP,tindex=ti*np+Q.zeroP,pindex=Q.zeroT*np+pi;
  const components={temperature:[],precipitation:[],interaction:[],combined:[]},joint=[];
  for(let i=0;i<n;i++){
   const ref=Q.responses[zero][i],t=Q.responses[tindex][i]-ref,p=Q.responses[pindex][i]-ref,both=Q.responses[index][i]-ref;
   components.temperature.push(t);components.precipitation.push(p);components.combined.push(both);components.interaction.push(both-t-p);
   joint.push(Boolean(supported[index*n+i]&&supported[zero*n+i]&&supported[tindex*n+i]&&supported[pindex*n+i]));
  }
  const rows=base.countries.map(c=>{
   const ids=countries.get(c.name),weight=ids.reduce((a,i)=>a+Q.cells[i].weight,0),v={};
   for(const comp of L.componentKeys)v[comp]=ids.reduce((a,i)=>a+components[comp][i]*Q.cells[i].weight,0)/weight;
   v.future=ids.reduce((a,i)=>a+Q.responses[index][i]*Q.cells[i].weight,0)/weight;
   v.coverage=100*ids.filter(i=>joint[i]).reduce((a,i)=>a+Q.cells[i].weight,0)/weight;
   const direct=Q.directCountries.includes(c.name);
   v.support=v.coverage<80?'limited_support_extrapolation':direct?'main_direct_supported':'si_external_analogue_supported';
   return {...c,scenarios:{[scenario]:v}};
  });
  const summary={};for(const comp of L.componentKeys)summary[comp]=rows.reduce((a,c)=>a+c.scenarios[scenario][comp]*c.areaHa,0)/base.metadata.areaHa;
  const profile=base.scenarios[scenario].profile.map(p=>{
   const ids=Q.cells.map((c,i)=>({c,i})).filter(({c})=>c.latitude>=p.latitude-1&&c.latitude<p.latitude+1).map(x=>x.i),weight=ids.reduce((a,i)=>a+Q.cells[i].weight,0),values={};
   for(const comp of L.componentKeys)values[comp]=weight?ids.reduce((a,i)=>a+components[comp][i]*Q.cells[i].weight,0)/weight:null;
   return {...p,values,change:values.combined};
  });
  const signed=v=>(v>0?'+':'')+v;const label=`ΔT ${signed(Q.temperature[ti])}°C; rainfall ${signed(Q.precipitation[pi])}%`;
  const data={...base,countries:rows,scenarios:{[scenario]:{label,summary,profile}}};
  lastKey=key;lastResult={data,components,joint,temperature:Q.temperature[ti],precipitation:Q.precipitation[pi],responses:Q.responses[index]};return lastResult;
 }
 function draw(result,metric){
  const values=result.components[metric],nodes=R.groups.map(g=>g.indices.reduce((a,i,k)=>a+values[i]*g.weights[k],0));
  for(let i=0;i<indexes.length;i++){
   const k=3*i,a=weights[k],b=weights[k+1],c=weights[k+2],v=(a*nodes[vertices[k]]+b*nodes[vertices[k+1]]+c*nodes[vertices[k+2]])/(a+b+c);
   let bin=0;while(bin<L.bounds.length&&v>=L.bounds[bin])bin++;const colour=rgb[bin],j=indexes[i]*4;image.data[j]=colour[0];image.data[j+1]=colour[1];image.data[j+2]=colour[2];image.data[j+3]=255;
  }
  ctx.putImageData(image,0,0);return canvas.toDataURL('image/png');
 }
 const csvCell=v=>'"'+String(v??'').replaceAll('"','""')+'"';
 function csv(result,scenario){const header=['country','delta_temperature_C','precipitation_change_pct','current_response_pct','adjusted_response_pct','temperature_change_pp','precipitation_change_pp','interaction_change_pp','combined_change_pp','joint_support_weight_pct','wheat_harvested_area_ha_2024'];const rows=result.data.countries.map(c=>{const s=c.scenarios[scenario];return [c.name,result.temperature,result.precipitation,c.current,s.future,s.temperature,s.precipitation,s.interaction,s.combined,s.coverage,c.areaHa];});return '\uFEFF'+[header,...rows].map(r=>r.map(csvCell).join(',')).join('\r\n');}
 root.DON_EXPERIMENT={evaluate,draw,csv};
})(window);
