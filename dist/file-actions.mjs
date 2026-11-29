import {serialize,sameBytes,writeBytes} from './editing.mjs';
// Invoked directly by the click handler: ask for a destination before async work.
// Unsupported/restricted pickers fall back to a normal browser download.
export async function saveCopy({doc,filename,picker,backup,download}){
 const downloadCopy=reason=>{const payload=serialize(doc);download(filename,payload.bytes);return {kind:'download',reason};};
 if(typeof picker!=='function')return downloadCopy('picker-unavailable');
 let handle;
 try{handle=await picker({suggestedName:filename});}
 catch(error){if(error.name==='AbortError')return {kind:'cancelled'};if(['SecurityError','NotAllowedError','NotSupportedError'].includes(error.name))return downloadCopy('picker-blocked');throw error;}
 if(doc.handle&&typeof handle.isSameEntry==='function'&&await handle.isSameEntry(doc.handle))return {kind:'original'};
 const payload=serialize(doc),before=new Uint8Array(await (await handle.getFile()).arrayBuffer());
 await backup(handle.name,before);
 const current=new Uint8Array(await (await handle.getFile()).arrayBuffer());
 if(!sameBytes(before,current))throw Error('The destination changed while its backup was being created. It was not overwritten.');
 await writeBytes(handle,payload.bytes);
 const written=new Uint8Array(await (await handle.getFile()).arrayBuffer());
 if(!sameBytes(written,payload.bytes))throw Error('The copy was written, but its verification differs. Keep the draft and check the destination.');
 return {kind:'file',filename:handle.name};
}
