// Stage order is shared with the campaign and the player's saved unlock count.
const locations = [
  ["Tokyo Jujutsu High", "embers"],
  ["Kyoto Jujutsu High", "leaves"],
  ["Goodwill Event · Cedar Forest", "dust"],
  ["Shibuya Station · B5F", "dust"],
  ["Yasohachi Bridge · Riverbank", "dust"],
  ["Yasohachi Bridge · Approach", "mist"],
  ["Smallpox Deity’s Domain", "mist"],
  ["Shibuya Center-gai", "rain"],
  ["Goodwill Event · Forest Stream", "leaves"],
  ["Dagon’s Domain", "sea"],
  ["Shibuya · Railway Crossing", "rain"],
  ["Shibuya · Icefall", "snow"],
  ["Tombs of the Star Corridor", "dust"],
  ["Shibuya Station · Ticket Gates", "embers"],
  ["Zenin Estate", "leaves"],
  ["Mechamaru’s Reservoir", "rain"],
  ["Shibuya · Aftermath", "embers"],
  ["Malevolent Shrine", "embers"]
];
const reduceEffects = matchMedia("(prefers-reduced-motion: reduce)").matches;
function drawArena(ctx, image, g) {
  if (!image.naturalWidth) return;
  const effect = locations[g.map][1];
  const t = reduceEffects ? 0 : g.t;
  const offset = reduceEffects ? 0 : ((g.p[0].x + g.p[1].x) / 2 - 600) * .04;
  ctx.drawImage(image, -24-offset, -12, 1248, 624);
  const shade = ctx.createLinearGradient(0,0,0,600);
  shade.addColorStop(0,"#08091691");
  shade.addColorStop(.4,"#0e0f1c0a");
  shade.addColorStop(.76,"#0a071a20");
  shade.addColorStop(1,"#080a18b0");
  ctx.fillStyle = shade;
  ctx.fillRect(0,0,1200,600);
  if (reduceEffects) return;
  ctx.save();
  if (effect === "mist") {
    for(let i=0;i<5;i++){
      const x=260*i+Math.sin(t*.25+i)*130;
      const y=358+Math.cos(t*.45+i)*32;
      const cloud=ctx.createRadialGradient(x,y,0,x,y,260);
      cloud.addColorStop(0,"#c9deff25");
      cloud.addColorStop(1,"#aac4ee00");
      ctx.fillStyle=cloud;
      ctx.fillRect(x-260,y-260,520,520);
    }
  } else if (effect === "rain") {
    ctx.strokeStyle="#cfe7ff59";
    ctx.beginPath();
    for(let i=0;i<105;i++){
      const x=(i*83.7+1300-(t*106)%1300)%1300;
      const y=(i*227+t*(520+i%9*34))%624;
      ctx.moveTo(x,y);ctx.lineTo(x-3,y+16);
    }
    ctx.stroke();
  } else if (effect === "sea") {
    for(let i=0;i<36;i++){
      ctx.fillStyle='rgba(255,255,255,'+(.3+.29*Math.sin(i+t*3))+')';
      ctx.fillRect((i*157)%1200,270+(i*31)%98+Math.sin(t+i)*3,8+i%14,1.8);
    }
  } else {
    const rising=effect==="embers"||effect==="dust";
    const leaves=effect==="leaves";
    ctx.fillStyle=({embers:"#ff9b40",dust:"#fff3c3",leaves:"#e19846",snow:"#ecf8ff"})[effect];
    for(let i=0;i<42;i++){
      const x=(i*187.3+t*14+55*Math.sin(t*.85+i)+1250)%1250;
      const phase=(i*163+t*(14+i%9*4))%550;
      ctx.globalAlpha=.22+.55*Math.sin(Math.PI*phase/550);
      ctx.beginPath();
      ctx.ellipse(x,rising?550-phase:phase,leaves?6:1.5,leaves?2.4:1+i%3,t*1.4+i,0,Math.PI*2);
      ctx.fill();
    }
  }
  ctx.restore();
}
