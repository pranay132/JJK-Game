// Shared simulation. All technique timers use seconds from the start of a round.
const arts='Fearless|Ember Insects|Battō|Cheap Shot|Drumming Beat|Hammer Slam|Cursed Speech|Four-Arm Combo|Blood-Guided Arrow|Wing King|Hairpin|Rot Technique|Bird Strike|Coffin Countdown|Divine Dog: Totality|Contractual Re-Creation|Boogie Woogie|Cursed Buds|Ratio Strike|Tidal Wave|Shutter Doors|Lightning Discharge|Piercing Blood|Frost Calm|Garuda Kick|Liquid Metal|Auto Counter|Inverted Spear|Split Soul Katana|Projection Sorcery|Miracle Cannon|Idle Transfiguration|Summon Rika|Maximum: Uzumaki|Hollow Purple|Dismantle'.split('|');
function duelHP(id,base){return id===27?100000:id===1&&base===2000?2400:base}
function curseSpeed(f,t){return (f.curseUntil>t?2:f.giant>t?1.45:1)*(f.slow>t?1-.13*f.stacks:1)}
function startCurse(f,id,t){
 if(id!==27||f.en<50||f.curseReady>t||f.stun>t||f.freeze>t||f.lock>t||f.seal>t||!f.hp)return false;
 f.en-=50;f.curseUntil=t+5;f.curseReady=t+18;f.dot=null;
 return true
}
function loseHP(f,n,t){
 if(f.curseUntil>t)return;
 coreDamage(f,n,t);f.hp=Math.max(0,f.hp-n)
}
function beginArt(g,i,t){
 const f=g.p[i],v=g.p[1-i],id=g.ids[i];
 if(f.skill&&!f.skill.done||[0,2,3].includes(id)||f.cool>t||f.lock>t||f.seal>t||f.freeze>t)return false;
 const plant=id===10&&!f.nails;
 if(plant)f.nails=[-100,0,100].map(d=>Math.min(1140,Math.max(60,v.x+d)));
 const delay=[.55,.94,2,0,.52,.84,.27,.3,.78,.64,.46,.53,.93,3.1,.72,.86,.49,.67,.55,.78,.63,.33,.48,.55,.74,.8,2,.36,.61,.45,.82,.56,.64,.91,.83,.32][id];
 f.art={id,start:t,x:f.x,y:v.x,delay:delay/curseSpeed(f,t),plant,step:0,nails:f.nails,dir:Math.sign(v.x-f.x)||1};
 f.cool=t+(plant?.6:5);f.lock=t+(id===13?.6:f.art.delay+(id===7?.64:.18));
 if(id===13&&!(v.curseUntil>t)){v.move=v.burst=null;v.freeze=t+3.1;v.status=13}
 return true
}
function advanceArts(g,t,deal){
 const edge=g.wall||60,bound=x=>Math.min(1200-edge,Math.max(edge,x));
 for(let i=0;i<2;i++){
  const f=g.p[i],v=g.p[1-i],a=f.art;
  if(!f.hp||!v.hp)return;
  if(f.dot&&t>=f.dot.next){
   if(f.dot.id===17)f.en=Math.max(0,f.en-12);
   else deal(1-i,2,false);
   f.dot.next+=.6;if(!--f.dot.left)f.dot=null
  }
  if(!a||a.done||a.plant)continue;
  const {id,dir:d}=a,age=t-a.start;
  if(f.freeze>t||f.seal>t||f.stun>t){
   if(id===13&&v.status===13)v.freeze=0;
   f.art=null;f.lock=t;continue
  }
  const counter=id===2||id===26;
  if(counter){
   if(age>=2){a.done=true;continue}
   if(age<.09||Math.abs(f.x-v.x)>222)continue;
   a.delay=age;f.lock=t+.24
  }
  if([0,4,5,7,18,27,28,29,32].includes(id)){
   const u=Math.min(1,Math.max(0,(age/a.delay-.33)*1.6));
   f.x=bound(a.x+(v.x-d*128-a.x)*u*u)
  }
  if(id===16&&!(v.curseUntil>t)&&age>.26&&!a.swap){
   a.swap=true;const dest=bound(v.x+d*126);v.x=bound(dest-d*126);f.x=dest
  }
  if(age<a.delay+a.step*.145)continue;
  a.step++;a.done=id!==7||a.step===4;a.impact=t;a.target=v.x;
  if(id===10){const near=f.nails?.some(x=>Math.abs(v.x-x)<134);f.nails=null;if(!near)continue}
  if(id===21)f.sparks=0;
  const power=a.power?a.power/14:id===7?5:id===13?25:id===11||id===17?10:id===6?8:id===32?9:18;
  if(!deal(i,power,id===4||id===28))continue;
  if([0,4,5,19,24].includes(id))v.x=bound(v.x+d*(id===19?215:108));
  if(id===11||id===17)v.dot={id,next:t+.55,left:5};
  if([6,23,29,2,26].includes(id)){
   v.block=false;v.freeze=t+(id===6?1.45:counter?.45:1);v.status=id;v.move=null;v.burst=null;
   if(i===0)g.combo=0
  }
  if(id===27){
   v.seal=t+2.6;v.guard=v.shield=v.healing=0;v.burst=v.move=null;
   if(g.realm?.i===1-i)g.realm=null;
   if(g.shots)g.shots=g.shots.filter(q=>q.side===i)
  }
 }
}
function chargeSpark(g,i,t){
 const f=g.p[i];f.sparkAt=t;f.sparks=(f.sparks||0)+1;
 if(f.sparks>=3){f.cool=0;beginArt(g,i,t)}
}

