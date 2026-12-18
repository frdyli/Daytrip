// This document never accepts a script path, URL or DOM from its parent.
const load=name=>new Promise((ok,fail)=>{
 const s=document.createElement('script')
 s.src=name==='ocr'?'./ocr.js':'./barcode.js'
 s.onload=ok;s.onerror=fail;document.head.append(s)
})
addEventListener('message',async event=>{
 if(event.source!==parent||event.origin!==location.origin||!(event.data?.file instanceof Blob))return
 const {file,type}=event.data
 let worker,src=URL.createObjectURL(file)
 try{
  const img=new Image();img.src=src;await img.decode()
  const ratio=Math.min(1,1800/Math.max(img.width,img.height))
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(1,Math.round(img.width*ratio));canvas.height=Math.max(1,Math.round(img.height*ratio))
  const paint=canvas.getContext('2d',{willReadFrequently:true})
  paint.fillStyle='#fff';paint.fillRect(0,0,canvas.width,canvas.height);paint.drawImage(img,0,0,canvas.width,canvas.height)
  let value=''
  if(type==='ocr'){
   await load('ocr')
   const base=new URL('./',location.href).href
   worker=await Tesseract.createWorker('eng',1,{workerPath:base+'worker.js',corePath:base+'core.wasm.js',langPath:base,workerBlobURL:false,cacheMethod:'none',gzip:true})
   value=(await worker.recognize(canvas)).data.text
  }else{
   await load('barcode')
   const lum=new ZXing.HTMLCanvasElementLuminanceSource(canvas)
   value=new ZXing.MultiFormatReader().decode(new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(lum))).getText()
  }
  parent.postMessage({value},event.origin)
 }catch{parent.postMessage({error:true},event.origin)}
 finally{URL.revokeObjectURL(src);if(worker)await worker.terminate()}
})
