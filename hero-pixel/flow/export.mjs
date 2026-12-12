import {pose,stride,paint,count,fps,anchor} from './rig.mjs'
import {encodePNG,decodePNG} from '../../.agents/skills/pixelcore/scripts/lib/png.mjs'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const art=Array.from({length:count},(_,n)=>stride(n))
const rgba=c=>[...Buffer.from(c,'hex'),255]
const pal=Object.fromEntries(Object.entries(paint).map(([k,c])=>[k,rgba(c)]))
const bg=rgba('59566b'),ground=rgba('555366'),edge=rgba('b3afbd')
function raster(w,h,fn){
 const data=Buffer.alloc(w*h*4)
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){
  const c=fn(x,y)
  if(c)data.set(c,k)
 }
 return {width:w,height:h,data}
}
function write(path,im){fs.writeFileSync(path,encodePNG(im))}
const actor=(i,x,y)=>pal[art[i][y][x]]
write('run.png',raster(256,256,(x,y)=>actor(Math.floor(x/64)+4*Math.floor(y/64),x%64,y%64)))
const floor=y=>y===53?edge:y>53?ground:bg
write('review.png',raster(1152,4*256,(x,y)=>{
 const j=5+Math.floor(y%256/5)
 return actor(Math.floor(x/288)+Math.floor(y/256)*4,2+Math.floor(x%288/5),j)??floor(j)
}))
const meta={name:'run',fps,loop:true,pixelsPerSecond:150,size:[64,64],columns:4,rows:4,anchor,direction:'right',frames:[]}
fs.mkdirSync('frames',{recursive:true})
for (const [i,g] of art.entries()){
 const points=new Set()
 g.forEach((r,y)=>r.forEach((v,x)=>{if(v!=='.')points.add(x+64*y)}))
 const bottom=Math.floor(Math.max(...points)/64),top=Math.floor(Math.min(...points)/64)
 const seen=new Set([points.values().next().value])
 for(let v of seen)for(let off of [1,-1,63,-63,64,-64,65,-65])if(points.has(v+off))seen.add(v+off)
 assert.equal(points.size,seen.size,'isolated pixels in frame '+i)
 assert(bottom<=52 && top>=5)
 assert.equal(bottom===52,i%8<5,'contact '+i)
 const tag=['strike','load','load','push','toe','flight','flight','flight'][i%8]
 meta.frames.push({index:i,rect:[(i%4)*64,Math.floor(i/4)*64,64,64],phase:tag,grounded:bottom===52?(i<8?'near':'far'):null})
 assert.deepEqual(stride(i+16),g)
 write('frames/run-'+String(i).padStart(2,'0')+'.png',raster(64,64,(x,y)=>actor(i,x,y)))
}

fs.writeFileSync('run.json',JSON.stringify(meta,null,2)+'\n')
const idle=decodePNG(fs.readFileSync('../banana3-twilight-clean-42.png'))
const backdrop=[rgba('514c60'),rgba('474354'),rgba('8c7f84'),rgba('2a2939'),rgba('353243')]
const screen=(i,x,y)=>{
 if(x<60) {
  const p=4*(y*64+x+2)
  if(idle.data[p+3])return idle.data.subarray(p,p+4)
 }else{
  const c=actor(i,x-60,y)
  if(c)return c
 }
 if(y<53)return backdrop[0]
 if(y===53)return backdrop[2]
 if(y===54)return backdrop[3]
 if(y===55)return backdrop[4]
 return backdrop[1]
}
const shots=art.map((_,i)=>raster(124,64,(x,y)=>screen(i,x,y)).data)
const samplesOfRun=art.map((_,i)=>raster(64,64,(x,y)=>actor(i,x,y)??floor(y)).data)
if(process.argv.includes('--gif')){
 const {execFileSync}=await import('node:child_process')
 const encode=(buffer,w,s,name,rate=30)=>execFileSync(process.env.FFMPEG || 'ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',w+'x64','-framerate',String(rate),'-i','pipe:0','-filter_complex','scale=iw*'+s+':ih*'+s+':flags=neighbor,format=rgb24,split[a][b];[a]palettegen=reserve_transparent=0[p];[b][p]paletteuse=dither=none','-loop','0',name],{input:Buffer.concat(buffer)})
 encode(shots,124,6,'standing-and-run.gif')
 encode(samplesOfRun,64,7,'run.gif')
 encode(samplesOfRun,64,7,'slow.gif',15)
 const old=decodePNG(fs.readFileSync('../stride/run.png'))
 const previous=(i,x,y)=>{
  const o=4*(old.width*(64*Math.floor(i/5)+y)+(i%5)*64+x)
  return old.data[o+3]?old.data.subarray(o,o+4):null
 }
 // Common duration = 400 frames at 30fps, 25 new loops and 16 old loops.
 const compare=Array.from({length:400},(_,i)=>raster(128,64,(x,y)=>{
  const near=x>=64, frame=near?i%16:Math.floor(i*24/30)%20
  const c=near?actor(frame,x-64,y):previous(frame,x,y)
  return c??(x===63?backdrop[1]:floor(y))
 }).data)
 encode(compare,128,5,'compare.gif')
}
console.log('Verified 16 poses, '+meta.frames.filter(f=>f.grounded).length+' supports and 6 flight frames.')


const samples=JSON.parse(fs.readFileSync('../stride/samples.json'))
const old=JSON.parse(fs.readFileSync('../stride/run.json')).frames.map(({rect},i)=>({rect,head:[38,20+Math.round((.5*(samples[i].earY+samples[(i+10)%20].earY)-36)/10)]}))
const imgs=['../banana3-twilight-clean-42.png','run.png','../stride/run.png'].map(f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64'))
const heads=art.map((_,n)=>[pose(n).X,pose(n).H])
const render=fs.readFileSync('player.html.in','utf8').replace('__META__',JSON.stringify(meta)).replace('__FILES__',JSON.stringify(imgs)).replace('__HEADS__',JSON.stringify(heads)).replace('__OLD__',JSON.stringify(old))
fs.writeFileSync('preview.html',render)
for(const layer of ['hair','cloth']){
 const shapes=art.map((_,n)=>{
   const g=stride(n,layer)
   const {X,H,S,C}=pose(n)
   return g.flatMap((r,y)=>r.map((v,x)=>v==='.'?'':(x-(layer==='hair'?X:S))+','+(y-(layer==='hair'?H:C))+v)).filter(Boolean).join('|')
 })
 console.log(layer,new Set(shapes).size,'different silhouettes and internal shading in local space')
 assert(shapes.every((v,i)=>v!==shapes[(i+1)%16]))
}

