// Arquivo ZIP sem recompressão para imagens já comprimidas.
const utf=new TextEncoder()
const crcTable=Uint32Array.from({length:256},(_,n)=>{
 for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1
 return n
})
function zip(){
 const parts=[],directory=[]
 let offset=0
 function add(path,bytes){
  const n=utf.encode(path),h=new Uint8Array(30),d=new Uint8Array(46)
  const v=new DataView(h.buffer),w=new DataView(d.buffer)
  let crc=-1
  for(const b of bytes)crc=crcTable[(crc^b)&255]^(crc>>>8)
  v.setUint32(0,0x04034b50,true)
  v.setUint16(4,20,true);v.setUint16(6,2048,true);v.setUint16(12,33,true)
  v.setUint32(14,~crc,true)
  for(const k of [18,22])v.setUint32(k,bytes.length,true)
  v.setUint16(26,n.length,true)
  w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true)
  d.set(h.subarray(4),6);w.setUint32(42,offset,true)
  parts.push(h,n,new Blob([bytes]));directory.push(d,n)
  offset+=h.length+n.length+bytes.length
 }
 function finish(){
  const end=new DataView(new ArrayBuffer(22))
  end.setUint32(0,0x06054b50,true)
  for(const k of [8,10])end.setUint16(k,directory.length/2,true)
  end.setUint32(12,directory.reduce((a,b)=>a+b.length,0),true)
  end.setUint32(16,offset,true)
  return new Blob([...parts,...directory,end.buffer],{type:'application/zip'})
 }
 return {add,finish}
}
