import fs from 'node:fs'
import art from './art.mjs'
const base='https://liresenti.github.io/framekeep-google-takeout-checker/'
const repo='https://github.com/Liresenti/framekeep-google-takeout-checker'
const download=repo+'/releases/latest/download/Framekeep.html'
const out=new URL('../docs/',import.meta.url)
const write=(file,s)=>fs.writeFileSync(new URL(file,out),s)
write('photos.svg',art)
const locales=[{
  lang:'en',path:'',other:'简体中文',title:'Google Takeout Checker for Google Photos Backups | Framekeep',
  intro:'Compare Google Takeout ZIPs with a local or mounted NAS folder. Find unmatched photos and videos, then extract selected originals into one ZIP. Runs offline.',
  label:'GOOGLE TAKEOUT CHECKER',hero:'Did every photo<br>make it across?',button:'Download HTML',guide:'How it works',
  hint:'Free · Offline · Desktop Chrome or Edge',
  demo:'SAMPLE LIBRARY',example:'Two ZIPs in. Two files to export.',sample:'Of eight unique originals, four match exactly and two need a closer look. The two unmatched files below are preselected for export.',
  result:'Export originals',bundle:'1 ZIP with manifest',
  heading:'How to check your Google Photos backup',
  steps:[['Open Framekeep','Open the downloaded HTML in Chrome or Edge. Try a sample library to run a full comparison without sharing any photos.'],['Compare the originals','Choose all ZIPs from one export, then the folder with your migrated originals. Mount a NAS first. No need to unpack the full export.'],['Review and export','Check filenames, paths and hashes. Export selected originals to a new ZIP. Extract to an empty folder, review, then import and check again.']],
  faq:[['Are unmatched photos missing?','An edit or format conversion may also change the bytes. Check those files manually. A renamed but byte-identical photo will still match. Keep your backups, even after a clean scan.'],['Why do Google Takeout and my NAS show different counts?','The same photo can appear in multiple albums. Framekeep groups byte-identical source copies and compares them by SHA-256. JSON files do not count as photos. Check the final archive number against your export email.'],['Can I check an Immich migration?','Choose the folder containing the imported originals, not thumbnails. Framekeep does not connect to the Immich API, inspect albums or verify what Google originally exported.'],['Where do my photos go?','Your selections stay on your computer. The offline file works disconnected. Keep reports private because they include paths. Cloud placeholders may trigger downloads through your operating system.']],
  manual:'Full guide and limitations',feedback:'Report an issue'
},{
  lang:'zh-CN',path:'zh/',other:'English',title:'归帧 Framekeep · Google 相册迁移核验与 Takeout 原件补迁',
  intro:'直接比对 Google Takeout 压缩包与硬盘或已挂载的 NAS 文件夹。找出未匹配的照片和视频，只把选中的原件打成一个 ZIP，全程在本机完成。',
  label:'归帧 · GOOGLE TAKEOUT 核验',hero:'照片都搬过去了吗？',button:'下载离线版',guide:'查看用法',hint:'免费 · 英文界面 · 桌面 Chrome 或 Edge',
  demo:'示例图库',example:'两个压缩包，单独取出两份原件',sample:'8 个不重复的原件中，4 个完全匹配，2 个需要复核。另有 2 个未匹配，已默认勾选，分别来自两个 ZIP。',
  result:'导出所选原件',bundle:'1 份 ZIP，内含清单',
  heading:'如何核对迁移后的 Google 相册？',
  steps:[['打开离线版','用桌面浏览器打开下载的 HTML。点 Try a sample library 即可完整试用，不用选择自己的照片。'],['对照两份图库','选中同一批 Takeout 导出的全部独立 ZIP，再选新图库的原件目录，点 Compare。NAS 请先挂载。无需预先解压整批文件。'],['复核后再补迁','检查文件名、路径与哈希。点 Export originals，将新 ZIP 解压到空目录，确认后手动导入并再次核对。']],
  faq:[['未匹配就是丢失了吗？','编辑或转码也会改变文件内容。只改名而内容相同的文件仍能匹配。请人工确认，并始终保留原始备份。'],['为什么 NAS 和 Google Takeout 的文件数量不一样？','同一份照片可能在多个相册中重复出现。归帧按 SHA-256 合并字节相同的源文件，JSON 不计入照片。请对照导出邮件核对最后一卷。'],['能检查 Immich 导入结果吗？','只要能在电脑上选择导入后的原件目录，就可以比对。请避开缩略图目录。工具不连接 Immich 数据库，也无法判断 Google 云端是否已经完整导出。'],['归帧会上传照片吗？','离线文件可断网运行，只在本机读取所选文件。报告中含有私人路径，请妥善保管。选择云盘占位文件可能会触发系统下载。']],
  manual:'完整中文说明和限制',feedback:'反馈问题'
}]
for(const l of locales){
 const root=l.path?'../':'./',url=base+l.path
 const schema={'@context':'https://schema.org','@type':'SoftwareApplication',name:'Framekeep',alternateName:'归帧',applicationCategory:'UtilitiesApplication',operatingSystem:'Windows, macOS, Linux',downloadUrl:download,description:l.intro,url,license:repo+'/blob/main/LICENSE',offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}}
 write(l.path+'index.html',`<!doctype html>
<html lang="${l.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${l.title}</title><meta name="description" content="${l.intro}">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="en" href="${base}"><link rel="alternate" hreflang="zh-CN" href="${base}zh/"><link rel="alternate" hreflang="x-default" href="${base}">
<meta property="og:title" content="${l.title}"><meta property="og:description" content="${l.intro}"><meta property="og:url" content="${url}"><meta property="og:type" content="website">
<meta property="og:image" content="https://raw.githubusercontent.com/Liresenti/framekeep-google-takeout-checker/main/outputs/Sample-report.png">
<link rel="stylesheet" href="${root}site.css"><script type="application/ld+json">${JSON.stringify(schema)}</script></head>
<body><nav><a href="${root}" class="brand"><svg viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="9" fill="#105c4c"/><path d="M7 25V10H29V25ZM8 24L15 16L19 20L22 17L29 24" stroke="#fff" stroke-width="2" fill="none"/><circle cx="23" cy="14" r="2" fill="#ffdb98"/></svg>Framekeep</a><a href="${l.path?'../':'zh/'}">${l.other}</a><a href="${repo}">GitHub ↗</a></nav>
<main><section><div><small>${l.label}</small><h1>${l.hero}</h1><p>${l.intro}</p><div class="links"><a class="cta" href="${download}">${l.button} ↓</a><a href="#guide">${l.guide}</a></div><aside>${l.hint}</aside></div><img src="${root}photos.svg" alt="" width="510" style="aspect-ratio:510/287"></section>
<div class="sample row"><div><small>${l.demo}</small><h2>${l.example}</h2><p>${l.sample}</p></div><div><div class="file"><span>Takeout 001.zip</span> → Window.jpg</div><div class="file"><span>Takeout 002.zip</span> → Film.jfif</div><div class="file"><span>${l.result}</span> ${l.bundle}</div></div></div>
<article id="guide"><h2>${l.heading}</h2><ol>${l.steps.map(([t,p],i)=>`<li><small>0${i+1}</small><h3>${t}</h3><p>${p}</p></li>`).join('')}</ol></article>
${l.faq.map(([t,p])=>`<details><summary>${t}</summary><p>${p}</p></details>`).join('\n')}
</main><footer><a href="${repo}/blob/main/${l.path?'README.zh-CN.md':'README.md'}">${l.manual}</a><a href="${repo}/issues/new/choose">${l.feedback}</a><a href="${repo}/blob/main/LICENSE">MPL 2.0</a></footer></body></html>\n`)
}
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+locales.map(l=>'<url><loc>'+base+l.path+'</loc></url>').join('\n')+'\n</urlset>\n')
