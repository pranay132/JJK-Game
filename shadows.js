// Vector silhouettes in the supplied illustrations' source coordinates.
const shadowArt=[
 {name:'Mahoraga',src:'mahoraga.png',color:'#ffd579',height:232,feet:1488,
 path:'M25 1465 Q40 1395 79 1355 L169 1300 186 1253 205 1167 145 1222 115 1204 77 1176 53 1100 138 1018 145 970 135 915 199 850 267 775 248 747 289 690 307 638 351 577 315 493 319 450 285 450 252 474 220 501 207 545 231 584 275 606 272 639 244 643 210 615 167 619 137 628 118 622 111 587 100 563 105 529 86 517 Q21 514 44 393 Q90 222 323 193 L370 194 291 154 355 168 213 106 538 186 573 178 616 191 630 219 761 177 729 207 865 157 744 239 694 254 803 303 695 291 629 261 611 291 576 311 581 356 626 406 664 421 697 479 742 551 797 629 851 698 836 722 1012 1056 810 802 793 830 867 957 851 1016 854 1091 804 1191 777 1201 797 1260 915 1310 919 1337 881 1347 771 1335 700 1333 694 1305 721 1218 687 1200 651 1208 670 1175 632 1154 576 1168 521 1177 469 1169 424 1196 359 1266 311 1303 232 1272 205 1337 220 1427 211 1486 41 1476 Z M102 500 Q140 307 335 229 L470 244 405 276 328 286 267 339 245 354 219 392 153 428 Z M575 602 L609 552 660 590 691 639 657 664 705 711 744 750 793 827 739 779 639 730 614 683 Z'},
 {name:'Agito',src:'agito.png',color:'#e1a6ff',height:194,feet:1510,
 path:'M33 1501 L39 1416 119 1292 91 1273 148 1226 159 1120 184 1089 171 935 57 914 13 861 18 783 102 707 210 659 309 648 292 608 340 518 388 429 351 420 319 460 294 521 256 575 242 626 211 593 168 633 165 575 106 632 121 573 68 590 125 506 158 491 152 415 173 380 201 386 223 349 269 379 299 413 318 311 381 259 246 282 196 233 272 252 305 214 206 165 355 186 311 130 216 151 325 94 270 39 390 65 462 52 432 12 535 80 566 13 590 63 626 10 661 95 661 44 699 127 683 159 738 201 695 253 657 250 661 294 611 287 648 330 690 386 720 407 720 457 679 486 738 559 815 606 866 625 946 694 935 713 889 673 893 724 875 702 869 756 848 721 810 694 792 635 698 609 732 690 785 745 843 952 816 1135 802 1202 922 1317 957 1368 890 1360 775 1311 729 1267 694 1256 730 1189 692 973 562 850 498 869 409 978 Q774 1168 433 1242 Q681 1170 373 1029 L252 1187 211 1260 247 1255 211 1304 227 1445 237 1501 181 1471 153 1513 105 1479 Z M280 775 Q46 839 213 854 Z M404 388 L430 437 413 499 379 542 354 523 Z'},
 {name:'Max Elephant',src:'elephant.png',color:'#77e7ff',height:187,feet:1263,
 path:'M9 1126 L34 1015 91 924 120 788 139 651 Q-6 750 27 837 Q-40 766 131 617 L165 548 238 488 159 435 146 358 110 308 Q150 266 298 194 L402 143 475 161 541 196 595 201 630 222 712 210 778 222 815 245 851 228 904 236 968 311 1011 393 Q1110 311 1060 162 L1084 156 1144 182 Q1195 412 978 560 L980 589 Q1053 636 1093 533 Q1101 685 921 638 L889 677 850 662 844 762 993 1019 Q1042 1042 1055 1124 L860 1127 840 1082 707 878 648 843 633 892 699 1011 740 1149 Q802 1265 649 1262 L452 1236 490 1029 397 835 373 1019 394 1100 266 1098 281 941 283 864 178 986 167 1054 173 1135 67 1139 Z'}
];
function loadShadowArt(){
 for(const art of shadowArt){
  if(art.image)continue;
  const image=art.image=new Image();
  image.onload=()=>{
   const layer=document.createElement('canvas');
   layer.width=Math.round(image.naturalWidth/2);layer.height=Math.round(image.naturalHeight/2);
   const c=layer.getContext('2d');c.scale(.5,.5);
   const mask=new Path2D(art.path);
   if(art===shadowArt[0]){
    const wheel=new Path2D();
    for(const [x,y,r] of [[475,33,24],[618,33,24],[374,79,24],[717,80,24],[388,147,19],[703,148,19],[541,132,20]]){
     wheel.moveTo(x+r,y);wheel.arc(x,y,r,0,Math.PI*2)
    }
    c.save();c.clip(wheel);c.drawImage(image,0,0);c.restore();
    c.lineWidth=17;c.strokeStyle='#bf9852';c.beginPath();c.ellipse(544,114,133,61,0,0,Math.PI*2);c.stroke();
    c.lineWidth=8;for(let j=0;j<8;j++){const a=j*Math.PI/4+.39;c.beginPath();c.moveTo(544,130);c.lineTo(544+137*Math.cos(a),112+62*Math.sin(a));c.stroke()}
   }
   c.clip(mask,'evenodd');c.drawImage(image,0,0);art.layer=layer
  };
  image.src=art.src
 }
}
function summonTeam(g,side){
 if(!g?.running||g.ids[side]!==35||g.allies||g.p.some(f=>f.hp<=0))return;
 const owner=g.p[side],enemy=g.p[1-side],dir=Math.sign(enemy.x-owner.x)||1;
 releaseBlock();reset();
 $('#battle').classList.add('ritual');
 g.allies={side,start:g.t,intro:{age:0,beat:0,duration:reduceEffects?.75:3.2},units:shadowArt.map((a,k)=>{
  const baseHP=Math.round(Math.min(enemy.max,owner.max)*[.075,.05,.06][k]);
  const max=Math.round(baseHP*(k===0?2.5:1.25));
  return {k,hp:max,max,baseHP,x:clamp(owner.x+dir*(k===0?145:k===1?-135:-285),80,1120),
    next:g.t+1.4+k*1.1,face:dir,step:0,hits:0,flash:0,turn:0}
 })};
 tell('Mahoraga  ·  Agito  ·  Max Elephant',2);sound(125,.72)
}
function awaken(g){
 if(g.stage===18&&g.p[1].hp<=g.p[1].max/2)summonTeam(g,1)
}
function summonPlayer(){
 if(game?.online){onlineKey(8);return}
 if(game?.running&&!(game.p[0].seal>game.t||game.p[0].freeze>game.t||game.p[0].lock>game.t)&&!game.cinema&&!game.cast&&!game.fusion)summonTeam(game,0)
}
function hurtUnit(g,u,kind){
 if(!u.hp)return;
 const ratio={punch:.084,kick:.13,shot:.18,purple:.4,domain:.045,magic:.45}[kind];
 if(u.k===0){u.hits=u.last===kind?Math.min(4,u.hits+1):0;u.last=kind}
 const amount=Math.ceil(u.baseHP*ratio*(1-u.hits*.2));
 u.hp=Math.max(0,u.hp-amount);u.flash=g.t+.16;
 u.x=clamp(u.x-u.face*12,70,1130);
 if(!u.hp){u.down=g.t;u.attack=null;tell(shadowArt[u.k].name+' defeated',.85)}
}
function enemyUnits(g,side){
 return g.allies&&!g.allies.intro&&g.allies.side!==side?g.allies.units.filter(u=>u.hp):[]
}
function advanceAllies(g,dt){
 const a=g.allies;if(!a||a.intro)return;
 const t=g.t,side=a.side,target=g.p[1-side],owner=g.p[side];
 for(const u of a.units){
  if(!u.hp||t<a.start+.35*u.k)continue;
  const k=u.k,dx=target.x-u.x,dist=Math.abs(dx);
  if(!u.attack){
   u.face=Math.sign(dx)||u.face;
   const flank=target.x>220&&target.x<980&&k===1?-1:1;
   const sign=Math.sign(owner.x-target.x)||1;
   let goal=clamp(target.x+flank*sign*[116,232,435][k],80,1120);
   if(Math.abs(goal-target.x)<80)goal=clamp(target.x-sign*[116,232,435][k],80,1120);
   if(Math.abs(goal-owner.x)<85)goal=clamp(goal+sign*100,80,1120);
   const travel=clamp(goal-u.x,-dt*[320,246,133][k],dt*[320,246,133][k]);
   u.x+=travel;u.step+=Math.abs(travel)/22;
   if(t>=u.next&&dist<[340,470,740][k]){
    const close=dist<185;
    const move=k===0?'rush':k===1?(close&&u.turn%2?'claw':'bolt'):(close?'stomp':'wave');
    u.attack={move,x:target.x,from:u.x,start:t,delay:[.46,.85,1.05][k],landed:false};u.turn++;
    sound([190,520,115][k],.14)
   }
   continue
  }
  const b=u.attack,age=t-b.start;
  if(b.move==='rush'||b.move==='claw'){
   const f=clamp((age/b.delay-.5)*2,0,1);
   u.x=clamp(b.from+(b.x-u.face*68-b.from)*f*f,65,1135)
  }
  if(age>=b.delay&&!b.landed){
   b.landed=true;
   const dx=target.x-u.x;
   const connects=b.move==='bolt'?Math.abs(target.x-b.x)<88:
    b.move==='wave'?Math.abs(target.x-b.x)<185&&target.z<75:
    Math.abs(dx)<(k===2?206:149)&&target.z<125;
   if(k===1)u.hp=Math.min(u.max,u.hp+Math.ceil(u.max*.06));
   if(connects&&!(target.curseUntil>t)&&target.dodge<=t&&target.hp>0){
    const blocked=side===1&&blocking();
    const raw=target.max*[.0056,.0022,.0035][k]*1.3;
    const amount=Math.max(1,scaledDamage(g,Math.ceil(target.max>100000?raw:raw*10),blocked));
    loseHP(target,amount,t);target.flash=t+.13;
    target.x=clamp(target.x+u.face*(k===2?42:10),g.wall,1200-g.wall);
    g.impacts.push({x:target.x,y:315,start:t,damage:amount,sign:u.face,color:blocked?'#65ffcf':shadowArt[k].color});
   }
   sound([157,670,91][k],.23)
  }
  if(age>b.delay+.38){u.attack=null;u.next=t+[1.65,3.05,3.75][k]}
 }
}
function drawAllies(g){
 const a=g.allies,t=g.t;
 for(const u of [...a.units].reverse()){
  const k=u.k,art=shadowArt[k],b=u.attack,age=t-a.start-.35*k;
  if(age<0||(!u.hp&&t-u.down>.35))continue;
  const appear=clamp(age*2.6,0,1),phase=b?clamp((t-b.start)/b.delay,0,1):0;
  const post=b?t-b.start-b.delay:0;
  const color=art.color;
  ctx.save();ctx.translate(u.x,448);
  ctx.globalAlpha=u.hp?appear:clamp(1-(t-u.down)/.35,0,1);
  ctx.strokeStyle=color;ctx.fillStyle='#060415c9';ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(0,0,art.height*.38,12,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  const lift=reduceEffects?0:Math.abs(Math.sin(u.step))*6+(b&&k===1?Math.sin(phase*Math.PI)*53:0);
  ctx.translate(0,-lift);
  if(art.layer){
   ctx.save();ctx.scale(u.face,1);
   if(b&&!reduceEffects)ctx.rotate(.15*Math.sin(phase*Math.PI*2));
   if(u.flash>t)ctx.filter='brightness(1.65)';
   const scale=art.height/art.feet;
   ctx.shadowColor=b?color:'#131122';ctx.shadowBlur=b?15:5;
   ctx.drawImage(art.layer,-art.layer.width*scale,-art.height,art.layer.width*2*scale,art.layer.height*2*scale);
   ctx.restore()
  }
  ctx.fillStyle='#100e20de';ctx.fillRect(-57,-art.height-32,114,30);
  ctx.fillStyle=color;ctx.font='bold 14px system-ui';ctx.textAlign='center';
  ctx.fillText(art.name,0,-art.height-15);
  ctx.fillRect(-52,-art.height-10,104*u.hp/u.max,5);
  if(k===0&&u.hits)for(let n=0;n<u.hits;n++)circle(-18+n*12,-art.height-38,4,color);
  if(age<.9){ctx.globalAlpha*=1-age/.9;ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,-age*255,90,14,0,0,Math.PI*2);ctx.stroke()}
  ctx.restore();
  if(!b)continue;
  ctx.save();ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=8;ctx.lineWidth=4;
  const x=b.move==='stomp'?u.x:b.x,r=k===2?185:k===1?88:75;
  if(post<0){
   ctx.beginPath();ctx.ellipse(x,444,r,17,0,0,Math.PI*2);ctx.stroke();
   ctx.fillStyle=color+'40';ctx.fill();circle(u.x+55*u.face,317,5+phase*18,color);
   ctx.fillStyle=color;ctx.fillRect(x-r,444,2*r*phase,3)
  }else{
   ctx.globalAlpha=clamp(1-post/.38,0,1);
   if(b.move==='bolt'){
    for(let j=-1;j<=1;j++){
     ctx.beginPath();ctx.moveTo(u.x,310);
     for(let l=1;l<=17;l++)ctx.lineTo(u.x+(x-u.x)*l/17+Math.sin(l*4+j*2)*11,310-115*Math.sin(l*.185)+l*4+j*9);
     ctx.stroke()
    }
   }else if(k===2){
    for(let j=0;j<6;j++){
     ctx.beginPath();ctx.moveTo(u.x+43*u.face,307);
     ctx.quadraticCurveTo((x+u.x)/2,165+j*18,x+j*9-26,432);ctx.stroke();
     ctx.beginPath();ctx.ellipse(x,440,55+post*386,12+j*6,0,0,Math.PI*2);ctx.stroke()
    }
   }else{
    for(let j=0;j<3;j++){
     ctx.beginPath();ctx.moveTo(u.x,235+j*22);ctx.quadraticCurveTo(x,258+j*24,x+u.face*76,376+j*17);ctx.stroke()
    }
   }
  }
  ctx.restore()
 }
}