// Keys 11–13 are fighter-specific. Times are seconds in both simulations.
const arsenal=[
 [['Soul Strike',15,.32,2.4],null,['Shrine',35,.61,6]],
 [['Surface Volcanoes',20,.69,4],['Maximum: Meteor',50,1.42,10],['Domain Amplification',25,0,8]]
];
function invoke(g,i,key,t,paid=false){
 const id=g.ids[i],f=g.p[i],v=g.p[1-i];
 const spec=key===2&&id<2?[id?'Disaster Flames':'Divergent Fist',20,id?.29:.21,0]:arsenal[id]?.[key-11];
 if(!spec||f.amp>t||f.seal>t||f.freeze>t||f.lock>t||f.stun>t||f.cooldowns?.[key]>t||f.en<spec[1]&&!paid||f.skill&&!f.skill.done)return false;
 const [name,cost,delay,cool]=spec;
 if(!paid)f.en-=cost;
 (f.cooldowns??={})[key]=t+cool;
 const d=Math.sign(v.x-f.x)||1;
 f.skill={id,key,name,start:t,delay,x:f.x,y:v.x,d,step:0};
 f.lock=t+Math.max(.23,delay+.12);
 if(key===13&&id===1){f.amp=t+3.2;f.skill.done=true;f.dot=null}
 return true
}
function dampen(g,i,t){
 const f=g.p[i],v=g.p[1-i];
 if(!(f.amp>t))return;
 if(Math.abs(f.x-v.x)<182){
  v.shield=0;v.guard=0;v.seal=Math.max(v.seal||0,t+.25)
 }
}
function advanceSkills(g,t,deal){
 for(const [i,f] of g.p.entries()){
  const v=g.p[1-i],s=f.skill;
  if(!v.hp||!f.hp)return;
  dampen(g,i,t);
  if(!s||s.done)continue;
  const {key:k,id,d,step}=s,age=t-s.start;
  if((f.freeze>t||f.seal>t||f.stun>t)&&!step){f.skill=null;f.lock=t;continue}
  const wall=g.wall||60,limit=x=>Math.max(wall,Math.min(1200-wall,x));
  if(!id&&(k===11||k===2)&&!step){
   const reach=Math.min(k===11?235:79,Math.max(0,(s.y-s.x)*d-126));
   f.x=limit(s.x+d*reach*Math.sin(Math.min(1,age/s.delay)*Math.PI/2))
  }
  const gap=Math.abs(v.x-f.x),dist=Math.abs(v.x-s.y);
  const height=p=>p.leap!==undefined?Math.max(0,(p.leap-g.begin)/1000-t):p.z||0;
  const air=p=>p.leap===undefined?height(p):Math.max(0,1000*height(p)*(.81-height(p)));
  const interval=k===11?.18:k===2&&!id?.24:.13;
  if(age<s.delay+step*interval)continue;
  s.step++;s.done=true;
  let n=0,connect=true,bypass=false,count=1;
  if(id===0){
   if(k===2){count=2;n=step?9:7;connect=step?s.link:gap<211&&Math.abs(air(v)-air(f))<125}
   if(k===11){n=16;bypass=true;connect=gap<201&&Math.abs(air(v)-air(f))<120}

   if(k===13){count=3;n=8;connect=dist<178}
  }else{
   if(k===2){count=4;n=4;connect=(v.x-s.x)*d>0&&gap<650&&air(v)<132}
   if(k===11){count=3;n=7;connect=Math.abs(v.x-limit(s.y+[-84,0,84][step]))<108}
   if(k===12){n=32;connect=dist<206}
  }
  const landed=connect&&n&&!(v.amp>t)&&deal(i,n,bypass);
  if(k===2&&!id&&!step)s.link=!!landed;
  if(landed){
   s.hit=t;s.target=v.x;
   if(k===11&&!id)v.en=Math.max(0,v.en-12);
   if(k===12&&id)v.x=limit(v.x+d*112)
  }
  s.done=s.step>=count
 }
}

