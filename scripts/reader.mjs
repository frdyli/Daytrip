import {copyFileSync as cp,existsSync as exists,readdirSync,mkdirSync,writeFileSync} from 'node:fs'
const dir='dist/reader'
mkdirSync(dir,{recursive:true})
const packages=['tesseract.js','tesseract.js-core','@tesseract.js-data/eng','@zxing/library']
for(const [a,b] of [
 ['tesseract.js/dist/tesseract.min.js','ocr.js'],['tesseract.js/dist/worker.min.js','worker.js'],
 ['tesseract.js-core/tesseract-core-lstm.wasm.js','core.wasm.js'],
 ['@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz','eng.traineddata.gz'],
 ['@zxing/library/umd/index.min.js','barcode.js']]){
 cp('node_modules/'+a,dir+'/'+b)
}
for(const name of packages){
 const base='node_modules/'+name
 const file=readdirSync(base).find(n=>/^LICEN[CS]E(\.|$)/i.test(n))
 if(file)cp(base+'/'+file,dir+'/'+name.replaceAll('/','_').replaceAll('@','')+'-LICENSE.txt')
}
writeFileSync(dir+'/NOTICE.txt','On-device reader · pinned versions in package-lock.json.\nTesseract.js, Tesseract.js Core and English tessdata, Apache 2.0. https://github.com/naptha/tesseract.js and https://github.com/tesseract-ocr/tessdata_fast\nZXing JS, Apache 2.0. https://github.com/zxing-js/library\n')
