// Manually plotted standing pose. Origin is the upper left. The ground line is at y=53.
// Run with Node from any directory. Only the art grid below is rendered.
import { encodePNG, decodePNG } from '../.agents/skills/pixelcore/scripts/lib/png.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const here = path => new URL(path, import.meta.url)
const rgb = hex => [...Buffer.from(hex,'hex'),255]
export const palette = {
  k: '151424',
  d: '343249',
  p: '585678',
  b: '5a61a5',
  i: 'a7afff',
  w: 'e4f4ff',
  m: 'a3a6bd',
  s: 'f5b99e',
  c: '4befed',
}
const colors = Object.fromEntries(Object.entries(palette).map(([key,hex])=>[key,rgb(hex)]))
export const grid = [
  '...........................k.......k...',
  '..........................mk......mk...',
  '.........................imk.....bmk...',
  '........................ickk....bmkk...',
  '.......................ibkkbiiiibbb....',
  '......................iiiiiiiiiiiiii...',
  '.....................iiiiiiiiiiiiiiii..',
  '....................iiiiiiiiiiiiiii.i..',
  '...................i.iiiiiiiiiiiibi..i.',
  '....................iibiibiiiiibbbi..i.',
  '...................iiibiibiiibbbsss....',
  '..................i.bbbibiibbbbssss....',
  '......mmmm.........bb.bbbiibbbbsss.....',
  '....mmwwwwwm......b..bb.bbiibb.ss......',
  '..mmwwwwwwwwwmm......mmcbbibccccc......',
  '.mwwmmm..mmwwwwmmmwwwwcccbbccccccc.....',
  '.wm.........mwwwwwwwmddcccccccccc......',
  'm.............mmmmmmmmmddkcccckkkk.....',
  '...........mmmmmmmm.mdddddkdkkkkkdk....',
  '.........mmmmmmmm..dkkkmmdkdkkkkkddk...',
  '.......mmmmmm.....dkkkcckkkkkkkkkkkk...',
  '......mmmmm.......kkddkkkkkkkkkkk.ss...',
  '.....mmm.........kddkk...kkkssss..ss...',
  '....mmm..........kkkk....kksssss..ss...',
  '...mm...........mwwmk...kkkkkkkkm.kkk..',
  '...m............mwwk...dddddkkkkkd.kkk.',
  '..m............mmmkk..dddkkkkkdddddkkdk',
  '...............kkdk..dkkkpppdkdddpp.kk.',
  '...............kcck..kkpppppdkdddppd...',
  '..............kkkdk.ddpppppdk.dddppd...',
  '...............kkk.ddpppppdk..dddppd...',
  '...................dpppdddk...dddddk...',
  '..................dddddddk.....ddddk...',
  '..................ddddddk......ddddk...',
  '...................kkkkk........kkk....',
  '...................kkkk.........kkk....',
  '..................kddkk.........kdk....',
  '..................kddk..........kdk....',
  '.................kkdkk.........kkdkk...',
  '.................kkkkkk........kkkkkkk.',
  '.................mkkkkmm.......mkkkkkmm',
  '.................mmmmmmm.......mmmmwwww',
]
assert.equal(grid.length,42)
assert(grid.every(line=>line.length===39))
const asset = {width:64, height:64, data:Buffer.alloc(64*64*4)}
const pixels = new Set()
for (const [y,line] of grid.entries()) {
  for (const [x,key] of [...line].entries()) {
    if(key==='.') continue
    assert(colors[key],key)
    const i=(y+11)*64+x+6
    pixels.add(i)
    asset.data.set(colors[key],4*i)
  }
}
const connected = new Set([pixels.values().next().value])
for(const i of connected)for(const offset of [1,-1,63,-63,64,-64,65,-65]){
  if(pixels.has(i+offset))connected.add(i+offset)
}
assert.equal(connected.size,pixels.size,'Detached pixel')
writeFileSync(here('stand.png'),encodePNG(asset))

// The previous frame is only used to build a separate proof, never in the new sprite.
function proof(file, panels, scale) {
  const width=panels.length*52*scale,height=52*scale
  const data=Buffer.alloc(width*height*4)
  for(const [index,[sprite,background]] of panels.entries()){
    const base=rgb(background)
    for(let row=0;row<height;row++)for(let col=0;col<52*scale;col++){
      const x=1+Math.floor(col/scale),y=6+Math.floor(row/scale)
      const pos=4*(sprite.width*y+x)
      const src=sprite.data[pos+3]?sprite.data.subarray(pos,pos+4):base
      data.set(src,4*(row*width+col+index*52*scale))
    }
  }
  writeFileSync(here(file),encodePNG({width,height,data}))
}
proof('stand-zoom.png',[[asset,'393344']],10)
proof('stand-proof.png',[[asset,'25222e'],[asset,'817a85'],[asset,'dedddc']],5)
const previous=decodePNG(readFileSync(here('idle.png')))
proof('stand-compare.png',[[previous,'454052'],[asset,'454052']],7)
console.log(pixels.size+' pixels, '+new Set(grid.join('').replaceAll('.','')).size+' colors')

