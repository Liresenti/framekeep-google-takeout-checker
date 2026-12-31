let seed=78
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function ridge(y,amp,c,trees=false){
 let d='M-4 200',s='';
 for(let i=-4;i<260;i+=2){
 let h=y+amp*(.68*Math.sin(i/36+y)+.22*Math.sin(i/13+2)+.18*Math.sin(i/8+y)+.1*rand());
 d+='L'+i+' '+h.toFixed(1)
 if(trees&&rand()<.76) {let l=rand()**2*amp+3;s+='<path d="M'+i+' '+(h-l).toFixed(1)+'l-'+(l*.24).toFixed(1)+' '+(l+3).toFixed(1)+'h'+(l*.48).toFixed(1)+'Z"/>'}
 }
 return '<g fill="'+c+'"><path d="'+d+'V200Z"/>'+s+'</g>'
}
function card(id,x,y,ang,width,scenery){
return `<g transform="translate(${x} ${y}) rotate(${ang} 125 92) scale(${width/250})"><rect x="-9" y="-9" width="268" height="222" rx="3" fill="#fffdf5" filter="url(#shadow)"/><g clip-path="url(#frame)">${scenery}<rect width="250" height="180" filter="url(#grain)" opacity=".24" style="mix-blend-mode:overlay"/></g></g>`
}
let water=''
for(let i=0;i<84;i++)water+='<rect x="'+Math.floor(rand()*250)+'" y="'+Math.floor(112+rand()*58)+'" width="'+Math.ceil(rand()*29)+'" height="0.8" fill="#fff5ca" opacity="'+(.14+rand()*.48).toFixed(2)+'"/>'
export default `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 510 287" aria-hidden="true"><defs>
<clipPath id="frame"><rect width="250" height="180"/></clipPath>
<filter id="shadow" x="-60%" y="-60%" width="240%" height="260%"><feDropShadow dx="2" dy="7" stdDeviation="7" flood-color="#483d21" flood-opacity=".21"/></filter>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".47" numOctaves="3" stitchTiles="stitch"/></filter>
<linearGradient id="sky" x2="0%" y2="100%"><stop stop-color="#75a9ad"/><stop offset=".58" stop-color="#f5ebb8"/></linearGradient>
<linearGradient id="lake" x2="0%" y2="100%"><stop stop-color="#abc9b4"/><stop offset="1" stop-color="#40817d"/></linearGradient></defs>
<path d="M3 206C76 245 43 106 13 162S140 318 322 206 504 74 491 40" stroke="#bc9852" stroke-width="1.5" fill="none" stroke-dasharray="5 6"/>
${card('a',204,49,12,239,`<rect width="250" height="180" fill="#fac98c"/><circle cx="177" cy="54" r="29" fill="#fff4c2"/>`+ridge(79,19,'#e99755')+ridge(106,19,'#b55b3a')+ridge(131,23,'#824733',true)+ridge(161,21,'#4d3b28',true))}
${card('b',76,42,-9,245,`<rect width="250" height="180" fill="url(#sky)"/><circle cx="75" cy="49" r="24" fill="#ffe4a2"/>
<path d="M-2 79L34 61L61 76L92 65L111 73L149 26L179 55L196 40L250 85V133H0" fill="#648589"/>
<path d="M102 81L149 26L181 57L196 40L219 60L195 50L186 67L162 54L159 64L146 45L137 63L132 56" fill="#f9f5dc"/>
<path d="M148 27L158 43L157 50L180 58L166 49" fill="#c6d1c7"/>`+ridge(91,13,'#437671')+ridge(108,12,'#235957',true)+'<path fill="url(#lake)" d="M0 111H250V180H0z"/>'+water+
'<path d="M158 136H179L174 139H162Z" fill="#7f4128"/><path d="M168 134V115L158 134Z" fill="#fff9d2"/><path d="M170 134V120L177 134Z" fill="#e89552"/>'+ridge(189,33,'#143f3e',true))}
<g transform="translate(375 217) rotate(9)" fill="#0c6253"><circle r="35" stroke="#fffdf4" stroke-width="5"/><path d="M-14 0L-5 10L16 -12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>
<path fill="#dd933e" d="M65 47l4 13 12 4-12 3-4 14-4-14-12-3 12-4zM462 172l3 10 10 3-10 3-3 10-3-10-10-3 10-3z"/></svg>`
