import test from 'node:test';import assert from 'node:assert/strict';import {indexedDB} from 'fake-indexeddb';
import {LocalVault,backupName} from '../dist/storage.mjs';import {checkLS,positionChanges,alignDiff} from '../dist/analysis.mjs';import {createDocument,setDraft,saveOriginal} from '../dist/editing.mjs';import {textDiff} from '../dist/review.mjs';
const source=`/PROG MAIN
/MN
1: ! J P[99] in comment ;
2: MESSAGE["P[88]"] ;
3:J P[1] 100% FINE ;
/POS
P[1:TEST]{
 GP1:
 UF : 0, UT : 1, CONFIG : 'N U T, 0, 0, 0',
 X = 100.000 mm, Y = 0.000 mm, Z = 0.000 mm,
 W = 0.000 deg, P = 0.000 deg, R = 0.000 deg
};
/END
`;
test('LS checks distinguish diagnostics and flag missing/order/duplicate sections',()=>{
 assert.equal(checkLS('Fictional error log\nCALL MAIN').applicable,false);assert.equal(checkLS(source).issues.length,0);
 assert.match(checkLS(source.replace('/MN','')).issues.map(x=>x.message).join(' '),/Missing \/MN/);
 assert.match(checkLS(source.replace('/END','/MN\n/END')).issues.map(x=>x.message).join(' '),/Duplicate/);
 assert.match(checkLS('/PROG X\n/POS\n/MN\n/END').issues.map(x=>x.message).join(' '),/out of order/);
});
test('undefined motion references, duplicate positions, circular statements and dynamic references',()=>{
 assert.match(checkLS(source.replace('3:J P[1]','3:J P[5]')).issues[0].message,/undefined position P\[5\]/);
 assert.match(checkLS(source.replace('/END','P[1]{ X = 0 mm };\n/END')).issues.map(x=>x.message).join(' '),/Duplicate position/);
 const circular=source.replace('3:J P[1] 100% FINE ;','3:C P[1]\n : P[4] 100mm/sec FINE ;');assert.match(checkLS(circular).issues.map(x=>x.message).join(' '),/P\[4\]/);
 assert.match(checkLS(source.replace('3:J P[1]','3:J P[R[1]]')).issues.map(x=>x.message).join(' '),/Dynamic/);
});
test('position summary captures values, units, CONFIG, names, additions and removals',()=>{
 const modified=source.replace('X = 100.000','X = 125.500').replace("'N U T, 0, 0, 0'","'F U T, 0, 0, 0'");
 const changes=positionChanges(source,modified);assert.equal(changes.find(c=>c.field==='GP1 X').before,'100.000 mm');assert.equal(changes.find(c=>c.field==='GP1 X').after,'125.500 mm');assert.ok(changes.find(c=>c.field==='GP1 CONFIG'));
 assert.equal(positionChanges(source,source.replace('P[1:TEST]','P[2:TEST]')).length,2);
});
test('side-by-side review aligns replacements and preserves before/after lines',()=>{const rows=alignDiff(textDiff('a\nb\nc','a\nx\ny\nc').ops);assert.equal(rows[1].left.left,'b');assert.equal(rows[1].right.right,'x');assert.equal(rows[2].right.right,'y');});
test('local vault backups/drafts survive reopening, preserve bytes and clear independently',async()=>{
 const name='test-vault-'+crypto.randomUUID(),store=new LocalVault(name,indexedDB),bytes=new Uint8Array([0,255,13,10]);
 const backup=await store.backup({path:'MAIN.LS',filename:'MAIN.LS',workspace:'Test',bytes});await store.putDraft({id:'draft',path:'MAIN.LS',draft:'EDIT',originalBytes:bytes});await store.close();
 const reopened=new LocalVault(name,indexedDB);assert.deepEqual((await reopened.get('backups',backup.id)).bytes,bytes);assert.equal((await reopened.list('drafts'))[0].draft,'EDIT');await reopened.clear('drafts');assert.equal((await reopened.list('backups')).length,1);await reopened.clear('backups');assert.equal((await reopened.list('backups')).length,0);await reopened.close();
 assert.match(backupName('MAIN.LS','2026-11-27T20:00:00.000Z'),/^MAIN\.backup-.*\.LS$/);assert.equal(backupName('MAIN.LS','2026-11-27T20:00:00.000Z').includes(':'),false);
});
test('failed backup blocks any original write; successful backup precedes writing',async()=>{
 let disk=new TextEncoder().encode('ORIGINAL'),writes=0,backedUp;
 const handle={name:'MAIN.LS',queryPermission:async()=> 'granted',getFile:async()=>new File([disk],'MAIN.LS'),createWritable:async()=>({write:async data=>{writes++;disk=data;},close:async()=>{},abort:async()=>{}})};
 const doc=createDocument(disk,handle);setDraft(doc,'EDIT');await assert.rejects(saveOriginal(doc,{backup:async()=>{throw new Error('Quota full');}}),/Quota/);assert.equal(writes,0);assert.equal(new TextDecoder().decode(disk),'ORIGINAL');
 await saveOriginal(doc,{backup:async bytes=>{assert.equal(writes,0);backedUp=bytes;}});assert.equal(new TextDecoder().decode(backedUp),'ORIGINAL');assert.equal(new TextDecoder().decode(disk),'EDIT');
});
test('outside edit during backup is rechecked before any write',async()=>{
 let disk=new TextEncoder().encode('ORIGINAL'),writes=0;
 const handle={name:'MAIN.LS',getFile:async()=>new File([disk],'MAIN.LS'),createWritable:async()=>{writes++;return {write:async()=>{},close:async()=>{}};}};
 const d=createDocument(disk,handle);setDraft(d,'DRAFT');await assert.rejects(saveOriginal(d,{backup:async()=>{disk=new TextEncoder().encode('EXTERNAL');}}),/changed while/);assert.equal(writes,0);
});
