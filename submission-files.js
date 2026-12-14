// Binary attachments live in IndexedDB. Only metadata goes into draft and submission records.
window.submissionFiles = (() => {
  const types = {
    jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',
    pdf:'application/pdf',txt:'text/plain',csv:'text/plain',md:'text/plain',
    mp3:'audio/mpeg',wav:'audio/wav',m4a:'audio/mp4',mp4:'video/mp4',webm:'video/webm',
    doc:'',docx:'',xls:'',xlsx:'',ppt:'',pptx:'',odt:'',ods:'',odp:'',zip:''
  };
  const accept = Object.keys(types).map(ext=>'.'+ext).join(',');
  function typeOf(name) {
    const ext = name.toLowerCase().split('.').pop();
    if(!name.includes('.') || !Object.hasOwn(types,ext)) throw Error('Unsupported file type. Choose an image, PDF, document, audio, video or ZIP file.');
    return types[ext];
  }
  function transaction(mode,run) {
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open('rebyu-submission-files',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('files');
      request.onerror=()=>reject(request.error);
      request.onsuccess=()=>{
        const db=request.result;
        const tx=db.transaction('files',mode);
        const op=run(tx.objectStore('files'));
        tx.oncomplete=()=>resolve(op?.result);
        tx.onabort=()=>reject(tx.error);
        db.close();
      };
    });
  }
  async function add(files) {
    const items=files.map(file=>{
      const mime=typeOf(file.name);
      if(!file.size || file.size>25*1024*1024) throw Error('Choose nonempty files up to 25 MB each.');
      return {id:crypto.randomUUID(),name:file.name,size:file.size,mime};
    });
    try {
      await transaction('readwrite',store=>items.forEach((item,i)=>store.add(files[i],item.id)));
    } catch {throw Error('Could not store the files. Check available browser storage and try again.');}
    return items;
  }
  function discard(items) {
    if(items.length) transaction('readwrite',store=>items.forEach(item=>store.delete(item.id))).catch(()=>{});
  }
  function download(url,name) {
    const link=document.createElement('a');
    link.href=url;
    link.download=name;
    link.click();
  }
  async function open(item,preview) {
    const mime=typeOf(item.name);
    const file=await transaction('readonly',store=>store.get(item.id));
    if(!file) throw Error('File unavailable');
    const url=URL.createObjectURL(file.slice(0,file.size,mime||'application/octet-stream'));
    if(!preview || !mime) {
      download(url,item.name);
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      return;
    }
    const dialog=document.createElement('dialog');
    dialog.className='submission-preview';
    dialog.setAttribute('aria-label',item.name);
    const title=document.createElement('b');
    title.textContent=item.name;
    const close=document.createElement('button');
    close.textContent='Close';
    close.onclick=()=>dialog.close();
    const save=document.createElement('button');
    save.textContent='Download';
    save.onclick=()=>download(url,item.name);
    const header=document.createElement('header');
    header.append(title,save,close);
    const tag={image:'img',audio:'audio',video:'video',text:'pre',application:'iframe'}[mime.split('/')[0]];
    const viewer=document.createElement(tag);
    viewer.title=item.name;
    if(tag==='pre') viewer.textContent=await file.slice(0,250000).text()+(file.size>250000?'\n… Download for the full text.':'');
    else {
      viewer.src=url;
      viewer.controls=true;
      viewer.onerror=()=>{viewer.replaceWith('Preview unavailable. Download this file to open it.');};
    }
    dialog.append(header,viewer);
    dialog.onclose=()=>{URL.revokeObjectURL(url);dialog.remove();};
    document.body.append(dialog);
    dialog.showModal();
    close.focus();
  }
  return {accept,add,discard,open};
})();
