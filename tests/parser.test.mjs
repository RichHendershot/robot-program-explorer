import test from 'node:test';import assert from 'node:assert/strict';
import {classify,parseSource,resolveCalls,companions,findMatches,maskLine} from '../dist/parser.mjs';
test('FANUC LS content separates TP programs from diagnostic logs',()=>{
 assert.equal(classify('MAIN.LS','/PROG MAIN\n/MN\n/END').language,'tp');
 assert.equal(classify('ERRALL.LS','CALL MAIN appears in a log').language,'text');
 assert.equal(classify('SUMMARY.DG').kind,'Diagnostic report');
 assert.equal(classify('NUMREG.VA').readable,true);
 for(const e of ['TP','PC','VR','SV','IO'])assert.equal(classify('sample.'+e).readable,false);
});
test('TP static calls ignore comments, strings, positions and register indirection',()=>{
 const source='/PROG MAIN\n/MN\n1: ! CALL FAKE ;\n2: MESSAGE["CALL FAKE2"] ;\n3: CALL REAL ;\n4: RUN BACKGROUND ;\n5: CALL SR[1] ;\n/POS\nCALL NOTCODE\n/END';
 const p=parseSource(source,'tp','MAIN.LS');assert.deepEqual(p.calls.map(x=>x.name),['REAL','BACKGROUND']);assert.equal(p.symbols[0].name,'MAIN');
});
test('KUKA declaration and literal masking keeps routine calls distinct',()=>{
 const p=parseSource('DEF MAIN()\n ; FAKE()\n s="ALSO_FAKE()"\n TOOL()\nEND','krl','main.src');
 assert.equal(p.symbols[0].name,'MAIN');assert.deepEqual(p.calls.map(x=>x.name),['TOOL']);
 assert.equal(parseSource('DEFFCT INT COUNT()\nRETURN 1\nENDFCT','krl','a.src').symbols[0].name,'COUNT');
});
test('KAREL source finds routines but not names inside string/comments',()=>{
 const p=parseSource("PROGRAM LOGGER\n-- FAKE()\nROUTINE SAMPLE\nBEGIN\nWRITE('FAKE2()')\nEND SAMPLE\nBEGIN\nSAMPLE()\nEND LOGGER",'karel','logger.kl');
 assert.deepEqual(p.symbols.map(x=>x.name),['LOGGER','SAMPLE']);assert.deepEqual(p.calls.map(x=>x.name),['WRITE','SAMPLE']);
});
test('cross-reference targets stay in the same brand and ambiguity is retained',()=>{
 const entries=[{path:'a.src',brand:'KUKA',symbols:[{name:'WORK',line:1}],calls:[]},{path:'b.src',brand:'KUKA',symbols:[{name:'WORK',line:1}],calls:[]},{path:'WORK.LS',brand:'FANUC',symbols:[{name:'WORK',line:1}],calls:[]}];
 const r=resolveCalls(entries,{brand:'KUKA',calls:[{name:'work',line:3},{name:'UNKNOWN'}]});assert.equal(r[0].targets.length,2);assert.equal(r[1].targets.length,0);
});
test('source/data pairing requires the same relative location',()=>{
 const e=[{path:'A/main.src'},{path:'A/MAIN.DAT'},{path:'B/main.dat'},{path:'A/MAIN.TP'},{path:'A/MAIN.LS'}];assert.deepEqual(companions(e,e[0]).map(x=>x.path),['A/MAIN.DAT']);assert.deepEqual(companions(e,e[3]).map(x=>x.path),['A/MAIN.LS']);
});
test('search is literal, case-aware and excludes metadata-only files',()=>{
 const e=[{path:'MAIN.LS',text:'DI[1]=ON\nCALL TEST'},{path:'SUMMARY.DG',text:'di[1]=ON'},{path:'MAIN.TP',text:null}];
 assert.equal(findMatches(e,'DI[1]').matches.length,2);assert.equal(findMatches(e,'DI[1]',true).matches.length,1);assert.equal(findMatches(e,'',false).matches.length,0);assert.equal(findMatches(e,'DI',false,1).truncated,true);
});
test('strings with doubled quotes and comment markers stay masked',()=>{assert.equal(maskLine('x="FAKE();" ; COMMENT()','krl').includes('FAKE'),false);});

test('KRL data modules are not callable routine targets',()=>{
 const target={path:'main.dat',brand:'KUKA',symbols:[{name:'MAIN',kind:'DEFDAT',line:1}]};
 assert.equal(resolveCalls([target],{brand:'KUKA',calls:[{name:'MAIN'}]})[0].targets.length,0);
});
