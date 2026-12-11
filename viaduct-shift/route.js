export const stops=[224,352,480],spawn={x:412,y:352};
const landings=[
  [37,382,176,176],[382,429,176,224],[429,455,224,224],[502,627,224,224],[646,914,224,224],
  [14,455,352,352],[502,944,352,352],[79,455,480,480],[502,817,480,480],
  [817,857,480,456],[857,916,456,456],[130,208,254,254]
];
const ladders=[[103,352,480],[184,176,254],[873,224,310],[894,352,456],[683,224,274]];
const bodyHeight=24,bodyRadius=4;
// Side faces with walkable space in front of them. Freestanding props and the
// visible rear walls belong behind that space and must not block passage.
const jambs=[[39,84,178],[913,157,225],[14,276,354],[943,273,354],
  [79,418,482],[916,397,460]];
function stopAtSide(s,oldX,x,top,bottom){
  if(s.y<=top||s.y-bodyHeight>=bottom)return;
  if(oldX<=x-bodyRadius&&s.x>x-bodyRadius){s.x=x-bodyRadius;s.vx=0;}
  if(oldX>=x+bodyRadius&&s.x<x+bodyRadius){s.x=x+bodyRadius;s.vx=0;}
}
export const requests=[
  {x:412,y:352,text:'工坊取单',message:'技师：我的铜触点到了。去右上层的天线屋取件，我等你。'},
  {x:779,y:224,text:'领取铜触点',message:'取到了。带着铜触点乘升降机回车厢。'},
  {x:412,y:352,text:'交付零件',message:'触点装好了。工坊重新运转，辛苦了。'}
];
export function fresh(){return {...spawn,vx:0,vy:0,dir:1,t:0,stride:0,on:true,climb:false,stamina:1,coyote:.09,buffer:0,
  lift:352,floor:1,destination:1,riding:false,order:0,message:'',messageTime:0,falls:0};}