// 100 arena units per metre. Keep stance, timing and hit tests shared with rooms.
const reachMiwa=221;
function fieldUp(f,t){
 const a=f.field;
 if(!a)return false;
 if(a.until<=t||Math.abs(f.x-a.x)>.01||f.z>0||f.vy||f.seal>t||f.vowed){f.field=null;return false}
 return true
}
function parry(g,i,t,deal){
 const f=g.p[i],v=g.p[1-i];
 if(!fieldUp(f,t))return false;
 if(!(f.nextDraw>t)){
  f.nextDraw=t+.66;f.drawAt=t;
  if(Math.abs(f.x-v.x)<=reachMiwa){
   deal(i,13,true,true);
   v.freeze=Math.max(v.freeze||0,t+.24)
  }
 }
 return true
}
function strength(g,i,t){
 const f=g.p[i],id=g.ids[i];
 return (f.giant>t?1.85:f.slow>t?1-.1*f.stacks:1)*(id===0?1.14:id===1?1.12:1)*(f.fear>t?1.65:1)*(g.p[1-i].fear>t?.65:1)
}
function bladeSpec(f,id,k){
 if(k===0&&(id===2&&!f.vowed||id===3&&!f.hand))return ['Sword Slash',0,id===2?.155:.135,.34];
 if(id===2)return ({2:['Simple Domain',20,0,6],3:['Binding Vow',55,.63,0],9:['Battō',0,.15,2]})[k];
 if(id!==3)return;
 return (f.hand?{2:['Ankle Cutter',20,.23,1],3:['High Time',35,.32,2],9:['Dirty Play',0,.2,.8],11:['Chip',10,.14,.8]}:
 {2:['Ambush',20,.26,1],3:['Backstab',35,.39,2],9:['Cheap Shot',0,.2,1],11:['Trip',10,.19,1]})[k]
}
function bladeUse(g,i,k,t){
 const f=g.p[i],v=g.p[1-i],id=g.ids[i],spec=bladeSpec(f,id,k);
 if(!spec||!f.hp||f.vowed||f.freeze>t||f.stun>t||f.lock>t||f.seal>t||f.wait>t||f.move?.end>t||f.cooldowns?.[k]>t)return false;
 const [name,cost,wind,cd]=spec;
 if(f.en<cost||id===2&&k===2&&(f.z||f.vy||f.leap>g.begin+t*1000))return false;
 f.en-=cost;(f.cooldowns??={})[k]=t+cd;
 f.blade={name,start:t,wind,x:f.x,d:Math.sign(v.x-f.x)||1,air:f.z>0||f.leap>g.begin+t*1000};
 f.lock=t+wind+.21;
 if(name==='Simple Domain'){f.field={x:f.x,until:t+4.5};f.blade.done=true}
 if(name==='Binding Vow'){f.field=null;f.vowed=true}
 return true
}
function bladeTick(g,t,deal){
 const edge=g.wall||60,bound=x=>Math.min(1200-edge,Math.max(edge,x));
 for(const [i,f] of g.p.entries()){
  const v=g.p[1-i],a=f.blade;
  if(!f.hp||!v.hp)return;
  if(fieldUp(f,t)){
   const near=Math.abs(v.x-f.x)<=reachMiwa;
   if(near&&!f.field.inside)parry(g,i,t,deal);
   f.field.inside=near;
  }
  if(f.hand){
   const h=f.hand,dt=Math.min(.35,Math.max(0,t-h.at));h.at=t;
   h.x+=Math.sign(v.x-h.x)*Math.min(Math.abs(v.x-h.x),dt*(t<h.start+.55?1030:360));
   if(t>=h.next&&Math.abs(h.x-v.x)<72){
    deal(i,h.hits?4:10,false);h.next=t+1.25;h.hits++
   }
   if(t-h.start>7||h.hits>=5)f.hand=null
  }
  if(!a||a.done)continue;
  if(f.freeze>t||f.stun>t||f.seal>t){a.done=true;continue}
  const u=Math.min(1,(t-a.start)/a.wind),d=a.d;
  if(a.name==='Battō'&&!fieldUp(f,t))f.x=bound(a.x+d*Math.min(38,Math.max(0,(v.x-a.x)*d-122))*u*u);
  if(a.name==='Ambush')f.x=bound(a.x+d*Math.min(a.air?465:325,Math.max(0,(v.x-a.x)*d-122))*u*u);
  if(u<1)continue;
  a.done=true;a.at=t;
  const dist=Math.abs(f.x-v.x);
  let n=0,r=215,pierce=false,stun=0,push=0;
  switch(a.name){
   case 'Sword Slash':n=9;r=g.ids[i]===2?253:207;break;
   case 'Battō':n=22;r=284;stun=.32;break;
   case 'Binding Vow':n=62;r=515;pierce=true;push=150;break;
   case 'Cheap Shot':f.hand={x:bound(f.x+d*96),start:t,next:t,at:t,hits:0};continue;
   case 'Ambush':n=a.air?24:19;stun=.22;break;
   case 'Backstab':
    if(dist>345)continue;
    f.x=bound(v.x+d*124);a.d=Math.sign(v.x-f.x)||-d;
    pierce=(f.x-v.x)*d>90;n=pierce?26:14;stun=pierce?.68:.12;r=345;break;
   case 'Trip':n=10;stun=.46;push=114;break;
   case 'Ankle Cutter':n=16;r=260;stun=.4;break;
   case 'High Time':n=21;stun=.52;break;
   case 'Chip':n=9;r=248;break;
   case 'Dirty Play':
    if(!f.hand)continue;
    a.from=f.hand.x;f.hand=null;
    if(v.x<Math.min(f.x,a.from)-85||v.x>Math.max(f.x,a.from)+85)continue;
    n=12;r=1200;stun=.47;break
  }
  if(a.name==='Sword Slash'||a.name==='Battō'||a.name==='Ambush'){
   const height=p=>{
    if(p.leap==null)return p.z||0;
    const left=(p.leap-g.begin)/1000-t;
    return Math.max(0,1000*left*(.81-left))
   };
   if((v.x-f.x)*d<0||Math.abs(height(f)-height(v))>125)continue
  }
  if(dist>r||!deal(i,n,pierce))continue;
  if(a.name==='Sword Slash'){f.en=Math.min(100,f.en+5);f.jabUntil=g.begin==null?t+.75:g.begin+t*1000+750}
  if(stun){v.freeze=Math.max(v.freeze||0,t+stun);v.move=null}
  if(push)v.x=bound(v.x+d*push);
  if(a.name==='High Time'){
   if(g.begin!=null)v.leap=g.begin+t*1000+810;
   else v.vy=675
  }
 }
}

