const stages = [
 ["Yuji Itadori","Jogo","Divergent Fist","Dodge fireballs and close the gap. Press F for a red-flame dash punch."],
 ["Kasumi Miwa","Haruta Shigemo","Quick Draw","Haruta survives three lethal hits. Press F to counter at close range."],
 ["Panda","Juzo Kumiya","Gorilla Mode","Activate Gorilla Mode during Juzo’s hammer wind-up to win the clash."],
 ["Toge Inumaki","Ko-Guy","Stop!","Interrupt the four-hit combo with Stop!"],
 ["Noritoshi Kamo","Eso","Blood Arrow","Keep your distance and fire arrows at Eso while he’s airborne."],
 ["Nobara Kugisaki","Kechizu","Resonance","Use Resonance after a blood hit to turn the link against Kechizu."],
 ["Mei Mei","Smallpox Deity","Crows","Break the coffin with three strikes or release your crows."],
 ["Megumi Fushiguro","Reggie Star","Shadow Trap","Set a shadow trap and step clear of falling objects."],
 ["Aoi Todo","Hanami","Boogie Woogie","Swap places to escape the roots and counter."],
 ["Kento Nanami","Dagon","7:3 Ratio","Dodge the shoal and strike up close when 7:3 opens."],
 ["Kinji Hakari","Hajime Kashimo","Jackpot","Activate five seconds of healing to survive the lightning."],
 ["Choso","Uraume","Piercing Blood","Pierce the ice before the walls close in."],
 ["Yuki Tsukumo","Yorozu","Star Rage","Use Star Rage up close to crack the insect armor."],
 ["Atsuya Kusakabe","Toji Fushiguro","Simple Domain","Time Simple Domain during the dash warning to counter."],
 ["Maki Zenin","Naoya Zenin","Rush","Face human Naoya, his faster second form, then Cursed Naoya."],
 ["Kokichi Muta","Mahito","Cannon","Keep Mahito back with Mechamaru’s cannon."],
 ["Yuta Okkotsu","Kenjaku","Rika","Press R or tap Rika to summon her for 16 seconds. Both ultimates power up in round three."],
 ["Satoru Gojo","Ryomen Sukuna","Blue","One round · No time limit · +110% damage for both fighters. At half HP, Sukuna summons three fighters. Hit them with melee attacks, shots and domains."]
].map(([hero,boss,skill,hint],index)=>[hero,boss,locations[index][0],skill,hint]);
const cuts = [[0,261,514,781,1016,1261,1536],[0,252,506,767,1022,1274,1536],[0,260,516,773,1022,1279,1536]];
function reference(index) {
 const sheet = Math.floor(index / 6);
 const row = index % 6;
 const top = cuts[sheet][row] + 3;
 const height = cuts[sheet][row + 1] - top - 3;
 const src = 'matches' + sheet + '.jpg';
 return {src, size: '100% '+(1536/height*100)+'%', position: 'center '+(100*top/(1536-height))+'%'};
}
function setMatchArt(element,index) {
 const art = reference(index);
 element.style.backgroundImage='url('+art.src+')';
 element.style.backgroundSize=art.size;
 element.style.backgroundPosition=art.position;
 element.style.backgroundRepeat='no-repeat';
}
const $=s=>document.querySelector(s), canvas=$("canvas"),ctx=canvas.getContext("2d");
let cleared=0,selected=0,muted=false,ac,game,frame,dir=0,stickId=null;
try{cleared=Math.max(0,Math.min(18,parseInt(localStorage.getItem("ember18"))||0))}catch{}
selected=Math.min(17,cleared);
const img=src=>{const i=new Image();i.src=src;return i};
const maps=stages.map((_,i)=>img('arena-'+i+'.webp')),fighters=stages.flatMap(s=>s.slice(0,2)),sprites=fighters.map((_,i)=>img('jjk'+i+'.webp'));
const health=[1000,700,1000,900,1200,1100,1100,1150,1200,1250,1250,1300,1350,1400,1400,1450,1500,1600,1550,1650,1650,1750,1650,1800,1850,1900,1700,1950,1900,1950,1900,2000,2000,2000,1000000,1000000];

const hpText=n=>hpFormat.format(Math.ceil(n));
const poses=['punch','kick'].map(pose=>fighters.map((_,i)=>img(pose+i+'.webp')));
const faces=[0,1,2].map(i=>img('matches'+i+'.jpg'));
function domainIntro(c){
 const {id,color,name}=c,u=c.age/c.length,v=reduceEffects?1:Math.min(1,u*4);
 const sheet=Math.floor(id/12),row=Math.floor(id/2)%6,top=cuts[sheet][row],photo=faces[sheet];
 ctx.save();ctx.fillStyle='#050510';ctx.fillRect(0,0,1200,600);
 ctx.shadowColor=color;ctx.shadowBlur=16;
 ctx.save();ctx.translate(600,265);ctx.scale(1,v);
 ctx.beginPath();ctx.moveTo(-600,-128);ctx.lineTo(600,-210);ctx.lineTo(600,130);ctx.lineTo(-600,210);ctx.closePath();
 ctx.fillStyle=color;ctx.fill();ctx.clip();ctx.shadowBlur=0;
 const zoom=reduceEffects?1:1+u*.12;
 if(photo.naturalWidth)ctx.drawImage(photo,id%2?575:61,top+6,398,cuts[sheet][row+1]-top-59,-600*zoom,-260*zoom,1200*zoom,550*zoom);
 const wash=ctx.createLinearGradient(0,-180,0,190);
 wash.addColorStop(0,'#0002');wash.addColorStop(.55,'#0000');wash.addColorStop(1,'#040513ef');ctx.fillStyle=wash;ctx.fillRect(-600,-240,1200,480);
 ctx.restore();
 ctx.textAlign='center';ctx.fillStyle=color;ctx.font='bold 21px system-ui';ctx.fillText(fighters[id].toUpperCase(),600,46);
 ctx.font='bold 25px system-ui';ctx.fillStyle='#fff';ctx.fillText('D O M A I N   E X P A N S I O N',600,405);
 ctx.font='74px Fight, sans-serif';ctx.fillText(name==='Domain Expansion'?fighters[id]:name,600,503,1100);
 ctx.fillStyle=color;ctx.fillRect(600-480*u,543,960*u,4);
 if(!reduceEffects&&u>.79){ctx.globalAlpha=(u-.79)*3;circle(600,300,3200*(u-.79),color)}
 ctx.restore()
}
function realmView(c,age){
 const {id,color}=c,t=reduceEffects?1:age;
 ctx.save();ctx.globalAlpha=Math.min(1,age*6,(realmDuration-age)*2);
 const scene=({0:10,1:16,13:6,14:8,17:2,19:9,20:3,24:12,25:14,29:11,31:6,32:12,33:16,35:17})[id];
 const background=maps[scene];
 ctx.fillStyle='#030412';ctx.fillRect(0,0,1200,600);
 if(background?.naturalWidth)ctx.drawImage(background,0,0,1200,600);
 ctx.fillStyle=id===19?'#007caf33':'#06041480';ctx.fillRect(0,0,1200,600);
 ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2;
 const line=(x,y,X,Y)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()};
 if(id===34||id===24){
  ctx.save();ctx.translate(600,246);
  for(let k=0;k<220;k++){
   const r=80+(k*53+t*180)%620,a=k*2.4+t*.13;
   ctx.strokeStyle=k%3?color:'#fff';line(Math.cos(a)*r,Math.sin(a)*r,Math.cos(a)*(r+28),Math.sin(a)*(r+28))
  }
  ctx.shadowColor=color;ctx.shadowBlur=36;circle(0,0,94,'#fff');circle(0,0,89,'#02010d');ctx.restore()
 }else if(id===35||id===32){
  for(let k=0;k<15;k++){
   const x=(k*373+t*450)%1680-200;
   ctx.lineWidth=k%3+1;line(x,0,x+(id===32?60:k%2?480:-480),540);
  }
 }else if(id===14||id===19||id===1){
  for(let k=0;k<12;k++){
   ctx.beginPath();ctx.moveTo(0,435+k*13);
   for(let x=0;x<=1200;x+=20)ctx.lineTo(x,435+k*13+12*Math.sin(t*3+x/68+k));
   ctx.stroke()
  }
 }else{
  ctx.save();ctx.translate(600,250);
  for(let k=0;k<9;k++){
   ctx.rotate(.15+t*.04);ctx.beginPath();ctx.arc(0,0,78+k*28,0,6.28);ctx.stroke();
   ctx.strokeRect(-82-k*25,-82-k*25,164+k*50,164+k*50)
  }
  ctx.restore()
 }
 for(let k=0;k<52;k++){
  const y=(k*71+t*86)%600,x=(k*237+Math.sin(k+t)*26+30)%1200;
  if(id===13||id===20||id===29)ctx.strokeRect(x,y,12,24);
  else circle(x,id===17?y:600-y,1+k%5,color)
 }
 ctx.restore()
}

