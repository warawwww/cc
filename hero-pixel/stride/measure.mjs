import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
// Read motion landmarks from frames 66..85. No image data is included in the rig.
const bytes=execFileSync(process.env.FFMPEG || 'ffmpeg',['-loglevel','error','-i','../clean-run-omni.mp4','-vf','trim=start_frame=66:end_frame=86,setpts=PTS-STARTPTS,crop=480:480:320:120','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],{maxBuffer:20e6})
const track=[]
for(let n=0;n<20;n++){
 const sole=[],top=[],hair=[],hem=[],ribbon=[],foot=[],belt=[],fist=[]
 for(let y=20;y<456;y++)for(let x=20;x<460;x++){
  const k=3*((n*480+y)*480+x)
  const r=bytes[k],g=bytes[k+1],b=bytes[k+2]
  if(g>r+10 && g>b+6)continue
  if(y<140&&r<105&&g<105)top.push(y)
  if(y<175&&b>g+30&&b>160)hair.push(x)
  if(x<250&&y>70&&y<300&&r>195)ribbon.push([x,y])
  if(y>=325&&r>165&&r>g+16)foot.push([x,y])
  if(y>=400&&r>165&&r>g+10)sole.push(y)
  if(y>235&&y<295&&x>285&&x<325&&r>182&&r>g+27)belt.push(y)
  if(y>170&&y<340&&r>105&&b>r+9&&b>g+3&&b<218)fist.push([x,y])
 }
 const coord=pts=>pts.length?[Math.round(pts.reduce((s,[x])=>s+x,0)/pts.length),Math.round(pts.reduce((s,[,y])=>s+y,0)/pts.length)]:null
 const footY=Math.max(...sole);const shoe=foot.filter(([,y])=>y>=footY-17)
 const left=Math.min(...ribbon.map(([x])=>x))
 const scarf=[90,130,170,210,245].map(x=>{
  const ys=ribbon.filter(([xx])=>Math.abs(xx-x)<=3).map(([,y])=>y)
  return ys.length?[Math.round(Math.min(...ys)/10)+7,Math.round(Math.max(...ys)/10)+7]:null
 })
 track.push({frame:n+66,earY:Math.min(...top),hairX:Math.round(hair.reduce((a,b)=>a+b,0)/hair.length),waistY:Math.round(belt.reduce((a,b)=>a+b,0)/belt.length),soleY:Math.max(...sole),lowestFoot:coord(shoe),scarfTip:coord(ribbon.filter(([x])=>x<left+13)),silver:coord(fist),scarf})
}
console.log(track.map(a=>a.scarf.map(b=>b?.join('-')).join(' ')).join('\n'))
fs.writeFileSync('samples.json',JSON.stringify(track,null,2)+'\n')
