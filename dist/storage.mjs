// Program contents stay in this origin's IndexedDB. No network calls or file handles.
export class LocalVault {
 constructor(name='robot-program-explorer-vault-v1',factory=globalThis.indexedDB){this.name=name;this.factory=factory;this.pending=null;}
 open(){if(!this.factory)return Promise.reject(new Error('Browser storage is unavailable. The original will not be overwritten without a backup.'));if(this.pending)return this.pending;
  this.pending=new Promise((resolve,reject)=>{const req=this.factory.open(this.name,1);req.onupgradeneeded=()=>{for(const name of ['backups','drafts'])if(!req.result.objectStoreNames.contains(name))req.result.createObjectStore(name,{keyPath:'id'});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>{this.pending=null;reject(req.error);};req.onblocked=()=>{this.pending=null;reject(new Error('Local storage is blocked by another tab. Close it and retry.'));};});return this.pending;}
 async run(store,mode,action){const db=await this.open();return new Promise((resolve,reject)=>{const tx=db.transaction(store,mode);let result;try{const req=action(tx.objectStore(store));req.onsuccess=()=>{result=req.result;};}catch(e){tx.abort();reject(e);return;}tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error||new Error('Local storage failed'));tx.onabort=()=>reject(tx.error||new Error('Local storage was aborted'));});}
 async backup(record){const row={...record,id:crypto.randomUUID(),createdAt:new Date().toISOString(),bytes:new Uint8Array(record.bytes).slice()};await this.run('backups','readwrite',s=>s.add(row));return row;}
 putDraft(record){return this.run('drafts','readwrite',s=>s.put({...record,updatedAt:new Date().toISOString()}));}
 remove(kind,id){return this.run(kind,'readwrite',s=>s.delete(id));}
 clear(kind){return this.run(kind,'readwrite',s=>s.clear());}
 async list(kind){const rows=await this.run(kind,'readonly',s=>s.getAll());return rows.sort((a,b)=>(b.createdAt||b.updatedAt).localeCompare(a.createdAt||a.updatedAt));}
 get(kind,id){return this.run(kind,'readonly',s=>s.get(id));}
 async close(){if(this.pending)(await this.pending).close();this.pending=null;}
}
export function backupName(name,stamp){const at=name.lastIndexOf('.'),base=at>0?name.slice(0,at):name,ext=at>0?name.slice(at):'';return base+'.backup-'+stamp.replace(/[:.]/g,'-')+ext;}
