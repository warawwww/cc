// Right-facing run. World origin (34,53); frame 0 is the near foot strike.
// Joints were marked in the 20 reference poses, then snapped to the actor's shorter legs.
// All dimensions in game pixels. Images from the clip never enter this renderer.
export const fps=24, count=20, anchor=[34,53]
export const paint={
  A:'393858',B:'222138',C:'98a8f9',D:'4b4a8a',E:'7281b4',F:'5d65b6',
  G:'d88c7e',H:'f6b798',I:'faebd2',J:'edbeaf',K:'738495',L:'bcccd5',M:'d4dce2',N:'94acc0'
}
// Native clusters from the approved drawing, with small profile changes at the nape.
const hair=[
 '........A.....',
 '.......AB.....',
 '......AAB...A.',
 '......AAB...B.',
 '.....AAB...AB.',
 '.....ABBCCAAB.',
 '...CCADCCCCCB.',
 '..CCCACCCCCCE.',
 '..CCCFCCCCCCC.',
 '..CCCCCCCCCCCC',
 '.CCCCCCCCCCCCC',
 'CCCCCCCCCCCFCC',
 '.CCCCCCFCCCFCC',
 '.CFCFCCGHHHFF.',
 '.EFCFCCHHHHFF.',
 '.FFFICCGGGFFF.',
 '.....IC.......'
]
const torso=[
 '.....GGG..',
 '...JJIIIII',
 '..JIIIIIII',
 '.JJJJIIIII',
 '.BBBBBAAA.',
 '.BAAAAAAA.',
 '.BAAAAAAA.',
 '.BBBBBBBB.',
 '.BGGHHHH..',
 '.BGHHHHH..',
 'BBBBBBBB..',
 'BBAAABAB..',
 'BAAAAAAB..'
]
// Knee, ankle, foot angle from strike through recovery to the next reach.
// The backward sweep on support frames advances 3px per frame.
const legs=[
 [39,43,42,50,'strike'],[39,44,39,50,'flat'],[38,45,36,50,'flat'],
 [37,45,33,50,'flat'],[35,44,30,50,'flat'],[33,43,27,49,'roll'],
 [31,42,24,48,'tip'],[30,41,22,46,'tip'],[29,40,21,43,'point'],
 [29,40,21,41,'point'],[30,41,22,40,'fold'],[31,42,23,40,'fold'],
 [33,43,25,41,'fold'],[36,43,28,43,'fold'],[38,42,30,44,'fold'],
 [40,41,34,45,'tip'],[41,40,38,46,'roll'],[41,39,41,47,'flat'],
 [41,39,43,48,'strike'],[40,40,44,49,'strike']
]
const shoes={
 flat:[-1,0,['AA...','JI...','JJJJJ']],
 strike:[-1,0,['AA...','JIIJJ','JJJJ.']],
 roll:[-1,0,['AA..','JIJ.','.JJ.','..JJ']],
 tip:[-1,0,['AA.','JI.','JJ.','.JJ','.JJ']],
 point:[-1,0,['JAA','JIA','JJ.','J..']],
 fold:[-2,-1,['JII','JJA','JJ.','J..']]
}
// Near shoulder at x35, one cycle of elbow and fist targets in moving torso space.
const arms=[
 [27,30,28,35],[28,31,29,36],[29,32,31,37],[31,33,34,37],[33,34,38,37],
 [35,35,41,36],[37,35,43,35],[38,35,45,34],[39,35,46,32],[40,35,46,31],
 [40,35,46,31],[39,35,46,32],[38,35,45,34],[37,35,43,35],[35,35,41,36],
 [33,34,38,37],[31,33,34,37],[29,32,31,37],[28,31,29,36],[27,30,28,35]
]
const mix=(a,b,t)=>a+(b-a)*t
const round=Math.round
export function stride(samples,frame){
 const n=((frame%count)+count)%count,mirror=(n+10)%count
 const grid=Array.from({length:64},()=>Array(64).fill('.'))
 const elevation=i=>samples[(i+count)%count].earY
 const y=round(((elevation(n)+elevation(mirror))*.5-36)/10)
 const dot=(x,y,c)=>{if(c!=='.')grid[y][x]=c}
 const mark=(x,y,shape)=>shape.forEach((row,i)=>[...row].forEach((v,j)=>dot(x+j,y+i,v)))
 function brush(x,y,X,Y,r,R,c){
   const dx=X-x,dy=Y-y,L=dx*dx+dy*dy
   const pad=Math.ceil(Math.max(r,R))
   for(let j=Math.min(y,Y)-pad;j<=Math.max(y,Y)+pad;j++){
    for(let i=Math.min(x,X)-pad;i<=Math.max(x,X)+pad;i++){
     const t=L?Math.max(0,Math.min(1,((i-x)*dx+(j-y)*dy)/L)):0
     if((i-x-t*dx)**2+(j-y-t*dy)**2<=mix(r,R,t)**2)dot(i,j,c)
    }
   }
 }
 function leg(k,near) {
   const [kx,ky,ax,ay,shoe]=legs[k],c=near?'A':'B'
   const hip=near?33:35,hipY=36+y
   const cx=round(mix(kx,ax,.62)),cy=round(mix(ky,ay,.62))
   brush(hip,hipY,kx,ky,2.65,2.8,c)
   brush(kx,ky,cx,cy,2.75,3.12,c)
   brush(cx,cy,ax,ay,2.65,1.05,c)
   const ux=round(mix(cx,ax,.62)),uy=round(mix(cy,ay,.62))
   brush(ux,uy,ax,ay,1.55,1,'B')
   const [dx,dy,art]=shoes[shoe]
   mark(ax+dx,ay+dy,art)
 }
 function arm(k,near){
   const [ex0,a,wx0,b]=arms[k],ex=ex0+(near?0:2),wx=wx0+(near?0:2),ey=a+y,wy=b+y,sx=near?(ex<32?34:35):38,sy=29+y
   brush(sx,sy,ex,ey,1.6,1.18,near?'N':'B')
   if(near){
    brush(sx,sy-1,round(mix(sx,ex,.62)),round(mix(sy,ey,.62))-1,1,0.8,'M')
    brush(ex,ey,wx,wy,1.45,1,'N')
    brush(ex,ey-1,wx,wy-1,0.72,.7,'M')
    brush(ex,ey,ex,ey,1,1,'K')
    mark(wx-1,wy-1,['LNN','LNN','LL.'])
   }else{
    brush(ex,ey,wx,wy,1.3,1.13,'G')
    mark(wx-1,wy-1,['GHH','HHH','GG.'])
   }
 }
 function stream(){
  // Two hems were measured along vertical transects. Smooth the observations
  // cyclically to reject single-frame overlaps with the far arm and the ground.
  for(let edge of [1,0]){
   const read=(i,q)=>samples[(i+20)%20].scarf[q][edge]
   const offsets=[0,1,2,3].map(q=>(read(n-1,q)+2*read(n,q)+read(n+1,q))/4)
   const tip=round((samples[(n+19)%20].scarfTip[0]+samples[n].scarfTip[0]+samples[(n+1)%20].scarfTip[0])/30)+(edge?1:4)
   const baseY=26+y
   const x0=Math.min(edge?10:12,tip)
   // Cubic curve through the measured heights. Never permit a 2px spike at the taper.
   const knots=[offsets[0]+(edge?2:1),offsets[0]+(edge?-1:-1),offsets[1]+(edge?0:-1),offsets[2]+(edge?0:-1),offsets[3]+(edge?0:-1),baseY+(edge?2:-1),baseY+edge]
   let last=round(knots[0])
   for(let x=x0;x<36;x++){
    const u=(x-x0)*6/(36-x0),k=Math.floor(u), t=u-k
    const a=knots[Math.max(0,k-1)],b=knots[k],c=knots[k+1],d=knots[Math.min(6,k+2)]
    const center=b+0.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
    const v=Math.max(last-1,Math.min(last+1,round(center)))
    const thickness=x===x0?1:x-x0<3?2:3
    const top=v-Math.floor(thickness/2)
    for(let yy=top;yy<top+thickness;yy++)dot(x,yy,edge?'J':'I')
    last=v
   }
  }
 }
 stream()
 arm(mirror,false)
 leg(mirror,false)
 leg(n,true)
 torso.forEach((row,i)=>mark(33-Math.floor((i+2)/4),25+y+i,[row]))
 arm(n,true)
 const hx=30,hy=11+y
 mark(hx,hy,hair)
 // A few locks follow the body's lift with a delay.
 mark(hx-2,hy+10+(elevation(n-2)>elevation(n)?1:0),['..CCC','.CCC.','CC...'])
 return grid
}