const third={
 4:{2:['Body Check',15,.48,1.8],3:['Bear Domain',55,.42,14],9:['Drumming Beat',12,.59,3]},
 6:{2:["Don't Move",15,.41,4],3:['Explode',26,.65,5],9:['Control Set',0,.1,.18],11:['Get Crushed',24,.53,4],12:['Plummet',20,.53,4],13:['Blast Away',18,.51,3]},
 7:{2:['Cleaver',12,.61,2],3:['Black Mucus',15,.65,2.3],9:['Crushing Jaws',15,.71,4],11:['Wing Throw',20,.45,4],12:['Pounce',12,.59,3],13:['Tail Sting',10,.66,3]},
 5:{2:['Axe Swing',15,.49,1.4],3:['Targeted Veil',30,.25,10],9:['Hammer Slam',0,.96,3.6],11:['Dragon-Bone',20,.53,4],12:['Hand Sword',15,.88,4],13:['Ambush',12,.39,3]}
};

const commands={2:["Sleep",25,.46,8],3:["Run Away",12,.52,4],11:["Get Twisted",20,.56,4],12:["Return",15,.46,3],13:['Blast Away',18,.51,3],9:['Attack Set',0,.1,.18]};
function thirdSpec(id,k,f){
 if(id===6&&f.utility)return commands[k];
 if(id===7&&k===13&&f.en>=45)return ['Directed Poison',45,.66,6];
 return third[id]?.[k]
}
function commandKey(id,k,f){return id===6&&f.utility&&k!==9&&k!==13?20+k:k}
function thirdUse(g,i,k,t){
 const f=g.p[i],v=g.p[1-i],id=g.ids[i],spec=thirdSpec(id,k,f),slot=commandKey(id,k,f);
 if(!spec||!f.hp||f.lock>t||f.freeze>t||f.stun>t||f.seal>t||f.cooldowns?.[slot]>t)return false;
 const [name,cost,duration,cd]=spec;
 if(f.en<cost)return false;
 f.en-=cost;(f.cooldowns??={})[slot]=t+cd;
 const a=f.tool={k,name,start:t,end:t+duration,d:Math.sign(v.x-f.x)||1,x:f.x,n:0};
 f.lock=a.end;
 if(id===4&&k===3)f.giant=t+7;
 if(id===6&&k===9)f.utility=!f.utility;
 if(id===5){
  if(k===3){f.veil=t+5;if(g.ids[1-i]===34){f.gateDir=a.d;f.fence=f.x+a.d*135}}
  if(k===11){a.energy=f.stored||0;f.stored=0}
 }
 return true
}
function coreDamage(f){
 if(f.smith)f.stored=Math.min(3,(f.stored||0)+1);
 if(f.sleep){if(f.freeze===f.sleep){f.freeze=0;if(f.stun===f.sleep)f.stun=0}f.sleep=0}
}
function commandTick(g,i,a,t,deal){
 const f=g.p[i],v=g.p[1-i],voice=g.ids[i]===6,k=a.k,u=t-a.start,d=a.d,name=a.name;
 const bound=x=>Math.max(g.wall||60,Math.min(1200-(g.wall||60),x));
 const rush=voice?0:({2:195,9:160,12:355,13:110})[k]||0;
 if(rush){
  const r=rush*Math.min(1,u/.26);
  f.x=bound(f.x+d*Math.max(0,Math.min(r-(a.travel||0),(v.x-f.x)*d-123)));a.travel=r
 }
 const beats=voice?k===9?[]:name==='Explode'?[.18,.32,.46]:[.17]:({2:[.2,.29,.38,.47],3:[.43],9:[.24,.38,.52],11:[.16],12:[.39],13:[.3]})[k];
 while(a.n<beats.length&&u>=beats[a.n]){
  a.n++;const last=a.n===beats.length,dx=v.x-f.x;
  if(!voice&&k===3&&(v.z>125||v.leap>g.begin+t*1000+200))continue;
  if(!voice&&(dx*d<0||Math.abs(dx)>({2:226,3:590,9:215,11:171,12:238,13:362})[k]))continue;
  if(voice&&(v.amp>t||v.curseUntil>t||fieldUp(v,t)))continue;
  a.impact=t;
  if(name==='Return'){
   if(g.allies?.side===1-i)for(const unit of g.allies.units)unit.hp=0;
   v.rika=null;v.until=0;v.summoned=false;continue
  }
  const power=voice?({'Explode':6,'Get Crushed':19,'Get Twisted':14,'Blast Away':12,'Plummet':17})[name]:({2:3.5,3:7,9:5,11:15,12:13,13:name==='Directed Poison'?19:11})[k];
  if(power&&!deal(i,power,!voice&&k===11))continue;
  const freeze=seconds=>{v.freeze=Math.max(v.freeze||0,t+seconds);v.move=null;v.tool=null;v.burst=null;v.block=false};
  if(voice){
   if(name==="Don't Move"||name==='Sleep'){
    freeze(name==='Sleep'?2.5:1.28);v.sleep=name==='Sleep'?v.freeze:0;g.combo=0
   }
   if(name==='Run Away'){v.retreat=t+.85;v.away=d;freeze(.85)}
   if(name==='Blast Away')v.x=bound(v.x+d*243);
   if(name==='Get Twisted'||name==='Get Crushed'||name==='Plummet'){
    freeze(.48);v.distort=name;v.bent=t+.48;
    if(name==='Plummet'){v.z=v.vy=v.leap=0}
   }
  }else{
   if(k===3){v.stacks=Math.min(3,(v.slow>t?v.stacks:0)+1);v.slow=t+6}
   if(k===9&&!last){freeze(.19);v.x=bound(f.x+d*126)}
   if(k===11||k===9&&last){v.x=bound(f.x+d*309);if(g.begin!=null)v.leap=g.begin+t*1000+810;else {v.inertia=0;v.vy=630}}
   if(name==='Directed Poison'){v.venom=3;v.toxin=t+.55}
  }
 }
}

