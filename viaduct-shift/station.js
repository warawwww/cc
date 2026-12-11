import {Plate,W,H,mix} from './craft.js';
import {atmosphere,cityMist,railway,outerBlocks,train} from './distance.js';
import {abutments,lowerBlocks,shelter} from './underworks.js';
import {bakeOcclusion,bakeCast} from './engine/paint/rimbake.js';
import {leftTenements,eastDistrict} from './fabric.js';
import {pigments} from './pigments.js';
import {applyFinishes} from './finishes.js';
import {workshop,mechanic,contactBox} from './workshop.js';
import {walkways,shaft,enclosure,hangingFabric,frontIron} from './structure.js';
import {fresh,requests,stops,use,callLift,step,operator,elevator} from './route.js';
import {createApp,mergeEnv} from './engine/app/app.js';
import {setFrame} from './engine/core/scale.js';
import {keyLight} from './engine/gfx/lightenv.js';
import {registerPalette} from './engine/gfx/palette.js';
import {hexToLinear} from './engine/core/math.js';

const viewW=640,viewH=360;
const midX=(W-viewW)/2,midY=(H-viewH)/2;
const railParallax=.64;
setFrame(viewW,viewH);
// Reserve a few extra colours for the lamps when the workshop reopens.
registerPalette('station',[...pigments,0xf1bd77,0xffda8e,0xf2d379,0xebdf83,0xd1a76c,0x89b493,0xb9ce90,0xadc48c,0x575d50]);
const env=mergeEnv(keyLight({azimuth:38,elevation:31,behind:true,face:.49,length:56,caster:34}),{
  dark:.63,darkFar:.045,palette:'station',sky:{top:hexToLinear(0xd1ae78),bottom:hexToLinear(0xb09972)},
  ambient:{near:[.26,.245,.213],far:[.58,.54,.44],form:.46},
  sun:{color:[1,.84,.61],intensity:.8,farShadow:.39,farShadowAir:.7,cast:{floor:.24,floorFar:.6}},
  gi:{intensity:.68,sky:[.105,.084,.061],skyBelow:.12,far:.19},
  fog:{density:.30,start:.60,near:hexToLinear(0x8b7558),far:hexToLinear(0xd4b583),form:.45},
  shafts:{mode:'parallel',dir:[-.30,.95],color:[1,.78,.48],intensity:.09,levels:3,streak:{contrast:.11},source:{x:.72,y:.02,radius:.21,radiusY:.7,power:2}},
  rim:{plane:true,minThick:9,width:1,color:[.9,.75,.47],gain:.43,fg:false},
  bloom:{threshold:1,intensity:.72,halo:0,radius:8,glow:{gain:.72,radius:6}},
  lights:{dither:.01,wobble:.08},grade:{contrast:1.004,saturation:.98,shoulder:.86,dither:.008,ditherFar:0},
  actorLight:[.14,.13,.10],emissiveGain:.68,litClamp:.8
});
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const seedState=fresh(),cam={x:0,y:0,oldX:0,oldY:0,
  interp(alpha,out){
    const f=app?.loop.paused?1:alpha;
    out.x=Math.round(this.oldX+(this.x-this.oldX)*f);
    out.y=Math.round(this.oldY+(this.y-this.oldY)*f);
  }
},keys={left:false,right:false,up:false,down:false,jump:false,sprint:false};
let state=seedState,modal=false,app;
const previous={...state},drawn={...state};
function frameCamera(reset,dt=0){
  cam.oldX=cam.x;cam.oldY=cam.y;
  const tx=clamp(state.x-viewW*.5,0,W-viewW);
  const ty=clamp(state.y-viewH*.65,0,H-viewH);
  if(reset){
    cam.oldX=cam.x=tx;cam.oldY=cam.y=ty;
    Object.assign(previous,state);
    return;
  }
  cam.x+=(tx-cam.x)*(1-Math.exp(-8*dt));
  // Leave headroom for a jump. Reframe as soon as the feet find a new floor.
  if(state.on||state.climb||state.riding||Math.abs(ty-cam.y)>48)
    cam.y+=(ty-cam.y)*(1-Math.exp(-6*dt));
}
frameCamera(true);
const byId=id=>document.getElementById(id),held=new Set();
const bindings={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'jump',ShiftLeft:'sprint',ShiftRight:'sprint',KeyE:'use'};
function clear(){held.clear();for(const k of Object.keys(keys))keys[k]=false;}
function key(code,down){
 const action=bindings[code];if(!action||modal)return;
 if(!down){held.delete(code);if(action!=='jump'&&action!=='use')keys[action]=[...held].some(c=>bindings[c]===action);return;}
 if(held.has(code))return;held.add(code);
 if(action==='use')use(state);
 else {keys[action]=true;if(action==='up'||action==='down')callLift(state,action==='up'?-1:1);}
}
function dialog(open){
 modal=open;clear();byId('help').hidden=!open;
 if(open)byId('resume').focus();else byId('view').focus();
}
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(['Escape','F1','KeyH'].includes(e.code)){e.preventDefault();if(!e.repeat)dialog(!modal);return;}
 if(!bindings[e.code]||modal)return;e.preventDefault();if(!e.repeat)key(e.code,true);
});
window.addEventListener('keyup',e=>key(e.code,false));
window.addEventListener('blur',clear);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
byId('manual').onclick=()=>dialog(true);byId('resume').onclick=()=>dialog(false);
byId('restart').onclick=()=>{state=fresh();frameCamera(true);dialog(false);};
for(const el of document.querySelectorAll('[data-code]')){
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);key(el.dataset.code,true);};
 el.onlostpointercapture=()=>key(el.dataset.code,false);
}
function bake(){
 const groups=[
 ['sky',1,.05,[atmosphere]],['haze',.92,.23,[cityMist]],['viaduct',.80,railParallax,[railway]],
 ['inner-city',.68,.72,[outerBlocks,lowerBlocks]],['houses',.55,1,[abutments,leftTenements,eastDistrict]],
 ['lift-well',.49,1,[shaft]],['work-deck',.42,1,[walkways,workshop]],['enclosure',.23,1,[enclosure]],['near-rail',.32,1,[frontIron]]
 ];
 const plates=groups.map(([name,z,parallax,painters])=>{
   const plate=new Plate(name,z,parallax);for(const paint of painters)paint(plate);
   applyFinishes(plate);
   return plate;
 });
 // Store contact and cast on the receiving material. Jambs and deck lips share the key direction.
 for(const [receiver,caster,reach] of [[4,6,33],[4,7,39],[5,7,19]]){
   bakeCast(plates[receiver].p,{from:plates[caster].p,dir:env.sun.dir,length:reach,perByte:.85,
     soft:2,levels:4,to:'ao',strength:.94});
   if(receiver<=4)bakeCast(plates[receiver].p,{from:plates[caster].p,dir:env.sun.dir,length:reach+8,
     perByte:1.15,soft:3,levels:4,to:'shade',strength:.66});
 }
 return plates.map(plate=>{
   const z=plate.z;
   if(z<=.68)bakeOcclusion(plate.p,{reach:3,thin:2,gap:3,contact:.85,crevice:.65});
   const l=plate.done();
   // Register depth planes at the centre of the station. All walkable
   // architecture shares world coordinates with the collider and the actor.
   return {...l,x:Math.round((plate.parallax-1)*midX),y:Math.round((plate.parallax-1)*midY)};
 });
}
const amber=hexToLinear(0xffc579),lockerLight=hexToLinear(0xffdaa0);
function lamp(r,name,x,y,radius,intensity,soft=true,color=amber){r.addLight({name,x,y,radius,color,intensity,kind:'point',soft});}
function setText(el,value){if(el.textContent!==value)el.textContent=value;}
function updateNotice(){
 const note=byId('notice'),task=requests[state.order];
 const liftNear=Math.abs(state.x-479)<22 && Math.abs(state.y-state.lift)<5;
 let text;
 if(state.messageTime>0)text=state.message;
 else if(liftNear)text=state.riding?'升降中':state.floor===0?'↓ 下降':state.floor===2?'↑ 上升':'↑ 上升　↓ 下降';
 else if(Math.abs(state.x-479)<42&&stops.some(y=>Math.abs(state.y-y)<4)&&Math.abs(state.y-state.lift)>4)text='E　呼叫升降机';
 else if(task&&Math.abs(state.x-task.x)<22&&Math.abs(state.y-task.y)<9)text='E　'+task.text;
 else text='';
 setText(note,text);
 const hideNotice=!text||modal;
 if(note.hidden!==hideNotice)note.hidden=hideNotice;
 setText(byId('job'),['到车厢门口向技师取单。','乘升降机前往上层，跨过断桥，到天线屋领取铜触点。','回到车厢门口，把零件交给技师。','工坊已经复工。你可以继续探索车站。'][state.order]);
}
function scene(api){
 const layers=bake();return {
  camera:cam,
  enter(){api.renderer.setEnvironment(env);shelter(api.renderer);api.renderer.preloadPalette('station');api.setLayers(layers);},
  update(dt){
    Object.assign(previous,state);
    if(!modal){step(state,keys,dt);keys.jump=false;frameCamera(state.falls!==previous.falls,dt);}
    else {cam.oldX=cam.x;cam.oldY=cam.y;}
    updateNotice();
  },
  time(t){
    state=fresh();
    for(let i=0;i<Math.round(t*60);i++)step(state,{left:false,right:false,up:false,down:false},1/60);
    frameCamera(true);
  },
  render(r,alpha){
    const f=app?.loop.paused?1:alpha;
    Object.assign(drawn,state);
    for(const key of ['x','y','lift','stride','t'])drawn[key]=previous[key]+(state[key]-previous[key])*f;
    const offsetX=r.camera.x-Math.floor(r.camera.x*railParallax)+Math.round((railParallax-1)*midX);
    const offsetY=r.camera.y-Math.floor(r.camera.y*railParallax)+Math.round((railParallax-1)*midY);
    train(r.batch,drawn.t,offsetX,offsetY);hangingFabric(r.batch,drawn.t);
    elevator(r.batch,drawn);mechanic(r.batch,drawn.t);contactBox(r.batch,drawn);operator(r.batch,drawn);
    lamp(r,'bench-light',251,301,35,.54);lamp(r,'shop sign',376,264,18,.36);
    lamp(r,'parts locker strip',546,306,25,.44,true,lockerLight);
    lamp(r,'maintenance stair',432,215,22,.26);lamp(r,'lower service door',132,432,29,.36);
    lamp(r,'west marker',26,295,22,.22);lamp(r,'east marker',935,295,22,.22);
    lamp(r,'inspection lamp',drawn.x-drawn.dir*6,drawn.y-16,12,.18);
    if(state.order===3)lamp(r,'repaired press',236,318,29,.58);
  },
  drawUi(ui){drawHud(ui,state);},
  inspect(){return {x:state.x,y:state.y,order:state.order,lift:state.lift,stop:state.floor,riding:state.riding,paused:modal,falls:state.falls,stamina:state.stamina,sceneTime:state.t};},
  boxes(){return [{name:'courier',role:'hero',x:state.x-7,y:state.y-24,w:15,h:24}];}
 };
}
function drawHud(ui,s){
 // Diegetic wrist readout follows the reference's small, top-left footprint.
 const rect=(x,y,w,h,c,a=.94)=>ui.rect(x,y,w,h,c,a);
 function bezel(x,y,w,h,tint,edge){
   rect(x+2,y,w-4,h,tint);rect(x,y+2,w,h-4,tint);
   rect(x+2,y,w-4,1,edge);rect(x,y+2,1,h-4,edge);
   rect(x+2,y+h-2,w-4,2,0x352529);rect(x+w-2,y+2,2,h-4,0x352529);
 }
 bezel(23,19,31,31,0x513034,0x805957);
 rect(26,22,24,23,0x4c292e);
 // Wrist coupler: crown over an open socket, with four copper contacts below it.
 rect(37,23,2,3,0x9b5650);rect(35,26,6,3,0x97504c);rect(34,29,8,3,0x97504c);
 for(const x of [31,43]){rect(x,26,1,7,0x834449);rect(x+1,33,1,2,0x834449);}
 rect(32,34,12,2,0x854448);rect(35,36,6,1,0x61363b);
 for(let i=0;i<4;i++)rect(32+i*3,36,2,i===0||i===3?3:5,0x824246);
 rect(36,42,5,1,0x763c41);
 bezel(59,20,109,15,0x2d1c21,0x4c3335);rect(60,22,14,11,0x42292b);
 rect(62,23,3,2,0xb55952);rect(67,23,3,2,0xb55952);
 rect(62,25,8,2,0xb55952);rect(63,27,6,2,0xb55952);rect(65,29,2,2,0xb55952);
 for(let i=0;i<4;i++)rect(77+i*10.5,23,9,9,i<Math.max(1,4-s.falls)?0xac504a:0x523538);
 bezel(59,38,67,12,0x35292c,0x513939);rect(60,40,14,8,0x40282a);
 rect(67,40,2,3,0xb77b71);rect(65,43,6,2,0xb77b71);rect(67,45,1,3,0xb77b71);
 rect(76,40,47,7,0x273638);rect(77,41,Math.round(45*s.stamina),5,0x457077);
 rect(77,43,Math.round(45*s.stamina),1,0x588487);
 bezel(24,55,20,20,0x3c292d,0x5d4245);
 const c=s.order===2?0xd1a76c:0x80615f;
 for(let i=0;i<8;i++){rect(28+i,67-i,3,3,c);if(i>1&&i<6)rect(29+i,68-i,2,2,c);}
 rect(35,59,5,3,c);rect(36,59,1,2,0x685052);rect(27,69,2,2,c);
}
app=await createApp({canvas:byId('view'),width:viewW,height:viewH,seed:5971,scenes:{station:scene},initial:'station',uiUnit:1,
  input:{preset:'platformer'},audio:{manifest:{},storageKey:'viaduct.audio'},rendererOptions:{autoResize:false}});
app.start();byId('loading').hidden=true;byId('view').focus();
