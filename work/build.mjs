import fs from 'node:fs'
import {build} from 'esbuild'
import art from './art.mjs'
const read=p=>fs.readFileSync(p,'utf8')
const code=(await build({entryPoints:['app.js'],bundle:true,write:false,minify:true,format:'iife',target:'chrome110'})).outputFiles[0].text
const ico=JSON.parse(read('node_modules/lucide-static/icon-nodes.json'))
const licenses=['@zip.js/zip.js','lucide-static','hash-wasm'].map(p=>p+'\n'+read('node_modules/'+p+'/LICENSE')).join('\n')
const html=read('page.html').replace('<!--ART-->',()=>art).replace('/*CSS*/',()=>read('style.css')).replace('/*JS*/',()=>code.replace(/<\/script/gi,'<\\/script')).replace('<!--LICENSES-->',()=>'<!--\n'+('Framekeep · Mozilla Public License 2.0 · https://mozilla.org/MPL/2.0/\nSource: https://github.com/Liresenti/framekeep-google-takeout-checker\n\n'+licenses).replaceAll('--','- -')+'\n-->').replace(/@\[([\w-]+)\]/g,(_,i)=>'<svg class="ic" aria-hidden="true" viewBox="0 0 24 24">'+ico[i].map(([k,a])=>'<'+k+' '+Object.entries(a).map(([p,v])=>p+'="'+v+'"').join(' ')+'/>').join('')+'</svg>')
fs.mkdirSync('../outputs',{recursive:true})
fs.writeFileSync('../outputs/Framekeep.html',html)
