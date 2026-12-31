import {audit,csv,rescue,demoData,label,base,delay} from './engine.js'
const $=id=>document.getElementById(id)
const node=(tag,t='',cl='')=>{const e=document.createElement(tag);e.textContent=t;e.className=cl;return e}
const size=n=>{let i=0;while(n>=1024&&i<4){n/=1024;i++}return n.toFixed(i?1:0)+' '+['B','KiB','MiB','GiB','TiB'][i]}
const sum=a=>a.reduce((n,x)=>n+x.size,0)
let study,abort,page=0,visible=[],selection=[],demo=false
const msg=t=>{$('msg').textContent=t;$('msg').hidden=!t;if(t)$('msg').scrollIntoView({block:'nearest'})}
function show(id){for(let s of ['start','busy','results'])$(s).hidden=s!==id;msg('');window.scrollTo(0,0)}
$('how').onclick=()=>$('guide').showModal()
$('close').onclick=()=>$('guide').close()
const defaults={z:$('zdesc').textContent,d:$('ddesc').textContent}
function update(){
 const z=[...$('zips').files],d=[...$('dest').files]
 for(const [k,files] of [['z',z],['d',d]]){
  $(k+'btn').classList.toggle('chosen',!!files.length)
  $(k+'desc').textContent=files.length?(k==='z'?files.length+' ZIP(s)':d[0].webkitRelativePath.split('/')[0]+' · '+d.length+' files')+' · '+size(sum(files)):defaults[k]
  $(k+'label').lastChild.textContent=' '+(files.length?'Change':k==='z'?'Choose ZIPs':'Choose folder')
 }
 $('scan').disabled=!z.length||!d.length;$('reset').disabled=!z.length&&!d.length;msg('')
}
$('zbtn').onclick=()=>$('zips').click()
$('dbtn').onclick=()=>$('dest').click()
$('zips').onchange=$('dest').onchange=update
$('reset').onclick=()=>{$('zips').value=$('dest').value='';update()}
$('again').onclick=()=>{study=null;visible=selection=[];$('list').replaceChildren();show('start');update()}
$('stop').onclick=()=>{abort.abort();$('stop').disabled=true}
function begin(t){
 abort=new AbortController();show('busy');$('stage').textContent=t;$('stop').disabled=false
 let last=-100
 return (n,s)=>{
  if(performance.now()-last<80)return
  $('progress').value=n;$('pct').textContent=Math.floor(n*100)+'%';$('now').textContent=s;last=performance.now()
 }
}
async function run(test){
 demo=test
 const tick=begin(test?'Checking the sample library':'Comparing files')
 tick(0,'Preparing files…')
 try{
  await delay()
  const [z,d]=test?await demoData():[[...$('zips').files],[...$('dest').files]]
  if(!z.every(f=>/\.zip$/i.test(f.name)))throw Error('Select only independent .zip archives.')
  study=await audit(z,d,abort.signal,tick)
  abort.signal.throwIfAborted()
  display()
 }catch(e){show('start');msg(abort.signal.aborted?'Scan canceled.':'Scan incomplete. '+e.message);if(!abort.signal.aborted)console.error(e)}
}
$('demo').onclick=()=>run(true)
$('scan').onclick=()=>run(false)
const types={all:'All files',miss:label.miss,review:'Review',same:label.same,meta:label.meta,ok:label.ok,err:'Read error',repeat:'Source duplicates',chosen:'Selected'}
function matches(r,s){
 return s==='all'||r.state===s||s==='review'&&['meta','same'].includes(r.state)||s==='repeat'&&r.src.length>1||s==='chosen'&&r.checked
}
function display(){
 const {rows,unique,source,target,repeats,warnings,ignored,other}=study
 show('results')
 const count=k=>rows.filter(r=>matches(r,k)).length
 const needs=count('review')+count('miss')
 $('headline').textContent=count('err')?'Some files could not be checked':needs?needs+(needs===1?' file':' files')+' to check':warnings.length?'Check your archive sequence':'All scanned originals matched'
 $('run').textContent=(demo?'SAMPLE LIBRARY':'LOCAL LIBRARY')+' / MIGRATION REPORT'
 $('counts').textContent=`Source files: ${source} · Duplicates grouped: ${repeats} · Destination files: ${target} · Skipped: ${ignored} source (excluding JSON), ${other} destination`
 $('warnings').replaceChildren(...warnings.map(t=>node('div',t)))
 $('filter').replaceChildren()
 for(const [k,v] of Object.entries(types))$('filter').add(new Option(v+(k==='chosen'?'':' · '+count(k)),k))
 $('summary').replaceChildren()
 for(const [k,v,n] of [['all','Unique originals',unique],['ok','Exact matches',count('ok')],['miss','Unmatched',count('miss')],['review','Needs review',count('review')]]){
  const b=node('button',v);b.append(node('b',n));b.dataset.k=k;b.onclick=()=>{$('filter').value=k;$('search').value='';filter()};$('summary').append(b)
 }
 $('search').value='';$('filter').value='all';filter()
}
function filter(){
 page=0
 let q=$('search').value.toLowerCase().trim(),v=$('filter').value
 for(const b of $('summary').children)b.classList.toggle('active',b.dataset.k===v)
 visible=study.rows.filter(r=>matches(r,v)&&(!q||r.src.some(x=>x.loc.toLowerCase().includes(q))||r.dst.some(x=>x.loc.toLowerCase().includes(q))))
 render()
}
$('filter').onchange=filter;$('search').oninput=filter
const chunk=()=>visible.slice(page*30,page*30+30)
const eligible=r=>!!r.original&&r.state!=='ok'
function sync(){
 selection=study.rows.filter(r=>r.checked)
 $('selected').textContent='Selected · '+selection.length+' · '+size(sum(selection))
 $('num').textContent=selection.length?'('+selection.length+')':''
 $('pack').disabled=$('none').disabled=!selection.length
 $('bulk').disabled=!visible.some(r=>eligible(r)&&!r.checked)
 const local=chunk().filter(eligible)
 $('all').disabled=!local.length;$('all').checked=!!local.length&&local.every(r=>r.checked)
 $('all').indeterminate=!$('all').checked&&local.some(r=>r.checked)
}
$('none').onclick=()=>{for(let r of study.rows)r.checked=false;filter()}
$('bulk').onclick=()=>{for(let r of visible)if(eligible(r))r.checked=true;render()}
$('all').onchange=()=>{for(let r of chunk().filter(eligible))r.checked=$('all').checked;if($('filter').value==='chosen')filter();else render()}
function render(){
 $('list').replaceChildren()
 for(const r of chunk()){
  const box=node('div','','item'),check=node('input'),details=node('details'),summary=node('summary'),name=base(r.src[0].path)
  check.type='checkbox';check.checked=!!r.checked;check.disabled=!eligible(r);check.setAttribute('aria-label','Export '+name)
  check.onchange=()=>{r.checked=check.checked;if($('filter').value==='chosen')filter();else sync()}
  summary.append(node('span',label[r.state],'badge '+r.state),node('strong',name+(r.src.length>1?'　× '+r.src.length:'')),node('span',size(r.size),'muted'))
  const body=node('p')
  details.append(summary,body)
  details.ontoggle=()=>{
   if(!details.open)return
   const note={err:'Read failed. Excluded from matching. '+r.error,miss:'No match found. The destination copy may have been converted or edited.',same:'Same name, different content. Keep both files separate.',meta:'Matches after skipping some JPEG metadata. Orientation and dates may differ.',ok:'The SHA-256 hashes match.'}
   body.textContent=[note[r.state],...r.src.map(x=>'Source  ·  '+x.loc),r.sha?'SHA-256　'+r.sha:'',...r.dst.map(x=>'Destination  ·  '+x.loc+'\nSHA-256　'+x.sha),eligible(r)?r.json?'Included JSON candidate (contents unchecked)  ·  '+r.json.loc:'No unique sidecar found. Only the original will be included.':''].filter(Boolean).join('\n')
  }
  box.append(check,details);$('list').append(box)
 }
 $('total').textContent=visible.length+' · '+(page+1)+' / '+Math.max(1,Math.ceil(visible.length/30))
 $('prev').disabled=page===0;$('next').disabled=(page+1)*30>=visible.length;sync()
}
$('prev').onclick=()=>{page--;render();$('filter').scrollIntoView()}
$('next').onclick=()=>{page++;render();$('filter').scrollIntoView()}
function download(blob,name){
 const a=node('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
const prefix=()=>demo?'Framekeep-demo':'Framekeep'
$('csv').onclick=()=>download(new Blob([csv(study.rows,study.warnings)],{type:'text/csv;charset=utf-8'}),prefix()+'-audit.csv')
$('pack').onclick=async()=>{
 const name=prefix()+'-rescue.zip',n=sum(selection)+selection.reduce((a,x)=>a+(x.json?.size||0),0)
 let file
 if(n>256*1024*1024){
  if(!window.showSaveFilePicker)return msg('For exports above 256 MiB, use desktop Chrome or Edge or select fewer files.')
  try{file=await window.showSaveFilePicker({suggestedName:name,types:[{description:'ZIP',accept:{'application/zip':['.zip']}}]});if((await file.getFile()).size>0)return msg('Use a new filename to avoid overwriting existing data.')}catch(e){if(e.name!=='AbortError')msg('Could not save. Try a smaller batch. '+e.message);return}
 }
 const tick=begin('Packing originals');tick(0,'Preparing ZIP…')
 try{
  const blob=await rescue(selection,file,abort.signal,tick)
  if(blob)download(blob,name)
  show('results');msg('ZIP created with '+selection.length+(selection.length===1?' original':' originals')+' and manifest.json. Extract to an empty folder and review before importing.')
 }catch(e){show('results');msg(abort.signal.aborted?'Export canceled.':'Export failed. Check the originals and try again. '+e.message)}
}
