const stages = [
 ["Yuji Itadori","Jogo","Divergent Fist","Jump over fire. Dash in with Soul Strike, then use Divergent Fist for a delayed second hit."],
 ["Kasumi Miwa","Haruta Shigemo","Quick Draw","Stay still inside Simple Domain to counter. Battō draws instantly. Binding Vow ends sword use for this round."],
 ["Panda","Juzo Kumiya","Bear Domain","Use Body Check during the hammer wind-up to counter."],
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
const health=[1000,1400,1000,900,1200,1100,1100,1150,1200,1250,1250,1300,1350,1400,1400,1450,1500,1600,1550,1650,1650,1750,1650,1800,1850,1900,1700,1950,1900,1950,1900,2000,2000,2000,1000000,1000000];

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
 if(id===0)hoodScene(u);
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
 }else if(id===1){
  const haze=ctx.createLinearGradient(0,0,0,600);
  haze.addColorStop(0,'#140b17aa');haze.addColorStop(.72,'#ff400052');haze.addColorStop(1,'#ff9025b0');
  ctx.fillStyle=haze;ctx.fillRect(0,0,1200,600);
  for(let j=0;j<14;j++)fireJet(j*94,535,175,204+86*Math.sin(t*3+j*4),t,.14*Math.cos(j));
 }else if(id===14||id===19){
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
 Object.assign(g,{pace,allies:null,fusion:null,cinema:null,realm:null,t:0,last:performance.now(),p:[0,1].map(i=>({x:i?890:310,max:hp[i],hp:hp[i],en:25,charge:0,z:0,vy:0,jumpAt:0,wait:0,dodge:0,nextDodge:0,move:null,stun:0})),shots:[],fx:[],impacts:[],cast:null,moveAt:pace.gap,hazardAt:pace.gap*2.6,trap:null,zone:null,combo:0,link:0,armor:3,wall:60,boost:0,coffin:0,warning:0,until:3,msg:g.free?'Free Duel · Round '+g.round+' / 3':stages[g.stage-1][4],running:true});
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
function hit(side, damage, special=false,pierce=false,physical=false,counter=false){
 const g=game,v=g.p[1-side],h=g.p[side];
 if(!counter&&parry(g,1-side,g.t,bladeDamage))return;
 if(fended(g,side,g.t))return;damage*=strength(g,side,g.t);
 if(!physical&&v.amp>g.t||v.curseUntil>g.t||(!special&&v.dodge>g.t))return;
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
 if(game.ids[side]===0&&m===0)m=1;
 if(bladeSpec(game.p[side],game.ids[side],m)){if(localBlade(side,m))return;m=1}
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
 if(a.m<2){
  const room=Math.abs(g.p[1-side].x-f.x)-122;
  f.x=clamp(f.x+a.face*Math.max(0,Math.min(room,f.z?64:a.m?37:22)),g.wall,1200-g.wall)
 }
 const m=a.m,s=g.stage,dx=g.p[1-side].x-f.x;
 if(m<2){
  let struck=false;
  for(const u of enemyUnits(g,side)){
   if(Math.abs(u.x-f.x)<(m?235:200)&&airborne(side)<145){
    hurtUnit(g,u,m?'kick':'punch');struck=true
   }
  }
  const dive=m===1&&f.z>0&&f.vy<0;
  if(airborne(1-side)-airborne(side)<(m?105:90)&&airborne(side)-airborne(1-side)<(dive?185:161)&&dx*a.face>0&&Math.abs(dx)<=(m?211:174)+(f.giant>t?65:0)){
   const combo=m&&f.jabUntil>t;
   if(hit(side,m?(combo||dive?15:12):8,false,f.amp>t,true)){
    f.jabUntil=m?0:t+.75;
    if(!m&&g.ids[side]===21)chargeSpark(g,side,t);
    if(combo||dive)tell(dive?'Diving kick':'Punch · Kick',.48)
   }
  }
  else if(!side&&!struck)tell('Get closer',.42);
 }else technique(side,m);

}
function jump(side=0){
 if(game?.online){onlineKey(7);return}
 const g=game;
 if(!g?.running||g.allies?.intro||g.fusion||g.cinema||g.cast||(!side&&(g.coffin||blocking())))return;
 const f=g.p[side];
 if(f.freeze>g.t||f.lock>g.t||f.z||f.vy||g.t<f.jumpAt||f.stun>g.t||f.dodge>g.t)return;
 f.field=null;f.vy=820;f.launch=g.t;f.inertia=side?0:dir*365;f.jumpAt=g.t+(side?4.5:.89);
 sound(470,.16);
}
function airborne(i){
 const f=game.p[i];
 return Math.max(f.z,i&&game.stage===5?100*Math.abs(Math.sin(game.t*2)):0)
}
function act(m){
 if(game&&third[game.ids[0]]?.[m]&&!game.coffin)return localThird(0,m);if(game?.ids[0]===0&&m===0)return;
 if(game&&!game.coffin&&bladeSpec(game.p[0],game.ids[0],m))return localBlade(0,m);
 if(game?.online){onlineKey(m);return}
 const g=game;if(!g?.running||g.allies?.intro||g.fusion||g.cinema||g.cast)return;
 const [p,b]=g.p,t=g.t,d=Math.abs(p.x-b.x),s=g.stage;
 if(p.amp>t&&m===2||p.skill&&!p.skill.done||p.lock>t||p.freeze>t||(p.seal>t&&[2,3,4,6].includes(m))||(holds.size&&!g.coffin)||p.wait>t||p.stun>t)return;
 if(g.coffin){windup(0,m<2?m:1);p.move.fired=true;g.coffin-=m===2?3:1;p.wait=t+.17;if(g.coffin<=0){g.coffin=0;tell('Free!')}return}
 if(m===6){
  if(g.ids[0]!==34||p.en<40)return;
  p.en-=40;startFusion(0);return
 }
 if(m===4){cast(0);return}
 if(m===5){if(p.nextDodge<=t){p.field=null;p.dodge=t+.37;p.nextDodge=t+.85;p.x=clamp(p.x+Math.sign(p.x-b.x)*90,g.wall,1200-g.wall);sound(650)}return}
 if(m===3&&p.amber)return;
 const cost=[0,0,20,55][m];if(p.en<cost)return;p.en-=cost;p.wait=t+[.29,.46,.56,.78][m]/curseSpeed(p,t);windup(0,m);
}
const techniques=`Divergent Fist|Domain Expansion
Disaster Flames|Coffin of the Iron Mountain
Simple Domain|Binding Vow
Ambush|Backstab
Body Check|Bear Domain
Axe Swing|Targeted Veil
Don't Move|Explode
Cleaver|Black Mucus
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
  amount=victim.max*fraction*strength(g,r.i,g.t)*(r.i?g.pace.damage:1);
 }
 r.next+=.5;
 if(fieldUp(victim,g.t)||victim.curseUntil>g.t||victim.amp>g.t)return;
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
 if(m===2&&id<2){if(invoke(g,i,2,t,true))skillCue(f.skill);return}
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
  if(id===0){f.fear=t+9;f.hoodAt=t;f.freeze=f.stun=0}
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
   case 26:f.counter=false;f.guard=t+1.6;break;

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
  case 26:f.guard=t+2;f.counter=true;break;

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
 if(dir)p.field=null;
 thirdTick(g,g.t,dt,(i,n,pierce)=>hit(i,n,false,pierce,true));bladeTick(g,g.t,bladeDamage);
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
 advanceSkills(g,t,(i,n,pierce)=>hit(i,i&&s===1?n*.62:n,false,pierce));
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
  if(f.z<=0){f.z=f.vy=f.inertia=0;f.landed=t;sound(95,.09)}
 }
 for(const f of g.p)f.en=Math.min(100,f.en+dt*(f===b?g.pace.energy:9));
 if(!(p.lock>t)&&!blocking()&&!g.coffin&&p.stun<=t){
  if(p.z>0)p.inertia+=(dir*385-p.inertia)*(1-Math.exp(-dt*6));
  p.x+=(p.z>0?p.inertia:dir*385)*dt*curseSpeed(p,t)
 }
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
  if(s===3&&d<290)localThird(1,9);if(s===14){g.warning=t+1.65;tell('Dash incoming · Simple Domain!',1.65)}
  if(s===4&&localThird(1,2))tell('Cleaver · Stop!',.6)
  if(s===7){g.coffin=3;g.escape=t+3}
  if([8,9,11].includes(s)||s===18&&b.hp<=b.max*.65)g.zone={x:p.x,r:s===18?210:135,end:t+1.6};
  if(s===10||s===17)for(let i=0;i<3;i++)shot(1,3,s===10?'#39eafa':'#db67ed',310+i*200,292+i*35);
  if(s===12)g.wall=Math.min(450,g.wall+58);
  if(s===18&&b.hp<=b.max*.3)shot(1,15,'#fff6b0',800)
 }
 if(g.combo&&t>=g.tick&&!(b.freeze>t)){g.combo--;g.tick=t+g.pace.combo;hit(1,4)}
 if(b.stun<=t&&!(b.lock>t)&&!g.warning){
  if(d>145&&!b.move&&!fieldUp(b,t)){
   const chase=d>350&&g.moveAt-t<.65?1.45:1;
   b.x+=face*dt*g.pace.walk*curseSpeed(b,t)*chase
  }
  if(!b.move&&!(b.skill&&!b.skill.done)&&t>=g.moveAt&&b.wait<=t&&!b.burst&&!g.combo&&!g.coffin&&!b.drop&&!g.zone){
   if(g.free&&startCurse(b,g.ids[1],t))curseCue();
   g.moveAt=t+g.pace.gap/curseSpeed(b,t);
   if(b.amp>t||b.seal>t)windup(1,0);
   else if(g.ids[1]===3||g.ids[1]===2){
    const choices=g.ids[1]===2?(d<500?[3,9,2]:[2]):b.hand?(d<210?[3,2,11,9]:[9,2]):d>345?[9,2]:[3,11,2,9];
    if(!choices.some(k=>localBlade(1,k))&&!localBlade(1,0))windup(1,1)
   }
   else if(third[g.ids[1]]){
    const pick=(b.rotation=(b.rotation||0)+1);
    const opts=g.ids[1]===4?[3,9,2]:g.ids[1]===6?[[2,3],[11,13],[12,2],[9],[2,11],[3,13],[9]][pick%7]:g.ids[1]===7?(d>355?[3,12]:[[9,2],[11,13],[3,2],[13,12],[2,9]][pick%5]):d>295?[12,13]:[9,2,11,13];
    if(!opts.some(k=>localThird(1,k)))windup(1,0)
   }
   else if(botSkill(g,d)){}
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
  const defender=g.p[1-q.side];
  if(Math.abs(q.x-defender.x)<=reachMiwa&&parry(g,1-q.side,t,bladeDamage)){q.dead=true;continue}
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
  const face=Math.sign(g.p[1-i].x-f.x||1),a=skillPose(f,t)||artPose(f,t)||f.move,charge=g.cast?.side===i;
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
  const extended=!defending&&rushPose(f,t)||!defending&&(charge?age>.48:a&&a.fired&&t<a.end-.065);
  const kick=a?.m===1,spell=a?.m>=2,big=a?.m===3;
  const wind=a&&!a.fired?clamp((t-a.start)/(a.contact-a.start),0,1):0;
  const reach=kick?173:138;
  const lift=kick?-145:-161;
  const glow=big?'#dc70ff':'#3deaff';
  ctx.translate(extended?0:-wind*12,-air);
  if(f.tool?.name==='Pounce')ctx.translate(0,-98*Math.sin(Math.PI*clamp((t-f.tool.start)/.55,0,1)));
  if(f.bent>t){const q=Math.sin((f.bent-t)*Math.PI/.48);if(f.distort==='Get Twisted')ctx.rotate(.46*q);else ctx.scale(1+.14*q,1-.38*q)}
  if(f.sleep>t)ctx.rotate(-.36);
  if(f.z>0){
   if(!reduceEffects&&extended&&kick)ctx.rotate(-.23+clamp(-f.vy/2400,-.18,.33));
   if(extended&&!spell&&!charge){
    const angle=clamp((air-airborne(1-i))*.004,-.25,.62);
    ctx.translate(-Math.sin(angle)*100,0);ctx.rotate(angle)
   }else if(!a&&!reduceEffects)ctx.rotate(-f.vy*.0002);
  }else if(t-f.landed<.18&&!reduceEffects){
   const settle=Math.sin((t-f.landed)/.18*Math.PI);
   ctx.translate(-4*settle,9*settle);ctx.rotate(.09*settle);
   for(let j=0;j<12;j++){
    const u=(t-f.landed)/.18;
    circle((j%2?1:-1)*(19+u*(40+6*j)),-u*(j*2+8)-6,2+(1-u)*5,'#e8d9c654')
   }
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
  const id=g.ids[i],hasSword=armed(f,id,t);
  const rig=hasSword&&guardSprite.naturalWidth&&!(active&&kick);
  if(id===4&&f.giant>t)wildBear(f,t,active,kick,defending,air);
  else if(id===5&&f.tool&&guardSprite.naturalWidth&&[2,9,11,13].includes(f.tool.k)){
   smithPose(f.tool,t,guardSprite);
  }else if(rig){
   swordRig(f,id,t,guardSprite,defending,air>0)
  }else if(f.z>0&&!defending&&!a&&!charge&&guardSprite.naturalWidth){
   raiseGuard(ctx,guardSprite,g.ids[i],224,.4+.45*clamp(air/160,0,1),0)
  }else if(defending&&guardSprite.naturalWidth){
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
  if(hasSword&&!rig&&active&&kick){
   const x=id===2?-10:-7,y=id===2?-131:-141;
   ctx.save();ctx.translate(x,y);ctx.rotate(-1.31);steel(id);
   const h=222,w=h*sprite.naturalWidth/sprite.naturalHeight;
   ctx.rotate(1.31);ctx.beginPath();ctx.ellipse(0,0,10,10,0,0,Math.PI*2);ctx.clip();ctx.drawImage(sprite,reach-w-x,-h-y,w,h);ctx.restore()
  }
  if(extended&&!spell&&!charge&&!rig){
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
  if(defending&&!(f.giant>t))guardPose(g.ids[i],t,f.flash>t);
  paintGear(g,i,active,kick,defending,charge);
  if(charge&&g.ids[i]===0)redFire(extended?138:74,-161,t);
  else if(charge){ctx.globalCompositeOperation='lighter';ctx.shadowBlur=20;ctx.shadowColor=i?'#ff4e03':'#058aff';for(let k=0;k<23;k++){const u=(t*2+k/23)%1;ctx.globalAlpha=1-u;circle((extended?138:74)-u*112,-161+18*Math.sin(6*k+t*27)-u*30,20-u*13,i?'#ff541b':'#167dff')}}
  ctx.restore();

  if(third[g.ids[i]])thirdFX(g,f,i,t,face);
  if(i&&s===13&&g.armor){ctx.strokeStyle='#ffd885';ctx.lineWidth=5;ctx.strokeRect(f.x-77,234,154,195)}
 });
 for(let i=0;i<2;i++){paintArt(g,i);paintSkill(g,i);paintBlade(g,i);const f=g.p[i];if(f.curseUntil>t)label("BLACK CURSE · "+(f.curseUntil-t).toFixed(1)+"s",clamp(f.x,118,1082),185-airborne(i)*.4,"#eacaff")}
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
 if(g.online&&g.p.some(f=>t-f.hoodAt>=0&&t-f.hoodAt<.6))hoodScene(clamp((t-g.p.find(f=>t-f.hoodAt>=0&&t-f.hoodAt<.6).hoodAt)/.6,0,1));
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
 artHUD(g);curseHUD(g);skillBar(g);
 $('#rika').hidden=g.ids[0]!==32||!!p.called||!!g.cast;
 $('#summon').hidden=g.ids[0]!==35||!!g.allies||!!g.cast;
 $('#purple').hidden=g.ids[0]!==34||!!g.cast;
 $('#purple').disabled=p.en<40||!!g.fusion||p.wait>t||p.stun>t;
 $('#magic').hidden=!!g.cast||p.en<100;
 for(const [m,button] of [...$('#keys').children].entries())button.disabled=(m===3&&!!p.amber)||!g.coffin&&p.en<[0,0,20,55][m]
 combatHUD(g)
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
window.addEventListener('keydown',e=>{
 const k=['1','2','3'].indexOf(e.key);if(k>=0&&!e.repeat)useSkill(k+11)
});
window.onblur=reset;$('#quit').onclick=$('#back').onclick=exit;menu();

// Compact second row for the two expanded move sets.
const skillButtons=[11,12,13].map(k=>{
 const button=document.createElement('button');
 button.hidden=true;
 button.onpointerdown=()=>useSkill(k);
 button.onclick=e=>{if(!e.detail)useSkill(k)};
 $('#specials').append(button);
 return button
});
function skillBar(g){
 const f=g.p[0],id=g.ids[0],list=arsenal[id],t=g.t;
 skillButtons.forEach((b,j)=>{
  b.hidden=!list?.[j]||!!g.cast||!!g.cinema;
  if(b.hidden)return;
  const [name,cost]=list[j],cd=Math.ceil((f.cooldowns?.[11+j]||0)-t);
  const short={'Domain Amplification':'Amplification','Maximum: Meteor':'Meteor','Surface Volcanoes':'Volcanoes'}[name]||name;
  const hint=cd>0?cd+'s':(j+1)+' · '+cost+' EN';
  if(b.dataset.hint!==name+hint){
   b.dataset.hint=name+hint;b.title=name;
   b.innerHTML=short+'<small>'+hint+'</small>'
  }
  b.disabled=f.amp>t||cd>0||f.en<cost||f.freeze>t||f.seal>t||f.stun>t||f.wait>t||f.lock>t||!!(f.skill&&!f.skill.done)||!!g.coffin
 })
}
function useSkill(k){
 const g=game;
 if(g&&third[g.ids[0]])return localThird(0,k);if(g?.ids[0]===0&&k===12)return;
 if(g?.ids[0]===3&&k===11)return localBlade(0,k);
 if(!g?.running||!arsenal[g.ids[0]]||g.cinema||g.cast||g.coffin||g.allies?.intro||holds.size)return;
 const f=g.p[0];if(f.wait>g.t||f.move)return;
 if(g.online){onlineKey(k);return}
 if(invoke(g,0,k,g.t))skillCue(f.skill)
}
function botSkill(g,d){
 const id=g.ids[1],b=g.p[1],p=g.p[0];
 if(id===1&&b.en>=50&&!(b.cooldowns?.[12]>g.t)&&!b.meteorUsed&&invoke(g,1,12,g.t)){
  b.meteorUsed=true;skillCue(b.skill);return true
 }
 if(b.en>=55&&!b.used)return false;
 if(!arsenal[id]||b.seal>g.t)return false;
 const k=id===0?(d<315?11:b.en>=35?13:11):
  (b.en>=50?12:(g.realm?.i===0||p.art&&!p.art.done||d<182)&&b.en>=25?13:11);
 if((b.turn=(b.turn||0)+1)%3===1&&k!==13)return false;
 if(id===1&&!b.meteorUsed&&k===11&&b.en<50&&b.cooldowns?.[11])return false;
 if(!invoke(g,1,k,g.t))return false;
 skillCue(b.skill);return true
}
function skillCue(s){
 tell(s.name,Math.max(.75,s.delay));
 if(!ac||muted)return;
 const low=s.id&&s.key===12,dur=low?1.6:s.id?.65:.3;
 const buf=ac.createBuffer(1,Math.floor(ac.sampleRate*dur),ac.sampleRate),wave=buf.getChannelData(0);
 let rumble=0;
 for(let j=0;j<wave.length;j++){
  const t=j/wave.length;
  rumble=rumble*.91+(Math.random()-.5)*.25;
  wave[j]=rumble*(low?(t<.88?.28*t:1-(t-.88)/.12):.42*Math.sin(Math.PI*Math.sqrt(t)))
 }
 const src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);src.start()
}
function skillPose(f,t){
 const s=f.skill;if(!s)return;
 const u=t-s.start;
 if(u<0||u>s.delay+(s.key===2?.42:.21)||!s.delay)return;
 return {m:0,start:s.start,contact:s.start+s.delay,end:t+.15,fired:u>s.delay-.075}
}

// Reuse a small animated turbulence texture across flames in the same frame.
const heatNoise=Float32Array.from({length:65536},()=>Math.random());
function turbulence(x,y){
 const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;
 const index=(b&255)*256+(a&255);
 return (1-v)*(heatNoise[index]*(1-u)+heatNoise[(index+1)&65535]*u)+
  v*(heatNoise[(index+256)&65535]*(1-u)+heatNoise[(index+257)&65535]*u)
}
const fireTiles=[];
function flameTile(t,red){
 const frame=reduceEffects?0:Math.floor(t*28),idx=red?1:0;
 let layer=fireTiles[idx];
 if(!layer){
  const c=document.createElement('canvas');c.width=80;c.height=112;
  const brush=c.getContext('2d');
  layer=fireTiles[idx]={c,brush,pixels:brush.createImageData(80,112)}
 }
 if(layer.frame===frame)return layer.c;
 layer.frame=frame;
 const a=layer.pixels.data;
 for(let j=0,k=0;j<112;j++){
  const h=1-j/111,y=j*.047+frame*.2;
  const drift=(turbulence(8,y*.8)-.5)*h;
  for(let i=0;i<80;i++,k+=4){
   const x=i/40-1+drift,n=turbulence(6*x+18,y)+.44*turbulence(14*x+40,y*2.7)+.21*turbulence(30*x+90,y*5.6);
   const heat=1.2-h*1.3-Math.abs(x)*1.45+(n-.83)*(.48+h*.88);
   a[k]=Math.min(255,125+heat*500);a[k+1]=(heat-.13)*(red?242:375);a[k+2]=(heat-.61)*470;
   a[k+3]=Math.min(255,heat*950,(1-h)*2400)
  }
 }
 layer.brush.putImageData(layer.pixels,0,0);
 return layer.c
}
function lightBloom(x,y,r,c){
 const glow=ctx.createRadialGradient(x,y,0,x,y,r);
 glow.addColorStop(0,c);glow.addColorStop(1,'rgba(240,42,0,0)');
 ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function fireJet(x,y,w,h,t,angle=0,red=false){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.shadowBlur=0;
 lightBloom(0,-h*.22,w*.93,red?'#ff161684':'#ff6c1980');
 for(let k=0;k<6;k++){
  const u=(t*.95+k*.37)%1;
  circle(Math.sin(k*42+t*3)*u*w*.34,-h*(.45+u*.55),w*(.09+u*.12),'rgba(37,26,32,'+(.14*(1-u))+')')
 }
 ctx.drawImage(flameTile(t,red),-w*.5,-h,w,h);
 ctx.globalCompositeOperation='lighter';
 ctx.drawImage(flameTile(t,red),-w*.24,-h*.68,w*.53,h*.7);
 for(let k=0;k<16;k++){
  const u=(t*(1.4+k*.032)+k*.618)%1;
  const dx=Math.sin(k*21+u*4)*w*(.14+u*.42),dy=-h*u;
  trail(k%2?'#ff7733':'#ffed9a',1.55*(1-u)+.4,dx,dy,dx+2,dy-6*(1-u))
 }
 ctx.restore()
}
function paintSkill(g,i){
 const f=g.p[i],s=f.skill,t=g.t;
 if(!s)return;
 const {key:k,id,d,start,delay}=s,u=t-start,q=u-delay,X=s.x+65*d,Y=310-airborne(i),A=s.y;
 if(u<0)return;
 ctx.save();ctx.lineCap='round';ctx.shadowBlur=0;
 if(id===1&&k===13&&f.amp>t){
  ctx.globalCompositeOperation='lighter';
  for(let j=0;j<5;j++){
   const angle=t*5+j*1.24;
   ctx.strokeStyle=j%2?'#7adfffbb':'#fff0c97a';ctx.lineWidth=2;
   ctx.beginPath();ctx.ellipse(f.x,Y+29,74+6*Math.cos(angle),121,.08*Math.sin(angle),angle,angle+2.8);ctx.stroke()
  }
  label('AMPLIFIED',f.x,Y-112,'#bdeaff')
 }else if(id===1&&k===2&&q<.62){
  const length=clamp((q+.19)*1750,40,590);
  ctx.globalAlpha=clamp((.62-q)*6,0,1);
  fireJet(X,Y,140,length,t,d*Math.PI/2);
  for(let j=1;j<=6;j++)fireJet(X+d*j*length/7,Y+19*Math.sin(j+t*14),67+j*9,90+j*10,t,d*1.28)
 }else if(id===1&&(k===11||k===12)&&q<.68){
  const meteor=k===12;
  for(let j=0;j<(meteor?1:3);j++){
   const x=clamp(A+(meteor?0:(j-1)*84),60,1140),v=q-j*.18;
   if(v<0){
    halo(x,444,meteor?203:104,'#ff7438',2,15);
    halo(x,444,(meteor?203:104)*clamp(1+v/delay,0,1),'#fff1a0',3,10)
   }
   if(meteor&&v<0){
    const fall=clamp(u/delay,0,1)**3,rx=x-d*190*(1-fall),ry=42+324*fall;
    fireJet(rx,ry,218,289,t,-d*.48);lightBloom(rx,ry,167,'#ff5017da');
    ctx.save();ctx.translate(rx,ry);ctx.rotate(t*1.7);
    circle(0,0,76,'#ff6715');
    for(let n=0;n<35;n++){
     const a=n*2.4,r=61*Math.sqrt(n/35),xx=Math.cos(a)*r,yy=Math.sin(a)*r;
     shape(n%3?'#371c20':'#180f19',xx-16,yy-11,xx+11,yy-18,xx+19,yy+7,xx+4,yy+16,xx-15,yy+10)
    }
    ctx.restore()
   }
   if(v>=0&&v<.48){
    ctx.save();ctx.globalAlpha=clamp((.48-v)*4,0,1);
    for(let n=meteor?-2:0;n<=(meteor?2:0);n++)fireJet(x+n*58,449,meteor?195:136,meteor?365-Math.abs(n)*66:293,t,n*.27);
    for(let n=0;n<22;n++){
     const dx=(n%2?1:-1)*v*(110+n*15),dy=v*(275+n*13)-690*v*v;
     circle(x+dx,446-dy,2+n%6,n%3?'#321d22':'#ffbe60')
    }
    ctx.restore()
   }
  }
 }else if(!id&&q<.49){
  const tx=s.target??A,ty=320-airborne(1-i);
  ctx.globalAlpha=clamp((.49-q)*5,0,1);
  if(k===12){
   const end=X+d*clamp((q+.11)*9400,0,1180);
   lightBloom(X,Y,61,'#ec123899');
   for(let j=0;j<9;j++)circle(X+Math.cos(j+t*12)*23,Y+Math.sin(j+t*12)*16,4,'#a3082c');
   trail('#70061e',11,X,Y,end,Y);trail('#ff2443',6,X,Y,end,Y);trail('#fff2de',1.8,X,Y,end,Y)
  }else if(k===13){
   for(let j=0;j<3;j++){
    const phase=q-j*.13;if(phase<-.17)continue;
    const x=A-76+j*76,dx=j%2?110:-110;
    trail('#490c22',phase<0?2:12,x-dx,195,x+dx,441);
    trail(phase<0?'#ff3e53':'#fff1ce',phase<0?1:4,x-dx,195,x+dx,441)
   }
  }else{
   const at=f.x+d*(q<-.06?61:125);
   lightBloom(at,Y,66,k===11?'#70fffada':'#614effdf');
   if(s.hit&&t-s.hit<.23){
    const phase=(t-s.hit)/.23;
    ctx.globalAlpha*=1-phase;
    for(let j=0;j<3;j++)halo(tx+d*phase*j*12,ty,16+phase*69,k===11?'#8bfff3':'#afafff',4-j,32+phase*95)
   }
  }
 }
 ctx.restore()
}

function bladeDamage(i,n,pierce,retort=false){return hit(i,n,false,pierce,false,retort)}
function localBlade(i,k){
 const g=game;
 if(!g?.running||g.cast||g.fusion||g.cinema||g.allies?.intro||g.coffin||!i&&holds.size)return false;
 if(g.online){if(!i)onlineKey(k);return true}
 if(!bladeUse(g,i,k,g.t))return false;
 if(k===0){sound(345,.09);return true}
 tell(g.p[i].blade.name,.65);sound(k===3?165:540,.15);return true
}
function combatHUD(g){
 const f=g.p[0],id=g.ids[0],keys=$('#keys').children;
 keys[0].hidden=id===0;
 if(third[id]){keys[0].textContent="Punch";thirdHUD(g,keys);return}
 const primary=bladeSpec(f,id,0)?'Sword Slash':'Punch';
 if(keys[0].textContent!==primary)keys[0].textContent=primary;
 if(id===0){
  if(keys[3].textContent!=='Fearless Domain'){keys[2].textContent='Divergent Fist';keys[3].textContent='Fearless Domain'}
  return
 }
 if(id!==2&&id!==3)return;
 const t=g.t;
 for(const k of [2,3,9,11]){
  const spec=bladeSpec(f,id,k);if(!spec)continue;
  const b=k===9?$('#signature'):k===11?skillButtons[0]:keys[k];
  const [name,cost]=spec,cd=Math.ceil((f.cooldowns?.[k]||0)-t);
  const hint=f.vowed?'Vow sealed':cd>0?cd+'s':(k===9?'F':k===11?'1 · ':'')+(cost?cost+' EN':'');
  const html=name+'<small>'+hint+'</small>';
  if(b.dataset.move!==html||b.innerHTML!==html){b.innerHTML=html;b.dataset.move=html;b.title=name;delete b.dataset.hint}
  b.hidden=!!g.cast;
  b.disabled=!!f.vowed||cd>0||f.en<cost||f.freeze>t||f.lock>t||f.seal>t||f.wait>t||f.stun>t||id===2&&k===2&&!!f.z
 }
}
// Coordinates are relative to the crown and collar of the current pose.
function hood(x,y,u){
 ctx.save();ctx.translate(x,y);
 ctx.lineJoin='round';ctx.lineCap='round';
 const p=clamp(u,0,1);
 ctx.translate(-17*(1-p),18*(1-p));ctx.rotate(-.74*(1-p));ctx.scale(.76+.24*p,.29+.71*p);
 function panel(path,fill,stroke,width=1){
  const shape=new Path2D(path);ctx.fillStyle=fill;ctx.fill(shape);
  if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke(shape)}
 }
 const fabric=ctx.createLinearGradient(-13,-31,-29,16);
 for(const [at,color] of [[0,'#b73731'],[.14,'#8c252a'],[.46,'#6d1820'],[.81,'#50121b'],[1,'#35101a']])fabric.addColorStop(at,color);
 panel('M-49 12 L-45 1 L-37 -5 Q-36 -16 -27 -23 Q-19 -30 -7 -31 L4 -31 Q17 -30 23 -23 Q29 -17 27 -7 Q19 -17 5 -17 Q-8 -15 -12 1 L-8 12 L1 24 L-12 26 Q-25 14 -37 11Z',fabric,'#1b0c15',1.1);
 panel('M-36 -5 L-25 -10 L-15 -22 Q-23 -10 -21 -5 L-29 -5 L-17 5 L-25 3 L-37 1Z','#54121c');
 panel('M-46 6 Q-39 -2 -29 4 L-13 18 Q-29 9 -37 8Z','#350e19');
 panel('M-5 14 L-10 8 Q-17 -6 -6 -17 Q9 -30 24 -20 L27 -7 Q18 -16 8 -15 L-1 -12 L-7 -4Z','#230f19','#380e18',.7);
 panel('M-17 7 Q-22 -6 -13 -19 Q-5 -31 11 -29 Q30 -26 27 -7 Q22 -21 10 -20 Q-4 -21 -11 -7 L-11 4 L-2 21Z',fabric,'#390e1b',.82);
 panel('M-32 -17 Q-15 -35 7 -30 Q-11 -30 -32 -17M-16 -10 Q-7 -34 17 -26 Q-5 -31 -16 -10','#ca5a4c');
 panel('M-48 10 Q-44 -1 -31 5 Q-17 11 -6 20 L0 27 L-11 30 Q-26 12 -39 12 L-50 12Z',fabric,'#360e17',.9);
 panel('M-46 7 Q-37 0 -20 12 L-35 6Z M-37 9 L-15 17 L-4 27Z','#a53935');
 panel('M-23 13 L-16 6 L-8 12 L-1 25Z','#41101b');
 ctx.restore()
}
function hoodScene(u){
 const q=reduceEffects?1:clamp((u-.09)/.62,0,1);
 ctx.save();ctx.fillStyle='#0e0b14';ctx.fillRect(0,0,1200,600);
 lightBloom(535,264,475,'#9d2432cd');
 ctx.save();ctx.beginPath();ctx.rect(0,0,1200,435);ctx.clip();
 ctx.translate(527,740);ctx.scale(3.15,3.15);
 if(sprites[0].naturalWidth)ctx.drawImage(sprites[0],-115,-230,230,230);
 hood(22,-190,q*q*(3-2*q));ctx.restore();
 ctx.textAlign='center';ctx.font='bold 20px system-ui';ctx.fillStyle='#ffab86';ctx.fillText('D O M A I N   E X P A N S I O N',600,467);
 ctx.font='82px Fight, sans-serif';ctx.fillStyle='#fff';ctx.fillText('FEARLESS',600,550);
 ctx.restore()
}
function paintGear(g,i,active,kick,guard){
 const f=g.p[i],t=g.t;
 if(!(f.fear>t))return;
 const raised=guard||f.z&&!active;
 const x=active?(kick?10:24):raised?-8:22;
 const y=active?(kick?-192:-192):raised?-193:-190-1.4*Math.sin(t*5);
 hood(x,y,g.online?clamp((t-f.hoodAt)*2.2,0,1):1);
}
function steel(id){
 const long=id===2,L=long?145:105;
 ctx.lineJoin='round';ctx.lineCap='round';
 const edge=ctx.createLinearGradient(0,-6,0,6);
 edge.addColorStop(0,'#394451');edge.addColorStop(.28,'#8396a3');edge.addColorStop(.52,'#e7f4ff');edge.addColorStop(.63,'#65788c');edge.addColorStop(1,'#fff');
 ctx.beginPath();ctx.moveTo(14,-4);ctx.quadraticCurveTo(L*.72,-2,L,-11);
 ctx.quadraticCurveTo(L-5,-4,L-14,-2);ctx.quadraticCurveTo(L*.6,5,14,4);ctx.closePath();
 ctx.fillStyle=edge;ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='#131926';ctx.stroke();
 ctx.beginPath();ctx.moveTo(16,3);ctx.quadraticCurveTo(L*.75,4,L-3,-9);ctx.strokeStyle='#fffafa';ctx.lineWidth=1.35;ctx.stroke();
 const end=long?-35:-23;
 trail('#15101a',10,end,0,16,0);trail(long?'#343248':'#602b26',7,end,0,15,0);
 for(let j=end+4;j<12;j+=5)trail(long?'#9596a7':'#bf8663',1,j,-3,j+2,0,j,3);
 trail('#21111d',6,14,-12,14,12);trail('#bd8845',3.1,14,-11,14,11);
 trail('#ffe097',1.1,15,-10,15,10);trail('#bb884d',3,end,-4,end,4);
 trail('#e9bf70',3.5,18,-2,18,2)
}
function handSword(x,y,d,a){
 ctx.save();ctx.translate(x,y);ctx.scale(d,1);ctx.rotate(a);steel(3);ctx.restore()
}
function bladeMotion(f,t){
 const a=f.blade,counter=t-f.drawAt<.27;
 if(counter)return {name:'Counter',age:t-f.drawAt,wind:.08};
 if(!a||!['Sword Slash','Battō','Binding Vow','Ambush','Backstab','Cheap Shot'].includes(a.name)||a.done&&a.at==null)return;
 const age=a.done?t-a.at:t-a.start-a.wind;
 if(age<.29)return {name:a.name,age,wind:a.wind}
}
function armed(f,id,t){
 if(id===2)return !f.vowed||bladeMotion(f,t)?.name==='Binding Vow';
 return id===3&&!f.hand
}
// Shoulder, elbow and closed fist in each source image's native pixels.
function swordRig(f,id,t,sprite,guard,air){
 const miwa=id===2,[sx,sy,ex,ey,hx,hy]=miwa?[171,88,235,84,300,83]:[161,94,223,95,302,94];
 const motion=bladeMotion(f,t),age=motion?.age;
 const stab=motion&&['Backstab','Ambush','Cheap Shot'].includes(motion.name);
 const idle=reduceEffects?0:Math.sin(4*t)*.025;
 let upper=guard?.88:air?.65:.72+idle,lower=guard?-1.15:air?-.72:-.45+idle,angle=guard?-1.32:miwa?-.94:-.69;
 let lean=0;
 if(motion){
  const prep=clamp(1+age/motion.wind,0,1),swing=clamp((age+.085)/.085,0,1),follow=clamp(age/.122,0,1);
  const blend=1-clamp((age-.115)/.175,0,1);
  const ease=x=>x*x*(3-2*x);
  const pose=(base,ready,contact,finish)=>base+blend*((ready-base)*ease(prep)+(contact-ready)*ease(swing)+(finish-contact)*ease(follow));
  upper=pose(upper,stab?1.36:.21,.08,stab?.17:.54);
  lower=pose(lower,stab?-.76:-1.12,.06,stab?.01:.37);
  angle=pose(angle,stab?-.15:-1.54,stab?.13:.38,stab?.14:1.02);
  lean=pose(0,-5,miwa?13:9,6)
 }
 ctx.save();ctx.translate(lean,0);ctx.scale(222/sprite.naturalHeight,222/sprite.naturalHeight);
 ctx.translate(-sprite.naturalWidth/2,-sprite.naturalHeight);
 const draw=()=>ctx.drawImage(sprite,0,0);
 // Draw the torso with the leading arm and the spare hilt masked out.
 ctx.save();ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(sprite.naturalWidth,0);ctx.lineTo(sprite.naturalWidth,sy-26);
 ctx.lineTo(sx+5,sy-26);ctx.lineTo(sx-5,sy+21);ctx.lineTo(sx+10,sy+31);
 if(miwa){ctx.lineTo(158,136);ctx.lineTo(151,159);ctx.lineTo(165,175)}
 ctx.lineTo(sprite.naturalWidth,182);ctx.lineTo(sprite.naturalWidth,350);ctx.lineTo(0,350);ctx.closePath();ctx.clip();draw();ctx.restore();
 const bone=(from,to,y)=>{ctx.save();ctx.beginPath();ctx.roundRect(from,y-23,to-from,46,10);ctx.clip();draw();ctx.restore()};
 ctx.translate(sx,sy);ctx.rotate(upper);ctx.translate(-sx,-sy);
 bone(sx+1,ex+11,sy+3);
 ctx.translate(ex,ey);ctx.rotate(lower-upper);ctx.translate(-ex,-ey);
 bone(ex-11,hx+21,ey);
 ctx.translate(hx,hy);ctx.rotate(angle-lower);ctx.scale(sprite.naturalHeight/222,sprite.naturalHeight/222);
 if(motion&&!stab&&age>-.07&&age<.145&&!reduceEffects){
  ctx.save();ctx.globalAlpha=.55*(1-clamp(age/.145,0,1));
  const radius=miwa?144:104;
  ctx.beginPath();ctx.arc(0,0,radius,-.74,-.07);ctx.quadraticCurveTo(radius*.68,-18,radius*.74,-radius*.67);
  ctx.fillStyle=miwa?'#9befff70':'#ffe0b469';ctx.fill();ctx.strokeStyle=miwa?'#d7fcff':'#fff3cf';ctx.lineWidth=.65;ctx.stroke();
  ctx.restore()
 }
 steel(id);
 // The knuckles must occlude the wrap. Use the fighter's own closed hand.
 ctx.scale(222/sprite.naturalHeight,222/sprite.naturalHeight);ctx.rotate(lower-angle);ctx.translate(-hx,-hy);
 ctx.beginPath();ctx.ellipse(hx,hy,17,13,-.02,0,Math.PI*2);ctx.clip();draw();
 ctx.restore()
}
function paintBlade(g,i){
 const f=g.p[i],v=g.p[1-i],id=g.ids[i],t=g.t;
 if(id!==2&&id!==3)return;
 const a=f.blade,d=Math.sign(v.x-f.x)||1,x=f.x,y=448-airborne(i);
 ctx.save();ctx.lineCap='round';
 if(f.field?.until>t){
  ctx.fillStyle='#65eaff1c';ctx.beginPath();ctx.ellipse(x,445,221,39,0,0,Math.PI*2);ctx.fill();
  halo(x,445,221,'#92f6ff',3,39);halo(x,445,211,'#62daff',1,35);
  for(let j=0;j<36;j++){
   const h=j*Math.PI/18;trail('#adffffac',1,x+221*Math.cos(h),445+39*Math.sin(h),x+221*Math.cos(h),433+39*Math.sin(h))
  }
  label('SIMPLE DOMAIN  ·  2.21 m',x,191,'#affbff')
 }
 if(id===3){
  if(f.hand){
   const h=f.hand;handSword(h.x,403-76*clamp(1-(t-h.start)*1.4,0,1)+5*Math.sin(t*24),Math.sign(v.x-h.x)||d,-.47+Math.sin(t*17)*.38)
  }
 }
 if(a&&!a.done&&id===2&&a.name!=='Sword Slash'){
  lightBloom(x+d*28,y-113,95,'#71dbffff');
  for(let n=0;n<4;n++)halo(x+d*25,y-109,22+n*9,'#b5ffff',1,5+n*2)
 }
 const counter=t-f.drawAt<.26,age=counter?t-f.drawAt:t-a?.at;
 if(age>=0&&age<.32&&!counter&&['Binding Vow','Battō','Dirty Play'].includes(a?.name)){
  const range=a.name==='Binding Vow'?515:a.name==='Battō'?284:186;
  const u=age/.32;ctx.translate(x,y-106);ctx.scale(d,1);
  ctx.globalAlpha=1-u;ctx.shadowBlur=12;ctx.shadowColor=id===2?'#45eaff':'#ff8b31';
  if(a.name==='Dirty Play'){trail('#ffbb7c',3,0,0,(a.from-x)*d,50);ctx.restore();return}
  for(let j=0;j<3;j++){
   ctx.strokeStyle=j===0?'white':ctx.shadowColor;ctx.lineWidth=6-j*2;
   ctx.beginPath();ctx.moveTo(96,6+j*5);ctx.quadraticCurveTo(range*.65,33-120*u,range,-87+100*u+j*12);ctx.stroke()
  }
 }
 ctx.restore()
}

function localThird(i,k){
 const g=game,f=g.p[i],t=g.t;
 if(!g.running||g.cinema||g.fusion||g.cast||g.coffin||g.allies?.intro||(!i&&holds.size)||f.move||f.wait>t)return false;
 if(g.online){onlineKey(k);return true}
 if(!thirdUse(g,i,k,t))return false;
 if(g.stage===3&&!i&&[2,3].includes(k)&&g.p[1].tool?.k===9&&t-g.p[1].tool.start<.69){
  g.p[1].tool=null;g.p[1].stun=t+.75;tell('Hammer counter!');hit(0,14)
 }else tell(f.tool.name,.8);
 sound(k===3?85:190,.27);return true
}
function thirdHUD(g,keys){
 const f=g.p[0],id=g.ids[0],t=g.t;
 for(const k of [2,3,9,11,12,13]){
  const b=k===9?$('#signature'):k>=11?skillButtons[k-11]:keys[k];
  const spec=thirdSpec(id,k,f);if(!spec){b.hidden=true;continue}
  const [name,cost]=spec;
  const cd=(f.cooldowns?.[commandKey(id,k,f)]||0)-t;
  const hint=id===4&&k===3&&f.giant>t?(f.giant-t).toFixed(1)+'s':cd>0?Math.ceil(cd)+'s':(k>=11?k-10+' · ':k===9?'F · ':'')+(k===11&&id===5?(f.stored||0)+'/3':cost+' EN');
  b.hidden=!!g.cast||!!g.cinema;b.disabled=cd>0||f.en<cost||f.lock>t||f.wait>t||f.freeze>t||f.stun>t||f.seal>t||!!g.coffin;
  const html=name+'<small>'+hint+'</small>';
  if(b.innerHTML!==html){b.innerHTML=html;b.title=name;delete b.dataset.hint}
 }
}
function rushPose(f,t){
 const a=f.tool;if(!a)return false;
 const beats={'Body Check':[.28],'Drumming Beat':[.2,.4],'Cleaver':[.2,.29,.38,.47],'Crushing Jaws':[.24,.38,.52],'Pounce':[.39]};
 return beats[a.name]?.some(p=>t-a.start>=p-.04&&t-a.start<p+.07)
}
function metalPath(path,fill,line='#131322'){
 const p=new Path2D(path);ctx.fillStyle=fill;ctx.fill(p);
 if(line){ctx.strokeStyle=line;ctx.lineWidth=1.4;ctx.stroke(p)}
}

function wildBear(f,t,active,kick,guard,air){
 const phase=t-f.giant+7,breath=Math.sin(t*4)*2,hit=active?1:0;
 ctx.save();ctx.translate(0,air*.33);
 const scale=1-.16*Math.max(0,1-phase*5);
 ctx.scale(scale,scale);ctx.lineJoin='round';
 const ink='#1c1214',dark='#36201c',brown='#65412b',gold='#bc8854';
 function fur(path,x,y,r,shade=false){
  const p=new Path2D(path),grad=ctx.createRadialGradient(x,y,1,x,y,r);
  [shade?brown:'#a67849',shade?'#432a21':'#725038',shade?'#251818':'#44281e','#241518'].forEach((c,j)=>grad.addColorStop([0,.42,.81,1][j],c));
  ctx.fillStyle=grad;ctx.fill(p);ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.stroke(p);
  ctx.save();ctx.clip(p);
  for(let j=0;j<2;j++){
   ctx.beginPath();
   for(let n=0;n<145;n++){
    const px=x+r*((n*.618%1)*2-1),py=y+r*((n*.3573%1)*1.55-.25);
    ctx.moveTo(px,py);ctx.lineTo(px+(px-x)*.05-2,py+4+n%9)
   }
   ctx.strokeStyle=j?'#ffc48428':'#150e1540';ctx.lineWidth=1.4;ctx.stroke()
  }
  ctx.restore()
 }
 function oval(x,y,w,h,c,angle=0){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,7);ctx.fill()}
 function paw(x,y,angle){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  oval(0,0,26,22,dark);
  for(let j=0;j<4;j++){
   ctx.save();ctx.translate(11-Math.abs(j-1)*2,-13+9*j);oval(3,0,12,7,'#281b1b');
   metalPath('M9 -2 Q21 -3 26 6 Q18 2 9 3Z','#c3a886');ctx.restore()
  }
  ctx.restore()
 }
 ctx.save();if(active&&kick){ctx.translate(18,-96);ctx.rotate(-1.08);ctx.translate(-18,96)}
 fur('M-19 -114 Q40 -150 58 -82 L53 -68 L62 -70 L58 -54 L74 -19 Q106 -18 103 -3 L41 -3 L22 -44 L18 -35Z',34,-111,102,true);
 paw(82,-14,-.06);ctx.restore();
 fur('M-70 -114 Q-18 -137 4 -79 Q-4 -43 -46 -33 L-58 -16 Q-23 -17 -20 -2 L-95 -2 Q-111 -22 -86 -59 L-95 -57Z',-59,-100,104);
 paw(-44,-15,0);
 ctx.save();ctx.translate(hit*12,breath);
 const reach=guard?80:hit&&!kick?197:103,y=guard?-237:hit&&!kick?-174:-161;
 function limb(sx,sy,px,py,back){
  const len=Math.hypot(px-sx,py-sy),angle=Math.atan2(py-sy,px-sx);
  ctx.save();ctx.translate(sx,sy);ctx.rotate(angle);
  fur('M-21 -23 Q15 -50 '+(len-5)+' -20 L'+(len+10)+' 14 L'+(len*.66)+' 29 L'+(len*.68)+' 23 Q-7 53 -27 12Z',0,-30,len+23,back);
  paw(len,0,guard?.25:0);ctx.restore()
 }
 limb(23,-208,reach,y,true);
 fur('M-92 -70 Q-101 -120 -74 -180 L-83 -174 L-65 -210 L-74 -208 Q-46 -287 20 -263 Q77 -245 65 -155 L72 -159 L61 -136 L68 -140 Q44 -55 -26 -59 L-28 -52 L-46 -62 L-47 -56Z',-35,-249,196);
 metalPath('M-28 -218 Q17 -198 61 -231 L54 -207 L61 -210 L27 -176 L23 -184 L9 -166 L6 -178 L-11 -191Z','#bd96656b',null);
 ctx.save();ctx.translate(39,-248+hit*7);ctx.rotate(guard?.15:-.08);
 oval(21,-31,12,15,dark);oval(-26,-35,15,15,brown);oval(-26,-34,10,11,ink);
 fur('M-53 13 L-44 -8 L-49 -5 Q-36 -48 3 -42 Q33 -41 41 -13 L65 0 L60 27 L41 34 L25 33 L11 45 L12 37 L-12 44 L-10 36 L-39 31 L-31 23Z',-11,-43,88);
 metalPath('M4 -16 L36 -13 L39 -7 L22 -3Z','#311d1a',null);
 oval(24,-9,6,3,'#120f10');oval(26,-9,2,2,'#ffc154');
 metalPath('M18 8 Q32 -10 62 0 L69 13 L54 23 L38 22 L29 29Z','#bb9065');
 oval(63,6,12,9,ink,-.1);oval(60,3,6,2,'#846c61');
 ctx.save();ctx.translate(27,20);ctx.rotate(active?.36:.06);
 metalPath('M0 -2 Q24 4 39 -5 L31 13 Q11 19 0 -2Z','#261316');
 metalPath('M8 8 Q25 6 30 11 L17 13Z','#b45746',null);
 ctx.restore();metalPath('M48 20L55 19L52 30Z','#fff2cc');
 ctx.restore();
 limb(-42,-182,guard?42:hit&&!kick?134:18,guard?-226:hit&&!kick?-145:-104,false);
 ctx.restore();ctx.restore()
}
function commandFX(g,i,a,t){
 const f=g.p[i],v=g.p[1-i],u=t-a.start,d=a.d,q=clamp(u/(a.end-a.start),0,1);
 ctx.save();ctx.translate(f.x,0);ctx.scale(d,1);
 const dist=(v.x-f.x)*d;
 if(g.ids[i]===6&&a.k!==9){
  if(f.lastWord!==a.start){f.lastWord=a.start;speakEnglish(a.name+'!')}
  for(let j=0;j<3;j++)halo(54+q*(dist-54)-j*19,278,11+q*12,'#97ebff',3-j*.7,18+q*68);
  ctx.save();ctx.scale(d,1);ctx.fillStyle='#edffff';ctx.shadowColor='#111126';ctx.shadowBlur=5;ctx.font='bold 22px sans-serif';ctx.textAlign='center';ctx.fillText(a.name.toUpperCase()+'!',clamp(f.x,110,1090)-f.x,184);ctx.restore();
  if(a.n){
   const z=clamp((t-a.impact)*4,0,1);
   if(a.name==='Explode'){
    for(let j=0;j<12;j++)circle(dist+Math.sin(j*7)*z*98,313+Math.cos(j*7)*z*94,4+(1-z)*24,j%2?'#ff773a':'#ffeaa3')
   }else if(a.name==='Plummet')halo(dist,441,34+110*z,'#dcc4a9',6,15);
   else halo(dist,322,45+50*z,'#c1faff99',3,90)
  }
 }else if(g.ids[i]===7){
  if(a.k===3){
   const x=55+(Math.min(590,dist)-55)*Math.min(1,u/.43);
   for(let j=0;j<8;j++)circle(x-j*8,287+Math.sin(j+u*15)*8,15-j*1.7,j%2?'#501e57':'#170e21')
  }else if(a.k===13){
   ctx.translate(0,375);ctx.scale(Math.sin(q*Math.PI),1);
   metalPath('M0 0Q105 6 277 -68L357 -102L277 -42Q40 65 0 24Z',a.name==='Directed Poison'?'#7653a3':'#526548');
   for(let j=0;j<7;j++)trail('#1a2025',4,j*37,3-j*j*1.15,j*37+11,28-j*j*1.3)
  }else if(a.k===9){
   const y=12+Math.abs(Math.sin(u*23))*32;
   for(const m of [-1,1]){ctx.save();ctx.translate(53,290);ctx.scale(1,m*y/40);metalPath('M0 0 Q55 62 98 2Q53 92 0 23Z','#d1ce97');ctx.restore()}
  }else if(a.k===12||a.k===11){
   for(const m of [-1,1]){ctx.fillStyle='#a0f7e990';ctx.beginPath();ctx.ellipse(-65,240,78,19,m*Math.sin(44*u),0,7);ctx.fill()}
  }
 }
 ctx.restore()
}

function smithPose(a,t,img){
 const u=t-a.start,slam=a.k===9;
 const swing=clamp((u-(slam?.43:.12))/(slam?.26:.16),0,1);
 const theta=slam?-.1-1.04*clamp(u/.34,0,1)+1.75*swing*swing:-.97+1.22*swing;
 ctx.save();ctx.translate(-89,-226);ctx.scale(226/341,226/341);
 ctx.save();ctx.beginPath();ctx.rect(0,0,173,341);ctx.rect(170,0,20,59);ctx.rect(173,115,155,226);ctx.clip();ctx.drawImage(img,0,0);ctx.restore();
 ctx.translate(163,84);ctx.rotate(theta);
 const angle=slam?-.29+1.41*clamp(u/.34,0,1)+.65*swing:-.85;
 function limb(){ctx.drawImage(img,153,62,174,52,-10,-22,174,52)}
 limb();ctx.translate(145,0);ctx.rotate(angle);
 ctx.scale(1.5,1.5);
 metalPath('M-6 32L-5 -101L5 -101L6 32Z','#623931');
 for(let i=-86;i<30;i+=9){ctx.fillStyle='#bd8350';ctx.fillRect(-5,i,10,2)}
 const m=ctx.createLinearGradient(0,-131,0,-73);
 for(const [p,c] of [[0,'#f1e4cc'],[.12,'#888ca3'],[.46,'#43435e'],[.81,'#232033'],[1,'#afa3a1']])m.addColorStop(p,c);
 if(slam){
  metalPath('M-51 -119L-41 -130H39L52 -119V-84L41 -75H-42L-51 -83Z',m);
  metalPath('M-37 -129H-29V-76H-37Z M30 -129H38V-76H30Z','#c29154');
  metalPath('M-15 -103L0 -120L15 -103L0 -86Z','#c28f50');
  metalPath('M-9 -103L0 -113L9 -103L0 -93Z','#353347')
 }else if(a.k===11){
  metalPath('M-12 -10L-10 -130L11 -158L8 -10Z',m);
  metalPath('M-4 -22L0 -124L4 -22Z','#ffb96a')
 }else metalPath('M-19 -110L29 -120L54 -139Q85 -87 44 -53L22 -82L-19 -80Z',m);
 ctx.scale(2/3,2/3);ctx.rotate(-angle);ctx.translate(-145,0);ctx.beginPath();ctx.ellipse(145,0,19,17,0,0,7);ctx.clip();limb();ctx.restore()
}
function thirdFX(g,f,i,t,d){
 const a=f.tool,u=a?t-a.start:0;
 ctx.save();
 if(f.giant>t){
  const c='#ffac45';
  for(let j=0;j<3;j++)halo(f.x,445,117+22*j+8*Math.sin(t*6+j),c+'99',3,13+j*5);
  for(let j=0;j<21;j++){const q=(t*1.3+j*.38)%1;circle(f.x+Math.sin(19*j)*175,437-320*q,3-2*q,c)}
 }
 if(f.veil>t){
  const x=f.fence??f.x;
  ctx.fillStyle='#5939ad66';ctx.fillRect(x-27,0,54,452);
  for(let j=-2;j<=2;j++)trail('#d5b5ff99',2,x+j*10,0,x+j*10,448)
 }
 if(a&&g.ids[i]>=6)commandFX(g,i,a,t);
 if(a?.name==='Hand Sword'){
  ctx.translate(a.x+a.d*490*Math.sin(Math.PI*u/.88),331);ctx.rotate(14*u);
  steel(3)
 }
 if(g.ids[i]<6&&a&&(a.name==='Hammer Slam'&&u>=.69||a.impact&&t-a.impact<.26)){
  const slam=a.name==='Hammer Slam',q=clamp((slam?u-.69:t-a.impact)/.27,0,1);
  ctx.globalAlpha=1-q;halo(f.x+a.d*(slam?174:148),slam?437:310,30+118*q,'#ffd59d',6,slam?14+20*q:30+118*q)
 }
 ctx.restore()
}
