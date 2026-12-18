import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=path=>readFileSync(path,'utf8')
const run=(...args)=>execFileSync('./node_modules/.bin/cap',args,{stdio:'inherit'})
if(!existsSync('../dist/index.html'))throw Error('Build the web project first.')
if(!existsSync('ios/App/App.xcodeproj'))run('add','ios','--packagemanager','SPM')
run('sync','ios')
const base='ios/App/App/'
const file=base+'AppDelegate.swift'
const start='// Daytrip bridge begins',end='// Daytrip bridge ends'
let app=read(file)
if(app.includes(start)){
 if(!app.includes(end))throw Error('Check the bridge markers in AppDelegate.swift')
 app=app.slice(0,app.indexOf(start))+app.slice(app.indexOf(end)+end.length)
}
writeFileSync(file,app.trimEnd()+'\n\n'+start+'\n'+read('DaytripBridge.swift')+'\n'+end+'\n')
const storyboard=base+'Base.lproj/Main.storyboard'
const view=read(storyboard).replace(/customClass="CAPBridgeViewController"(?: customModule="Capacitor")?(?: customModuleProvider="target")?/, 'customClass="DaytripController" customModule="App" customModuleProvider="target"')
if(!view.includes('customClass="DaytripController"'))throw Error('Confirm the initial view controller class.')
writeFileSync(storyboard,view)
const info=base+'Info.plist'
let plist=read(info)
for(const [key,reason] of Object.entries({
 NSHealthShareUsageDescription:'Preview the selected day’s sleep or workouts and choose individual entries to copy into your Daytrip journal.',
 NSHealthUpdateUsageDescription:'Save a sleep interval to Health when you confirm its start and end times.',
 NSMicrophoneUsageDescription:'Record a voice note when you tap Record in your journal or phone.',
 NSPhotoLibraryUsageDescription:'Choose a journal photo or read a product label on your device.',
 NSCameraUsageDescription:'Photograph a label or barcode, or add an image to your journal.'
})){
 if(!plist.includes('<key>'+key+'</key>'))plist=plist.replace(/<\/dict>\s*<\/plist>/,'    <key>'+key+'</key>\n    <string>'+reason+'</string>\n</dict>\n</plist>')
 if(!plist.includes('<key>'+key+'</key>'))throw Error('Could not add '+key)
}
writeFileSync(info,plist)
const ent=base+'App.entitlements'
if(!existsSync(ent))writeFileSync(ent,`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>com.apple.developer.healthkit</key><true/></dict></plist>
`)
if(!read(ent).includes('<key>com.apple.developer.healthkit</key>'))throw Error('Enable the HealthKit entitlement in the App target.')
const path='ios/App/App.xcodeproj/project.pbxproj'
const project=read(path).replace(/(buildSettings = \{)([^{}]+)(\};)/g,(s,head,attrs,tail)=>{
 if(!attrs.includes('INFOPLIST_FILE = App/Info.plist')||attrs.includes('CODE_SIGN_ENTITLEMENTS'))return s
 return head+'\n\t\t\t\tCODE_SIGN_ENTITLEMENTS = App/App.entitlements;'+attrs+tail
})
if((project.match(/CODE_SIGN_ENTITLEMENTS = App\/App.entitlements;/g)??[]).length<2)throw Error('Check App target HealthKit signing settings in Xcode.')
writeFileSync(path,project)
console.log('Generated the iOS App project with the Daytrip bridge. Check signing and capabilities in Xcode.')

