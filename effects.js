function tryArt(i){
 const g=game;if(!g?.running||g.cinema||g.cast||g.fusion||g.allies?.intro||g.coffin)return false;
 const id=g.ids[i],f=g.p[i],t=g.t;
 if(!i&&id===34){act(6);return}
 if(!i&&id===32){callRika();return}
 if(!i&&g.online){onlineKey(9);return}
 if(f.move||f.stun>t||f.wait>t||(!i&&blocking())||id===34||id===32&&f.called||!beginArt(g,i,t))return false;
 if(id===32){f.rika={start:t,next:t+1};f.called=true}
 artCue(id,f.art.plant);return true
}
// Match the full move names before shortening labels for small screens.
function signatureSlot(id){
 const normalize=name=>name.toLowerCase().replace(/[^a-z]/g,'');
 const signature=normalize(arts[id]);
 for(const k of [2,3]){
  const lower=normalize(moveName(0,k));
  if(signature===lower||lower==='unblockable'+signature||lower===signature+'ofheaven')return String(k)
 }
 return ''
}
function artHUD(g){
 const b=$('#signature'),id=g.ids[0],f=g.p[0],t=g.t;
 const layout=id+'-'+g.stage+'-'+g.round;
 if(b.dataset.layout!==layout){
  b.dataset.layout=layout;
  $('#actions').dataset.replaceKey=[32,34].includes(id)?'':signatureSlot(id)
 }
 b.hidden=[32,34].includes(id)||!!g.cast||!!g.fusion;if(b.hidden)return;
 const compact={0:'Kala Jadu',8:'Guided Arrow',13:'Coffin',14:'Divine Dog',15:'Re-Creation',21:'Discharge',28:'Split Soul',29:'Projection',31:'Transfigure',33:'Uzumaki'};
 const cd=Math.max(0,(f.cool||0)-t),hint=id===3?'Passive · '+f.marks+' left':f.seal>t?'Sealed':cd?cd.toFixed(1)+'s':id===10?f.nails?'F · Detonate':'F · Plant nails':id===21?'F · '+(f.sparks||0)+'/3 sparks':'F · Special';
 b.disabled=id===3||cd>0||f.freeze>t||f.lock>t||f.seal>t||f.stun>t||f.wait>t||!!g.coffin;
 if(b.dataset.hint!==id+hint){b.title=arts[id];b.innerHTML=(compact[id]||arts[id])+'<small>'+hint+'</small>';b.dataset.hint=id+hint}
}
function artCue(id,plant){
 tell(plant?'Hairpin · Press F again to detonate':arts[id],1);
 if(muted)return;
 if(id===6&&window.speechSynthesis&&window.SpeechSynthesisUtterance){
  const line=new SpeechSynthesisUtterance("Don't move!");line.lang='en-US';line.rate=1.1;window.speechSynthesis.speak(line)
 }
 if(!ac)return;
 if(id===1||id===35||id===16){
  const s=ac.currentTime,d=id===1?.9:.19,o=ac.createOscillator(),v=ac.createGain();
  o.type=id===1?'sawtooth':'triangle';
  for(let j=0;j<24;j++)o.frequency.setValueAtTime(id===1?215+52*Math.sin(j*1.6):2000*Math.exp(-j/7),s+j*d/24);
  v.gain.setValueAtTime(.035,s);v.gain.exponentialRampToValueAtTime(.003,s+d);o.connect(v);v.connect(ac.destination);o.start();o.stop(s+d)
 }else sound(410,.24)
}
function artPose(f,t){
 const a=f.art;if(!a||a.plant||[2,26].includes(a.id)&&!a.impact)return;
 const k=t-a.start-a.delay;
 if(k<-.19||k>(a.id===7?.6:.17))return;
 return {m:a.id===24?1:0,end:t+.2,fired:true}
}
function artLift(f,t){
 const a=f.art;return a?.id===28?118*Math.sin(Math.PI*clamp((t-a.start)/a.delay,0,1)):0
}
function trail(color,w,...p){
 ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(p[0],p[1]);
 for(let j=2;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1]);ctx.stroke()
}
function shape(color,...p){
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1]);ctx.closePath();ctx.fill()
}
function halo(x,y,r,color,w=3,h=r){
 ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,Math.PI*2);ctx.stroke()
}
function guardPose(id,t,hit){
 ctx.save();ctx.filter='none';ctx.lineCap='round';
 if(id===34){
  const y=-192-Math.sin(5*t)*1.3;
  ctx.shadowBlur=hit?17:12;ctx.shadowColor='#00bfff';
  for(const x of [-15,-7]){
   circle(x,y,hit?4:3.6,'#00bdff');
   trail('#fff',2.3,x-2,y-1,x+2,y)
  }
 }else if(hit&&!reduceEffects){
  // Brief impact sparks at the raised wrist.
  ctx.shadowBlur=7;ctx.shadowColor='#ffcd73';
  for(let j=-2;j<=2;j++)trail('#ffedba',2,46,-157+j*5,62+9*Math.cos(j+t*40),-157+j*14)
 }
 ctx.restore()
}
function cheek(f,t,face,defending){
 const dx=defending?-32:0;
 for(let k=0;k<f.marks;k++)trail('#ffcf57',4,dx+20+5*k,-189,dx+18+5*k,-181);
 if(f.saved>t){ctx.scale(face,1);label('MIRACLE',0,-252,'#ffe894')}
}
function redFire(x,y,t){
 ctx.save();ctx.translate(x,y);ctx.shadowColor='#ff1800';ctx.shadowBlur=15;
 for(let j=0;j<14;j++){
  const u=(t*2.3+j*.37)%1,h=23*Math.sin(j*13+t*17);
  ctx.globalAlpha=1-u;
  shape(j%2?'#ff1707':'#e50921',14,h-16,-40-112*u,h-66*u,-54*u,h+15);
  circle(-145*u,h-57*u,2+4*(1-u),'#ff943b')
 }
 ctx.globalAlpha=1;circle(0,0,30,'#ff1300');circle(1,-3,19,'#ff813b');circle(6,-2,11,'#fff7cd');ctx.restore()
}
function paintArt(g,i){
 const f=g.p[i],v=g.p[1-i],t=g.t,a=f.echo&&t-f.echo.start<.74&&!(f.lock>t)?f.echo:f.art,x=f.x,y=448-airborne(i),z=v.x,b=448-airborne(1-i);
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 if(f.dot)for(let j=0;j<5;j++){
  const h=x+Math.sin(j*7)*38,r=6+(5-f.dot.left)*2;
  circle(h,y-55-j*26,r,f.dot.id===11?'#721542ce':'#215936');
  circle(h+2,y-58-j*26,r*.52,f.dot.id===11?'#c53d77':'#acf55c')
 }
 if(f.seal>t)label('SEALED',x,y-242,'#e2c6ff');
 if(f.freeze>t){
  if(f.status===23)for(let j=-3;j<=3;j++)shape('#b8faffdd',x+j*19-18,y,x+j*23,y-65-20*Math.sin(j*7),x+j*19+18,y);
  if(f.status===29){ctx.fillStyle='#dbbfff4d';ctx.fillRect(x-90,y-240,180,240);ctx.strokeStyle='#ffcaff';ctx.lineWidth=6;ctx.strokeRect(x-90,y-240,180,240)}
  if(f.status===6)label("DON’T MOVE!",x,y-247,'#e5ccff')
 }
 if(f.sparkAt+.27>t)trail('#ffee65',5,z-47,b-140,z,b-123,z-9,b-151,z+32,b-136);
 if(f.nails)for(const n of f.nails){
  trail('#fff9d2',6,n,448,n-5,408);trail('#ff9568',8,n-13,408,n+4,408);halo(n,444,29,'#ff8842',2,7)
 }
 if(a&&t>=a.start&&!a.plant&&t-a.start<a.delay+(a.id===7?.79:.4))drawArt(a,t,x,y,z,b);
 ctx.restore()
}
function drawArt(a,t,x,y,z,b){
 const {id,dir:d}=a,age=t-a.start,u=clamp(age/a.delay,0,1),q=age-a.delay;
 const X=x+d*76,Y=y-157,T=b-127,A=a.target??z,L=X+(A-X)*u,H=Y+(T-Y)*u;
 const color=['#ff2b12','#ff8c1e','#92eaff','#ffdb64','#ffb046','#ffa86d','#d4aeff','#bafc64','#ff335c','#ce1239','#ff8523','#b4497a','#c693ff','#b78d59','#9480ff','#fff5b5','#ffe881','#80e491','#ffff88','#4bc6ff','#ff8b48','#ffea6d','#ff153f','#c7ffff','#ff9b76','#ebe6ff','#bdfcff','#a2ffee','#62ffbe','#e493ff','#52fff6','#c98deb','#e3a6ff','#ac6aff','#964dff','#ff2545'][id];
 ctx.shadowColor=color;ctx.shadowBlur=9;
 if(q>0&&id!==7)ctx.globalAlpha=Math.max(0,1-q*2.55);
 const arc=Math.sin(u*Math.PI);
 const bolt=(w=6)=>{trail(color,w,X,Y,L,H);trail('#fff',w*.32,X,Y,L,H)};
 const cut=()=>{if(u>.61)shape(color,A-d*155,T+105,A+163*d,T-134,A+12*d,T+12)};
 if(q>=0&&id!==7){
  halo(A,T,15+q*224,color,5);
  for(let k=0;k<10;k++){
   const j=k*2.4,h=30+q*215;trail(k%2?color:'#fff',3,A+h*Math.sin(j),T+h*Math.cos(j),A+1.45*h*Math.sin(j),T+1.45*h*Math.cos(j))
  }
 }
 switch(id){
 case 0:
  if(q>0)for(let j=0;j<16;j++){
   const angle=j*2.4,r=q*350+27;
   shape(j%2?'#ff2d00':'#ffb336',A+Math.cos(angle)*r,T+Math.sin(angle)*r,A+Math.cos(angle+.11)*r,T+Math.sin(angle+.11)*r,A+Math.cos(angle)*r*1.7,T+Math.sin(angle)*r*1.7)
  }
  ctx.save();ctx.translate(x,y);ctx.scale(d,1);redFire(u>.65?134:62,-161,t);ctx.restore();
  if(u>.42)for(let j=0;j<4;j++)trail(j%2?color:'#ff8024',4,x,Y+j*18,x-150*d,Y+j*18-21);break;
 case 1:
  for(let j=-2;j<3;j++){
   const h=L+j*24,k=H+arc*(j*49+Math.sin(t*18+j)*28);
   for(const sign of [-1,1])shape('#ffefa9',h,k,h+sign*18,k-18+Math.sin(t*57)*10,h+sign*5,k-3);
   circle(h,k,9+Math.max(q,0)*59,color);circle(h,k,5,'#fff8a8')
  }break;
 case 2:case 26:
  if(!a.impact){halo(x,443,221,color,3,23);trail('#dcfcff',6,x-d*56,Y+76,X,Y+35)}
  else cut();break;
 case 4:
  label('GORILLA MODE',x,y-246,color);halo(x,y-110,112,color,5,132);
  for(let j=1;j<=3;j++)halo(X+d*50*u,Y,15+j*23*u,color,4);break;
 case 5:{
  const k=clamp((u-.65)/.35,0,1),h=X+d*60*k,w=y-304+263*k;
  trail('#904c2e',16,X,Y,h,w);ctx.fillStyle='#4b3b46';ctx.fillRect(h-47,w-32,94,64);ctx.strokeStyle=color;ctx.lineWidth=5;ctx.strokeRect(h-47,w-32,94,64);if(q>0)halo(h,446,230*q,color,6,20);break}
 case 6:
  label("Don’t move!",x,y-245,color);for(let j=0;j<5;j++)halo(L-j*d*32,H,14+j*3,color,3,36+j*13);break;
 case 7:
  for(let j=0;j<4;j++){
   const h=y-182+34*j,k=clamp(1-Math.abs(q-j*.145)*8,0,1),w=X+(A-X)*k;
   trail('#253f33',18,x,h,w,h+(j%2?19:-19));circle(w,h+(j%2?19:-19),16,color)
  }break;
 case 8:{
  const h=H-118*arc;trail(color,5,L-d*74,h+Math.cos(u*Math.PI)*39,L,h);shape('#fff',L+d*17,h,L-d*8,h-10,L-d*8,h+10);break}
 case 9:
  for(let j=-2;j<3;j++){
   shape('#a20938',x,Y,x-d*(80+22*j),Y-74+j*47,x-d*35,Y+32);
   trail(color,4,X,Y+j*19,L,H+j*21*arc)
  }break;
 case 10:
  for(const h of a.nails||[]){halo(h,431,46*u,color,4,14);if(u>.72)shape(color,h-37,443,h+12,253,h+43,444)}break;
 case 11:for(let j=0;j<10;j++)circle(L-d*j*9,H-j*4+Math.sin(t*8+j)*9,14-j,color);break;
 case 12:{
  const k=clamp((u-.46)/.54,0,1),h=x+Math.sin(u*14)*83*(1-k)+(A-x)*k,w=y-290+39*Math.cos(u*14)*(1-k)+(T-y+290)*k;
  for(const s of [-1,1])shape('#131123',h,w,h+s*(59-40*k),w-42*Math.sin(t*19),h+s*23,w+10);
  circle(h,w,14,'#100e21');circle(h+6*d,w-3,3,color);break}
 case 13:
  ctx.fillStyle='#170e2299';ctx.fillRect(0,0,1200,600);halo(A,432,184,color,4,31);
  shape('#412433',A-82,265,A-47,216,A+47,216,A+82,265,A+56,445,A-56,445);
  ctx.fillStyle='#776d71';ctx.fillRect(A-99,Math.min(154,u*820)-66,198,110);
  label('COFFIN DOMAIN',A,178,'#fff');ctx.font='900 75px system-ui';ctx.textAlign='center';ctx.fillStyle='#ffdb94';ctx.fillText(Math.max(0,Math.ceil(3-age)),A,363);break;
 case 14:{
  halo(x,y,98,color,5,14);
  const k=438-107*u-74*arc;ctx.translate(L,k);ctx.scale(d,1);
  shape('#130f24',-97,-47,-57,-21,9,-32,19,-59,29,-42,50,-61,52,-37,74,-22,36,-6,84,14,7,6,-53,27,-34,1);
  circle(44,-30,4,'#fff');break}
 case 15:{
  ctx.fillStyle='#fff5dd';ctx.fillRect(X-13,Y-33,26,44);circle(X,Y,18,'#ff6339');
  for(const h of [-43,43]){circle(L+h,423,22,'#151628');halo(L+h,423,14,color)}
  trail('#66dff7',12,L-44*d,402,L+34*d,402,L+51*d,332,L+27*d,332);trail('#ff7653',12,L-27*d,395,L-37*d,361,L-13*d,361);break}
 case 16:
  circle(a.swap?a.x:a.y+d*102,393,23,'#4b4764');halo(a.swap?a.x:a.y+d*102,393,29,color);
  halo(a.x,Y,100*u,color,4);halo(x,Y,64*u,color);break;
 case 17:for(let j=-2;j<=2;j++)circle(L,H+j*34,9,color);break;
 case 18:label('7 : 3',A,T-114,color);for(let j=-5;j<=5;j++)trail(j===2?'red':color,4,A+j*15,T,A+j*15,T-(j===2?43:14));cut();break;
 case 19:
  shape('#177ee8bf',L-d*210,448,L-d*30,221,L+d*72,254,L+d*16,284,L+d*80,448);
  for(let j=0;j<8;j++)circle(L+d*(j*13-32),247+Math.sin(t*14+j)*14,13,'#d0ffff');break;
 case 20:
  for(const s of [-1,1]){const h=A+s*(51+173*(1-u*u));ctx.fillStyle='#465566';ctx.fillRect(h-50,198,100,250);ctx.fillStyle='#92e8ff';ctx.fillRect(h-36,221,72,88);trail(color,8,h-45,346,h+45,346)}break;
 case 21:for(let j=0;j<15;j++)trail(color,6,X+(L-X)*j/15,Y+Math.sin(j*74)*27,X+(L-X)*(j+1)/15,Y+Math.sin((j+1)*74)*27);break;
 case 34:{
  const k=clamp((u-.53)/.47,0,1);
  if(u<.53)for(let j of [-1,1])circle(X+j*Math.max(0,1-u*2)*79,Y,24,j===1?'#f12':'#07f');
  else{const h=X+(A-X)*k;circle(h,Y,47,'#931cff');halo(h,Y,51,'#f0d4ff');circle(h,Y,29,'#f1cfff')}
  break}
 case 22:case 30:case 33:{
  const k=clamp((u-.58)/.42,0,1),r=12+34*Math.min(1,u*2);
  if(id===33){circle(X,Y,r,'#0c0418');for(let j=0;j<14;j++)circle(X+130*(1-u)*Math.sin(j*6.7+t*9),Y+130*(1-u)*Math.cos(j*6.7+t*9),9,'#2c153f')}

  if(k>0){const w=id===22?8:53;trail(color,w,X,Y,X+(A-X)*k,Y+(T-Y)*k);trail('#fff',w*.36,X,Y,X+(A-X)*k,Y+(T-Y)*k)}
  halo(X,Y,id===22?42-31*u:r,color,6);break}
 case 23:for(let j=0;j<18;j++)circle(L-d*j*9,H+Math.sin(j*12+t*8)*45,30,'#defaff66');break;
 case 24:circle(L,H-arc*86,14+u*25,'#342944');halo(L,H-arc*86,16+u*25,color,5);break;
 case 25:for(let j=0;j<9;j++){
  const h=L+Math.sin(j*7+t*4)*(1-u)*203,w=H+Math.cos(j*7+t*4)*(1-u)*143;
  circle(h,w,16,'#798292');circle(h-4,w-4,8,'white')
 }break;
 case 27:bolt(11);cut();break;
 case 28:case 32:halo(X,Y,id===32?12+arc*17:44,color,5);cut();break;
 case 29:halo(X,Y,19,color);break;
 case 31:shape('#dab6df',X,Y-18,L,H-arc*133,X,Y+21);break;
 case 35:if(u>.74){trail('#210b1e',11,A-184,T+131,A+184,T-151);trail('#fff',3,A-184,T+126,A+184,T-156);cut()}else circle(X,Y,6,color);break
 }
}

