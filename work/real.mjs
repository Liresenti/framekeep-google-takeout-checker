import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',headless:true})
try{
const p=await b.newPage({offline:true})
p.on('console',m=>console.log(m.type(),m.text().slice(0,350)))
p.on('pageerror',e=>console.log(e))
p.setDefaultTimeout(12000)
await p.goto(pathToFileURL(path.resolve('../outputs/Framekeep.html')).href)
await p.setInputFiles('#zips',['fixtures/takeout-001.zip','fixtures/takeout-003.zip','fixtures/broken.zip'])
await p.setInputFiles('#dest','fixtures/dest')
await p.click('#scan')
await p.waitForSelector('#results')
console.log((await p.innerText('main')).slice(0,620))
assert.deepEqual(await p.locator('.metrics b').allTextContents(),['5','1','3','1'])
assert.match(await p.innerText('#warnings'),/002/)
assert.equal(await p.locator('.err').count(),4)
await p.selectOption('#filter','miss');assert.equal(await p.locator('.item').count(),3)
await p.fill('#search','失落');assert.equal(await p.locator('.item').count(),1)
const d=p.waitForEvent('download');await p.click('#pack');await (await d).saveAs('rescue.zip')
await p.click('#again')
await p.setInputFiles('#zips','fixtures/large.zip')
await p.click('#scan');await p.click('#stop');await p.waitForSelector('#start')
assert.match(await p.innerText('#msg'),/canceled/)
await p.click('#scan');await p.waitForSelector('#results',{timeout:45000})
assert.deepEqual(await p.locator('.metrics b').allTextContents(),['65','0','65','0'])
await p.click('#next');assert.equal(await p.locator('.item').count(),30)
await p.click('#next');assert.equal(await p.locator('.item').count(),6)
await p.evaluate(()=>{
 window.showSaveFilePicker=async()=>({getFile:async()=>({size:0}),createWritable:async()=>({write(b){window.written=(window.written||0)+b.length},close(){window.closedOK=true},abort(){window.aborted=true}})})
})
await p.click('#pack');await p.waitForSelector('#msg',{timeout:45000})
console.log(await p.innerText('#msg'))
assert(await p.evaluate(()=>window.closedOK&&window.written>258*1048576))
console.log('PASS fixtures / cancel / paging / streamed sink')
}finally{await b.close()}
