import {waveStrip} from '../../.agents/skills/pixelcore/assets/engine/anim/cloth.js'
import {createStrandBank,strandKick,strandStep} from '../../.agents/skills/pixelcore/assets/engine/anim/creature.js'
export const fps=30,count=16,anchor=[34,53]
export const paint={
  A:'393858',B:'222138',C:'98a8f9',D:'4b4a8a',E:'7281b4',F:'5d65b6',
  G:'d88c7e',H:'f6b798',I:'faebd2',J:'edbeaf',K:'738495',L:'bcccd5',M:'d4dce2',N:'94acc0'
}
const R=Math.round,{sin,cos,PI,hypot}=Math, T=PI*2
const cycle=n=>(n%16+16)%16
// Hip, collar and head have distinct low points, in game pixels.
const pelvis=[37,39,40,39,37,35,34,35]
const collar=[24,26,28,27,25,23,22,22]
const headY=[17,19,21,21,19,17,15,15]
const headX=[41,41,42,42,41,41,41,41]
const legPose=[ // knee and ankle, shoe
 [41,42,44,50,0],[41,44,39,50,1],[39,45,34,50,1],[36,45,29,49,2],
 [32,44,24,48,3],[29,42,21,45,4],[27,39,19,41,4],[28,38,19,38,5],
 [29,40,20,38,5],[32,42,23,40,5],[36,44,27,42,5],[41,43,34,45,4],
 [43,40,39,45,3],[44,37,40,45,2],[45,36,43,45,0],[44,38,47,48,0]]
const foot=[['AIJ...','JJJJJ.','JJJ...'],['AI....','JJJ...','JJJJJJ'],['AA..','JIJ.','.JJJ','..JJ'],['AA.','JI.','JJ.','.JJ','.JJ'],['JA.','JI.','JJ','JJ','.J'],['JIA','JJ.','JJ.','J..']]
const swing=[ // elbow, fist relative to collar height
 [28,3,23,9],[29,4,26,11],[30,6,31,13],[33,9,40,13],
 [39,10,46,10],[42,10,48,8],[43,9,48,5],[44,9,48,3],
 [44,8,47,2],[43,9,48,4],[42,10,48,7],[40,10,46,10],
 [38,10,44,13],[32,8,34,14],[30,6,28,13],[28,4,24,10]]
