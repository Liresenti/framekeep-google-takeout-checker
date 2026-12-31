import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',headless:true})
try{
const p=await b.newPage({viewport:{width:1320,height:880},offline:true})
p.setDefaultTimeout(6000)
p.on('console',m=>console.log(m.type(),m.text().slice(0,400)))
p.on('pageerror',e=>console.log(e))
p.on('request',r=>{if(!r.url().startsWith('file:'))throw Error(r.url())})
await p.goto(pathToFileURL(path.resolve('../outputs/Framekeep.html')).href)
await p.screenshot({path:'main.png',fullPage:true})
await p.click('#demo')
await p.waitForSelector('#busy',{state:'hidden'})
console.log((await p.innerText('main')).slice(0,600))
await p.screenshot({path:'report.png',fullPage:true})
assert.deepEqual(await p.locator('.metrics b').allTextContents(),['8','4','2','2'])
await p.locator('details summary').first().click()
await p.waitForTimeout(120)
console.log(await p.locator('details p').first().innerText())
async function save(id,to){
 const d=p.waitForEvent('download')
 await p.click('#'+id)
 await (await d).saveAs(to)
}
await save('csv','demo.csv');await save('pack','demo.zip')
await p.setViewportSize({width:390,height:860})
await p.screenshot({path:'mobile.png',fullPage:true})
await p.click('#again')
await p.screenshot({path:'mobilehome.png',fullPage:true})
console.log('DEMO PASS')
}finally{await b.close()}