function menu(){
 const s=stages[selected],n=Math.min(18,cleared+1);
 const card = $('#card');
 card.innerHTML = '<div class="matchArt" role="img"></div><div class="details"><button id="mapPreview" aria-label="Preview arena"></button><div><small></small><h1></h1><p></p></div><button class="go" id="start">Fight · '+(selected===17?'1 round':'3 rounds')+'</button></div>';
 setMatchArt($('.matchArt'),selected);
 $('.matchArt').setAttribute('aria-label',s[0]+' versus '+s[1]);
 $('.details small').textContent='STAGE '+(selected+1)+' / 18 · '+hpText(health[selected*2])+' vs '+hpText(health[selected*2+1])+' HP';
 $('.details h1').textContent=s[2];
 $('.details p').textContent=s[4];
 const preview = $('#mapPreview');
 preview.style.backgroundImage='url('+maps[selected].src+')';
 preview.onclick=()=>{
   $('#landscape').src=maps[selected].src;
   $('#landscape').alt=s[2];
   $('#where').textContent=s[2];
   $('#mapDialog').showModal();
 };
 $('#start').onclick=()=>begin(false);
 $('#count').textContent=cleared+' / 18 cleared';
 $('#list').replaceChildren();
 stages.forEach((a,i)=>{
  const b=document.createElement('button');
  b.disabled=i>=n;
  b.className=i===selected?'current':'';
  b.style.backgroundImage='linear-gradient(#0d111c33,#0a0916ed),url('+maps[i].src+')';
  b.innerHTML='<span>'+(i+1)+' · '+(i<cleared?'CLEAR':i<n?'OPEN':'LOCKED')+'</span><div><small>'+a[2]+'</small><b>'+a[0]+' <em>vs</em> '+a[1]+'</b></div>';
  b.onclick=()=>{selected=i;menu();card.scrollIntoView({behavior:'smooth'})};
  $('#list').append(b);
 });
 const duelPreview=()=>{
  $('#you').src=sprites[+$('#hero').value].src;
  $('#rival').src=sprites[+$('#boss').value].src;
  $('#place').src=maps[+$('#map').value].src;
 };
 $('#available').textContent=2*n+' fighters · '+n+' '+(n===1?'map':'maps');
 for(const id of ['hero','boss','map']){
  const el=$('#'+id),prev=el.value,items=id==='map'?stages.slice(0,n).map(s=>s[2]):fighters.slice(0,2*n);
  el.replaceChildren(...items.map((name,i)=>new Option(id==='map'?name:name+' · '+hpText(duelHP(i,health[i]))+' HP',i)));
  el.value=prev!==''&&+prev<items.length?prev:String(id==='boss'?1:0);
  el.onchange=duelPreview
 }
 duelPreview()
}
$('#arcade').onclick=()=>$('#card').scrollIntoView({behavior:'smooth'});
$('#spar').onclick=()=>begin(true);
const song=new Audio();
song.loop=true;
let activeTrack='';
function stopSong(rewind){
 song.pause();
 if(rewind&&activeTrack)song.currentTime=0
}
function syncSong(){
 if(!game?.running||muted||document.hidden){stopSong(false);return}
 const track=game.stage===18?'finale.mp3':game.map<17?'map-'+(game.map+1)+'.mp3':'';
 if(!track){stopSong(true);return}
 if(track!==activeTrack){
  activeTrack=track;song.src=track;
  song.volume=game.stage===18?.42:.32
 }
 song.play().catch(()=>{}); // Retry on the next user gesture.
}
document.addEventListener('visibilitychange',syncSong);
window.addEventListener('pagehide',()=>stopSong(false));
window.addEventListener('pointerdown',()=>{if(game?.running&&song.paused)syncSong()});

