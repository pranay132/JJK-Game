function lockMenu(locked){
 for(const n of document.querySelectorAll('header,main'))n.inert=locked
}
lockMenu(true);
const read=(key,fallback='')=>{try{return localStorage.getItem(key)??fallback}catch{return fallback}};
function save(key,value){try{localStorage.setItem(key,value)}catch{}}
const query=new URLSearchParams(location.search),invite=(query.get('room')||'').toUpperCase();
const gate=$('#gate'),notice=$('#gateStatus'),nickname=$('#nickname'),statusLine=$('#roomStatus');
let player=null,account=null,room=null,remote=null,seq=0,queue=[],lastEvent=0,joining=false;
async function api(path,data={}){
 const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(7000)});
 if(!r.headers.get('content-type')?.includes('json'))throw Error('Online service unavailable. Try again shortly.');
 const json=await r.json();if(!r.ok)throw Object.assign(Error(json.error||'Please try again.'),{status:r.status});return json
}
function profileForm(user){
 account=user;$('#chooseMode').hidden=true;$('#nameForm').hidden=false;
 nickname.value=user?.name||(!user?read('guestName'):'');
 $('#accountLabel').textContent=user?'GOOGLE ACCOUNT':'GUEST MODE';
 $('#signOut').hidden=!user;$('#changeMode').hidden=!!user;notice.textContent='';nickname.focus()
}
$('#guestBtn').onclick=()=>profileForm(null);
$('#changeMode').onclick=()=>{save('lastMode','choose');showChoices()};
$('#switchUser').onclick=()=>{if(room||joining)return;gate.hidden=false;lockMenu(true);profileForm(account)};
const googleSlot=$('#googleSlot');
function providerMessage(text){$('#googleHint').textContent=text}
function setupGoogle(){
 googleSlot.innerHTML='<a href="https://ember-circuit-18-pp.lastwaffle2.chatgpt.site/">Google sign-in &amp; online rooms ↗</a>';
 providerMessage('Guest progress stays on this device. Sign in on the live site to sync progress there.')
}
$('#signOut').onclick=async()=>{
 try{
  await api('logout');save('lastMode','choose');window.google?.accounts.id.disableAutoSelect();location.reload()
 }catch{notice.textContent='Unable to sign out. Please retry.'}
};
let providerStarted=false;
const allowedName=/^[\p{L}\p{M}\p{N} _.-]{1,18}$/u;
function showChoices(message=''){
 $('#nameForm').hidden=true;$('#chooseMode').hidden=false;notice.textContent=message;
 if(!providerStarted){providerStarted=true;setupGoogle()}
}
function openProfile(user,name){
 account=user;notice.textContent='';
 save('lastMode',user?'google':'guest');
  if(!account)save('guestName',name);
  player={name,signed:!!account};cleared=account?account.cleared:Math.min(18,Math.max(0,parseInt(read('ember18'))||0));
  selected=Math.min(cleared,17);menu();syncRoster();
  $('#playerLabel').textContent=(account?'SIGNED IN':'GUEST')+'  /  '+name;
  
  gate.hidden=true;lockMenu(false);$('#roomCode').value=invite;window.scrollTo(0,0);

}
async function resumePlayer(){
 const choice=read('lastMode'),guest=read('guestName').trim();
 if(choice==='choose'){showChoices();return}
 if((choice==='guest'||!choice)&&allowedName.test(guest)){
  openProfile(null,guest);return
 }
 try{
  const user={signed:false};
  if(user.signed){
   if(user.name)openProfile(user,user.name);
   else profileForm(user);
   return
  }
  showChoices(choice==='google'?'Your session expired. Sign in to resume your saved profile.':'')
 }catch{
  showChoices('Could not check your saved session. Reload to retry or play as a guest.')
 }
}
$('#nameForm').onsubmit=async e=>{
 e.preventDefault();const name=nickname.value.trim();
 if(!allowedName.test(name)){notice.textContent='Use 1–18 letters, numbers, spaces, dots, underscores or hyphens.';return}
 try{
  if(account){
   const result=await api('profile',{save:true,name,cleared:account.cleared||0});
   if(!result.signed)throw Error('Please sign in again.');
   account=result
  }
  openProfile(account,name);
 }catch(err){notice.textContent=err.message}
};
function saveProgress(){
 syncRoster();
 if(!player?.signed){save('ember18',cleared);return}
 account.cleared=cleared;
 api('profile',{save:true,name:player.name,cleared}).then(u=>{if(!u.signed)throw Error()}).catch(()=>statusLine.textContent='Progress sync failed. Check your connection.')
}
fighters.forEach((name,i)=>$('#netFighter').add(new Option(name,i)));
locations.forEach(([name],i)=>$('#netMap').add(new Option(name,i)));
function syncRoster(){
 const limit=Math.min(18,cleared+1);
 for(const [id,n] of [['netFighter',limit*2],['netMap',limit]]){
  const select=$('#'+id);
  for(const [j,opt] of Array.from(select.options||[]).entries())opt.disabled=j>=n;
  if(+select.value>=n)select.value='0'
 }
}
syncRoster();
function lobbyBusy(b){
 for(const id of ['practice','list','card','arcade'])$('#'+id).inert=b;
 for(const id of ['host','join','switchUser'])$('#'+id).disabled=b;
}
async function enterRoom(action){
 if(room||!player||joining)return;
 joining=true;lobbyBusy(true);statusLine.textContent='Connecting…';
 const token=crypto.randomUUID().replaceAll('-','');
 try{
  try{ac??=new AudioContext();ac.resume()}catch{}
  const data=await api(action,{...player,code:$('#roomCode').value.trim().toUpperCase(),token,fighter:+$('#netFighter').value,map:+$('#netMap').value});
  room={token,code:data.code,side:data.side};seq=0;queue=[];lastEvent=0;
  $('#roomForm').hidden=true;$('#waiting').hidden=false;$('#pin').textContent=room.code;
  showRoom(data);poll(room)
 }catch(e){statusLine.textContent=e.message;lobbyBusy(false)}
 finally{joining=false}
}
$('#host').onclick=()=>enterRoom('host');$('#join').onclick=()=>enterRoom('join');
$('#copyRoom').onclick=async()=>{
 if(!room)return;
 const url=location.origin+'/?room='+room.code;
 try{await navigator.clipboard.writeText(url);$('#copyRoom').textContent='Copied!';setTimeout(()=>$('#copyRoom').textContent='Copy invite',1800)}
 catch{$('#pin').textContent=room.code;window.prompt('Copy this invite',url)}
};
$('#launch').onclick=async()=>{
 if(!room)return;$('#launch').disabled=true;
 try{await api('start',room)}catch(e){statusLine.textContent=e.message}finally{$('#launch').disabled=false}
};
function leaveOnline(message=''){
 const old=room;room=null;remote=null;queue=[];
 if(old)api('leave',old).catch(()=>{});
 if(game?.online)exit();
 $('#roomForm').hidden=false;$('#waiting').hidden=true;lobbyBusy(false);statusLine.textContent=message
}
$('#leaveRoom').onclick=()=>leaveOnline();
function onlineKey(key){
 if(remote?.m.status==='fight'&&queue.length<3)queue.push({key,seq:++seq})
}
async function poll(session){
 if(session!==room)return;
 let wait=42;
 try{
  const cmd=queue[0];
  const data=await api('sync',{...session,dir:game?.online?dir:0,block:holds.size>0,...cmd});
  if(session!==room)return;
  if(cmd===queue[0]&&cmd)queue.shift();
  showRoom(data);
  if(data.m.status==='done')return;
  if(!game?.online)wait=700;
  else if(data.m.status!=='fight')wait=160;
  else if(queue.length)wait=0
 }catch(e){
  if(session!==room)return;
  if([403,404].includes(e.status)){leaveOnline(e.message);return}
  wait=e.status===503?100+Math.random()*75:750;statusLine.textContent='Reconnecting…';if(game?.online)$('#time').textContent='Reconnecting…'
 }
 setTimeout(()=>poll(session),wait)
}
function showRoom(data){
 const {m,side,now}=data,order=[side,1-side];
 if(m.status==='waiting'||m.status==='ready'){
  if(game?.online)return;
  $('#matchInfo').textContent=m.names.map((name,i)=>name+' · '+fighters[m.ids[i]]).join('   vs   ')+'  /  '+locations[m.map][0];
  statusLine.textContent=m.status==='waiting'?'Share the code with a friend.':side?'Waiting for the host to start.':'Both players are ready.';
  $('#launch').hidden=!!side||m.status!=='ready';return
 }
 if(!game?.online){
  stopDialogue();stopSong(true);releaseBlock();dir=0;
  game={online:true,running:true,stage:0,free:true,ids:order.map(i=>m.ids[i]),map:m.map,round:0,score:[0,0]};
  if(m.ids.includes(35))loadShadowArt();
  $('#battle').hidden=false;$('#result').hidden=true;
  $('#left').textContent=m.names[side]+' · You';$('#right').textContent=m.names[1-side];
  $('#hp').max=duelHP(game.ids[0],2000);$('#enemy').max=duelHP(game.ids[1],2000);
  for(const k of [2,3])$('#keys').children[k].textContent=moveName(0,k);
  syncSong();frame=requestAnimationFrame(netFrame)
 }
 const g=game;
 if(g.round!==m.round){
  queue=[];releaseBlock();dir=0;
  Object.assign(g,{round:m.round,fx:[],impacts:[],shots:[],t:0,until:0,allies:null,realm:null,
   p:order.map(i=>({x:m.p[i].x,hp:m.p[i].hp,max:duelHP(m.ids[i],2000),en:25,z:0,vy:0,dodge:0,wait:0,stun:0}))});
 }
 const received=performance.now();
 const gap=remote&&remote.m.round===m.round?received-remote.received:120;
 const cadence=clamp((remote?.cadence||120)*.7+gap*.3,60,270);
 remote={m,now,received,order,cadence};
 g.score=order.map(i=>m.score[i]);
 for(const e of m.events){
  if(e.n<=lastEvent)continue;lastEvent=e.n;
  const i=e.i===side?0:1;
  if(e.type==='blade')tell(m.p[e.i].blade?.name||'Slash',.65);
  else if(e.type==='skill'){const skill=m.p[e.i].skill;if(skill)skillCue(skill)}
  else if(e.type==='realm'){const id=m.ids[e.i];g.realm={id,i,name:moveName(i,3),start:m.p[e.i].domainStart,color:id?'#ff8035':'#ff3150'};tell(g.realm.name)}
  else if(e.type==='curse')curseCue();else if(e.type==='art'){artCue(m.ids[e.i],m.p[e.i].art?.plant)}else if(e.type==='move'){
   const move=m.p[e.i].move;if(!move)continue;
   const k=move.k;
   g.p[i].move={m:k,contact:g.t+.06,start:g.t,end:g.t+.32,face:Math.sign(g.p[1-i].x-g.p[i].x),fired:true};
   if(k>=2){const name=k===6?'Hollow Purple':k===4?'Black Magic':moveName(i,k);
    g.fx.push({i,start:g.t,duration:.65,color:i?'#ff8264':'#86edff'});tell(name,.6)}
   sound(370,.1)
  }else if(e.amount){
   const v=g.p[1-i];v.flash=g.t+.16;
   g.impacts.push({x:v.x,y:315,start:g.t,damage:e.amount,sign:i?-1:1,color:'#ffe0a8'});
   sound(135,.1)
  }else if(e.type==='summon')tell(m.ids[e.i]===32?'Rika summoned':'Three shadows summoned',1)
 }
 if(m.status==='done'){
  g.running=false;cancelAnimationFrame(frame);stopSong(true);
  const [a,b]=g.score;
  $('#result').innerHTML='<div><small>ONLINE DUEL · 3 ROUNDS</small><h1>'+(a===b?'Match drawn':a>b?'Victory':'Defeat')+'</h1>'+victoryQuote(g)+'<p>'+a+' – '+b+'</p><button class="go" id="returnRoom">Back to lobby</button></div>';
  $('#result').hidden=false;announceWinner(g);$('#returnRoom').onclick=()=>leaveOnline()
 }
}
function netFrame(clock){
 const g=game;if(!g?.online||!g.running||!remote)return;
 const {m,now,received,order}=remote;
 const dt=clamp(clock-(g.netClock??clock-16),0,80);g.netClock=clock;
 const since=clamp(clock-received,0,450);
 const nt=now+since;
 g.t=Math.max(g.t,(nt-m.begin)/1000,0);
 g.fx=g.fx.filter(e=>g.t-e.start<e.duration);g.impacts=g.impacts.filter(e=>g.t-e.start<.52);
 order.forEach((side,i)=>{
  const src=m.p[side],f=g.p[i],age=(810-(src.leap-nt))/1000;
  // Forecast movement only between snapshots. Hits and HP stay server-authoritative.
  const moving=m.status==='fight'&&!src.block&&!(src.lock>g.t||src.freeze>g.t);
  const horizon=clamp(Math.min(since,src.seen+450-now),0,remote.cadence*1.35);
  const dx=moving?src.dir*.39*curseSpeed(src,g.t)*horizon:0;
  const other=m.p[1-side].x;
  const limit=Math.sign(other-src.x)===Math.sign(dx)?Math.max(0,Math.abs(other-src.x)-120):Infinity;
  const target=clamp(src.x+Math.sign(dx)*Math.min(Math.abs(dx),limit),60,1140);
  const delta=target-f.x;
  f.x+=Math.abs(delta)>280?delta:delta*(1-Math.exp(-dt/(i?46:32)));
  f.hp=src.hp;f.en=src.en;
  if(f.z>0&&age>=.81)f.landed=g.t;f.z=age>=0&&age<.81?Math.max(0,980*age*(.81-age)):0;
  f.vy=f.z?980*(.81-2*age):0;f.dodge=(src.dodge-m.begin)/1000;
  if(f.move&&g.t-f.move.start>.32)f.move=null;
  for(const key of ['tool','stored','veil','fence','utility','slow','stacks','sleep','distort','bent','venom','giant','skill','amp','cooldowns','curseUntil','curseReady','art','lock','seal','fear','hoodAt','field','hand','blade','drawAt','vowed','freeze','status','cool','nails','dot','sparks','sparkAt'])f[key]=src[key];
  f.guarding=src.block;f.wait=(src.next-m.begin)/1000;
  f.rika=src.pet&&src.until>nt&&g.ids[i]===32?{start:(src.until-16000-m.begin)/1000}:null;
  f.summoned=src.pet&&src.until>nt&&g.ids[i]===35;
 });
 render();
 const self=m.p[order[0]];
 $('#rika').hidden=g.ids[0]!==32||!!self.pet;
 $('#summon').hidden=g.ids[0]!==35||!!self.pet;
 hudText('time','R'+m.round+' · '+g.score.join('–')+' · '+Math.max(0,Math.ceil((m.begin+90000-nt)/1000)));
 if(clock-received>2300)label('Reconnecting…',600,180);
 else if(m.status==='countdown'||m.status==='break'){
  ctx.fillStyle='#09091aad';ctx.fillRect(0,200,1200,145);
  label(m.status==='countdown'?'Round '+m.round+'  /  3':m.winner<0?'Round drawn':m.winner===order[0]?'Round won':'Round lost',600,254);
  label(m.status==='countdown'?String(Math.max(1,Math.ceil((m.begin-nt)/1000))):'Next round coming up',600,303)
 }
 frame=requestAnimationFrame(netFrame)
}
function drawPet(g,i,k,src){
 const f=g.p[i],v=g.p[1-i],art=shadowArt[k];
 if(!art.layer)return;
 const d=Math.sign(v.x-f.x)||1;
 ctx.save();ctx.translate(clamp(f.x+d*(k-1)*114,60,1140),414+5*Math.sin(g.t*4+k));ctx.scale(d,1);
 const h=k===2?140:171;ctx.drawImage(art.layer,-h*art.layer.width/art.layer.height/2,-h,h*art.layer.width/art.layer.height,h);ctx.restore()
}
const rikaArt=img('rika.png');
let spiritLayer;
function paintRika(g,i){
 const f=g.p[i],v=g.p[1-i],r=f.rika;
 if(!r||!rikaArt.naturalWidth)return;
 if(!spiritLayer){
  spiritLayer=document.createElement('canvas');spiritLayer.width=543;spiritLayer.height=724;
  const c=spiritLayer.getContext('2d');c.scale(.5,.5);
  const path=new Path2D('M15 424 Q19 251 166 328 L169 274 69 333 154 111 218 39 252 65 273 8 324 45 392 13 571 8 694 60 787 88 826 182 780 127 837 257 807 369 755 401 687 488 640 460 565 542 656 612 690 718 825 870 912 953 970 1049 1048 1106 1055 1181 998 1123 960 1091 1000 1180 939 1243 953 1176 911 1109 918 1228 854 1291 876 1180 867 1120 838 1190 778 1262 807 1188 790 1080 850 1030 803 934 642 856 579 728 564 753 680 966 791 1194 933 1304 776 1377 449 1394 304 1371 331 1241 362 1176 270 1016 223 997 238 1109 332 1168 394 1250 345 1186 264 1150 194 1059 165 1110 167 1244 211 1312 141 1266 87 1163 56 1279 84 1364 23 1302 0 1211 0 1031 80 881 38 822 71 709 116 658 58 590Z M245 758 L372 937 437 1002 482 1113 456 1227 420 1135 389 1082 350 1062 277 1113 234 1078 285 1136 299 1200 252 1145 199 1077 183 985 222 937 Z');
  c.clip(path,'evenodd');c.drawImage(rikaArt,0,0)
 }
 const age=Math.max(0,g.t-r.start),face=Math.sign(v.x-f.x)||1;
 const rush=reduceEffects?0:Math.pow(Math.max(0,Math.cos((age-1)*Math.PI/1.05)),8);
 const x=clamp((f.x-face*96)*(1-rush)+(v.x-face*115)*rush,95,1105),y=388+10*Math.sin(age*3);
 ctx.save();ctx.globalAlpha=clamp(age*3,0,1);ctx.translate(x,y);ctx.scale(face,1);
 ctx.shadowBlur=19;ctx.shadowColor='#a152ff';ctx.drawImage(spiritLayer,-112,-294,224,299);
 if(age<1)sigil(0,-142,60+age*130,'#dea1ff',age*3);
 if(rush>.4){ctx.strokeStyle='#f4caff';ctx.lineWidth=5;for(let j=0;j<3;j++){
  ctx.beginPath();ctx.moveTo(32, -202+j*17);ctx.quadraticCurveTo(100,-138,181,-50+j*15);ctx.stroke()
 }}
 ctx.restore()
}
function callRika(){
 const g=game;
 if(!g?.running||g.ids[0]!==32||g.cinema||g.fusion||g.cast||g.allies?.intro)return;
 if(g.online){onlineKey(8);return}
 const f=g.p[0];if(f.called||f.wait>g.t||f.stun>g.t||blocking()||!beginArt(g,0,g.t))return;
 f.called=true;f.rika={start:g.t,next:g.t+1};tell('Rika · 16 seconds',1.3);sound(223,.48)
}
function stepRika(g,i){
 const f=g.p[i],r=f.rika;if(!r)return;
 if(g.t-r.start>=16){f.rika=null;return}
 if(g.t>=r.next){hit(i,4);r.next+=2.1;sound(302,.17)}
}
$('#rika').onpointerdown=callRika;$('#rika').onclick=e=>{if(!e.detail)callRika()};

if(/^[A-Z2-9]{7}$/.test(invite))location.replace('https://ember-circuit-18-pp.lastwaffle2.chatgpt.site/?room='+invite);
else resumePlayer();
