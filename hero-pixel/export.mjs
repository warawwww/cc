import {sprite,palette} from './actor.mjs'
import {encodePNG,decodePNG} from '../.agents/skills/pixelcore/scripts/lib/png.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const rgb=h=>[...Buffer.from(h,'hex'),255]
function png(width,height,fn,name){
 const data=Buffer.alloc(width*height*4)
 for(let y=0,i=0;y<height;y++)for(let x=0;x<width;x++,i+=4){
  const c=fn(x,y)
  if(c)data.set(c,i)
 }
 writeFileSync(name+'.png',encodePNG({width,height,data}))
}
const pal=Object.fromEntries(Object.entries(palette).map(([k,v])=>[k,rgb(v)]))
function pose(k,n,x,y){return pal[poses[k][n][y][x]]}
const poses={}
for(const k of ['idle','run']){
 const count=k=='idle'?20:10
 poses[k]=Array.from({length:count},(_,i)=>sprite(k,i))
 png(320,count/5*64,(x,y)=>pose(k,Math.floor(y/64)*5+Math.floor(x/64),x%64,y%64),k)
}
const bg=rgb('353032')
png(5*220,3*240,(x,y)=>{
 const n=Math.floor(x/220)+5*Math.floor(y/240)
 return pose(n<5?'idle':'run',n<5?4*n:n-5,Math.floor(x%220/5)+10,Math.floor(y%240/5)+8)??bg
},'review')

const old=['idle','run'].map(k=>decodePNG(readFileSync('../hero-banana3-'+k+'-64.png')))
const images=['idle.png','run.png','../hero-banana3-idle-64.png','../hero-banana3-run-64.png'].map(f=>'data:image/png;base64,'+readFileSync(f).toString('base64'))
writeFileSync('preview.html',readFileSync('preview.template.html','utf8').replace('__ASSETS__',JSON.stringify(images)))
if (!process.argv.includes('--gif'))process.exit(0)
const variants = ['motion','comparison']
for (let id=0;id<2;id++){
 const cols=id?4:2,s=id?4:6
 const floor=rgb('3a3a47'),edge=rgb('98909a'), sky=rgb(id?'80838f':'4b4351')
 const frames=[]
 for(let i=0;i<20;i++){
  const W=cols*54*s, H=56*s
  const data=Buffer.alloc(W*H*4)
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const px=Math.floor(x/s),py=Math.floor(y/s)+5
    const col=Math.floor(px/54),act=id?col>>1:col,n=act?i%10:i
    const sx=px%54+5
    let color
    if(id && col%2===0){
      const prev=act?(n+4)%10:n
      const im=old[act],j=((Math.floor(prev/5)*64+py)*im.width+prev%5*64+sx)*4
      if(im.data[j+3])color=im.data.subarray(j,j+4)
    }else color=pose(act?'run':'idle',n,sx,py)
    data.set(color??(py===53?edge:py>53?floor:sky),4*(y*W+x))
  }
  frames.push(data)
 }
 writeFileSync(variants[id]+'.rgba',Buffer.concat(frames))
}

