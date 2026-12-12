import fs from 'fs'; import zlib from 'zlib';
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const crcT=[...Array(256)].map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc=b=>{let c=0xffffffff;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return(c^0xffffffff)>>>0};
const chunk=(t,d)=>{const o=Buffer.alloc(12+d.length);o.writeUInt32BE(d.length,0);o.write(t,4,'ascii');d.copy(o,8);o.writeUInt32BE(crc(o.subarray(4,8+d.length)),8+d.length);return o};
export function readPng(f){const b=fs.readFileSync(f);let p=8,w,h,ct,id=[];while(p<b.length){const l=b.readUInt32BE(p),t=b.toString('ascii',p+4,p+8),d=b.subarray(p+8,p+8+l);if(t==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);ct=d[9]}if(t==='IDAT')id.push(d);p+=12+l}
 const n=ct===6?4:3,r=zlib.inflateSync(Buffer.concat(id)),o=Buffer.alloc(w*h*n),s=w*n;for(let y=0;y<h;y++){const f=r[y*(s+1)];for(let x=0;x<s;x++){const a=x>=n?o[y*s+x-n]:0,u=y?o[(y-1)*s+x]:0,c=x>=n&&y?o[(y-1)*s+x-n]:0;let v=r[y*(s+1)+1+x];if(f===1)v+=a;else if(f===2)v+=u;else if(f===3)v+=(a+u)>>1;else if(f===4){const q=a+u-c,A=Math.abs(q-a),B=Math.abs(q-u),C=Math.abs(q-c);v+=A<=B&&A<=C?a:B<=C?u:c}o[y*s+x]=v&255}}return{w,h,n,d:o}}
export class Cv{constructor(w,h,seed=7){this.w=w;this.h=h;this.d=Buffer.alloc(w*h*3);this.s=seed}
 rnd(){this.s=(this.s*1103515245+12345)&0x7fffffff;return this.s/0x7fffffff}
 px(x,y,c){x|=0;y|=0;if(x<0||y<0||x>=this.w||y>=this.h)return;const i=(y*this.w+x)*3;this.d[i]=c[0];this.d[i+1]=c[1];this.d[i+2]=c[2]}
 rect(c,x0,y0,x1,y1){const k=hex(c);for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)this.px(x,y,k)}
 disc(c,cx,cy,r,ri=0){const k=hex(c);for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const q=x*x+y*y;if(q<=r*r&&q>=ri*ri)this.px(cx+x,cy+y,k)}}
 line(c,x0,y0,x1,y1,t=1){const k=hex(c),n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;for(let i=0;i<=n;i++)for(let a=0;a<t;a++)this.px(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n)+a,k)}
 cable(c,x0,y0,x1,y1,sag,t=1){const k=hex(c),n=Math.abs(x1-x0)*2;for(let i=0;i<=n;i++){const u=i/n;for(let a=0;a<t;a++)this.px(Math.round(x0+(x1-x0)*u),Math.round(y0+(y1-y0)*u+sag*4*u*(1-u))+a,k)}}
 truss(c,x0,x1,y,h){this.rect(c,x0,y,x1,y+2);this.rect(c,x0,y+h-2,x1,y+h);let up=0;for(let x=x0;x<x1-h+1;x+=h){up?this.line(c,x,y+h,x+h,y,2):this.line(c,x,y,x+h,y+h,2);up^=1}}
 ladder(c,x,y0,y1){this.rect(c,x,y0-10,x+2,y1);this.rect(c,x+14,y0-10,x+16,y1);for(let y=y0-4;y<y1;y+=6)this.rect(c,x,y,x+16,y+1)}
 rail(c,x0,x1,y){this.rect(c,x0,y-22,x1,y-21);this.rect(c,x0,y-12,x1,y-11);for(let x=x0;x<=x1;x+=18)this.rect(c,x,y-22,x+1,y)}
 deck(top,front,x0,x1,y,t){this.rect(front,x0,y,x1,y+t);this.rect(top,x0,y,x1,y+2)}
 wins(cs,x0,y0,x1,y1,w,h,gx,gy,p){for(let y=y0;y+h<=y1;y+=h+gy)for(let x=x0;x+w<=x1;x+=w+gx)if(this.rnd()<p)this.rect(cs[(this.rnd()*cs.length)|0],x,y,x+w,y+h)}
 sign(c,bg,x0,y0,x1,y1){this.rect(c,x0,y0,x1,y1)}
 // background tower: stepped silhouette with roof structures and a shaded side, no windows
 tower(c,sh,x,w,y,h){const s=Math.max(4,w*.2|0);this.rect(c,x+s,y,x+w-((this.rnd()*s)|0),y+22);this.rect(c,x,y+22,x+w,h);this.rect(sh,x+w-((w*.28)|0),y+24,x+w,h);const m=x+s+((this.rnd()*(w-2*s-3))|0);this.rect(c,m,y-18-((this.rnd()*22)|0),m+2,y);this.rect(c,x+s+2,y-7,x+s+11,y);for(let k=y+52+((this.rnd()*26)|0);k<h-20;k+=58+((this.rnd()*34)|0))this.rnd()<.5?this.rect(sh,x-7,k,x+w*.5|0,k+4):this.rect(sh,x+w*.5|0,k,x+w+7,k+4)}
 hero(f,cx,feet,flip){const s=readPng(f);let last=0;for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)if(s.d[(y*s.w+x)*s.n+3])last=y;for(let y=0;y<=last;y++)for(let x=0;x<s.w;x++){const i=(y*s.w+(flip?s.w-1-x:x))*s.n;if(s.d[i+3])for(let a=0;a<2;a++)for(let b=0;b<2;b++)this.px(cx-s.w+2*x+a,feet-2*(last+1-y)+b,[s.d[i],s.d[i+1],s.d[i+2]])}}
 save(f,k){const W=this.w*k,H=this.h*k,r=Buffer.alloc((W*3+1)*H);for(let y=0;y<H;y++){const o=y*(W*3+1)+1,sy=((y/k)|0)*this.w;for(let x=0;x<W;x++){const i=(sy+((x/k)|0))*3;r[o+x*3]=this.d[i];r[o+x*3+1]=this.d[i+1];r[o+x*3+2]=this.d[i+2]}}const ih=Buffer.alloc(13);ih.writeUInt32BE(W,0);ih.writeUInt32BE(H,4);ih[8]=8;ih[9]=2;fs.writeFileSync(f,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(r,{level:6})),chunk('IEND',Buffer.alloc(0))]))}}