function curseCue(){tell('BLACK CURSE · 2× SPEED · INVINCIBLE',1.4);sound(86,.55)}
function activateCurse(){
 const g=game;
 if(!g?.running||!g.free||g.ids[0]!==27||g.cinema||g.cast||g.fusion||g.allies?.intro||blocking()||g.p[0].wait>g.t)return;
 if(g.online){onlineKey(10);return}
 if(startCurse(g.p[0],27,g.t))curseCue()
}
function curseHUD(g){
 const button=$('#curse'),f=g.p[0],t=g.t;
 button.hidden=!g.free||g.ids[0]!==27||!!g.cast||!!g.fusion;
 if(button.hidden)return;
 const active=f.curseUntil>t,cd=f.curseReady>t;
 button.disabled=cd||f.en<50||f.stun>t||f.freeze>t||f.seal>t||f.lock>t||f.wait>t;
 button.classList.toggle('active',active);
 const hint=active?'Active · '+(f.curseUntil-t).toFixed(1)+'s':cd?'Ready in '+Math.ceil(f.curseReady-t)+'s':'C · 50 energy';
 if(button.dataset.hint!==hint){button.dataset.hint=hint;button.innerHTML='Black Curse<small>'+hint+'</small>'}
}
function curseAura(t,left){
 ctx.save();ctx.filter='none';ctx.shadowColor='#ad59ff';ctx.shadowBlur=10;
 const time=reduceEffects?0:t;
 for(let j=0;j<13;j++){
  const u=(time*1.4+j*.31)%1,x=80*Math.sin(j*4.6),y=-240*u;
  ctx.globalAlpha=Math.sin(Math.PI*u);
  shape('#120a23',x-14,y,x+9,y+9,x-18,y-24,x-68,y-63);
  trail('#c084ff',2,x,y,x-38,y-28,x-68,y-63)
 }
 ctx.globalAlpha=1;halo(0,-3,90,'#ba85ff',3,13);
 ctx.restore()
}
