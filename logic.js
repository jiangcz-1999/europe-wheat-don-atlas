/* Calculations operate on retained Figure 4 estimates, never map pixels. */
(function(root){
 'use strict';
 const scenarioKeys=['ssp126','ssp245','ssp370','ssp585'];
 const componentKeys=['temperature','precipitation','interaction','combined'];
 const palette=['#36536E','#526D88','#7890A7','#B7C7D5','#F7F6F2','#F1D8D1','#D99A8E','#A95C52','#7E3F38'];
 const bounds=[-3,-2,-1,-.25,.25,1,2,3];
 function colour(value){if(value===null||!Number.isFinite(value))return '#D5D5D2';let i=0;while(i<bounds.length&&value>=bounds[i])i++;return palette[i];}
 function evaluate(data,scenario,metric){
  if(!scenarioKeys.includes(scenario)||!componentKeys.includes(metric))throw Error('Unknown pathway or component');
  return data.countries.map(c=>({...c,value:c.scenarios[scenario][metric],future:c.scenarios[scenario].future,support:c.scenarios[scenario].support}));
 }
 function summary(data,scenario,metric){const rows=evaluate(data,scenario,metric);return {value:data.scenarios[scenario].summary[metric],increases:rows.filter(c=>c.value>1e-10).length,decreases:rows.filter(c=>c.value< -1e-10).length,unchanged:rows.filter(c=>Math.abs(c.value)<=1e-10).length,areaHa:data.metadata.areaHa};}
 function interpolateInternal(rows,metric){
  const values=rows.map(r=>r.values[metric]);
  for(let i=0;i<values.length;i++)if(values[i]===null){let a=i-1,b=i+1;while(a>=0&&values[a]===null)a--;while(b<values.length&&values[b]===null)b++;if(a>=0&&b<values.length)values[i]=values[a]+(values[b]-values[a])*(rows[i].latitude-rows[a].latitude)/(rows[b].latitude-rows[a].latitude);}
  return rows.map((r,i)=>({...r,value:values[i]}));
 }
 function profileLimit(data,metric){let max=0;for(const s of Object.values(data.scenarios))for(const r of s.profile)if(r.values[metric]!==null)max=Math.max(max,Math.abs(r.values[metric]));return Math.max(1,Math.ceil(max));}
 const csvCell=v=>'"'+String(v??'').replaceAll('"','""')+'"';
 function csv(data){
  const header=['country','scenario','current_response_pct','future_response_pct','temperature_change_pp','precipitation_change_pp','interaction_change_pp','combined_change_pp','wheat_harvested_area_ha_2024','model_grid_cells','reporting_class'];
  const rows=[];for(const c of data.countries)for(const sc of scenarioKeys){const s=c.scenarios[sc];rows.push([c.name,sc,c.current,s.future,s.temperature,s.precipitation,s.interaction,s.combined,c.areaHa,c.cells,s.support]);}
  return '\uFEFF'+[header,...rows].map(r=>r.map(csvCell).join(',')).join('\r\n');
 }
 root.DON_LOGIC={scenarioKeys,componentKeys,palette,bounds,colour,evaluate,summary,interpolateInternal,profileLimit,csv};
})(typeof window!=='undefined'?window:globalThis);
