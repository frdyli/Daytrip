import {el,say} from './kit.ts'
function encoded(blob:Blob){
 return new Promise<string>((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(String(reader.result))
  reader.onerror=()=>reject(Error('Could not read that file.'))
  reader.readAsDataURL(blob)
 })
}
export async function photo(file:File){
 if(file.size>18000000||!file.type.startsWith('image/')||file.type.includes('svg'))throw Error('Choose a photo smaller than 18 MB.')
 const img=el('img')
 const url=URL.createObjectURL(file)
 try{
  img.src=url
  await img.decode()
  const ratio=Math.min(1,1024/Math.max(img.naturalHeight,img.naturalWidth))
  const surface=el('canvas')
  surface.width=Math.max(1,Math.round(img.naturalWidth*ratio));surface.height=Math.max(1,Math.round(img.naturalHeight*ratio))
  const c=surface.getContext('2d')!
  c.fillStyle='#faf8f4';c.fillRect(0,0,surface.width,surface.height);c.drawImage(img,0,0,surface.width,surface.height)
  return surface.toDataURL('image/jpeg',.81)
 }catch{throw Error('Try a JPEG, PNG or WebP photo.')}
 finally{URL.revokeObjectURL(url)}
}
export function audioPlayer(data:string){
 const audio=el('audio');audio.controls=true;audio.preload='metadata';audio.src=data
 audio.setAttribute('aria-label','Play voice note')
 return audio
}
export function voice(owner:HTMLDialogElement,done:(data:string)=>void,status:(label:string)=>void){
 let recorder:MediaRecorder|undefined,stream:MediaStream|undefined,alarm=0,counter=0,getting=false,dead=false
 function release(){
  stream?.getTracks().forEach(track=>track.stop());stream=undefined
  clearInterval(counter);clearTimeout(alarm)
 }
 function stop(){
  if(recorder?.state==='recording')recorder.stop()
  release()
 }
 function cleanup(){
  dead=true;stop();document.removeEventListener('visibilitychange',visibility)
 }
 function visibility(){if(document.hidden)stop()}
 document.addEventListener('visibilitychange',visibility)
 owner.addEventListener('close',cleanup,{once:true})
 owner.addEventListener('suspend',stop)
 async function toggle(){
  if(getting||dead||!owner.open)return
  if(recorder)return stop()
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){status('');return say('Voice capture is unavailable here. You can still type a note.')}
  getting=true;status('Waiting for microphone…')
  try{
   const device=await navigator.mediaDevices.getUserMedia({audio:true,video:false})
   if(dead||!owner.open||owner.inert||document.hidden){device.getTracks().forEach(t=>t.stop());if(!dead)status('');return}
   stream=device
   const chunks:Blob[]=[]
   const mimeType=['audio/webm','audio/mp4','audio/ogg'].find(m=>MediaRecorder.isTypeSupported(m))
   if(!mimeType)throw Error('Unsupported format')
   recorder=new MediaRecorder(stream,{mimeType,audioBitsPerSecond:64000})
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   recorder.onerror=()=>{release();recorder=undefined;status('');say('Could not capture sound. You can still type.')}
   recorder.onstop=async()=>{
    release()
    try{
     if(dead||!owner.open)return
     const blob=new Blob(chunks,{type:mimeType})
     if(blob.size<1||blob.size>2000000)return say('Please try a shorter clip.')
     const data=await encoded(blob)
     if(!dead&&owner.open)done(data)
    }catch{say('Could not keep the recording.')}
    finally{recorder=undefined;if(!dead&&owner.open)status('')}
   }
   const start=Date.now()
   recorder.start()
   const tick=()=>status('Recording · '+Math.floor((Date.now()-start)/1000)+'s')
   tick();counter=window.setInterval(tick,1000);alarm=window.setTimeout(stop,45000)
  }catch{release();recorder=undefined;status('');say('Microphone unavailable. Check browser permission or type instead.')}
  finally{getting=false}
 }
 return {toggle,stop,busy:()=>getting||!!recorder}
}
