// Unlit material adjustments for the measured structures, before native lighting.
// In each row the bounds are x/y/right/bottom, followed by reflectance gain and RGB offsets.
const finishes = [
  ['haze',[0,0,960,540],0.995,[-8,-10,-11]], // Northern skyline
  ['viaduct',[0,96,960,540],0.970,[12,11,7]], // Concrete viaduct
  ['inner-city',[196,40,286,281],0.820,[20,15,10]], // West housing tower
  ['inner-city',[803,43,934,345],0.820,[20,15,13]], // East high-rise
  ['inner-city',[549,229,758,540],0.870,[20,16,11]], // Canal light well
  ['houses',[38,48,243,179],0.895,[20,20,15]], // West concourse
  ['houses',[734,111,844,225],0.820,[10,9,11]], // Antenna cabin
  ['houses',[510,144,575,226],0.820,[-6,0,3]], // Service lean-to
  ['houses',[510,230,599,354],0.820,[-14,-9,-5]], // Parts kiosk
  ['houses',[730,230,919,355],0.820,[16,13,12]], // Mezzanine tenement
  ['houses',[746,372,918,482],0.995,[10,6,4]], // East switch room
  ['lift-well',[446,138,513,540],0.820,[8,8,9]], // Hoist cables and frame
  ['work-deck',[155,267,430,298],0.820,[18,17,18]], // Roof sheet metal
  ['work-deck',[214,333,296,353],0.820,[-3,-1,4]], // Enamel below serving hatch
  ['work-deck',[165,355,427,371],0.820,[5,5,6]], // Bogie steel
  ['work-deck',[507,221,920,251],0.820,[10,7,7]], // Ballast along east landing
  ['work-deck',[507,356,918,418],0.895,[-6,-3,-1]], // Central undercroft
];

// Reflectance corrections at the dark, body and highlight values of each painted surface.
const reflectance = [
  ['haze',[194,375,449,540],[[114,3,2,1],[127,-6,-5,-4],[133,-24,-24,-24]]], // Skyline below the western carriage
  ['viaduct',[0,128,960,409],[[119,9,8,10],[127,1,3,9],[130,-4,-3,5]]], // Station piers
  ['inner-city',[677,258,757,540],[[102,-5,-3,2],[104,0,2,1],[115,-13,-11,-8]]], // Oblique canal apartment
  ['houses',[15,179,233,279],[[44,5,5,5],[65,3,2,3],[80,-9,-5,-2]]], // Under-platform masonry
  ['sky',[0,0,960,540],[[175,-14,-12,-8],[179,0,-1,0],[182,-5,-2,3]]], // Overcast sky
  ['viaduct',[0,96,960,540],[[121,5,7,9],[127,0,2,8],[136,-5,-4,4]]], // Concrete viaduct
  ['inner-city',[196,40,286,281],[[89,9,12,11],[99,4,4,7],[102,13,12,7]]], // West housing tower
  ['inner-city',[323,45,455,270],[[64,3,7,7],[74,-6,1,6],[79,-16,-10,-4]]], // Central stairwell
  ['inner-city',[803,43,934,345],[[85,6,9,10],[91,-5,0,2],[103,-2,-2,3]]], // East high-rise
  ['inner-city',[549,229,758,540],[[102,-14,-11,-5],[105,-16,-10,-2],[131,-2,3,4]]], // Canal light well
  ['houses',[38,48,243,179],[[78,10,8,7],[96,-1,-1,1],[100,-9,-7,-1]]], // West concourse
  ['houses',[37,359,234,485],[[56,11,10,8],[68,23,20,16],[76,-7,-3,-1]]], // Ground floor access
  ['houses',[734,111,844,225],[[56,19,16,15],[82,-9,-5,0],[91,-14,-10,-3]]], // Antenna cabin
  ['houses',[510,144,575,226],[[56,7,5,5],[59,-1,-1,1],[83,-14,-13,-9]]], // Service lean-to
  ['houses',[510,230,599,354],[[29,9,8,7],[42,9,7,5],[79,-9,-6,-3]]], // Parts kiosk
  ['houses',[746,372,918,482],[[53,21,16,11],[59,-1,2,2],[68,-8,-3,-2]]], // East switch room
  ['lift-well',[446,138,513,540],[[41,4,5,5],[52,-2,0,1],[75,-16,-11,-7]]], // Hoist cables and frame
  ['enclosure',[442,0,516,146],[[37,3,3,3],[40,3,3,3],[58,3,3,3]]], // Hoist head masonry
  ['enclosure',[0,0,440,540],[[35,1,3,3],[40,1,3,3],[53,-7,-3,-1]]], // Western portal
];

export function applyFinishes(plate){
  const {w,albedo,aux}=plate.p;
  const done=new Uint8Array(w*plate.p.h);
  for(const [layer,[left,top,right,bottom],gain,bias] of finishes){
    if(plate.id!==layer)continue;
    for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
      const i=y*w+x,at=i*4;
      if(done[i]||!aux[at]||aux[at+1])continue;
      done[i]=1;
      for(let k=0;k<3;k++)albedo[at+k]=Math.max(0,Math.min(255,Math.round(albedo[at+k]*gain+bias[k])));
    }
  }

  done.fill(0);
  for(const [layer,[left,top,right,bottom],knots] of reflectance){
    if(plate.id!==layer)continue;
    for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
      const i=y*w+x,at=i*4;
      if(done[i]||!aux[at]||aux[at+1])continue;
      done[i]=1;
      const value=albedo[at]*.28+albedo[at+1]*.58+albedo[at+2]*.14;
      const step=value<knots[1][0]?0:1,low=knots[step],high=knots[step+1];
      const weight=Math.max(0,Math.min(1,(value-low[0])/(high[0]-low[0])));
      for(let channel=0;channel<3;channel++){
        const j=channel+1,delta=low[j]+(high[j]-low[j])*weight;
        albedo[at+channel]=Math.max(0,Math.min(255,Math.round(albedo[at+channel]+delta)));
      }
    }
  }
}