// Pendulums work in the local aft axis. Warm to a periodic state at 60 Hz.
function hairMotion(){
 const b=createStrandBank([5,8,11,4],{unit:1,zeta:.43,fHz:l=>7.7-.39*l,gravity:4400,maxAngle:1})
 const history=[]
 for(let i=-32*18;i<32;i++){
  const t=(i+32*18)%32, q=T*t/16
  if(t%16===0)strandKick(b,5,t)
  strandStep(b,1/60,-69*cos(q-.25),0)
  if(i>=0 && !(t%2)) history.push(Array.from(b.a))
 }
 return history
}
const h=hairMotion()
export function pose(index){
 const n=cycle(index),p=n%8
 return {n,p,Y:pelvis[p],X:headX[p],H:headY[p],C:collar[p],S:[38,39,39,39,38,38,38,38][p],locks:h[n]}
}
export function stride(index,layer='all'){
 const {n,p,Y,X,H,C,S,locks}=pose(index)
 const g=Array.from({length:64},()=>Array(64).fill('.'))
 const plot=(x,y,c)=>{if(c!=='.'){if(x<0||x>63||y<0||y>63)throw Error('clip '+[n,x,y]);g[y][x]=c}}
 const stamp=(x,y,m)=>m.forEach((r,i)=>[...r].forEach((v,j)=>plot(x+j,y+i,v)))
 // Pixel-center scan conversion. No antialiasing or outline pass.
 function poly(c,...a){
  const ys=a.filter((_,i)=>i%2),lo=Math.floor(Math.min(...ys)),hi=Math.ceil(Math.max(...ys))
  for(let j=lo;j<hi;j++){
   const y=j+.5,edges=[]
   for(let i=0,k=a.length-2;i<a.length;k=i,i+=2){
    if((a[i+1]>y)!=(a[k+1]>y))edges.push(a[i]+(a[k]-a[i])*(y-a[i+1])/(a[k+1]-a[i+1]))
   }
   edges.sort((a,b)=>a-b)
   for(let i=0;i<edges.length;i+=2)for(let x=Math.ceil(edges[i]-.5);x<edges[i+1]-.5;x++)plot(x,j,c)
  }
 }
 function stroke(c,x,y,u,v,r,s=r){
  const dx=u-x,dy=v-y,L=dx*dx+dy*dy,pad=Math.max(r,s)
  for(let j=Math.ceil(Math.min(y,v)-pad);j<=Math.max(y,v)+pad;j++)for(let i=Math.ceil(Math.min(x,u)-pad);i<=Math.max(x,u)+pad;i++){
   const t=L?Math.max(0,Math.min(1,((i-x)*dx+(j-y)*dy)/L)):0
   if((i-x-dx*t)**2+(j-y-dy*t)**2<=(r+(s-r)*t)**2)plot(i,j,c)
  }
 }
 function leg(i,near){
  const [k,l,a,b,f]=legPose[i],c=near?'A':'B',x=34
  const u=k*.41+a*.59,v=l*.41+b*.59
  stroke(c,x,Y,k,l,3,2.85)
  stroke(c,k,l,u,v,2.9,3.25)
  stroke(c,u,v,a,b,3.25,1.25)
  if(near){
   // The tucked cloth turns with the knee. A dark fold closes as the leg extends.
   poly('B',x-2,Y+1,x-3,Y+3,k-1,l+1,x,Y+1)
   stroke('B',u*.52+a*.48,v*.52+b*.48,a,b,1.8,1.4)
  }
  stamp(a-1,b-(f===5?1:0),foot[f])
 }
 function arm(i,near){
  let [ex,ey,wx,wy]=swing[i]
  ex+=near?0:2;wx+=near?0:2;ey+=C;wy+=C
  if(!near && (i===3||i===12)) {ey-=1;wy-=2;ex+=1;wx+=1}
  if(!near && i===4) {wx-=1;wy-=3}
  if(!near && i===11) {wy-=3}
  const sx=S+(near?-1:1)+(ex>=39?1:-1),sy=C+3
  stroke('B',sx,sy,ex,ey,2.5,1.3)
  if(near){
   stroke('N',sx,sy,ex,ey,2,1.25)
   stroke('M',sx,sy-1,ex*.57+sx*.43,ey*.57+sy*.43-1,1,.83)
   stroke('N',ex,ey,wx,wy,1.75,1.28)
   stroke('M',ex,ey-.8,wx,wy-.8,1,.72)
   stroke('K',ex,ey,ex,ey,1.15)
   stamp(wx-1,wy-1,['MLL','LLN','NN.'])
  }else{
   stroke('G',ex,ey,wx,wy,1.37,1.15)
   stamp(wx-1,wy-1,['GHH','HHH','GG.'])
  }
 }
 function body(){
  // Work from a common waist landmark so that the belt never crowds the jacket.
  const belt=Y-1, hem=belt-4
  poly('B',31,belt,39,belt,39,Y+2,35,Y+3,30,Y+2)
  poly('A',31,Y+1,37,Y+1,37,Y+3,31,Y+3)
  const twist=(n>=5 && n<=9)?1:0
  poly('G',32,belt,33,hem,40,hem,39,belt)
  poly('H',34+twist,belt,35,hem,40,hem,39,belt)
  poly('B',S-4,C,S+4,C,S+4,C+5,40,hem,32,hem,33,hem-3)
  poly('A',S-3,C+1,S+4,C+1,S+3,C+5,40,hem-1,33,hem-1)
 }
 function mane(){
  const [a,b,d,e]=h[cycle(n-2)].map(v=>-1.26*v)
  const patch=(c,...v)=>poly(c,...v.map((z,i)=>z+(i%2?H:X)))
  // The face follows the line of sight. The hair fans out behind it.
  stamp(X-3,H+1,['GGGGHHHH','GGHHHHHH','GHHHHHH.','GHHHHH..','GGGG....'])
  const drag=[1,0,-1,0,2,3,3,2][p]
  const tip=-6-drag
  patch('B',-5,0,-6,-4,tip,-11-a*2,tip+2,-10-a*2,-2,-4,-1,-1)
  patch('A',-6,-3,tip,-11-a*2,tip+1,-10-a*2,-4,-4)
  patch('B',0,-3,1-drag*.95,-10-e,3,-7,4,-2)
  patch('A',1,-4,1-drag*.95,-10-e,2,-6,3,-4)
  // Negative space between the three sections of the bob opens on impact.
  patch('F',-3,-4,-8,-2,-11,2+d*5,-7,1+d*3,-10,4+d*6,-5,5+d*3,-2,3)
  patch('C',2,-4,-4,-5,-9,-3+b*4,-13,-4+b*6,-10,-1+b*5,-5,1,0,1)
  patch('C',-3,-3,-8,-2,-11,-.5+d*4,-14,-.5+d*5,-13,1+d*5,-10,2+d*5,-6,2+d*3,-3,2)
  patch('C',-1,-1,-7,1,-8,3+b*3,-11,4+b*5,-7,5+b*4,-2,3)
  // Rounded crown, side fringe, clear face, and two distinct bangs.
  patch('C',-7,0,-5,-4,-2,-6,2,-6,5,-4,7,1,3,1,0,2,-5,1)
  patch('F',-5,2,-1,2,-3-b*3,5+a*3,-6-b*3,5+a*2,-4,3)
  patch('C',-6,-2,1,-2,-1,3,-5-b*3,6+a*3,-4,2)
  patch('C',0,-3,4,-1,2-a*2,2+a,1,2)
  patch('F',4,0,6,0,5-e,4+e,4,3)
  patch('C',3,-3,6,-1,7,2+e*2,5,1,4,1)
  // Keep only connected folds in the blue shadow of the fringe.
  for(let j=H-2;j<=H+6;j++)for(let i=X-11;i<X+4;i++){
   if(g[j][i]==='F'&&![g[j-1][i],g[j+1][i],g[j][i-1],g[j][i+1]].includes('F'))g[j][i]='C'
  }
 }
 function tail(back){
  // Delayed neck position plus a travelling curvature wave. Normalize each
  // link to preserve fabric length. Width changes when a fold turns edge on.
  const N=42,xs=[],ys=[],len=back?27:35
  const phase=n/8-.02+.056*sin(T*n/16)
  const freq=back?.995:.74
  waveStrip(xs,ys,N,0,0,-1,0,len,back?4.8:7.5,freq,phase)
  let x=S,y=C+(back?1:0),ox=x,oy=y,old=2
  function path(t,j){
    const phi=T*(phase-freq*t)
    return ys[j]+3.1*(1-t)*sin(phi) + t*(back?.76:1.55)*sin(2*phi+.6)
       + t*(back?1.4:-5)+(back?1.8:1.3)*sin(T*(n/16-.7*t))*t
  }
  for(let j=1;j<N;j++){
   const t=j/(N-1),u=T*(phase-freq*t),step=len/(N-1)
   const dy=(path(t,j)-path((j-1)/(N-1),j-1))/step
   const dx=step/hypot(1,dy)
   x-=dx;y+=dy*dx
   const roll=sin(u*.5+1.2),w=(back?1.66:2.2)*(.46+.54*roll*roll)*Math.min(1,(1-t)*5)+.18
   const col=back?'J':(roll*roll<.08&&t<.72?'J':'I')
   stroke(col,ox,oy,x,y,old,Math.max(.72,w))
   ox=x;oy=y;old=Math.max(.72,w)
  }
 }
 if(layer==='all'||layer==='cloth'){tail(true);tail(false)}
 if(layer==='all'){
  arm((n+8)%16,false);leg((n+8)%16,false);leg(n,true);body();arm(n,true)
  poly('J',S-6,C-2,S+5,C-2,S+3,C+3,S-2,C+2)
  poly('I',S-5,C-2,S+5,C-2,S+4,C+1,S+2,C+2,S-3,C+1)
 }
 if(layer==='all'||layer==='hair')mane()
 // Close pinholes where the separately drawn pieces meet. Preserve real gaps.
 if(layer==='all'){
  const seen=new Set()
  for(let y=5;y<53;y++)for(let x=1;x<63;x++){
   const seed=64*y+x
   if(seen.has(seed)||g[y][x]!=='.')continue
   const space=new Set([seed]),votes=new Map()
   for(const z of space){
    seen.add(z)
    for(const q of [z-64,z+64,z-1,z+1]){
     const color=g[q>>6]?.[q&63]
     if(color==='.')space.add(q)
     else if(color)votes.set(color,(votes.get(color)||0)+1)
    }
   }
   if(space.size>3)continue
   const fill=[...votes].sort((a,b)=>b[1]-a[1])[0][0]
   for(const z of space)plot(z&63,z>>6,fill)
  }
 }
 return g
}


