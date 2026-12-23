// Minimal, uncompressed ZIP writer for a folder selected in the browser.
async function pack(files) {
  const local = [], central = []
  let offset = 0, size = 0
  if (!files.length || files.length > 5999 || files.reduce((a,f)=>a+f.size,0)>64*1024*1024) throw Error('413')
  const table = Uint32Array.from({length:256},(_,v)=>{
    for(let i=0;i<8;i++) v=(v>>>1)^((v&1)?0xedb88320:0)
    return v
  })
  for(const file of files){
    const name = new TextEncoder().encode(file.webkitRelativePath.split('/').slice(1).join('/'))
    if(name.length>1024) throw Error('400')
    let crc = -1
    for(const b of new Uint8Array(await file.arrayBuffer())) crc=table[(crc^b)&255]^(crc>>>8)
    const h = new DataView(new ArrayBuffer(30))
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,2048,true)
    h.setUint16(12,33,true);h.setUint32(14,~crc,true)
    h.setUint32(18,file.size,true);h.setUint32(22,file.size,true);h.setUint16(26,name.length,true)
    const c=new DataView(new ArrayBuffer(46))
    c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true)
    new Uint8Array(c.buffer,6,26).set(new Uint8Array(h.buffer,4))
    c.setUint32(42,offset,true)
    local.push(h,name,file);central.push(c,name)
    offset+=30+name.length+file.size;size+=46+name.length
  }
  const end=new DataView(new ArrayBuffer(22))
  end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true)
  end.setUint32(12,size,true);end.setUint32(16,offset,true)
  return new Blob([...local,...central,end],{type:'application/zip'})
}
