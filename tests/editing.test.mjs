import test from 'node:test';import assert from 'node:assert/strict';import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {createDocument,setDraft,dirty,serialize,saveOriginal,undoDraft,redoDraft,parsePositions,applyPosition} from '../dist/editing.mjs';
const utf8=text=>new TextEncoder().encode(text);
test('UTF-8 BOM and CRLF round trip exactly; editing preserves line endings',()=>{
 const original=new Uint8Array([239,187,191,...utf8('ABC\r\n/POS\r\n/END\r\n')]),d=createDocument(original);assert.deepEqual(serialize(d).bytes,original);assert.equal(d.newline,'CRLF');assert.equal(d.bom,true);setDraft(d,d.draft.replace('ABC','XYZ'));assert.equal(new TextDecoder().decode(serialize(d).bytes),'XYZ\r\n/POS\r\n/END\r\n');assert.equal(dirty(d),true);
});
test('UTF-16 LE/BE, legacy characters and CR round trip',()=>{
 for(const data of [new Uint8Array([255,254,65,0,13,0,66,0]),new Uint8Array([254,255,0,65,0,13,0,66]),new Uint8Array([65,233,13,66])])assert.deepEqual(serialize(createDocument(data)).bytes,data);
 const d=createDocument(new Uint8Array([233]));setDraft(d,'emoji 😀');assert.throws(()=>serialize(d),/Windows-1252/);d.encodingChoice='utf8';assert.equal(new TextDecoder().decode(serialize(d).bytes),'emoji 😀');
});
test('mixed endings are identified; undo/redo retains drafts',()=>{const d=createDocument(utf8('a\r\nb\nc'));assert.equal(d.mixed,true);setDraft(d,'changed');undoDraft(d);assert.equal(d.draft,'a\nb\nc');redoDraft(d);assert.equal(d.draft,'changed');});
const source=`/PROG MAIN
/MN
1: ! P[9]{ X = 999 mm }; not position data ;
/POS
P[1:TEST]{
 GP1:
 UF : 0, UT : 1, CONFIG : 'N U T, 0, 0, 0',
 X = 100.000 mm, Y = -20.500 mm, Z = 0.000 mm,
 W = 0.000 deg, P = 90.000 deg, R = 0.000 deg
 GP2:
 J1 = 3.000 deg, E1 = 45.000 mm
};
/END
`;
test('Cartesian, joint, external-axis and frame fields keep source offsets and groups',()=>{
 const positions=parsePositions(source);assert.equal(positions.length,1);const p=positions[0];assert.equal(p.id,'1');assert.equal(p.fields.find(f=>f.name==='J1').group,'GP2');assert.equal(p.fields.find(f=>f.name==='UF').value,'0');
 const values=p.fields.map(f=>f.name==='X'?'125.250':f.value),out=applyPosition(source,p,values);assert.equal(out,source.replace('X = 100.000','X = 125.250'));assert.match(out,/CONFIG : 'N U T, 0, 0, 0'/);
});
test('positions reject invalid numbers, frame fractions and stale offsets',()=>{
 const p=parsePositions(source)[0],v=p.fields.map(f=>f.value);v[0]='1.5';assert.throws(()=>applyPosition(source,p,v),/integer/);v[0]='0';v[2]='NaN';assert.throws(()=>applyPosition(source,p,v),/finite/);assert.throws(()=>applyPosition('inserted'+source,p,p.fields.map(f=>f.value)),/changed/);
});
function diskHandle(path,options={}){return {name:'MAIN.LS',queryPermission:async()=>options.denied?'denied':'granted',requestPermission:async()=>options.denied?'denied':'granted',getFile:async()=>new File([await readFile(path)],'MAIN.LS'),createWritable:async()=>{options.streams=(options.streams||0)+1;let pending;return {write:async bytes=>{if(options.fail)throw new Error('Disk full');pending=bytes;},close:async()=>writeFile(path,pending),abort:async()=>{options.aborted=true;}};}};}
test('direct save overwrites only its connected file and verifies on-disk bytes',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'robot-edit-'));try{const path=join(dir,'MAIN.LS');await writeFile(path,'OLD\r\n');const doc=createDocument(await readFile(path),diskHandle(path));setDraft(doc,'NEW\n');await saveOriginal(doc);assert.equal(await readFile(path,'utf8'),'NEW\r\n');assert.equal(dirty(doc),false);assert.equal(doc.handle.name,'MAIN.LS');}finally{await rm(dir,{recursive:true,force:true});}
});
test('external edits block overwrite before a writable stream is created',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'robot-conflict-'));try{const path=join(dir,'MAIN.LS'),options={};await writeFile(path,'OLD');const doc=createDocument(await readFile(path),diskHandle(path,options));setDraft(doc,'DRAFT');await writeFile(path,'EXTERNAL');await assert.rejects(saveOriginal(doc),/changed outside/);assert.equal(await readFile(path,'utf8'),'EXTERNAL');assert.equal(options.streams,undefined);assert.equal(dirty(doc),true);}finally{await rm(dir,{recursive:true,force:true});}
});
test('denied permission and write errors keep drafts and originals',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'robot-errors-'));try{const path=join(dir,'MAIN.LS');await writeFile(path,'OLD');for(const options of [{denied:true},{fail:true}]){const d=createDocument(await readFile(path),diskHandle(path,options));setDraft(d,'NEW');await assert.rejects(saveOriginal(d));assert.equal(await readFile(path,'utf8'),'OLD');assert.equal(dirty(d),true);if(options.fail)assert.equal(options.aborted,true);}}finally{await rm(dir,{recursive:true,force:true});}
});
