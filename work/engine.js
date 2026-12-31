import {ZipReader,ZipWriter,BlobReader,BlobWriter,TextReader,configure} from '@zip.js/zip.js/index-native.js'
import {createSHA256} from 'hash-wasm'
configure({useWebWorkers:false,chunkSize:512*1024})
const media=/\.(jpe?g|jfif|jpe|heic|heif|hif|png|gif|webp|tiff?|avif|bmp|dng|cr[23w]|nef|arw|raf|rw2|orf|pef|srw|nrw|raw|jxl|mp4|m4v|mov|avi|mkv|mpe?g|3gp[p2]?|webm|mts|m2ts|vob|wmv|asf|mod|mpo|mp|dvi|flv|divx|m2t|m2v|insv)$/i
export const base=p=>p.split(/[\\/]/).pop()
const key=p=>base(p).normalize('NFC').toLowerCase()
const add=(m,k,v)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(v)}
const valid=p=>media.test(p)&&!base(p).startsWith('._')&&!/(^|\/)__MACOSX\//.test(p)
export const label={miss:'Unmatched',same:'Name conflict',meta:'JPEG metadata',err:'Read error',ok:'Exact match'}
export const delay=()=>new Promise(r=>setTimeout(r,0))
// Remove only APP1, APP13 and COM before SOS. A secondary digest is a review hint only.
function startJpeg(b,h){
 if(b.length<2)return 0
 if(b[0]!==255||b[1]!==216)return -1
 let i=2,last=0,parts=[]
 while(i+3<b.length){
  if(b[i]!==255)return -1
  let tag=b[i+1],n=b[i+2]*256+b[i+3]
  if(tag===218){for(const [x,y] of parts)h.update(b.subarray(x,y));h.update(b.subarray(last));return 1}
  if(n<2||tag===217||tag===255)return -1
  if([225,237,254].includes(tag)){parts.push([last,i]);last=i+2+n}
  i+=2+n
 }
 return 0
}
async function digest(x,sha,jpeg,signal,tick){
 let size=0,buf=new Uint8Array(),mode=/\.(jpe?g|jfif|jpe)$/i.test(x.path)?0:-1
 if(!x.size)throw Error('Empty file')
 if(x.entry?.encrypted)throw Error('Encrypted ZIPs are unsupported')
 sha.init();jpeg.init()
 function write(chunk){
  signal.throwIfAborted()
  size+=chunk.length
  if(size>x.size)throw Error('File exceeds its declared size')
  sha.update(chunk);tick(size)
  if(mode===1)jpeg.update(chunk)
  else if(mode===0){
   if(buf.length){const b=new Uint8Array(buf.length+chunk.length);b.set(buf);b.set(chunk,buf.length);chunk=b}
   mode=startJpeg(chunk,jpeg)
   if(!mode&&chunk.length>1024*1024)mode=-1
   if(!mode)buf=chunk.slice()
  }
 }
 if(x.entry)await x.entry.getData(new WritableStream({write}),{signal,checkSignature:true})
 else await x.file.stream().pipeTo(new WritableStream({write}),{signal})
 if(size!==x.size)throw Error('Incomplete read')
 x.sha=sha.digest();if(mode===1)x.jpeg=jpeg.digest()
}
function parts(files){
 let warnings=[],groups=new Map()
 for(const f of files){
  let m=f.name.match(/^(.*?)[-_](\d{3,5})(?:\s*\(\d+\))?\.zip$/i)
  if(m)add(groups,m[1],Number(m[2]))
 }
 if(groups.size>1)warnings.push('These ZIPs may belong to different exports. Check each export separately.')
 for(let [p,a] of groups){
  let seen=new Set(a),max=Math.max(...a),lost=[]
  if(seen.size<a.length)warnings.push(p+' has duplicate part numbers.')
  for(let i=1;i<max&&lost.length<16;i++)if(!seen.has(i))lost.push(String(i).padStart(3,'0'))
  if(lost.length)warnings.push(p+' may be missing part(s) '+lost.join(', ')+(lost.length===16?' and others':'')+'. Check the download list.')
 }
 return warnings
}
const sideKeys=p=>[p+'.json',p+'.supplemental-metadata.json']
export async function audit(zips,dest,signal,tick){
 const [sha,jpeg]=await Promise.all([createSHA256(),createSHA256()])
 const src=[],dst=[],errors=[],side=new Map(),paths=new Map(),warnings=parts(zips)
 let ignored=0,other=0
 function failed(x,e){signal.throwIfAborted();errors.push({state:'err',src:[x],dst:[],error:String(e.message||e),size:x.size||0})}
 for(let [i,z] of zips.entries()){
  signal.throwIfAborted();tick(0,'Reading '+z.name)
  const reader=new ZipReader(new BlobReader(z))
  try{
   for await(const e of reader.getEntriesGenerator({signal})){
    if(e.directory)continue
    const p=e.filename,x={path:p,loc:'['+(i+1)+'] '+z.name+' / '+p,size:e.uncompressedSize,entry:e}
    if(valid(p)){src.push(x);add(paths,p,x)}
    else if(/\.json$/i.test(p))add(side,p,x)
    else ignored++
   }
  }catch(e){failed({path:z.name,loc:'ZIP · '+z.name},e)}
 }
 for(const file of dest){
  let path=file.webkitRelativePath||file.name
  if(valid(path))dst.push({path,loc:path,file,size:file.size});else other++
 }
 if(!src.length&&!errors.length)throw Error('No supported photos or videos in these ZIPs. Check the export.')
 if(!dst.length)throw Error('No supported media in the destination. Choose a folder with originals.')
 const total=[...src,...dst].reduce((n,x)=>n+x.size,0)||1
 const exact=new Map(),names=new Map(),visual=new Map(),unique=new Map()
 let done=0,time=0
 for(const group of [dst,src])for(const x of group){
  signal.throwIfAborted()
  const title=(group===dst?'Library · ':'Original · ')+base(x.path)
  if(performance.now()-time>80){tick(done/total,title);await delay();time=performance.now()}
  try{
   await digest(x,sha,jpeg,signal,n=>tick((done+n)/total,title))
   if(group===dst){add(exact,x.sha,x);add(names,key(x.path),x);if(x.jpeg)add(visual,x.jpeg,x)}
   else add(unique,x.sha,x)
  }catch(e){failed(x,e)}
  done+=x.size
 }
 const rows=[]
 for(const [hash,arr] of unique){
  const x=arr[0],byContent=exact.get(hash),similar=x.jpeg&&visual.get(x.jpeg)
  const byName=byContent||similar?[]:[...new Set(arr.map(s=>key(s.path)))].flatMap(k=>names.get(k)||[])
  const state=byContent?'ok':similar?'meta':byName.length?'same':'miss'
  const options=[]
  for(const item of arr){
   const candidates=sideKeys(item.path).flatMap(k=>side.get(k)||[])
   if(paths.get(item.path).length===1&&candidates.length===1&&candidates[0].size<4194304&&!candidates[0].entry.encrypted)options.push([item,candidates[0]])
  }
  const [original,json]=options.length===1?options[0]:[x,null]
  rows.push({state,src:arr,dst:byContent||similar||byName,sha:hash,size:x.size,original,json,checked:state==='miss'})
 }
 if(errors.length)warnings.push('Read errors · '+errors.length+'. Results are incomplete. Check archives, permissions and disk, then retry.')
 if(!src.length||!unique.size)warnings.push('No readable source media. Unable to check migration.')
 let repeats=src.length-unique.size-errors.filter(r=>r.src[0].entry).length
 const order=['miss','same','meta','ok','err']
 return {rows:errors.concat(rows.sort((a,b)=>order.indexOf(a.state)-order.indexOf(b.state))),warnings,ignored,other,repeats,source:src.length,target:dst.length,unique:unique.size}
}
const quote=v=>{let s=String(v??'');return '"'+(/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'}
export function csv(rows,warnings=[]){
 const lines=[['Status','Source or error path','Bytes','Source SHA-256','Destination candidates','Destination SHA-256','JSON candidate','Error']]
 for(const w of warnings)lines.push(['Warning','','','','','','',w])
 for(let r of rows)lines.push([label[r.state],r.src.map(x=>x.loc).join('\n'),r.size,r.sha,r.dst.map(x=>x.loc).join('\n'),r.dst.map(x=>x.sha).join('\n'),r.json?.loc,r.error])
 return '\uFEFF'+lines.map(a=>a.map(quote).join(',')).join('\r\n')
}
function safe(p){
 let s=base(p).replace(/[\u0000-\u001F<>:"|?*\u202a-\u202e]/g,'_').replace(/^[. ]+/,'_').replace(/[. ]+$/,'_')
 if(/^(con|aux|prn|nul|com\d|lpt\d)\./i.test(s))s='_'+s
 if(new TextEncoder().encode(s).length>215)s='original.'+s.split('.').pop()
 return s
}
export async function rescue(rows,handle,signal,tick){
 const file=handle&&await handle.createWritable()
 try{
  const writer=new ZipWriter(file?new WritableStream({write:b=>file.write(b)}):new BlobWriter('application/zip'),{level:0})
  let manifest=[],h=await createSHA256()
  for(let [i,r] of rows.entries()){
   const prefix=String(i+1).padStart(5,'0')+'/',name=safe(r.original.path)
   for(const x of [r.original,r.json].filter(Boolean)){
    signal.throwIfAborted()
    const path=prefix+name+(x===r.json?x.path.slice(r.original.path.length):'')
    let n=0;h.init()
    const stream=new TransformStream({transform(b,c){
     n+=b.length;if(n>x.size)throw Error('File size changed')
     h.update(b);c.enqueue(b);tick((i+(x===r.json?1:n/r.size))/rows.length,path)
    }})
    const reading=x.entry.getData(stream.writable,{checkSignature:true,signal}).catch(e=>{stream.readable.cancel(e).catch(()=>{});throw e})
    await Promise.all([writer.add(path,stream.readable,{signal,level:0}),reading])
    const hash=h.digest()
    if(n!==x.size||(x===r.original&&hash!==r.sha))throw Error('Source changed. Scan again.')
    manifest.push({path,source:x.loc,sha256:hash,role:x===r.json?'sidecar-candidate':'original',status:label[r.state]})
   }
  }
  signal.throwIfAborted()
  await writer.add('manifest.json',new TextReader(JSON.stringify(manifest,null,2)),{level:0})
  const blob=await writer.close()
  signal.throwIfAborted()
  if(file)await file.close()
  else return blob
 }catch(e){if(file)await file.abort().catch(()=>{});throw e}
}
export async function demoData(){
 const canvas=document.createElement('canvas');canvas.width=60;canvas.height=40
 const ctx=canvas.getContext('2d'),a=[]
 for(let i=0;i<9;i++){
  ctx.fillStyle='hsl('+i*35+' 50% 50%)';ctx.fillRect(0,0,60,40);ctx.fillStyle='#fff';ctx.fillText('Demo '+i,6,21)
  a.push(await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg')))
 }
 const changed=new Blob([a[2].slice(0,2),new Uint8Array([255,254,0,5,65,66,67]),a[2].slice(2)])
 const root='Takeout/Google Photos/',names=['Beach.jpg','Graduation.jpg','Alps.jpg','IMG_1234.JPG','Film.jfif','Window.jpg','Windmill.jpg','Roadtrip.jpg']
 const archives=[]
 for(let j=0;j<2;j++){
  const w=new ZipWriter(new BlobWriter('application/zip'))
  for(const i of (j===0?[0,1,2,5]:[3,4,6,7]))await w.add(root+'2024/'+names[i],new BlobReader(a[i]))
  if(j===1)await w.add(root+'Album/Travel.jpg',new BlobReader(a[0]))
  else await w.add(root+'2024/Film.jfif.supplemental-metadata.json',new TextReader('{"title":"Film.jfif"}'))
  archives.push(new File([await w.close()],'takeout-demo-00'+(j+1)+'.zip'))
 }
 return [archives,[0,1,2,3,6,7].map(i=>new File([i===2?changed:i===3?a[8]:a[i]],i===0?'Renamed.jpg':names[i]))]
}