function thirdTick(g,t,dt,deal){
 for(const [i,f] of g.p.entries()){
  const id=g.ids[i],v=g.p[1-i],a=f.tool;
  if(id===5){
   f.smith=true;
   if(f.veil>t&&f.fence!=null){
    const d=f.gateDir;
    if(d*(v.x-f.fence)<0)v.x=Math.max(60,Math.min(1140,f.fence));
   }
  }
  if(f.retreat>t)f.x=Math.max(g.wall||60,Math.min(1200-(g.wall||60),f.x+dt*f.away*336));
  if(f.venom&&t>=f.toxin){f.venom--;f.toxin+=.55;deal(1-i,3,false)}
  if(!a||!f.hp||!v.hp)continue;
  const u=t-a.start,k=a.k,d=a.d;
  if(f.freeze>t||f.stun>t){f.tool=null;continue}
  if(id===6||id===7){commandTick(g,i,a,t,deal);if(t>=a.end)f.tool=null;continue}
  const rush=id===4?k===2?160:k===9?76:0:k===13?245:0;
  if(rush){
   const step=rush*Math.min(1,u/(k===13&&id===4?.56:.32))-(a.travel||0);
   a.travel=(a.travel||0)+step;
   f.x+=d*Math.max(0,Math.min(step,(v.x-f.x)*d-125))
  }
  const beats=id===4?k===9?[.2,.4]:k===2?[.28]:[]:
   ({2:[.31],9:[.69],11:[.21,.39],12:[.43],13:[.24]})[k]||[];
  while(a.n<beats.length&&u>=beats[a.n]){
   a.n++;
   const last=a.n===beats.length;
   const reach=id===4?(f.giant>t?283:226):k===12?535:k===9?291:234;
   if(Math.abs(v.x-f.x)>reach||k!==12&&(v.x-f.x)*d<0||k===9&&id===5&&(v.z>72||v.leap>g.begin+t*1000))continue;
   const power=id===4?k===9?8:13:k===9?24:k===11?last?7+a.energy*4:7:k===12?12:14;
   if(deal(i,power,id===4&&k===9)){
    a.impact=t;
    if(last)v.x=Math.max(g.wall||60,Math.min(1200-(g.wall||60),v.x+d*(k===13?125:42)))
   }
  }
  if(t>=a.end)f.tool=null
 }
}

function fended(g,i,t){
 const v=g.p[1-i];
 return g.ids[i]===34&&v.veil>t&&Math.abs(v.x-g.p[i].x)<255
}
