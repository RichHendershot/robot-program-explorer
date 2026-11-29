import {maskLine} from './parser.mjs';
import {parsePositions} from './editing.mjs';
export function checkLS(text){
 if(!/^\s*\/PROG\s+\S+/im.test(text))return {applicable:false,issues:[]};
 const lines=text.split(/\r\n|\r|\n/),issues=[],sections={};
 const add=(line,message,severity='warning')=>issues.push({line,message,severity});
 for(let i=0;i<lines.length;i++){const m=lines[i].match(/^\s*\/(PROG|MN|POS|END)\b/i);if(m){const key=m[1].toUpperCase();(sections[key]||=[]).push(i+1);}}
 for(const key of ['MN','POS','END']){if(!sections[key])add(1,'Missing /'+key+' section.');else if(sections[key].length>1)add(sections[key][1],'Duplicate /'+key+' section.');}
 const order=['PROG','MN','POS','END'].map(k=>sections[k]?.[0]);for(let i=1;i<order.length;i++)if(order[i]&&order[i-1]&&order[i]<order[i-1])add(order[i],'/'+['PROG','MN','POS','END'][i]+' is out of order.');
 const positions=parsePositions(text),definitions=new Map();
 const posStart=(sections.POS?.[0]||lines.length)-1,posEnd=(sections.END?.[0]||lines.length+1)-1;
 for(let i=posStart+1;i<posEnd;i++){const m=lines[i].match(/^\s*P\[(\d+)(?:\s*:[^\]]*)?\]\s*\{/i);if(m){if(definitions.has(Number(m[1])))add(i+1,'Duplicate position P['+m[1]+'].');else definitions.set(Number(m[1]),i+1);}}
 if(definitions.size>positions.length)add(posStart+1,'Some position blocks could not be parsed. Inspect braces and terminators.');
 if(sections.MN&&sections.POS&&sections.MN[0]<sections.POS[0]){
  let statement='',lineStart=0;
  const inspect=()=>{if(!/^\s*(?:J|L|C|A)\b/i.test(statement))return;for(const ref of statement.matchAll(/\bP\[\s*(\d+)\s*(?::[^\]]*)?\]/gi))if(!definitions.has(Number(ref[1])))add(lineStart,'Motion references undefined position P['+ref[1]+'].');if(/\bP\[\s*(?!\d+\s*(?:\]|:))[^\]]/i.test(statement))add(lineStart,'Dynamic position reference is not resolved by these checks.','info');};
  for(let i=sections.MN[0];i<sections.POS[0]-1;i++){
   const clean=maskLine(lines[i],'tp').replace(/^\s*\d*\s*:\s*/,'').trim();if(!clean)continue;
   for(const [j,part] of clean.split(';').entries()){
    if(!statement.trim())lineStart=i+1;statement+=' '+part;
    if(j<clean.split(';').length-1){inspect();statement='';}
   }
  }if(statement.trim())inspect();
 }
 return {applicable:true,issues};
}
export function positionChanges(before,after){
 const a=parsePositions(before),b=parsePositions(after),rows=[];
 const ids=new Set([...a,...b].map(p=>p.id));
 for(const id of ids){const old=a.filter(p=>p.id===id),next=b.filter(p=>p.id===id);if(old.length>1||next.length>1){rows.push({id,field:'Position',before:'Ambiguous duplicate',after:'See LS checks'});continue;}
  if(!old.length||!next.length){rows.push({id,field:'Position',before:old.length?'Present':'Not present',after:next.length?'Present':'Removed'});continue;}
  if(old[0].name!==next[0].name)rows.push({id,field:'Name',before:old[0].name,after:next[0].name});
  const fields=p=>new Map(p.fields.map(f=>[f.group+' '+f.name,f.value+(f.unit?' '+f.unit:'')]));const x=fields(old[0]),y=fields(next[0]);
  for(const key of new Set([...x.keys(),...y.keys()]))if(x.get(key)!==y.get(key))rows.push({id,field:key,before:x.get(key)??'Not present',after:y.get(key)??'Removed'});
  const configs=p=>new Map((p.configs||[]).map(c=>[c.group,c.value]));const cx=configs(old[0]),cy=configs(next[0]);for(const group of new Set([...cx.keys(),...cy.keys()]))if(cx.get(group)!==cy.get(group))rows.push({id,field:group+' CONFIG',before:cx.get(group)??'Not present',after:cy.get(group)??'Removed'});
 }
 return rows;
}
export function alignDiff(ops){const rows=[];for(let i=0;i<ops.length;){if(ops[i].type==='equal'){rows.push({left:ops[i],right:ops[i],equal:true});i++;continue;}const a=[],b=[];while(i<ops.length&&ops[i].type!=='equal'){(ops[i].type==='delete'?a:b).push(ops[i++]);}for(let j=0;j<Math.max(a.length,b.length);j++)rows.push({left:a[j],right:b[j],equal:false});}return rows;}
