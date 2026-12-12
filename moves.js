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
 if(id===3||f.cool>t||f.lock>t||f.seal>t||f.freeze>t)return false;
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