// The intro runs on a separate clock. Combat resumes on the same frame of game time.
function tickRitual(g,dt){
 const c=g.allies.intro;
 c.age+=dt;
 const u=c.age/c.duration;
 while(c.beat<4&&u>=[.12,.29,.46,.83][c.beat]){
  if(!reduceEffects)sound([174,262,392,85][c.beat],.58);
  c.beat++;
 }
 if(u>=1){
  g.allies.intro=null;
  g.allies.start=g.t;
  $('#battle').classList.remove('ritual');
  sound(108,.52);
 }
}
function sigil(x,y,r,color,angle){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 ctx.strokeStyle=color;ctx.lineWidth=2;
 for(const size of [r,r*.87,r*.52]){
  ctx.beginPath();ctx.arc(0,0,size,0,Math.PI*2);ctx.stroke()
 }
 for(let j=0;j<12;j++){
  ctx.rotate(Math.PI/6);ctx.beginPath();
  ctx.moveTo(r*.52,0);ctx.lineTo(r*.84,-r*.11);ctx.lineTo(r*.74,0);ctx.lineTo(r*.84,r*.11);ctx.closePath();ctx.stroke();
  circle(.94*r,0,3,color)
 }
 ctx.restore()
}
function ritualView(g){
 const c=g.allies.intro,u=clamp(c.age/c.duration,0,1),t=reduceEffects?.77:u;
 const ease=v=>1-(1-clamp(v,0,1))**3;
 ctx.save();
 ctx.globalAlpha=reduceEffects?1:Math.min(1,u*14,(1-u)*13);
 ctx.fillStyle='#080510';ctx.fillRect(0,0,1200,600);
 const glow=ctx.createRadialGradient(600,300,0,600,300,635);
 glow.addColorStop(0,'#ad1738');glow.addColorStop(1,'#080510');
 ctx.fillStyle=glow;ctx.fillRect(0,0,1200,600);
 ctx.save();ctx.beginPath();ctx.rect(0,89,1200,422);ctx.clip();
 sigil(600,299,65+185*ease(t*4),'#ff9065',t*2.3);
 for(let k=0;k<3;k++){
  const art=shadowArt[k],local=t-.12-.17*k;
  if(local<=0)continue;
  const f=ease(local/.19),x=200+k*400,dir=k===1?1:-1;
  ctx.save();ctx.translate(x,300);
  ctx.beginPath();ctx.moveTo(-153,-211);ctx.lineTo(242,-211);ctx.lineTo(153,211);ctx.lineTo(-242,211);ctx.closePath();ctx.clip();
  ctx.beginPath();ctx.rect(-255,dir*(1-f)*422-211,510,422);ctx.clip();
  ctx.fillStyle='#0e0a1a';ctx.fillRect(-255,-220,510,440);
  const a=art.image;
  if(a?.naturalWidth){
   const w=[610,555,581][k]*(1+.15*(1-f)+local*.045);
   const h=w*a.naturalHeight/a.naturalWidth;
   ctx.drawImage(a,-w*[.54,.51,.57][k],-218-local*26,w,h)
  }else sigil(0,-25,110,art.color,t*2);
  const shade=ctx.createLinearGradient(0,-75,0,205);
  shade.addColorStop(0,'#07071500');shade.addColorStop(.82,'#060412f5');shade.addColorStop(1,'#070410');
  ctx.fillStyle=shade;ctx.fillRect(-255,-80,510,300);
  ctx.fillStyle=art.color;ctx.fillRect(-255,dir*(1-f)*422-dir*210,510,5);
  ctx.strokeStyle=art.color;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-153,-211);ctx.lineTo(-242,211);ctx.stroke();
  ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='54px Fight, sans-serif';
  ctx.fillText(art.name.toUpperCase(),-32,150,316);
  ctx.fillStyle=art.color;ctx.font='bold 17px system-ui';
  ctx.fillText(['ADAPTATION','LIGHTNING','TIDAL SURGE'][k],-36,182);
  ctx.restore()
 }
 ctx.restore();
 ctx.textAlign="center";ctx.font="bold 25px system-ui";ctx.fillStyle="#ffded2";
 ctx.fillText('S U K U N A    /    T E N   S H A D O W S',600,55);
 ctx.fillStyle='#ff4961';ctx.fillRect(0,86,1200,3);ctx.fillRect(0,511,1200,3);
 if(!reduceEffects){
  for(let j=0;j<64;j++){
   const p=(t*1.85+j*.381)%1;
   ctx.fillStyle=j%2?'#ffb6809c':'#ff4568a6';
   ctx.fillRect((j*193+70*p)%1200,508-415*p,2,3+(j%9))
  }
  if(t>.8){
   ctx.save();ctx.beginPath();ctx.rect(0,89,1200,422);ctx.clip();ctx.globalAlpha*=clamp((1-t)*6,0,1);
   sigil(600,300,30+ease((t-.8)/.2)*680,'#ffdbad',-t);ctx.restore()
  }
 }
 ctx.fillStyle='#fff';ctx.font='bold 21px system-ui';
 ctx.fillText(t<.65?'SUMMONING':'THREE ALLIES JOIN THE FIGHT',600,563);
 ctx.restore()
}
