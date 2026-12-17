// Shared simulation. All technique timers use seconds from the start of a round.
const arts='Kala Jadu Punch|Ember Insects|Quick Draw|Miracles|Drumming Beat|Hammer Slam|Cursed Speech|Four-Arm Combo|Blood-Guided Arrow|Wing King|Hairpin|Rot Technique|Bird Strike|Coffin Countdown|Divine Dog: Totality|Contractual Re-Creation|Boogie Woogie|Cursed Buds|Ratio Strike|Tidal Wave|Shutter Doors|Lightning Discharge|Piercing Blood|Frost Calm|Garuda Kick|Liquid Metal|Auto Counter|Inverted Spear|Split Soul Katana|Projection Sorcery|Miracle Cannon|Idle Transfiguration|Summon Rika|Maximum: Uzumaki|Hollow Purple|Dismantle'.split('|');
function duelHP(id,base){return id===27?100000:base}
function curseSpeed(f,t){return f.curseUntil>t?2:1}
function startCurse(f,id,t){
 if(id!==27||f.en<50||f.curseReady>t||f.stun>t||f.freeze>t||f.lock>t||f.seal>t||!f.hp)return false;
 f.en-=50;f.curseUntil=t+5;f.curseReady=t+18;f.dot=null;
 return true
}
function loseHP(f,n,t){
 if(f.curseUntil>t)return;
 if(f.hp>0&&n>=f.hp&&f.marks>0){f.marks--;f.saved=t+.65;f.hp=1}
 else if(f.hp>0&&n>=f.hp&&f.miracle){f.miracle=false;f.saved=t+.65;f.hp=1}
 else f.hp=Math.max(0,f.hp-n)
}
function beginArt(g,i,t){
 const f=g.p[i],v=g.p[1-i],id=g.ids[i];
 if(f.skill&&!f.skill.done||id===3||f.cool>t||f.lock>t||f.seal>t||f.freeze>t)return false;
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
 [['Soul Strike',15,.32,2.4],['Blood Manipulation',25,.42,4],['Shrine',35,.61,6]],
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
   if(k===12){n=19;connect=(v.x-s.x)*d>0&&air(v)<127}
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
