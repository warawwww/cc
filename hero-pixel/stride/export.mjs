import {stride,paint,count,fps,anchor} from './rig.mjs'
import {encodePNG,decodePNG} from '../../.agents/skills/pixelcore/scripts/lib/png.mjs'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const samples=JSON.parse(fs.readFileSync('samples.json'))
const art=Array.from({length:count},(_,n)=>stride(samples,n))
const rgba=c=>[...Buffer.from(c,'hex'),255]
const pal=Object.fromEntries(Object.entries(paint).map(([k,c])=>[k,rgba(c)]))
const bg=rgba('807d8b'),ground=rgba('555366'),edge=rgba('b3afbd')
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
write('run.png',raster(320,256,(x,y)=>actor(Math.floor(x/64)+5*Math.floor(y/64),x%64,y%64)))
const floor=y=>y===53?edge:y>53?ground:bg
write('review.png',raster(1100,4*208,(x,y)=>{
 const j=6+Math.floor(y%208/4)
 return actor(Math.floor(x/220)+Math.floor(y/208)*5,5+Math.floor(x%220/4),j)??floor(j)
}))
const meta={name:'run',fps,loop:true,size:[64,64],columns:5,rows:4,anchor,direction:'right',frames:[]}
fs.mkdirSync('frames',{recursive:true})
for (const [i,g] of art.entries()){
 const points=new Set()
 g.forEach((r,y)=>r.forEach((v,x)=>{if(v!=='.')points.add(x+64*y)}))
 const bottom=Math.floor(Math.max(...points)/64),top=Math.floor(Math.min(...points)/64)
 const seen=new Set([points.values().next().value])
 for(let v of seen)for(let off of [1,-1,63,-63,64,-64,65,-65])if(points.has(v+off))seen.add(v+off)
 assert.equal(points.size,seen.size,'isolated pixels in frame '+i)
 assert(bottom<=52 && top>=10)
 assert.equal(bottom===52,samples[i].soleY===455,'contact '+i)
 const tag=['strike','load','load','pass','pass','push','toe','flight','flight','flight'][i%10]
 meta.frames.push({index:i,sourceFrame:66+i,rect:[(i%5)*64,Math.floor(i/5)*64,64,64],phase:tag,grounded:bottom===52?(i<10?'near':'far'):null})
 assert.deepEqual(stride(samples,i+20),g)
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
 const encode=(buffer,w,s,name)=>execFileSync(process.env.FFMPEG || 'ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',w+'x64','-framerate','24','-i','pipe:0','-filter_complex','scale=iw*'+s+':ih*'+s+':flags=neighbor,format=rgb24,split[a][b];[a]palettegen=reserve_transparent=0[p];[b][p]paletteuse=dither=none','-loop','0',name],{input:Buffer.concat(buffer)})
 encode(shots,124,6,'standing-and-run.gif')
 encode(samplesOfRun,64,7,'run.gif')
}
console.log('Verified 20 poses, '+meta.frames.filter(f=>f.grounded).length+' supports and 6 flight frames.')

const imgs=['../banana3-twilight-clean-42.png','run.png'].map(f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64'))
fs.writeFileSync('preview.html',fs.readFileSync('player.html.in','utf8').replace('__META__',JSON.stringify(meta)).replace('__FILES__',JSON.stringify(imgs)))

