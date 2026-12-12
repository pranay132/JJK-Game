// Joint locations in the 200-unit reference pose. Each sprite supplies its own sleeves and hands.
// shoulder x, arm y, elbow x, sleeve bottom
const guardJoints=[
 [4,53,46,70],[23,66,53,86],[9,52,50,69],
 [5,56,46,70],[18,51,53,75],[6,50,46,68],
 [4,50,47,65],[26,63,57,79],[12,53,50,92],
 [1,51,45,70],[5,52,45,68],[19,53,54,72],
 [3,50,40,66],[17,50,53,76],[3,51,42,69],
 [12,50,51,78],[7,50,44,66],[4,50,44,69],
 [3,50,43,68],[23,47,55,64],[6,52,44,75],
 [3,53,43,84],[3,53,43,111],[4,48,46,112],
 [10,46,45,62],[5,55,43,69],[5,50,48,67],
 [4,50,46,69],[4,48,44,67],[5,49,44,65],
 [20,49,53,66],[4,47,47,92],[4,51,45,84],
 [10,51,47,122],[3,52,47,67],[4,51,44,115]
];
function raiseGuard(c,p,id,height,u,hit){
 const [sx,sy,ex,hem]=guardJoints[id],w=p.naturalWidth*200/p.naturalHeight;
 const draw=()=>c.drawImage(p,-w/2,0,w,200);
 c.save();c.scale(height/200,height/200);c.translate(0,-200);
 const angle=.46+u*.2+hit*.09,dx=sx+Math.cos(angle)*(ex-sx)*.84,dy=sy+Math.sin(angle)*(ex-sx)*.84;
 function bone(px,py,origin,end,rotation,bottom){
  c.save();c.translate(px,py);c.rotate(rotation);if(origin===sx)c.scale(.84,1);c.translate(-origin,-sy);
  c.beginPath();if(c.roundRect)c.roundRect(origin,sy-16,end-origin,bottom-sy+16,origin===sx?[0,12,12,0]:[12,0,0,12]);else c.rect(origin,sy-16,end-origin,bottom-sy+16);c.clip();draw();c.restore()
 }
 bone(sx,sy,sx,ex+10,angle,Math.min(hem,sy+15));
 // Fold the leading arm back toward the temple.
 bone(dx-1,dy+8,ex-8,110,-1.28-.47*u-hit*.10,Math.min(hem,sy+12));
 c.beginPath();c.moveTo(-130,0);c.lineTo(sx+6,0);c.lineTo(sx+6,sy-15);c.lineTo(sx+1,sy+11);c.lineTo(sx,Math.min(hem+1,sy+25));c.lineTo(sx+10,Math.min(hem+4,sy+30));c.lineTo(sx+10,hem+4);c.lineTo(130,hem+5);c.lineTo(130,210);c.lineTo(-130,210);c.closePath();
 c.save();c.clip();draw();c.restore();
 c.restore()
}