$('#audio').onclick=()=>{muted=!muted;if(muted)stopDialogue();syncSong();$('#audio').textContent=muted?'Sound off':'Sound on'};
function sound(freq,dur=.13){
 if(muted||!ac)return;
 const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(45,t+dur);v.gain.setValueAtTime(.13,t);v.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(v);v.connect(ac.destination);o.start();o.stop(t+dur)
}
const winLines={
 34:{name:'SATORU GOJO',text:'Nah, I had win',audio:new Audio('gojo-win.wav')},
 35:{name:'RYOMEN SUKUNA',text:'You Fight well',audio:new Audio('sukuna-win.wav')}
};
function stopDialogue(){
 for(const {audio} of Object.values(winLines)){audio.pause();audio.currentTime=0}
 window.speechSynthesis?.cancel();
}
function speakEnglish(text){
 if(muted||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
 const line=new SpeechSynthesisUtterance(text);
 line.lang='en-US';
 const voice=window.speechSynthesis.getVoices().find(v=>/^en[-_]/i.test(v.lang));
 if(voice)line.voice=voice;
 window.speechSynthesis.speak(line)
}
function victoryQuote(g){
 const [a,b]=g.score;
 const line=a===b?null:winLines[g.ids[a>b?0:1]];
 if(!line)return '';
 return '<div class="victoryLine"><b>'+line.name+'</b><q>'+line.text+'</q>'+(muted?'':'<button id="replayVoice">Replay voice</button>')+'</div>'
}
function announceWinner(g){
 if(muted||g.score[0]===g.score[1])return;
 const line=winLines[g.ids[g.score[0]>g.score[1]?0:1]];
 if(!line)return;
 function play(){
  if(muted||game!==g||g.running)return;
  stopDialogue();
  line.audio.play().catch(error=>{
   if(error.name!=='AbortError'&&game===g&&!g.running)speakEnglish(line.text)
  })
 }
 $('#replayVoice').onclick=play;
 play()
}
function begin(free){
 if(!player||room||joining||!gate.hidden)return;
 stopDialogue();
 stopSong(true);
 try{ac??=new AudioContext();ac.resume()}catch{}
 document.documentElement.requestFullscreen?.().catch(()=>{});
 game={free,stage:free?0:selected+1,ids:free?[+$('#hero').value,+$('#boss').value]:[selected*2,selected*2+1],map:free?+$('#map').value:selected,score:[0,0],round:1,botKick:false};
 round();
}
// Feet and combat effects share one ground plane per arena.
const groundY=[513,488,492,502,500,483,508,487,489,492,493,486,511,488,486,512,495,496];
function botTempo(stage,id){
 const r=stage?(stage-1)/17:.28;
 const boss=id===35;
 return {gap:(2.85-1.33*r)*(boss?.80:.90),walk:(82+80*r)*(boss?1.12:1.05),damage:(.61+.42*r)*(boss?1.15:1.08),
  startup:(.44-.24*r)*.94,projectile:.64+.26*r,energy:(3.6+3.6*r)*(boss?1.25:1.08),
  hazard:11-3*r,combo:.52-.18*r};
}
function round(){
 $('#battle').classList.remove('ritual');
 releaseBlock();
 const g=game;dir=0;$('#result').hidden=true;$('#battle').hidden=false;
 const pace=botTempo(g.stage,g.ids[1]);
 const hp=g.ids.map(id=>g.free?duelHP(id,health[id]):health[id]);
 if(g.ids.includes(35))loadShadowArt();
 Object.assign(g,{pace,allies:null,fusion:null,cinema:null,realm:null,t:0,last:performance.now(),p:[0,1].map(i=>({marks:g.ids[i]===3?3:0,x:i?890:310,max:hp[i],hp:hp[i],en:25,charge:0,z:0,vy:0,jumpAt:0,wait:0,dodge:0,nextDodge:0,move:null,stun:0})),shots:[],fx:[],impacts:[],cast:null,moveAt:pace.gap,hazardAt:pace.gap*2.6,trap:null,zone:null,combo:0,link:0,armor:3,wall:60,boost:0,coffin:0,warning:0,until:3,msg:g.free?'Free Duel · Round '+g.round+' / 3':stages[g.stage-1][4],running:true});
 $('#hp').max=g.p[0].max;$('#enemy').max=g.p[1].max;
 $('#left').textContent=fighters[g.ids[0]];$('#right').textContent=fighters[g.ids[1]]+(g.stage===15?['',' · Human',' · Hybrid',' · Cursed'][g.round]:'');
 for(const m of [2,3])$('#keys').children[m].textContent=moveName(0,m);
 syncSong();
 frame=requestAnimationFrame(loop)
}
function tell(msg,seconds=1.1){game.msg=msg;game.until=game.t+seconds}
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const blockButton=$('#block');
const holds=new Set();
function blockInput(key,on){
 if(on&&game?.running)holds.add(key);else holds.delete(key);
 blockButton.setAttribute('aria-pressed',String(holds.size>0));
}
function releaseBlock(){holds.clear();blockInput('b',false)}
function blocking(){
 const g=game,p=g?.p[0];
 return holds.size>0&&g?.running&&g.cast?.side!==0&&!g.cinema&&!g.coffin&&!p.z&&!p.vy&&!(p.lock>g.t||p.freeze>g.t)&&p.stun<=g.t&&p.wait<=g.t&&p.dodge<=g.t;
}
blockButton.onpointerdown=e=>{
 e.preventDefault();blockButton.setPointerCapture(e.pointerId);blockInput(e.pointerId,true)
};
blockButton.onpointerup=blockButton.onpointercancel=blockButton.onlostpointercapture=e=>blockInput(e.pointerId,false);
window.addEventListener('blur',releaseBlock);
document.addEventListener('visibilitychange',releaseBlock);
function finalePair(g){
 const [a,b]=g.ids;
 return (a===34&&b===35)||(a===35&&b===34);
}
function scaledDamage(g,amount,defended){
 const base=Math.round(amount*(defended?.7:1));
 return g.stage===18?Math.round(base*2.1):base;
}
function finaleDamage(value,special){
 if(special)return 10000;
 if(value===5)return 1250; // Seven hits total 8,750.
 if(value===8)return 500;
 if(value===12)return 1000;
 if(value<=16)return 2500;
 return Math.min(10000,value*500);
}
function hit(side, damage, special=false,pierce=false){
 const g=game,v=g.p[1-side],h=g.p[side];
 if(v.curseUntil>g.t||(!special&&v.dodge>g.t))return;
 if(!special&&!pierce&&v.guard>g.t){v.guard=0;v.counter=false;h.stun=g.t+.4;hit(1-side,22);return}
 if(!special&&!pierce&&v.shield>g.t)damage*=.5;

 if(!side&&g.stage===13&&g.armor>0&&!special)damage=Math.ceil(damage*.45);
 if(side&&g.stage===6){g.link=g.t+4;tell('Linked · Resonance now')}
 const defended=side===1&&!pierce&&blocking();
 if(finalePair(g)){
  const multiplier=side&&g.ids[1]===35?1.15:1;
  damage=Math.min(10000,finaleDamage(damage,special)*multiplier);
 }
 else{
  if(side&&!special)damage*=g.pace.damage;
  damage=damage*(special?v.max:g.ids[side]===27?health[27]:h.max)/100;
 }
 damage=scaledDamage(g,damage,defended);

 h.charge++;
 g.impacts.push({x:v.x,y:315,start:g.t,damage,sign:Math.sign(v.x-h.x),color:defended?'#65ffcf':special?'#448bff':side?'#ff906b':'#fff194'});
 loseHP(v,damage,g.t);awaken(g);v.flash=g.t+.18;v.x=clamp(v.x+Math.sign(v.x-h.x)*22,g.wall,1200-g.wall);sound(special?330:134);
 if(h.art?.impact===g.t&&g.ids[side]===0)g.impacts.at(-1).color="#ff2b10";
 if(!special)h.en=Math.min(100,h.en+5);return true;
}
function shot(side,dmg,color,speed=490,y=330){
 const g=game,p=g.p[side];const dx=g.p[1-side].x-p.x;
 g.shots.push({x:p.x+Math.sign(dx)*Math.min(100,Math.abs(dx)*.7),y,side,dmg,color,big:dmg>=27,v:Math.sign(dx||1)*speed*(side?g.pace.projectile:1)});
}
function startFusion(i){
 const g=game,p=g.p[i],dx=g.p[1-i].x-p.x;
 g.fusion={i,age:0,duration:reduceEffects?.35:1.24,x:p.x+Math.sign(dx)*Math.min(100,Math.abs(dx)*.7),y:330};
 p.wait=Math.max(p.wait,g.t+.55);
 tell('HOLLOW PURPLE',.85);sound(185,.95);
}
function advanceFusion(dt){
 const g=game,c=g.fusion;
 c.age+=dt;
 if(c.age<c.duration)return;
 shot(c.i,27,'#c17aff',1100,c.y);
 g.shots.at(-1).purple=true;
 g.fusion=null;sound(96,.5);
}
function plasma(x,y,r,color,phase){
 ctx.save();ctx.translate(x,y);
 const grad=ctx.createRadialGradient(0,0,0,0,0,r*2.3);
 grad.addColorStop(0,'#ffffff');grad.addColorStop(.18,'#fffaff');
 grad.addColorStop(.36,color);grad.addColorStop(.52,color+'7d');grad.addColorStop(1,color+'00');
 circle(0,0,r*2.3,grad);
 for(let k=0;k<4;k++){
  ctx.rotate(1.38);ctx.strokeStyle=k%2?color:'#fff6ff';ctx.lineWidth=k%2?3:1.6;
  ctx.beginPath();ctx.ellipse(0,0,r*(1.2+k*.14),r*.62,phase*.2,phase+k,phase+k+3.7);ctx.stroke()
 }
 ctx.restore()
}
function fusionView(c){
 const u=Math.min(1,c.age/c.duration),a=reduceEffects?0:u*4.8;
 const d=105*Math.max(0,1-(u/.72)**2);
 ctx.save();ctx.fillStyle='rgba(13,3,34,'+(.55*Math.sin(u*2.7))+')';ctx.fillRect(0,-150,1200,900);
 ctx.translate(c.x,c.y);
 ctx.globalCompositeOperation='lighter';
 if(!reduceEffects)for(let j=0;j<54;j++){
  const v=(u*1.8+j*.618)%1;
  ctx.rotate(2.4);ctx.fillStyle=j%2?'#ff4678':'#467fff';ctx.globalAlpha=v;
  ctx.fillRect(24+300*(1-v),0,4+26*v,2)
 }
 ctx.globalAlpha=1;
 if(u<.72)for(const sign of [-1,1])plasma(sign*d*Math.cos(a),sign*d*Math.sin(a),22+26*u,sign>0?'#ff224e':'#135cff',a);
 if(u>.55){
  const r=(u-.55)/.45;
  plasma(0,0,76*Math.sqrt(r),'#a12aff',-a);
  ctx.fillStyle='#e5adff';ctx.fillRect(-190*r,-2,380*r,4)
 }
 ctx.restore()
}
function purpleFlight(q,t){
 ctx.save();ctx.translate(q.x,q.y);ctx.scale(Math.sign(q.v),1);
 const tail=ctx.createLinearGradient(-300,0,0,0);
 tail.addColorStop(0,'#6e12ff00');tail.addColorStop(.7,'#9e35ffab');tail.addColorStop(1,'#fff0ff');
 ctx.fillStyle=tail;ctx.beginPath();ctx.moveTo(-300,0);ctx.lineTo(0,-48);ctx.lineTo(0,48);ctx.fill();
 for(let j=0;j<7;j++){
  ctx.strokeStyle=j%2?'#f9bcff':'#914aff';ctx.lineWidth=2;ctx.beginPath();
  for(let k=0;k<22;k++)ctx.lineTo(-k*12,Math.sin(j*2+k*.46+t*16)*(42-k)*.8);
  ctx.stroke()
 }
 plasma(0,0,54,'#982bff',t*8);ctx.restore()
}
function purpleImpact(h,u){
 ctx.save();ctx.translate(h.x,h.y);ctx.globalAlpha=1-u;
 plasma(0,0,75*(1-u),'#b948ff',u*6);
 if(!reduceEffects)for(let j=0;j<3;j++){
  ctx.strokeStyle=['#faf0ff','#ae5bff','#6862ff'][j];ctx.lineWidth=7*(1-u);
  ctx.beginPath();ctx.ellipse(0,0,40+u*260,40+u*115,j*1.05,0,Math.PI*2);ctx.stroke()
 }
 ctx.restore()
}

function cast(side){
 const g=game,p=g.p[side];if(p.en<100||g.cast)return;for(const f of g.p)f.move=null;
 p.en=0;g.cast={side,start:g.t,x:p.x};sound(975,.64);tell('✦ BLACK MAGIC',.84)
}
function windup(side,m){
 const f=game.p[side],start=game.t,extra=side?game.pace.startup:0,speed=curseSpeed(f,start),delay=(extra+[.105,.17,.14,.29][m])/speed;
 f.move={m,start,face:Math.sign(game.p[1-side].x-f.x||1),contact:start+delay,end:start+(extra+[.29,.46,.48,.68][m])/speed};
 sound(230+m*105,delay);
}
function resolve(side){
 const g=game,t=g.t,f=g.p[side],a=f.move;
 if(!a)return;
 if(f.stun>t||t>=a.end){f.move=null;return}
 if(a.fired||t<a.contact)return;
 a.fired=true;
 const m=a.m,s=g.stage,dx=g.p[1-side].x-f.x;
 if(m<2){
  let struck=false;
  for(const u of enemyUnits(g,side)){
   if(Math.abs(u.x-f.x)<(m?235:200)&&airborne(side)<145){
    hurtUnit(g,u,m?'kick':'punch');struck=true
   }
  }
  if(airborne(1-side)-airborne(side)<(m?105:90)&&airborne(side)-airborne(1-side)<161&&dx*a.face>0&&Math.abs(dx)<=(m?211:174)){if(hit(side,m?12:8)&&!m&&g.ids[side]===21)chargeSpark(g,side,t)}
  else if(!side&&!struck)tell('Get closer',.42);
 }else if(m===3||!side||g.free||s!==1)technique(side,m);else shot(1,s===17&&g.round===3?16:10,s===1?'#ff671c':s===12?'#83edff':'#fd4866',s===1?360:475);

}
function jump(side=0){
 if(game?.online){onlineKey(7);return}
 const g=game;
 if(!g?.running||g.allies?.intro||g.fusion||g.cinema||g.cast||(!side&&(g.coffin||blocking())))return;
 const f=g.p[side];
 if(f.freeze>g.t||f.lock>g.t||f.z||f.vy||g.t<f.jumpAt||f.stun>g.t||f.dodge>g.t)return;
 f.vy=800;f.jumpAt=g.t+(side?4.5:.89);
 sound(470,.16);
}
function airborne(i){
 const f=game.p[i];
 return Math.max(f.z,i&&game.stage===5?100*Math.abs(Math.sin(game.t*2)):0)
}
function act(m){
 if(game?.online){onlineKey(m);return}
 const g=game;if(!g?.running||g.allies?.intro||g.fusion||g.cinema||g.cast)return;
 const [p,b]=g.p,t=g.t,d=Math.abs(p.x-b.x),s=g.stage;
 if(p.lock>t||p.freeze>t||(p.seal>t&&[2,3,4,6].includes(m))||(holds.size&&!g.coffin)||p.wait>t||p.stun>t)return;
 if(g.coffin){windup(0,m);p.move.fired=true;g.coffin-=m===2?3:1;p.wait=t+.17;if(g.coffin<=0){g.coffin=0;tell('Free!')}return}
 if(m===6){
  if(g.ids[0]!==34||p.en<40)return;
  p.en-=40;startFusion(0);return
 }
 if(m===4){cast(0);return}
 if(m===5){if(p.nextDodge<=t){p.dodge=t+.37;p.nextDodge=t+.85;p.x=clamp(p.x+Math.sign(p.x-b.x)*90,g.wall,1200-g.wall);sound(650)}return}
 if(m===3&&p.amber)return;
 const cost=[0,0,20,55][m];if(p.en<cost)return;p.en-=cost;p.wait=t+[.29,.46,.56,.78][m]/curseSpeed(p,t);windup(0,m);
}
const techniques=`Divergent Fist|Domain Expansion
Fireball|Coffin of the Iron Mountain
Simple Domain|Quick Draw
Lucky Escape|Miracles
Gorilla Mode|Unblockable Drumming Beat
Heavy Swing|Hammer Smash
Stop!|Cursed Speech
Rapid Jab|Four Arm Combo
Blood Arrow|Piercing Blood
Wing King|Decay
Resonance|Hairpin
Rot Technique|Decay
Crows|Bird Strike
Burial|Coffin Domain
Shadow Trap|Chimera Shadow Garden
Receipt Drop|Contractual Re-Creation
Boogie Woogie|Clap Counter
Roots|Ceremonial Sea of Light
Ratio Technique|Ratio Strike
Spirit Summon|Horizon of the Captivating Skandha
Recovery|Idle Death Gamble
Lightning Discharge|Mythical Beast Amber
Piercing Blood|Supernova
Frost Calm|Icefall
Star Rage|Domain Expansion
Insect Armor|Threefold Affliction
Simple Domain|Counter Cut
Heavenly Restriction|Inverted Spear of Heaven
Rush|Split Soul Katana
Projection Sorcery|Time Cell Moon Palace
Domain Capsule|Miracle Cannon
Transfiguration|Self-Embodiment of Perfection
Spirit Burst|Authentic Mutual Love
Curse Swarm|Womb Profusion
Blue|Unlimited Void
Dismantle|Malevolent Shrine`.split('\n').map(row=>row.split('|'));
function moveName(i,m){
 const id=game.ids[i];
 if(id===29&&game.stage===15&&game.round<3)return m===3?'Projection Rush':'Projection Sorcery';
 if(id===34&&game.stage===18&&m===2)return game.p[1].hp<=game.p[1].max*.65?'Red':'Blue';
 return techniques[id][m-2]
}
const realmDuration=4.5;
function pulseRealm(g){
 const r=g.realm;
 if(!r)return;
 const age=g.t-r.start;
 if(age>=realmDuration){g.realm=null;return}
 if(age<r.next)return;
 const victim=g.p[1-r.i];
 const defended=r.i===1&&blocking();
 // Nine pulses, starting on release. No knockback or energy gain from passive damage.
 let amount;
 if(finalePair(g))amount=r.id===35?(r.next===0?1200:1100):1000;
 else {
  const fraction=r.id===35?.036:r.id===34?.032:.012;
  amount=victim.max*fraction*(r.i?g.pace.damage:1);
 }
 r.next+=.5;
 if(victim.curseUntil>g.t)return;
 for(const u of enemyUnits(g,r.i))hurtUnit(g,u,'domain');
 const damage=Math.max(1,scaledDamage(g,amount,defended));
 loseHP(victim,damage,g.t);awaken(g);
 victim.flash=g.t+.09;
 g.impacts.push({x:victim.x,y:315,start:g.t,damage,sign:0,pulse:true,color:defended?'#65ffcf':r.color});
}
function technique(i,m,released=false){
 const g=game,id=g.ids[i],f=g.p[i],v=g.p[1-i],t=g.t,strong=m===3;
 const name=moveName(i,m),dir=Math.sign(v.x-f.x||1),d=Math.abs(f.x-v.x);
 const color=['#56deff','#ff6029','#a2b9ff','#ffe497','#ffda61','#ff945a','#dbbfff','#86eb99','#e92554','#ff4265','#ff965d','#bcf336','#b998ff','#c39a69','#6955ed','#eec788','#fff786','#63ec9a','#ffdb65','#32baff','#67ffa6','#fff557','#ff2748','#8feaff','#ffad64','#d790ff','#aadfff','#72efc3','#77ffaf','#b470ff','#27ffdf','#c899ff','#86fff0','#e167ff','#697bff','#ff264b'][id];
 const domain=strong&&[0,1,13,14,17,19,20,24,25,29,31,32,33,34,35].includes(id)&&name!=='Projection Rush';
 if(name==='Hollow Purple'){startFusion(i);return}
 if(!released&&name===arts[id]&&!domain&&id!==3&&id!==10&&!(f.lock>t)){
  f.echo={id,start:t,x:f.x,y:v.x,dir,delay:.34,impact:t+.34}
 }
 if(domain&&!released){
  if(!g.cinema){
   g.cinema={i,id,name,color,age:0,length:reduceEffects?.45:1.85};
   $('#battle').classList.add('cinema');reset();sound(185,.95);
   return
  }
 }
 if(domain){
  g.realm={i,id,name,color,start:t,next:0};
  pulseRealm(g);
 }
 const power=i&&!finalePair(g)?(g.stage===1?.36:.65):1;
 function strike(n,freeze=0){if(hit(i,n*power)&&freeze)v.stun=Math.max(v.stun,t+freeze)}
 function burst(n,count,delay=.19){f.burst={n:n*power,count,next:t+.1,delay:i?Math.max(delay,g.pace.combo):delay}}
 function bolt(n,speed=700){shot(i,n*power,color,speed)}
 function dash(){f.x=clamp(v.x-dir*125,g.wall,1200-g.wall)}
 function heal(seconds){f.healing=t+seconds}
 sound(strong?900:480,.35);tell(name,1.25);
 g.fx.push({i,id,name,color,domain,start:t,duration:domain?2.2:strong?1.15:.7});
 if(!strong&&!i&&!g.free&&![2,20,30,34].includes(id)){ability(m);return}
 if(!strong){
  switch(id){
   case 2:case 26:f.counter=false;f.guard=t+1.6;break;
   case 3:f.dodge=t+.8;break;
   case 4:case 5:case 7:case 24:dash();strike(18);break;
   case 6:strike(8,1.25);break;
   case 9:case 11:bolt(10);g.shots.at(-1).rot=true;break;
   case 10:strike(16);break;
   case 13:case 17:case 23:strike(10,.75);break;
   case 14:case 15:f.drop={x:v.x,time:t+.8};break;
   case 16:[f.x,v.x]=[v.x,f.x];strike(16);break;
   case 18:strike(d<240&&t%4<1.6?33:10);break;
   case 19:case 32:case 33:burst(5,3,.35);break;
   case 20:heal(4);break;
   case 21:strike(10+Math.min(12,f.charge*3));f.charge=0;break;
   case 25:f.shield=t+3;break;
   case 27:case 28:case 29:case 31:dash();strike(14,id===29?1:.2);break;
   case 30:g.shots=g.shots.filter(q=>q.side===i);f.guard=t+.7;bolt(14);break;
   case 34:
    if(name==='Blue')v.x=clamp(f.x+dir*130,g.wall,1200-g.wall);
    if(name==='Red')v.x=clamp(v.x+dir*180,g.wall,1200-g.wall);
    shot(i,16*power,name==='Blue'?'#428dff':name==='Red'?'#ff3838':'#cc68ff',740);break;
   default:bolt(16)
  }
  return
 }
 switch(id){
  case 0:strike(22,.55);burst(5,2);break;
  case 1:burst(8,4,.36);break;
  case 2:case 26:f.guard=t+2;f.counter=true;break;
  case 3:f.miracle=true;f.dodge=t+.65;break;
  case 4:dash();v.shield=0;strike(22);burst(6,2);break;
  case 5:dash();strike(31,.65);break;
  case 6:strike(21,1.8);f.wait=t+1.25;break;
  case 7:dash();burst(8,4);break;
  case 8:bolt(32,1200);break;
  case 9:case 11:strike(8);burst(5,5,.48);break;
  case 10:burst(10,3);break;
  case 12:bolt(34,990);break;
  case 13:if(i){g.coffin=3;g.escape=t+3}else strike(23,1.6);break;
  case 14:burst(6,5,.32);v.stun=t+.6;break;
  case 15:f.drop={x:v.x,time:t+.85,heavy:true};break;
  case 16:[f.x,v.x]=[v.x,f.x];g.zone=null;strike(28,.5);break;
  case 17:strike(20,1.3);burst(5,2);break;
  case 18:dash();strike(t%4<1.6?42:26);break;
  case 19:for(let k=0;k<5;k++)shot(i,7*power,color,340+k*155,270+k*29);break;
  case 20:heal(5);f.shield=t+3;break;
  case 21:f.amber=t+8;burst(8,5,.55);break;
  case 22:for(let k=0;k<5;k++)shot(i,7*power,color,700+k*90,255+k*34);break;
  case 23:strike(12,1);burst(10,2,.38);break;
  case 24:dash();g.armor=0;strike(34);break;
  case 25:f.shield=t+2;burst(10,3);break;
  case 27:dash();v.guard=v.shield=v.healing=0;v.burst=null;g.boost=0;g.trap=null;strike(28);break;
  case 28:dash();v.shield=0;strike(33);break;
  case 29:dash();strike(23,domain?1.5:.65);break;
  case 30:shot(i,36*power,color,1020);break;
  case 31:strike(30,.65);break;
  case 32:burst(g.round===3?10:7,4,.25);break;
  case 33:burst(g.round===3?9:6,5,.3);break;
  case 34:v.move=null;g.zone=null;g.shots=[];v.stun=Math.max(v.stun,t+2);break;
  case 35:break // Damage runs for the full domain duration.
 }
}
function tickPowers(dt){
 const g=game,t=g.t;
 g.fx=g.fx.filter(e=>t-e.start<e.duration);
 g.p.forEach((f,i)=>{
  const v=g.p[1-i],a=f.burst;
  if(f.healing>t)f.hp=Math.min(f.max,f.hp+dt*f.max*.05);
  if(f.amber&&t>=f.amber){f.hp=0;return}
  if(f.guard>t&&f.counter&&Math.abs(f.x-v.x)<235){f.guard=0;f.counter=false;hit(i,32)}
  if(a&&a.next<=t){hit(i,a.n);a.next=t+a.delay;if(!--a.count)f.burst=null}
  if(f.drop&&t>=f.drop.time){if(Math.abs(v.x-f.drop.x)<145)hit(i,f.drop.heavy?32:15);f.drop=null}
 })
}

function ability(m){
 const g=game,[p,b]=g.p,t=g.t,d=Math.abs(p.x-b.x),s=g.stage;
 sound(m===3?840:540,.28);
 if(m===3){shot(0,s===17&&g.round===3?41:27,s===18&&g.round===1?'#ff3046':'#e893ff',660);if(s===18&&g.round===1)b.x=clamp(b.x+Math.sign(b.x-p.x)*150,60,1140);return}
 switch(s){
 case 2:hit(0,d<235?21:9);break;
 case 3:if(g.warning>t){g.warning=0;hit(0,30);tell('Charge clash!')}else if(d<260)hit(0,19);else tell('Get closer');break;
 case 4:g.combo=0;b.stun=t+1.65;hit(0,10);tell('Stop!');break;
 case 5:shot(0,21,'#ffbf74',850);break;
 case 6:hit(0,g.link>t?33:8);g.link=0;break;
 case 7:shot(0,18,'#bec5ff');break;
 case 8:g.trap=p.x;tell('Shadow trap set');break;
 case 9:[p.x,b.x]=[b.x,p.x];g.zone=null;hit(0,18);break;
 case 10:hit(0,d<240&&t%4<1.6?33:9);break;
 case 11:g.boost=t+5;tell('Jackpot · healing',5);break;
 case 12:g.wall=Math.max(60,g.wall-95);shot(0,19,'#ff526a',920);break;
 case 13:if(d<220){g.armor=0;hit(0,22);tell('Armor broken')}else tell('Get closer');break;
 case 14:if(g.warning>t){g.warning=0;hit(0,36);b.stun=t+1.4;tell('Perfect parry')}else p.dodge=t+.5;break;
 case 15:p.x=b.x+Math.sign(p.x-b.x)*120;hit(0,17);break;
 case 16:shot(0,24,'#70ecff',760);b.x=clamp(b.x+Math.sign(b.x-p.x)*125,60,1140);break;
 case 17:g.boost=t+4;g.summonAt=t;break;
 case 18:if(g.round===1)b.x=p.x+Math.sign(b.x-p.x)*120;if(g.round===2){b.stun=t+2;g.zone=null;g.shots=[]}shot(0,g.round===3?27:14,g.round===1?'#367aff':'#bc83ff',690);break;
 default:shot(0,16,'#6ddafa')
 }
}
function update(dt){
 if(game.allies?.intro){tickRitual(game,dt);return}
 if(game.fusion){advanceFusion(dt);return}
 if(game.cinema){
  const c=game.cinema;c.age+=dt;
  if(c.age>=c.length){
   game.cinema=null;$('#battle').classList.remove('cinema');
   technique(c.i,3,true);sound(110,.8);
   if(game.p.some(f=>f.hp<=0))finish();
  }
  return
 }
 const g=game,[p,b]=g.p,s=g.stage;
 if(s===18&&!g.redPhase&&b.hp<=b.max*.65){
  g.redPhase=true;$('#keys').children[2].textContent=moveName(0,2)
 }
 pulseRealm(g);
 if(p.hp>0&&b.hp>0){awaken(g);if(g.allies)advanceAllies(g,dt)}
 if(p.hp<=0||b.hp<=0){finish();return}
 if(g.allies?.intro)return
 tock: {
 if(g.cast){
  const c=g.cast,u=g.p[c.side],v=g.p[1-c.side],age=g.t-c.start;
  u.x=c.x+(v.x-Math.sign(v.x-c.x)*118-c.x)*clamp((age-.34)/.3,0,1);
  if(age>=.68){for(const u of enemyUnits(g,c.side))hurtUnit(g,u,'magic');const before=v.hp;if(hit(c.side,45,true)&&g.ids[c.side]===0){v.x=clamp(v.x+Math.sign(v.x-u.x)*100,g.wall,1200-g.wall);g.impacts.at(-1).color='#ff3018'}g.cast=null;tell('−'+hpText(before-v.hp)+' HP');u.wait=g.t+.35}
  break tock;
 }
 const t=g.t;
 advanceArts(g,t,(i,n,pierce)=>hit(i,i&&s===1?n*.5:n,false,pierce));
 for(const f of g.p){
  if(f.freeze>t)f.stun=Math.max(f.stun,f.freeze);
  if(f.rika)stepRika(g,g.p.indexOf(f))
 }
 if(!p.hp||!b.hp){finish();return}
 tickPowers(dt);
 if((s!==1||t>5)&&s!==5&&!b.move&&!g.warning&&g.shots.some(q=>!q.purple&&!q.side&&(b.x-q.x)/q.v>.21&&(b.x-q.x)/q.v<.32))jump(1);
 for(const f of g.p)if(f.z||f.vy){
  f.z+=f.vy*dt-1000*dt*dt;
  f.vy-=2000*dt;
  if(f.z<=0){f.z=f.vy=0;f.landed=t;sound(95,.09)}
 }
 for(const f of g.p)f.en=Math.min(100,f.en+dt*(f===b?g.pace.energy:9));
 if(!(p.lock>t)&&!blocking()&&!g.coffin&&p.stun<=t)p.x+=dir*dt*385*curseSpeed(p,t);
 const d=Math.abs(p.x-b.x),face=Math.sign(p.x-b.x||1);
 if(g.boost>t&&s===11)p.hp=Math.min(p.max,p.hp+dt*p.max*.05);
 if(g.boost>t&&s===17&&t>=g.summonAt){shot(0,8,'#6dfff0');g.summonAt=t+1}
 if(g.trap!=null&&b.z<45&&Math.abs(b.x-g.trap)<80){g.trap=null;b.stun=t+1.5;hit(0,19)}
 if(g.zone&&t>=g.zone.end){if((s!==9||p.z<55)&&Math.abs(p.x-g.zone.x)<g.zone.r){hit(1,12);if(s===9)p.stun=t+.9}g.zone=null}
 if(g.coffin&&t>g.escape){hit(1,21);g.coffin=0}
 if(g.warning&&t>g.warning&&!(b.freeze>t)){g.warning=0;b.x=p.x-face*110;hit(1,17)}
 if(t>=g.hazardAt&&!(b.lock>t||b.seal>t)&&b.stun<=t&&!b.move&&!b.burst&&!g.coffin&&!b.drop){
  g.hazardAt=t+g.pace.hazard;
  if([3,4,7,8,9,10,11,12,14,17].includes(s)||s===18&&b.hp<=b.max*.65)
   g.moveAt=Math.max(g.moveAt,t+g.pace.gap+.65);
  if(s===3||s===14){g.warning=t+1.65;tell(s===3?'Hammer rising · Gorilla Mode!':'Dash incoming · Simple Domain!',1.65)}
  if(s===4){g.combo=4;g.tick=t+.9;tell('Four strikes · Stop!',1.5)}
  if(s===7){g.coffin=3;g.escape=t+3}
  if([8,9,11].includes(s)||s===18&&b.hp<=b.max*.65)g.zone={x:p.x,r:s===18?210:135,end:t+1.6};
  if(s===10||s===17)for(let i=0;i<3;i++)shot(1,3,s===10?'#39eafa':'#db67ed',310+i*200,292+i*35);
  if(s===12)g.wall=Math.min(450,g.wall+58);
  if(s===18&&b.hp<=b.max*.3)shot(1,15,'#fff6b0',800)
 }
 if(g.combo&&t>=g.tick&&!(b.freeze>t)){g.combo--;g.tick=t+g.pace.combo;hit(1,4)}
 if(b.stun<=t&&!(b.lock>t)&&!g.warning){
  if(d>145&&!b.move){
   const chase=d>350&&g.moveAt-t<.65?1.45:1;
   b.x+=face*dt*g.pace.walk*curseSpeed(b,t)*chase
  }
  if(!b.move&&t>=g.moveAt&&b.wait<=t&&!b.burst&&!g.combo&&!g.coffin&&!b.drop&&!g.zone){
   if(g.free&&startCurse(b,g.ids[1],t))curseCue();
   g.moveAt=t+g.pace.gap/curseSpeed(b,t);
   if(b.seal>t)windup(1,0);
   else if(!b.move&&tryArt(1)){}
   else if(b.en>=100&&!p.move){cast(1);b.used=false;break tock}
   else if(!b.used&&b.en>=55&&!b.amber){b.en-=55;b.used=true;windup(1,3)}
   else if(d<175){
    windup(1,g.botKick?1:0);
    g.botKick=!g.botKick;
   }else windup(1,2);
  }
 }
 resolve(0);if(g.cinema||g.fusion||g.allies?.intro)return;resolve(1);if(g.cinema||g.fusion||g.allies?.intro)return;
 for(const q of g.shots){
  q.x+=dt*q.v;
  for(const u of enemyUnits(g,q.side)){
   if(Math.abs(q.x-u.x)<55&&q.y>448-shadowArt[u.k].height&&q.y<460&&!q.touched?.has(u)){
    (q.touched??=new Set()).add(u);hurtUnit(g,u,q.purple?'purple':'shot')
   }
  }
  const feet=448-airborne(1-q.side);if(q.y<=feet+15&&q.y>=feet-225&&Math.abs(q.x-g.p[1-q.side].x)<52){const landed=hit(q.side,q.purple&&!finalePair(g)?Math.min(q.dmg,10000*100/g.p[q.side].max):q.dmg);
 if(landed&&q.purple){const impact=g.impacts.at(-1);impact.purple=true;impact.color='#efacff';impact.y=q.y;sound(65,.36)}
 if(landed&&q.rot)g.p[q.side].burst={n:2,count:3,next:t+.5,delay:.5};q.dead=true}}
 g.shots=g.shots.filter(q=>!q.dead&&q.x>0&&q.x<1200);
 if(Math.abs(p.x-b.x)<120){
  p.x=clamp(b.x+face*120,g.wall,1200-g.wall);
  b.x=p.x-face*120;
 }
 for(const f of g.p)f.x=clamp(f.x,g.wall,1200-g.wall)
 }
 g.t+=dt;g.impacts=g.impacts.filter(a=>g.t-a.start<.52);
 if(p.hp<=0||b.hp<=0)finish();
}
function circle(x,y,r,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
}
function label(msg,x,y,color='#fff'){
 ctx.fillStyle=color;ctx.font='bold 21px system-ui';ctx.textAlign='center';ctx.shadowColor='#090819';ctx.shadowBlur=8;ctx.fillText(msg,x,y,1060);ctx.shadowBlur=0
}
const hpFormat=new Intl.NumberFormat('en-US');
function hudText(id,text){
 const el=document.getElementById(id);
 if(el.textContent!==text)el.textContent=text;
}
function render(){
 const g=game,[p,b]=g.p,t=g.t,s=g.stage;
 ctx.fillStyle='#191926';ctx.fillRect(0,0,1200,600);
 ctx.save();
 const last=g.impacts.at(-1),elapsed=last?t-last.start:1;
 if(!reduceEffects&&elapsed>=0&&elapsed<.15&&!last.pulse&&!g.cinema&&!g.allies?.intro){
  const kick=(1-elapsed/.15)**2*(last.purple?7:3);
  ctx.translate(kick*Math.cos(elapsed*92)*last.sign,kick*.55*Math.sin(elapsed*111))
 }
 drawArena(ctx,maps[g.map],g);
 ctx.restore();
 if(g.allies?.intro){ritualView(g);return}
 if(g.cinema){domainIntro(g.cinema);return}
 if(g.realm&&t-g.realm.start<realmDuration)realmView(g.realm,t-g.realm.start);
 ctx.fillStyle=g.cast?'#05051cbd':'transparent';ctx.fillRect(0,0,1200,600);
 ctx.save();ctx.translate(0,groundY[g.map]-448);
 if(g.allies)drawAllies(g);
 for(let i=0;i<2;i++){if(g.p[i].rika)paintRika(g,i);if(g.p[i].summoned)for(let k=0;k<3;k++)drawPet(g,i,k)}
 for(const f of g.p)if(f.drop)circle(f.drop.x,445,70,'#ff8b4677');
 for(const e of g.fx){
  const u=(t-e.start)/e.duration,x=g.p[1-e.i].x;
  ctx.save();ctx.strokeStyle=e.color;ctx.fillStyle=e.color;
  if(e.domain){ctx.globalAlpha=.21*(1-u);ctx.fillRect(0,0,1200,600)}
  ctx.globalAlpha=.85*(1-u);ctx.lineWidth=4;ctx.shadowColor=e.color;ctx.shadowBlur=12;
  ctx.translate(x,330);
  for(let k=0;k<3;k++){
   ctx.beginPath();ctx.arc(0,0,(e.domain?330:120)*(u+.1)+k*17,t*3+k*2,t*3+k*2+1.85);ctx.stroke()
  }
  if(e.domain)for(let k=0;k<18;k++){
   ctx.rotate(Math.PI/9);ctx.fillRect(100+Math.sin(t*7+k)*45,0,120,3)
  }
  ctx.restore()
 }
 if(g.zone){ctx.fillStyle='#e13b496e';ctx.fillRect(g.zone.x-g.zone.r,120,g.zone.r*2,338);label(s===9?'ROOTS':s===8?'DROP':s===11?'LIGHTNING':g.round===2?'RIFT':'FINAL PRESSURE',g.zone.x,190)}
 if(g.trap!=null)circle(g.trap,445,40,'#29115ada');
 if(s===12){ctx.fillStyle='#9bf5ff90';ctx.fillRect(0,0,g.wall-60,600);ctx.fillRect(1260-g.wall,0,g.wall-60,600)}
 g.p.forEach((f,i)=>{
  const face=Math.sign(g.p[1-i].x-f.x||1),a=artPose(f,t)||f.move,charge=g.cast?.side===i;
  const air=airborne(i)+artLift(f,t),scale=i&&s===15?1+g.round*.075:1;
  ctx.save();ctx.translate(f.x,448);ctx.scale(face*scale,scale);ctx.save();
  ctx.scale(Math.max(30,100-air*.22),Math.max(6,16-air*.035));
  const shade=ctx.createRadialGradient(0,0,0,0,0,1);
  shade.addColorStop(0,'#02020ae6');shade.addColorStop(.5,'#08051488');shade.addColorStop(1,'#09061300');
  ctx.globalAlpha=clamp(1-air/280,.22,1);ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
  const age=charge?t-g.cast.start:0;
  const defending=g.online?f.guarding:!i&&blocking();
  if(!defending)f.guardStart=null;
  else f.guardStart??=t;
  const raised=reduceEffects?1:clamp((t-f.guardStart)/.13,0,1);
  const extended=!defending&&(charge?age>.48:a&&a.fired&&t<a.end-.065);
  const kick=a?.m===1,spell=a?.m>=2,big=a?.m===3;
  const wind=a&&!a.fired?clamp((t-a.start)/(a.contact-a.start),0,1):0;
  const reach=kick?173:138;
  const lift=kick?-145:-161;
  const glow=big?'#dc70ff':'#3deaff';
  ctx.translate(extended?0:-wind*12,-air);
  if(f.z>0){
   if(extended&&!spell&&!charge){
    const angle=clamp((air-airborne(1-i))*.004,-.25,.62);
    ctx.translate(-Math.sin(angle)*100,0);ctx.rotate(angle)
   }else if(!a)ctx.rotate(-f.vy*.00013);
  }else if(t-f.landed<.14){
   const dust=(t-f.landed)*400;
   for(const sign of [-1,1])circle(sign*(38+dust),-dust*.24,13-dust*.2,'#dbedff66')
  }
  const travel=f.x-(f.lastX??f.x);f.lastX=f.x;
  if(!reduceEffects){
   if(!air&&!a&&!charge&&!defending&&Math.abs(travel)>.05&&Math.abs(travel)<24){
    f.stride=((f.stride||0)+Math.abs(travel)/106)%1;
    ctx.translate(0,-Math.abs(Math.sin(f.stride*Math.PI*2))*4);
    ctx.rotate(face*Math.sign(travel)*.069)
   }
   if(f.flash>t&&!defending){
    const recoil=Math.sin(clamp((f.flash-t)/.18,0,1)*Math.PI);
    ctx.translate(-recoil*7,0);ctx.rotate(-recoil*.085)
   }
  }
  ctx.rotate(f.dodge>t?-.29:-.095*wind);
  if(f.guard>t||f.shield>t||f.healing>t){ctx.strokeStyle=f.healing>t?'#66ffad':'#96daff';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,-106,120,135,0,0,Math.PI*2);ctx.stroke()}
  if(f.dodge>t)ctx.globalAlpha=.48;
  if(f.flash>t)ctx.filter='brightness(1.85)';
  const pose=poses[kick?1:0][g.ids[i]],active=extended&&pose.naturalWidth;
  const sprite=active?pose:sprites[g.ids[i]];
  if(f.curseUntil>t)curseAura(t,f.curseUntil-t);
  const guardSprite=poses[0][g.ids[i]];
  if(defending&&guardSprite.naturalWidth){
   const recoil=reduceEffects?0:clamp((f.flash-t)/.18,0,1)||0;
   ctx.filter='none';
   raiseGuard(ctx,guardSprite,g.ids[i],226-4*raised+Math.sin(5*t)*1.3,raised,recoil);
  }else if(sprite.naturalWidth){
   const height=active?222:230+Math.sin(5*t)*1.6,width=height*sprite.naturalWidth/sprite.naturalHeight;
   if(f.art?.id===29&&f.lock>t)for(let j=1;j<5;j++){
    ctx.save();ctx.globalAlpha=.32/j;ctx.drawImage(sprite,(f.art.x-f.x)*face*j/5-width/2,-height,width,height);ctx.restore()
   }
   ctx.drawImage(sprite,active?reach-width:-width/2,-height,width,height);
  }
  if(extended&&!spell&&!charge){
   ctx.lineCap='round';
   for(let n=0;n<3;n++){
    ctx.strokeStyle=['#fffbe1','#ffbd5799','#ffeabb77'][n];ctx.lineWidth=4-n;
    ctx.beginPath();ctx.moveTo(25+n*12,lift+23+n*7+(kick?79:0));
    ctx.quadraticCurveTo(98,lift+27+n*7,reach,lift+n*6);ctx.stroke()
   }
  }
  if(spell){
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=glow;
   ctx.shadowColor=glow;ctx.shadowBlur=12;ctx.lineWidth=big?5:3;
   const size=(big?88:50)*(a.fired?1+(t-a.contact)*3:wind);
   ctx.globalAlpha=a.fired?clamp(1-(t-a.contact)*3,0,1):.8;
   for(let n=0;n<3;n++){
    ctx.beginPath();ctx.arc(extended?124:57,-147,size+n*7,t*13+n*2,t*13+n*2+1.65);ctx.stroke()
   }
   circle(extended?124:57,-147,10+wind*22,glow);ctx.restore()
  }
  if(defending)guardPose(g.ids[i],t,f.flash>t);
  if(g.ids[i]===3&&!active)cheek(f,t,face,defending);
  if(charge&&g.ids[i]===0)redFire(extended?138:74,-161,t);
  else if(charge){ctx.globalCompositeOperation='lighter';ctx.shadowBlur=20;ctx.shadowColor=i?'#ff4e03':'#058aff';for(let k=0;k<23;k++){const u=(t*2+k/23)%1;ctx.globalAlpha=1-u;circle((extended?138:74)-u*112,-161+18*Math.sin(6*k+t*27)-u*30,20-u*13,i?'#ff541b':'#167dff')}}
  ctx.restore();

  if(i&&s===13&&g.armor){ctx.strokeStyle='#ffd885';ctx.lineWidth=5;ctx.strokeRect(f.x-77,234,154,195)}
 });
 for(let i=0;i<2;i++){paintArt(g,i);const f=g.p[i];if(f.curseUntil>t)label("BLACK CURSE · "+(f.curseUntil-t).toFixed(1)+"s",clamp(f.x,118,1082),185-airborne(i)*.4,"#eacaff")}
 if(g.coffin){ctx.fillStyle='#211b2dd9';ctx.fillRect(p.x-75,215,150,235);label('Crows! '+Math.ceil(g.escape-t),p.x,300)}
 for(const q of g.shots){
  if(q.purple){purpleFlight(q,t);continue}
  ctx.save();ctx.shadowBlur=14;ctx.shadowColor=q.color;
  const r=q.big?34:19;
  for(let k=6;k>=0;k--){ctx.globalAlpha=1-k/7;circle(q.x-Math.sign(q.v)*k*r*.62,q.y,r*(1-k*.13),q.color)}
  circle(q.x,q.y,r*.58,'#fff');ctx.restore()
 }
 for(const h of g.impacts){
  const u=(t-h.start)/.52;
  if(h.purple)purpleImpact(h,u);
  ctx.save();ctx.globalAlpha=Math.min(1,2-2*u);
  if(u<.46)for(let k=0;k<11;k++){
   ctx.save();ctx.translate(h.x-36*h.sign,h.y);ctx.rotate(k*2.4);ctx.fillStyle=k%2?h.color:'#fff';
   ctx.fillRect(12+u*155,0,(1-u*2)*(24+k*5),4);ctx.restore()
  }
  label('−'+h.damage,h.x,(h.pulse?261:207)-47*u,h.color);ctx.restore()
 }
 if(g.fusion)fusionView(g.fusion);
 ctx.restore();
 if(g.realm&&t-g.realm.start<realmDuration){
  const r=g.realm;
  label(r.name+'  ·  '+(realmDuration-t+r.start).toFixed(1)+'s',600,107,r.color)
 }
 if(t<g.until)label(g.msg,600,140);
 else if(s===10&&t%4<1.6)label('7:3 OPEN',600,140);
 for(const [id,f] of [['hp',p],['enemy',b]]){
  const bar=document.getElementById(id);
  if(bar.value!==f.hp||!bar.dataset.ready){
   bar.value=f.hp;bar.dataset.ready='1';
  }
  hudText(id+'Num',hpText(f.hp)+' / '+hpText(f.max)+' HP');
 }
 if(!g.online)hudText('time',s===18?'FINAL':'R'+g.round+' · '+g.score.join('–'));
 const en=Math.floor(p.en),meter=$('#energy progress');
 if(meter.value!==en||!meter.dataset.ready){meter.dataset.ready='1';meter.value=en;$('#energy span').textContent='ENERGY '+en}
 artHUD(g);curseHUD(g);
 $('#rika').hidden=g.ids[0]!==32||!!p.called||!!g.cast;
 $('#summon').hidden=g.ids[0]!==35||!!g.allies||!!g.cast;
 $('#purple').hidden=g.ids[0]!==34||!!g.cast;
 $('#purple').disabled=p.en<40||!!g.fusion||p.wait>t||p.stun>t;
 $('#magic').hidden=!!g.cast||p.en<100;
 for(const [m,button] of [...$('#keys').children].entries())button.disabled=(m===3&&!!p.amber)||!g.coffin&&p.en<[0,0,20,55][m]
}
function loop(now){
 const g=game;if(!g?.running)return;
 const dt=clamp((now-g.last)/1000,0,.045);g.last=now;
 if(innerWidth>innerHeight&&!document.hidden){update(dt);render()}
 if(g.running)frame=requestAnimationFrame(loop)
}
function finish(){
 $('#battle').classList.remove('ritual');
 releaseBlock();
 stopSong(false);
 const g=game;g.running=false;const [a,b]=g.p;
 const winner=a.hp===b.hp?-1:a.hp>b.hp?0:1;
 if(winner>=0)g.score[winner]++;
 const replay=!g.free&&winner<0;
 const done=(g.stage===18||g.round===3)&&!replay,win=g.score[0]>g.score[1];
 let title=winner<0?'Draw':winner===0?'Round won':'Round lost',reward='';
 if(g.free){
  reward='Round '+g.round+' of 3';
  if(done)title=g.score[0]===g.score[1]?'Match drawn':win?'Match won':'Match lost';
 }
 if(done&&!g.free){
  title=win?g.stage===18?'Jujutsu champion':'Stage clear':'Try again';
  if(win&&g.stage>cleared){
   cleared=g.stage;selected=Math.min(17,cleared);
   try{saveProgress()}catch{$('#note').textContent='Progress is available for this session only.'}
   if(cleared<18){const next=stages[cleared];reward='Stage '+(cleared+1)+' unlocked · '+next[0]+' + '+next[1]+' · '+next[2];speakEnglish(reward)}
   else reward='All 36 fighters and 18 arenas unlocked';
  }
 }
 const quote=done?victoryQuote(g):'';
 const next=done&&!g.free&&win&&g.stage<18;
 $('#result').innerHTML='<div><small>'+g.score.join(' – ')+'</small><h1>'+title+'</h1>'+quote+'<p>'+reward+'</p><button id="again" class="go">'+(done?next?'Start stage '+(g.stage+1):'Rematch':replay?'Replay round':'Next round')+'</button> <button id="home">Roster</button></div>';
 $('#result').hidden=false;
 if(quote)announceWinner(g);
 $('#again').onclick=()=>{if(done){if(next)selected=g.stage;else if(!g.free)selected=g.stage-1;begin(g.free)}else{if(!replay)g.round++;round()}};
 $('#home').onclick=exit;
}
function exit(){
 if(game?.online&&room){leaveOnline();return}
 $('#battle').classList.remove('ritual');
 stopDialogue();
 releaseBlock();
 stopSong(true);
 $('#battle').classList.remove('cinema');cancelAnimationFrame(frame);game=null;reset();$('#battle').hidden=$('#result').hidden=true;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});menu()
}
$('#jump').onpointerdown=e=>{e.preventDefault();jump()};
$('#jump').onclick=e=>{if(!e.detail)jump()};
let verticalHeld=false;
const stick=$('#stick');
function reset(){verticalHeld=false;dir=0;stickId=null;stick.firstElementChild.style.transform=''}
function drag(e){
 if(e.pointerId!==stickId)return;
 const box=stick.getBoundingClientRect(),r=box.width*.28,x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2;
 const length=Math.max(1,Math.hypot(x,y)/r);
 dir=clamp(x/r,-1,1);if(Math.abs(y)<.45*r)verticalHeld=false;
 if(!verticalHeld&&Math.abs(y)>.8*r){verticalHeld=true;if(y<0)jump();else act(5)}
 stick.firstElementChild.style.transform='translate('+x/length+'px,'+y/length+'px)'
}
stick.onpointerdown=e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);drag(e)};
stick.onpointermove=drag;stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=reset;
[...$('#keys').children,$('#magic')].forEach((button,i)=>{button.onpointerdown=()=>act(i);button.onclick=e=>{if(!e.detail)act(i)}});
$('#curse').onpointerdown=activateCurse;
$('#curse').onclick=e=>{if(!e.detail)activateCurse()};
$('#signature').onpointerdown=()=>tryArt(0);$('#signature').onclick=e=>{if(!e.detail)tryArt(0)};
$('#summon').onpointerdown=summonPlayer;
$('#summon').onclick=e=>{if(!e.detail)summonPlayer()};
$('#purple').onpointerdown=()=>act(6);
$('#purple').onclick=e=>{if(!e.detail)act(6)};
window.onkeydown=e=>{if(!game?.running)return;const k=e.key.toLowerCase();if(k==='c'){if(!e.repeat)activateCurse();return}if(k==='f'){if(!e.repeat)tryArt(0);return}if(k==='r'){if(!e.repeat)callRika();return}if(k==='s'){if(!e.repeat)summonPlayer();return}if(k==='p'){if(!e.repeat)act(6);return}if(k==='b'){if(!e.repeat)blockInput('b',true);return}if([' ','arrowup','w'].includes(k)){e.preventDefault();if(!e.repeat)jump()}else if(k==='a'||k==='arrowleft')dir=-1;else if(k==='d'||k==='arrowright')dir=1;else if('jluiok'.includes(k)&&!e.repeat)act('jluiok'.indexOf(k))};
window.onkeyup=e=>{if(e.key.toLowerCase()==='b')blockInput('b',false);if(['a','d','arrowleft','arrowright'].includes(e.key.toLowerCase()))dir=0};
window.onblur=reset;$('#quit').onclick=$('#back').onclick=exit;menu();