export function use(s){
  const landing=stops.findIndex(y=>Math.abs(y-s.y)<5);
  if(s.floor===s.destination && landing>=0 && landing!==s.floor && Math.abs(s.x-479)<42){s.destination=landing;s.message='升降机正在靠站。';s.messageTime=2;return;}
  const job=requests[s.order];
  if(!job || Math.abs(s.x-job.x)>22||Math.abs(s.y-job.y)>8)return;
  s.order++;s.message=job.message;s.messageTime=4.2;
}
export function callLift(s,dir){
  if(s.floor!==s.destination||Math.abs(s.x-479)>24||Math.abs(s.y-s.lift)>4)return;
  s.destination=Math.max(0,Math.min(2,s.floor+dir));
  if(s.destination!==s.floor){s.riding=true;s.on=true;s.climb=false;s.vx=s.vy=0;}
}
export function step(s,k,dt){
  s.t+=dt;s.messageTime=Math.max(0,s.messageTime-dt);
  if(s.floor!==s.destination){
    const target=stops[s.destination],dy=Math.sign(target-s.lift)*Math.min(Math.abs(target-s.lift),53*dt);
    s.lift+=dy;
    if(s.riding)s.y=s.lift;
    if(s.lift===target){s.floor=s.destination;s.riding=false;}
  }
  if(s.riding)return;
  const axis=+k.right-+k.left,vertical=+k.down-+k.up;
  const ladder=ladders.find(([x,top,bot])=>Math.abs(s.x-x)<8&&s.y>=top-.1&&s.y<=bot+.1&&(s.climb||(vertical<0&&s.y>top+.1)||(vertical>0&&s.y<bot-.1)));
  if(ladder&&s.climb&&!axis&&!vertical&&!k.jump){s.vx=s.vy=0;return;}
  if(ladder && (vertical||s.climb)&&!axis&&!k.jump){
    s.x=ladder[0];s.y=Math.max(ladder[1],Math.min(ladder[2],s.y+vertical*61*dt));
    s.climb=s.y>ladder[1]+.01&&s.y<ladder[2]-.01;s.on=!s.climb;s.vx=s.vy=0;s.stride+=Math.abs(vertical)*dt*53;return;
  }
  const wasClimbing=s.climb;s.climb=false;
  if(axis)s.dir=axis;
  const running=axis&&k.sprint&&s.stamina>.02;s.stamina=Math.min(1,Math.max(0,s.stamina+dt*(running?-.12:.14)));
  const goal=axis*(running?102:71),a=(s.on?630:365)*dt;
  const oldX=s.x;
  s.vx+=Math.max(-a,Math.min(a,goal-s.vx));s.x=Math.min(940,Math.max(18,s.x+s.vx*dt));
  for(const [x,top,bottom] of jambs)stopAtSide(s,oldX,x,top,bottom);
  for(const x of [627,646])stopAtSide(s,oldX,x,224,237);
  for(const y of stops){
    if(s.lift===y&&s.floor===s.destination)continue;
    stopAtSide(s,oldX,451,y-37,y+3);stopAtSide(s,oldX,507,y-37,y+3);
  }
  s.stride+=Math.abs(s.x-oldX);
  s.buffer=k.jump?.13:Math.max(0,s.buffer-dt);s.coyote=s.on||wasClimbing?.10:Math.max(0,s.coyote-dt);
  if(s.coyote>0&&s.buffer>0){s.vy=-166;s.on=false;s.coyote=s.buffer=0;}
  const before=s.y;s.vy=Math.min(305,s.vy+435*dt);s.y+=s.vy*dt;
  if(s.vy<0){
    for(const [left,right,top,end] of landings){
      if(s.x+bodyRadius<=left||s.x-bodyRadius>=right)continue;
      const t=Math.max(0,Math.min(1,(s.x-left)/(right-left)));
      const soffit=top+(end-top)*t+6;
      if(before-bodyHeight>=soffit&&s.y-bodyHeight<soffit){s.y=soffit+bodyHeight;s.vy=0;}
    }
  }
  const grounded=s.on;s.on=false;
  let floor=Infinity;
  if(s.vy>=0){
    for(const [x,ex,y,ey] of landings){
      if(s.x<x-1||s.x>ex+1)continue;
      const sy=y+(ey-y)*Math.max(0,Math.min(1,(s.x-x)/(ex-x)));
      const slack=grounded&&ey!==y?3:.08;
      if(before<=sy+slack&&s.y>=sy-slack)floor=Math.min(floor,sy);
    }
    if(s.x>=453&&s.x<=506&&before<=s.lift+.1&&s.y>=s.lift)floor=Math.min(floor,s.lift);
  }
  if(floor!==Infinity){s.y=floor;s.on=true;s.vy=0;}
  if(s.y>558){
    s.x=spawn.x;s.y=spawn.y;s.vx=s.vy=0;s.on=true;s.falls++;
    s.message='安全索把你拉回了工坊。';s.messageTime=2;
  }
}
export function operator(b,s){
  const footX=Math.round(s.x),footY=Math.round(s.y),dir=s.dir;
  const walk=s.on&&Math.abs(s.vx)>3;
  const stride=walk?Math.round(3*Math.sin(s.stride/4)):0;
  const bob=walk?Math.round(Math.abs(Math.sin(s.stride/6))):0;
  const px=u=>footX+dir*u,py=v=>footY+v+(v< -7?bob:0);
  const face=(coords,c)=>b.poly(coords.map(([u,v])=>[px(u),py(v)]),c);
  const plate=(u,v,w,h,c)=>b.rect(dir>0?px(u):px(u)-w,py(v),w,h,c);
  const limb=(u,v,x,y,width,c)=>b.line(px(u),py(v),px(x),py(y),width,c);
  b.style({z:.36,occ:0,emis:0});
  if(s.climb||!s.on){
    const reach=s.climb?Math.round(Math.sin(s.stride/5)*2):2;
    limb(-1,-9,-4,-7+reach,3,0x2c2825);limb(-4,-7+reach,-2,-3+reach,2,0x39332a);
    limb(2,-9,5,-6-reach,3,0x40382d);limb(5,-6-reach,3,-3-reach,2,0x363128);
    plate(-3,-3+reach,4,2,0x292824);plate(2,-3-reach,5,2,0x38332b);
  }else{
    limb(-1,-9,-3-stride,-2,3,0x2c2825);plate(-5-stride,-2,4,2,0x242421);
    limb(3,-9,3+stride,-2,3,0x39342a);plate(2+stride,-2,5,2,0x2a2924);
  }
  face([[-4,-14],[-1,-18],[3,-17],[5,-11],[4,-7],[-1,-6],[-4,-8]],0x40372b);
  face([[-5,-13],[-3,-17],[-1,-15],[-2,-9],[-5,-8]],0x6e6047);
  face([[1,-16],[4,-16],[6,-10],[4,-9],[1,-10]],0x4b4234);
  face([[-7,-16],[-4,-19],[-3,-15],[-5,-8],[-7,-8]],0x4f4231);
  plate(-7,-17,2,4,0xb37a41);b.style({emis:82});plate(-7,-17,2,2,0xf0bd69);plate(-8,-15,1,2,0xe6a358);b.style({emis:0});
  face([[-2,-20],[-1,-23],[2,-25],[5,-25],[7,-24],[8,-21],[8,-19],[6,-17],[1,-17]],0x312d28);
  face([[-1,-21],[0,-23],[3,-24],[6,-24],[6,-23],[2,-22]],0x5e5141);
  face([[3,-19],[4,-22],[7,-23],[7,-19],[5,-18]],0x61513d);
  b.style({emis:92});plate(5,-21,2,2,0xf5e792);b.style({emis:0});
  plate(-4,-16,2,2,0x8a744d);plate(-2,-13,2,1,0x746346);
  plate(-7,-12,2,2,0x997952);plate(-6,-9,2,2,0x6b614b);
  if(s.climb)limb(2,-16,4,-20+Math.round(Math.sin(s.stride/5)*2),2,0x62543e);
  else{limb(3,-15,5,-11,2,0x3e382d);limb(5,-11,8,-10,2,0x514735);}

}
export function elevator(b,s){
  const y=Math.round(s.lift);
  b.style({z:.445,emis:0});
  b.rect(458,y-51,44,48,0x302b26);
  b.rect(461,y-49,3,34,0x40382e);b.rect(496,y-49,3,39,0x39322a);
  b.rect(455,y-53,48,2,0x796349);b.rect(458,y-51,44,1,0x483b2d);
  b.poly([[458,y-57],[462,y-59],[470,y-59],[475,y-62],[485,y-62],[491,y-59],[498,y-58],[503,y-55],[503,y-53],[458,y-53]],0x67513b);
  b.rect(465,y-58,29,1,0x8d7450);b.rect(468,y-61,24,2,0x554a38);
  b.poly([[468,y-60],[473,y-66],[478,y-68],[483,y-68],[489,y-63],[492,y-60]],0x554a36);
  b.line(470,y-61,477,y-66,1,0xa18b5e);b.rect(477,y-67,5,2,0x79694b);
  b.rect(455,y-2,50,5,0x574c37);b.rect(455,y-2,50,1,0xaa8d62);
  for(let i=0;i<7;i++)b.line(456+i*7,y+1,459+i*7,y-1,2,0x2d2e28);
  for(const xx of [456,501]){b.rect(xx,y-56,3,54,0x60513c);b.rect(xx,y-56,1,54,0x887052);}
  // The cage closes across the rider in transit, and folds into the two
  // side pockets at a landing. Put its lattice in front of the rider.
  b.style({z:.315,emis:0});
  const travel=Math.min(1,...stops.map(stop=>Math.abs(s.lift-stop)/12));
  const panel=Math.round(5+17*travel);
  for(const x of [457,503-panel]){
    b.rect(x,y-20,panel,2,0x80674d);
    for(let u=0;u<panel;u+=5){
      const end=Math.min(panel,u+5);
      b.line(x+u,y-18,x+end,y-4,1,0x79624a);
      b.line(x+u,y-4,x+end,y-18,1,0x554839);
    }
    b.rect(x,y-4,panel,2,0x64503c);
  }
  b.rect(458,y-5,45,1,0x63553c);b.style({emis:0});
  for(const landing of stops){
    if(s.floor===s.destination&&landing===s.lift)continue;
    for(const x of [450,506]){
      b.rect(x,landing-37,3,36,0x473d31);b.rect(x,landing-37,1,35,0x8a7454);
      for(let j=0;j<3;j++)b.rect(x,landing-23+j*5,3,2,0xb28d52);
      b.style({emis:42});b.rect(x,landing-35,2,2,0xb66c42);b.style({emis:0});
    }
  }
}
