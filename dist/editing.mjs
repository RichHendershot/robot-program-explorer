import {decodeText} from './text-utils.mjs';
export const normalizeLines = text => text.replace(/\r\n|\r/g,'\n');
export function sameBytes(a,b){if(a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true;}
export function newlineInfo(text){
 const endings=text.match(/\r\n|\r|\n/g)||[],counts={'CRLF':0,'LF':0,'CR':0};
 for(const e of endings)counts[e==='\r\n'?'CRLF':e==='\r'?'CR':'LF']++;
 return {newline:Object.entries(counts).sort((a,b)=>b[1]-a[1])[0][1]?Object.entries(counts).sort((a,b)=>b[1]-a[1])[0][0]:'LF',mixed:Object.values(counts).filter(Boolean).length>1};
}
export function createDocument(bytes,handle=null){
 const raw=new Uint8Array(bytes),decoded=decodeText(raw);if(!decoded)throw new Error('Binary files cannot be edited.');
 const codec=decoded.encoding.startsWith('UTF-16 LE')?'utf-16le':decoded.encoding.startsWith('UTF-16 BE')?'utf-16be':decoded.encoding.startsWith('Windows')?'windows-1252':'utf-8';
 const bom=codec==='utf-8'&&raw[0]===239&&raw[1]===187&&raw[2]===191||codec.startsWith('utf-16');
 if(!sameBytes(encode(decoded.text,codec,!!bom),raw))throw new Error('This file cannot be edited without changing undecodable bytes. Keep the original and use a suitable encoding tool.');
 const ending=newlineInfo(decoded.text),baseline=normalizeLines(decoded.text);
 return {originalBytes:raw.slice(),baseline,draft:baseline,codec,bom:!!bom,newline:ending.newline,baselineNewline:ending.newline,mixed:ending.mixed,encodingChoice:'original',handle,undo:[],redo:[],lastEdit:0};
}
export function dirty(doc){return doc.draft!==doc.baseline||doc.newline!==doc.baselineNewline||doc.encodingChoice!=='original';}
export function setDraft(doc,text,group=false){
 text=normalizeLines(text);if(text===doc.draft)return;
 if(!group||Date.now()-doc.lastEdit>650){doc.undo.push(doc.draft);while(doc.undo.length>30||doc.undo.reduce((n,s)=>n+s.length,0)>2*1048576)doc.undo.shift();}
 doc.redo=[];doc.draft=text;doc.lastEdit=Date.now();
}
export function undoDraft(doc){if(!doc.undo.length)return;doc.redo.push(doc.draft);doc.draft=doc.undo.pop();doc.lastEdit=0;}
export function redoDraft(doc){if(!doc.redo.length)return;doc.undo.push(doc.draft);doc.draft=doc.redo.pop();doc.lastEdit=0;}
let legacyMap;
function encode(text,codec,bom){
 if(codec==='utf-8'){const body=new TextEncoder().encode(text);if(!bom)return body;return new Uint8Array([239,187,191,...body]);}
 if(codec==='windows-1252'){
  if(!legacyMap){legacyMap=new Map();const decoder=new TextDecoder('windows-1252');for(let i=0;i<256;i++)legacyMap.set(decoder.decode(new Uint8Array([i])),i);}
  const out=[];for(const char of text){const value=legacyMap.get(char);if(value===undefined)throw new Error('This character cannot be saved in Windows-1252: '+char+'. Choose UTF-8 explicitly, or remove it.');out.push(value);}return new Uint8Array(out);
 }
 const out=new Uint8Array(text.length*2+(bom?2:0)),little=codec==='utf-16le';let offset=0;
 if(bom){out[0]=little?255:254;out[1]=little?254:255;offset=2;}
 for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);out[offset+i*2]=little?c&255:c>>8;out[offset+i*2+1]=little?c>>8:c&255;}return out;
}
export function serialize(doc){
 const codec=doc.encodingChoice==='utf8'?'utf-8':doc.codec,bom=doc.encodingChoice==='utf8'?(doc.codec==='utf-8'&&doc.bom):doc.bom;
 const text=doc.draft.replace(/\n/g,doc.newline==='CRLF'?'\r\n':doc.newline==='CR'?'\r':'\n');
 return {bytes:encode(text,codec,bom),draft:doc.draft,newline:doc.newline,codec,bom};
}
export async function writeBytes(handle,bytes){
 let stream;try{stream=await handle.createWritable();await stream.write(bytes);await stream.close();}
 catch(error){try{await stream?.abort();}catch{}throw error;}
}
export async function saveOriginal(doc,options={}){
 if(!doc.handle)throw new Error('No writable original is connected. Reopen this file with Open files in Chrome or Edge.');
 const snapshot=serialize(doc),handle=doc.handle;
 if(handle.queryPermission&&await handle.queryPermission({mode:'readwrite'})!=='granted'){
  if(!handle.requestPermission||await handle.requestPermission({mode:'readwrite'})!=='granted')throw new Error('Write permission was not granted. Your draft is still available.');
 }
 const current=new Uint8Array(await (await handle.getFile()).arrayBuffer());
 if(!sameBytes(current,doc.originalBytes))throw new Error('The original file changed outside this app. It was not overwritten. Save a copy, or reload the disk version before editing again.');
 if(options.backup){await options.backup(current.slice());const rechecked=new Uint8Array(await (await handle.getFile()).arrayBuffer());if(!sameBytes(rechecked,current))throw new Error('The original changed while its backup was being created. It was not overwritten.');}
 await writeBytes(handle,snapshot.bytes);
 const file=await handle.getFile(),written=new Uint8Array(await file.arrayBuffer());
 if(!sameBytes(written,snapshot.bytes))throw new Error('The file was written, but verification differs. Keep your draft and check the disk file.');
 doc.originalBytes=written;doc.baseline=snapshot.draft;doc.baselineNewline=snapshot.newline;doc.codec=snapshot.codec;doc.bom=snapshot.bom;doc.mixed=false;
 // Preserve any edits made while the asynchronous save was in progress.
 if(doc.encodingChoice==='utf8'&&snapshot.codec==='utf-8')doc.encodingChoice='original';
 return file;
}
// Editable fields retain source offsets so changing a value leaves unrelated text intact.
export function parsePositions(text){
 const section=text.match(/^\s*\/POS\s*$/im);if(!section)return[];
 const start=section.index+section[0].length,endMatch=text.slice(start).match(/^\s*\/END\s*$/im),end=endMatch?start+endMatch.index:text.length;
 const result=[],body=text.slice(start,end),pattern=/^[ \t]*P\[(\d+)(?:\s*:\s*([^\]\r\n]*))?\]\s*\{([\s\S]*?)\}\s*;/gim;
 for(const match of body.matchAll(pattern)){
  const bodyStart=start+match.index+match[0].indexOf('{')+1,content=match[3],fields=[];
  for(const field of content.matchAll(/\b(UF|UT|X|Y|Z|W|P|R|J\d+|E\d+)\s*[:=]\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?)/gi)){
   const groups=[...content.slice(0,field.index).matchAll(/\bGP(\d+)\s*:/gi)],group=groups.length?'GP'+groups.at(-1)[1]:'Group';
   const offset=bodyStart+field.index+field[0].lastIndexOf(field[2]);
   const unit=content.slice(field.index+field[0].length).match(/^\s*(mm|deg)\b/i)?.[1]||'';
   fields.push({name:field[1].toUpperCase(),group,value:field[2],unit,start:offset,end:offset+field[2].length});
  }
  const configs=[...content.matchAll(/\bCONFIG\s*:\s*'([^']*)'/gi)].map(c=>{const groups=[...content.slice(0,c.index).matchAll(/\bGP(\d+)\s*:/gi)];return {group:groups.length?'GP'+groups.at(-1)[1]:'Group',value:c[1]};});
  result.push({id:match[1],name:match[2]||'',configs,line:text.slice(0,start+match.index).split('\n').length,fields});
 }
 return result;
}
export function applyPosition(text,position,values){
 const edits=position.fields.map((field,i)=>{
  const value=String(values[i]??'').trim();if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?$/.test(value)||!Number.isFinite(Number(value)))throw new Error(field.name+' must be a finite number.');
  if(['UF','UT'].includes(field.name)&&(!Number.isInteger(Number(value))||Number(value)<0))throw new Error(field.name+' must be a non-negative integer.');
  if(text.slice(field.start,field.end)!==field.value)throw new Error('Position text changed. Reopen the position before applying values.');
  return {...field,value};
 });
 for(const edit of edits.sort((a,b)=>b.start-a.start))text=text.slice(0,edit.start)+edit.value+text.slice(edit.end);
 return text;
}
