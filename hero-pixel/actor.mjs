// All geometry is drawn in the native cell. Coordinates are inclusive.
export const palette = {
  k:'191a26', d:'252531', j:'383e4b', p:'4c4b56', l:'737376',
  h:'323955', b:'606b94', i:'8896bd',
  u:'804f53', s:'dfa38c', f:'fadfc4',
  a:'98919b', w:'d2cdc9', m:'a3aeb7', v:'d6dce1', c:'78dbe9'
}
const face = [
'......d......',
'.....kd....d.',
'.....kd...kd.',
'....kmd...kd.',
'...hkmdhhkmd.',
'..hbhhbbbbbh.',
'.hbbbiiiibbbh',
'.hbbibbibbibh',
'hhbhbbbbbbbbb',
'.hbhbibhbbuh.',
'hhhhbihhkkkh.',
'.hkhbbhsfcfs.',
'..khbbhsfff..',
'...hhbhsff...'
]
// Spine pivot at x=32, y=34, standing eye line at (35,22).
const jacket = [
'.jjjjdd..',
'jjddjjjd.',
'jddkdjjjd',
'dddkkddkd',
'djdkdddk.',
'dpjkddd..',
'djjksff..',
'dddsfff..',
'.kddddkk.',
'dpldkkmdd',
'dppkkpppd',
'.kkppppd.'
]
const collar = [
'..aaawwwa..',
'awwwaawwww.',
'.aawwwwwaa.',
'...aaaww...'
]
const idleLegs = [
'..dpppdpppd..',
'.dpllpddpppd.',
'.dpllpddpppd.',
'.dppplddplpd.',
'.dpllpddplpd.',
'.dplpdkdplpd.',
'dpllpdkdpppd.',
'dpllpdk.ddpd.',
'dpppdk.dpppd.',
'ddppdk.dpppd.',
'.dddk...ddk..',
'.jdk....jdk..',
'kddk....kdd..'
]
const shoes = {
 flat:['.dkd...','.kjdk..','.kddjjk','.kwwwww'],
 back:['.dkd..','.kjdk.','.kdddk','.kawww'],
 toe:['jdd..','kdd..','wkdd.','.wjd.','..wk.'],
 kick:['akkd','wdjd','wdd.','wjd.','akd.','ak..'],
 lift:['...jk','.kjdd','wkdd.','wkd..','ak...'],
 reach:['.dkd...','kddkk..','kwdddkk','.wwwwww']
}
// Land, compress, pass, lift, hang. Other side is five frames later.
const feet = [
  [38,40,42,49,'flat'], [37,42,37,49,'flat'], [34,42,32,49,'flat'],
  [31,41,26,47,'toe'], [29,40,21,45,'toe'],
  [28,41,20,42,'kick'], [31,42,23,40,'lift'], [36,41,28,42,'lift'],
  [39,38,35,44,'toe'], [40,39,42,45,'reach']
]
// Elbows and wrists relative to the near shoulder. Arms oppose legs.
const arms = [
  [-7,2,-9,7],[-5,4,-5,10],[-2,6,3,9],[2,6,7,4],[5,5,10,2],
  [5,4,9,-1],[4,5,10,3],[1,6,7,5],[-3,5,-1,10],[-6,3,-7,8]
]
const ink = {d:'k', j:'d', p:'d', l:'p', w:'a', a:'p', c:'j', m:'p', v:'m', f:'s', s:'u'}
export function sprite(action, tick) {
 const run=action==='run', n=tick%(run?10:20), phase=n%5
 const yOff=run?[1,2,1,0,-1][phase]:+(n>=6 && n<=15)
 const xOff=run?2:0, y=11+yOff
 const g=Array.from({length:64},()=>Array(64).fill('.'))
 function point(x,y,t){ if(t!=='.')g[y][x]=t }
 function draw(x,y,rows,dim=false) {
   rows.forEach((row,i)=>[...row].forEach((v,j)=>point(x+j,y+i,dim? ink[v]??v:v)))
 }
 function stroke(x,y,X,Y,w,t){
   const len=Math.max(1,Math.abs(x-X),Math.abs(y-Y))
   for(let q=0;q<=len;q++){
     const a=Math.round(x+(X-x)*q/len),b=Math.round(y+(Y-y)*q/len)
     for(let i=0;i<w;i++)for(let j=0;j<w;j++){
       if(w>2&&(i===0||i===w-1)&&(j===0||j===w-1))continue
       point(a+i-(w>>1),b+j-(w>>1),t)
     }
   }
 }
 function leg(far) {
   const [x1,y1,x2,y2,style]=feet[(n+(far?5:0))%10],x0=far?33:31,y0=35+yOff
   const fill=far?'j':'p',edge=far?'d':'k',lit=far?'p':'l'
   stroke(x0,y0,x1,y1,6,edge)
   stroke(x1,y1,x2,y2,4,edge)
   const X=Math.round(x1+(x2-x1)*.6),Y=Math.round(y1+(y2-y1)*.6)
   stroke(x1,y1,X,Y,6,edge)
   stroke(x0,y0,x1,y1,4,fill)
   stroke(x1,y1,X,Y,4,fill)
   stroke(x0+1,y0+1,x1+1,y1-1,2,lit)
   stroke(x1+1,y1,X+1,Y,1,lit)
   stroke(X,Y,x2,y2,3,'d')
   draw(x2-(style==='lift'?3:2),y2,shoes[style],far)
 }
 function arm(far){
   const sx=(far?(run?33:35):(run?32:30))+xOff,sy=27+yOff
   let [dx,dy,u,v]=run?arms[(n+(far?5:0))%10]:far?[2,5,3,10]:[-3,5,-4,11]
   if(!run){v-=yOff; if(n>7&&n<14&&!far)u++}
   const ex=sx+dx,ey=sy+dy,wx=sx+u,wy=sy+v
   stroke(sx,sy,ex,ey,4,'k')
   stroke(ex,ey,wx,wy,4,'k')
   stroke(sx,sy,ex,ey,2,far?'d':'j')
   stroke(ex,ey,wx,wy,2,far?(run?'u':'s'):'m')
   stroke(ex,ey,Math.round(ex+.7*(wx-ex)),Math.round(ey+.7*(wy-ey)),1,far?(run?'s':'f'):'v')
   if(!far){
     draw(sx-2,sy-1,['.ppd','jmmd','jvcd','ddj.'])
     draw(ex-1,ey-1,['djd','dcd'])
     if(!run)draw(ex-2,ey+1,['.kvmd','kmmd','kmmk','kmdk'])
   }
   draw(wx-2,wy-1,far?['.dk.','dusf','.us.']:['.dk.','kmvk','.dmk'])
 }
 function scarf(){
   const root=31+xOff,top=y+14
   for(let tail=1;tail>=0;tail--){
     const length=(run?21:16)-tail*3
     let prev=top

     for(let q=0;q<length;q++){
       const t=q/length,go=n/(run?10:20)*Math.PI*2
       const wave=Math.sin(go-q*.37-tail*1.25)*Math.min(1,t*2.6)
       const target=top+Math.round((tail?(run?5:7):(run?-2:0))*t+wave*(tail?1.5:1.25))
       const mid=Math.max(prev-1,Math.min(prev+1,target))
       prev=mid
       const x=root-q, thick=q>=length-2?1:q>=length-4?2:3

       for(let j=0;j<thick;j++)point(x,mid+j,(j===2||tail&&j===1||tail&&q<4)?'a':'w')

     }
   }
 }
 scarf()
 if(run)arm(true)
 if(run){leg(true);leg(false)}
 else{
   draw(26,37,idleLegs)
   draw(25,49,shoes.back)
   draw(34,49,shoes.flat)
 }
 if(!run)arm(true)
 if(run){jacket.forEach((row,idx)=>draw(30-Math.floor(idx/4),25+yOff+idx,[row]))}else draw(28,25+yOff,jacket)
 arm(false)
 const hx=27+(run?4:0)
 draw(hx,y,face)
 if(!run&&n===16)draw(hx+7,y+11,['skks'])
 if(run||n<5||n>15)draw(hx-2,y+8,['.hbb','hbh.']);else draw(hx-1,y+9,['.hb','hh.'])
 draw(27+xOff,24+yOff,collar)
 if(!run)draw(30,24+yOff,['.bh','..h'])
 return g
}

