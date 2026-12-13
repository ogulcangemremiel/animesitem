import {ground,lights} from './terrain.js'
import {goods,nearby,trade,zones,zone,swamp,wall,tree,shuffleForest,bamboo,poisoned} from './regions.js'
import {Night,auraRadius,gems,weapons,types,buffs,describe,pairs,forms,powers} from './nobet.js'
const $=s=>document.querySelector(s),canvas=$('canvas'),c=canvas.getContext('2d'),keys=new Set()
const icons=['◜','⟿','◢','◉','✕','➶','♨'],marks=['♥','✦','◷','ϟ','»','▣','✧','♨','☄','✚','◇','⬡','◈','❄','ϟ','♜','◆','◎','⁂','↔']
shuffleForest()
let g=new Night(),last=performance.now(),W,H,z,pad,shown='',slots=''
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
function resize(){
 const d=Math.min(devicePixelRatio||1,2)
 z=Math.min(1.4,Math.max(.62,Math.min(innerWidth,innerHeight)/700))
 canvas.width=canvas.clientWidth*d;canvas.height=canvas.clientHeight*d
 W=canvas.clientWidth/z;H=canvas.clientHeight/z;c.setTransform(z*d,0,0,z*d,0,0)
}
resize();window.addEventListener('resize',resize)
function menu(){
 if(g.mode===shown)return
 shown=g.mode
 const playing=shown==='play',up=shown==='up',box=shown==='box',end=shown==='over',paused=shown==='pause'
 $('#merchant').hidden=!playing||!nearby(g)
 $('#missions').hidden=!playing
 $('#overlay').hidden=playing
 $('header').hidden=$('footer').hidden=!playing
 if(playing)return
 keys.clear();pad=null
 $('#panel').classList.toggle('intro',!up&&!box)
 $('#moon').hidden=up||box
 if(shown==='trade'){
 $('#tag').textContent='GEZGİN TÜCCAR · '+bank+' ALTIN'
 $('h1').textContent='Tanuki'
 $('p').textContent='Canın '+Math.ceil(g.p.hp)+' / '+g.p.max+' · Altın yarasayı yakalayarak 200 altın kazanabilirsin.'
 $('#start').hidden=true
 const choices=$('#choices')
 choices.replaceChildren()
 goods.forEach(([name,price],i)=>{
 const b=document.createElement('button')
 b.className='pick'
 b.textContent=name+' · '+price+' altın'
 b.disabled=bank<price||i===2&&g.p.hp>=g.p.max
 b.onclick=()=>{bank=trade(g,i,bank);saveGold();menu()}
 choices.append(b)
 })
 const close=document.createElement('button')
 close.textContent='Ayrıl';close.onclick=leave;choices.append(close)
 return
 }
 if(shown==='curse'){
 $('#tag').textContent='LANETLİ SANDIK'
 $('h1').textContent='Riski alacak mısın?'
 $('p').textContent=(g.arms.length===7?'Bir silahın iki seviye yükselir.':'Seçeceğin silah 2. seviyeden başlar.')+' Çevreni 6 vampir ve 6 mumya sarar.'
 $('#start').hidden=true;$('#choices').replaceChildren()
 for(const yes of [true,false]){
 const b=document.createElement('button')
 b.textContent=yes?'Sandığı aç':'Uzaklaş'
 b.onclick=()=>{g.openCurse(yes);menu()}
 $('#choices').append(b)
 }
 return
 }
 $('#tag').textContent=(up||box)&&g.source?g.source:up?'SEVİYE '+g.level:box?'BOSS SANDIĞI':end?'NÖBET SONA ERDİ':paused?'DURAKLATILDI':'HAYATTA KALMA'
 $('h1').textContent=up?'Güçlendirme seç':box?(g.arms.length===7?'Silahını geliştir':'Silahını seç'):'Gece Nöbeti'
 $('p').textContent=up?'Silah ve eşleşen eklenti 5. seviyede otomatik evrilir.':box?(g.double?'Lanetli ödül · ':'')+'Evrim için ikisi de Sv. 5 olmalı · Yuva '+g.arms.length+' / 7':end||paused?time(g.t)+' · Seviye '+g.level+' · '+g.kills+' düşman · '+g.bosses+' boss':'WASD, yön tuşları veya sürükleyerek hareket et. Kamçın otomatik vurur. Fener Avlusu’ndan batıya gidersen bambu ormanına, doğuya gidersen buzlu göle, kuzeye veya güneye gidersen mezarlığa ulaşırsın. Yeşil bataklıklardan kaç. Tanuki’ye yaklaşınca E tuşuna veya alışveriş düğmesine bas.'
 $('#start').hidden=up||box
 $('#start').textContent=paused?'Devam et':end?'Tekrar oyna':'Nöbete başla'
 $('#choices').replaceChildren()
 if(up||box)for(const i of g.choices){
 const b=document.createElement('button'),[name,desc]=(up?buffs:weapons)[i],arm=g.arms.find(a=>a.id===i)
 b.className='pick'
 const id=up?pairs.indexOf(i):i,link=pairs[id]
 const level=up?g.ranks[i]+1:(arm?.lv||0)+(g.double?2:1)
 const other=up?(g.arms.find(w=>w.id===id)?.lv||0):g.ranks[link]
 const ready=level>=5&&other>=5
 const pair=id<0?'':'<small style="color:'+(ready?'#ffda78':'#96e3dc')+'">'+(up?weapons[id][0]:buffs[link][0])+' '+Math.min(other,5)+'/5<br>✦ '+forms[id]+'</small>'
 b.innerHTML='<i>'+(up?marks:icons)[i]+'</i>'+(box&&g.evolved(id)?forms[id]:name)+' · Sv. '+level+'<small>'+(up?describe(i,g.p):arm?'+'+(g.double?90:45)+'% temel hasar':desc)+'</small>'+pair
 if(id>=0){b.title=powers[id];if(ready)b.innerHTML+='<small>'+powers[id]+'</small>'}
 if(box)b.firstChild.style.color=weapons[i][3]
 b.onclick=()=>{g.choose(i);menu()}
 $('#choices').append(b)
 }
}
let audio,enabled=true,lastTone=-1
try{enabled=localStorage.nightMute!=='1'}catch{}
function soundLabel(){
 const b=$('#sound')
 b.textContent=enabled?'♪':'×♪'
 b.title=enabled?'Sesi kapat':'Sesi aç'
 b.setAttribute?.('aria-pressed',String(enabled))
}
function unlock(){
 if(!enabled||!window.AudioContext)return
 try{audio??=new AudioContext();audio.resume().catch(()=>{})}catch{}
}
function chime(boss){
 if(!enabled||!audio||audio.state!=='running')return
 const t=audio.currentTime
 if(!boss&&t-lastTone<.065)return
 lastTone=t
 const base=boss?330:[523,659,784,880][g.kills%4]
 for(const [i,ratio] of (boss?[1,1.25,1.5,2]:[1,1.5]).entries()){
 const osc=audio.createOscillator(),gain=audio.createGain(),at=t+i*(boss?.075:.028)
 osc.type='sine';osc.frequency.setValueAtTime(base*ratio,at)
 osc.frequency.exponentialRampToValueAtTime(base*ratio*1.08,at+.06)
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.045,at+.006)
 gain.gain.exponentialRampToValueAtTime(.0001,at+.14)
 osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+.15)
 }
}
soundLabel()
$('#sound').onclick=()=>{enabled=!enabled;try{localStorage.nightMute=enabled?'0':'1'}catch{}soundLabel();unlock();chime(false)}
$('#start').onclick=()=>{unlock();if(g.mode==='over'){shuffleForest();g=new Night()};g.mode='play';last=performance.now();menu()}
function pause(){if(g.mode==='play'){g.mode='pause';menu()}}
function leave(){g.mode='play';last=performance.now();menu()}
function shop(){if(g.mode==='play'&&nearby(g)){g.mode='trade';menu()}}
$('#merchant').onclick=shop
$('#pause').onclick=pause
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('keydown',e=>{
 if(e.code==='KeyE'&&!e.repeat)shop()
 if(e.key==='Escape'&&g.mode==='trade'){leave();return}
 if(e.key==='Escape'&&!e.repeat){if(g.mode==='pause')$('#start').click();else pause()}
 if(g.mode!=='play')return
 if(e.key.startsWith('Arrow'))e.preventDefault()
 keys.add(e.code)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pad={x:e.clientX,y:e.clientY,dx:0,dy:0}}
canvas.onpointermove=e=>{if(pad){pad.dx=e.clientX-pad.x;pad.dy=e.clientY-pad.y}}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>pad=null
const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function path(d,col){c.fillStyle=col;c.fill(new Path2D(d))}
function line(x,y,u,v,width,color){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function text(s,x,y,color='#fff1cd',size=14){c.font='bold '+size+'px system-ui';c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y)}
function bar(x,y,w,f,col){rect(x-w/2-1,y-1,w+2,7,'#090818');rect(x-w/2,y,w,5,'#42293e');rect(x-w/2,y,w*Math.min(1,f),5,col)}
const rand=n=>Math.sin(n*1347.3)*.5+.5
function land(p){
 ground(c,p,W,H);lights(c,p,W,H,g.t)

 for(let i=Math.floor((p.x-W/2)/80)-1;i<(p.x+W/2)/80+1;i++)for(let j=Math.floor((p.y-H/2)/80)-1;j<(p.y+H/2)/80+1;j++){
 const x=i*80,y=j*80
 if(tree(i,j)){
 c.save();c.translate(x+40,y+52)
 dot(0,0,31,'#0a0c1b88')
 rect(-7,-30,14,43,'#6d4639');rect(-5,-24,4,34,'#a27451')
 for(let n=0;n<3;n++){
 const h=-5-n*17,w=35-n*6
 path('M'+(-w)+' '+h+' l'+w+' -39 l'+w+' 39 l-13 -3 l-12 6Z',['#15433f','#206359','#38806b'][n])
 }
 c.restore()
 }
 if(wall(i,j)){
 rect(x,y+6,80,82,'#090a18aa')
 rect(x,y,80,80,'#161626')
 for(let row=0;row<4;row++)for(let k=0;k<2;k++){
 const a=x+k*40,b=y+row*20
 rect(a+1,b+1,38,18,row===3?'#29273b':'#45445b')
 rect(a+1,b+1,38,3,row===0?'#9891a3':'#625e78')
 rect(a+4,b+6,11,3,'#37354d')
 }
 }
 if(bamboo(i,j)){
 for(let k=0;k<7;k++)dot(x+rand(i+k*47)*69,y+rand(j-k*21)*68,21,'#102919')
 for(let n=0;n<6;n++){
 const a=x+rand(i+n*19)*73,b=y+rand(j+n*4)*70
 line(a,b,a+7,b-3,2,'#295645')
 }
 for(let n=0;n<6;n++){
 const a=x+3+n*13,b=y+rand(n+j)*12
 rect(a,b,10,74,'#32724e');rect(a+2,b,3,73,'#77ae60')
 for(let q=1;q<=3;q++)rect(a-1,b+q*21,12,3,'#173c33')
 }
 for(let n=0;n<5;n++){
 c.save();c.translate(x+8+14*n,y+8+rand(n+i)*42);c.rotate(n*2)
 path('M0 0 Q8 -11 22 -5 Q9 3 0 0',n%2?'#9ac862':'#488b54');c.restore()
 }
 }
 if(swamp(i,j)){
 c.save();c.translate(x+40,y+40);c.scale(1,.84)
 dot(0,0,39,'#669238');dot(0,0,36,'#304b24');dot(0,0,31,'#426228')
 for(let n=0;n<7;n++)dot(Math.cos(n*5)*22,Math.sin(n*5)*20,2+Math.sin(g.t*3+n),'#beee59')
 text('☠',0,8,'#ddff86',24);c.restore()
 }
 }
 for(const s of g.stones)if(s.hp>0){
 dot(s.x,s.y-7,16,'#6f7087');rect(s.x-16,s.y-8,32,25,'#6f7087')
 rect(s.x-20,s.y+13,40,6,'#494a67');rect(s.x-2,s.y-16,4,22,'#202334');rect(s.x-9,s.y-10,18,4,'#202334')
 if(s.hp<24)bar(s.x,s.y-32,30,s.hp/24,'#ffe9af')
 }
}
function merchant(){
 if(!g.trader)return
 const {x,y}=g.trader
 c.save();c.translate(x,y+Math.sin(g.t*4)*2)
 dot(0,0,38,'#ffc05b18');dot(19,9,11,'#a66043');rect(13,5,13,6,'#492b31')
 rect(-13,-2,26,21,'#bf6233');rect(-14,7,28,5,'#ffda82')
 for(const a of [-1,1])dot(a*13,-19,7,'#673633')
 dot(0,-9,18,'#c88652');dot(0,-2,11,'#ffe5b3')
 for(const a of [-1,1]){dot(a*8,-9,7,'#432a31');dot(a*7,-10,2,'#fff4be')}
 dot(0,-3,3,'#21172c');path('M-25 -19 L0 -34 L25 -19Z','#e5bb67');rect(-24,-20,48,3,'#8d523c')
 text('Tanuki · '+Math.ceil(g.trader.until-g.t)+' sn',0,-43,'#ffde94',17);c.restore()
}
function landmarks(){
 const s=g.shrine
 if(s){
 const {x,y,progress}=s
 dot(x,y,105,'#4edbcc18')
 c.beginPath();c.arc(x,y,105,0,Math.PI*2);c.strokeStyle='#66caba';c.lineWidth=2;c.stroke()
 c.beginPath();c.arc(x,y,105,-Math.PI/2,Math.PI*(progress/5-.5));c.strokeStyle='#b5fff6';c.lineWidth=7;c.stroke()
 rect(x-25,y+12,50,8,'#528583')
 for(const dx of [-18,12])rect(x+dx,y-18,6,32,'#92d9ce')
 rect(x-28,y-20,56,5,'#55a899')
 rect(x-32,y-28,64,6,'#a5ffe4')
 dot(x,y,7,'#82ffdd')
 text('Ruh tapınağı',x,y-52,'#acfbe3',17)
 text(progress?(10-progress).toFixed(1)+' sn':'10 sn içeride kal',x,y+56,'#bcfff6',16)
 }
 for(const l of g.lamps){
 const {x,y}=l
 const glow=c.createRadialGradient(x,y,3,x,y,63)
 glow.addColorStop(0,'#ffa43588');glow.addColorStop(1,'#ff913000');dot(x,y,63,glow)
 rect(x-11,y-15,22,30,'#8e5127');rect(x-8,y-11,16,20,'#ffae3c')
 rect(x-4,y-9,8,16,'#fff7bd');rect(x-13,y-17,26,5,'#eb9762');rect(x-13,y+10,26,5,'#eb9762')
 }
 if(g.curse){
 const {x,y}=g.curse
 dot(x,y,36,'#a243f73f');rect(x-19,y-14,38,28,'#db7eff');rect(x-16,y-10,32,20,'#572179')
 rect(x-18,y-4,36,4,'#e7a3ff');text('☠',x,y+6,'#ffffff',20);text('LANETLİ',x,y-27,'#edafff',16)
 }
 if(g.bat){
 dot(g.bat.x,g.bat.y,32,'#ffc83e33')
 sprite({...g.bat,id:0,golden:true})
 text('ALTIN YARASA',g.bat.x,g.bat.y-27,'#ffe28e',15)
 }
}
function directions(p){
 const r=o=>Math.hypot(o.x-p.x,o.y-p.y)
 const chest=g.loot.filter(o=>o.box).sort((a,b)=>r(a)-r(b))[0]
 const taken=[]
 const width=W/2-32/z,height=Math.max(65,H/2-115/z)
 for(const [goal,name,color] of [[chest,'Sandık','#ffcf62'],[g.shrine,'Tapınak','#79ffe3'],[g.trader,'Tanuki','#ffb076'],[g.bat,'Yarasa','#ffed97'],[g.curse,'Lanetli','#df99ff'],[g.mobs.find(m=>m.boss),'Boss','#ff697a']]){
 if(!goal)continue
 const x=goal.x-p.x,y=goal.y-p.y
 const ratio=Math.max(Math.abs(x)/width,Math.abs(y)/height)
 if(ratio<=1)continue
 const right=Math.abs(x)/width>=Math.abs(y)/height
 let u=x/ratio,v=y/ratio
 const limit=right?height:width
 for(let i=0;i<18&&taken.some(o=>Math.abs(u-o.u)<64/z&&Math.abs(v-o.v)<53/z);i++){
 const offset=(i%2?-1:1)*(1+Math.floor(i/2))*(right?56:66)/z
 const pos=(right?y:x)/ratio+offset
 if(Math.abs(pos)>limit)continue
 if(right)v=pos;else u=pos
 }
 taken.push({u,v})
 c.save();c.translate(p.x+u,p.y+v);c.scale(1/z,1/z)
 rect(-30,-18,60,49,'#090718db')
 c.save();c.rotate(Math.atan2(y,x));path('M-9 -9 L13 0 L-9 9 L-5 0Z',color);c.restore()
 text(name,0,23,color,13);c.restore()
 }
}
function sprite(m,hero=false){
 const id=m.id,col=m.golden?'#ffea74':hero?'#59cbca':m.flash>0?'#ffffff':m.chill>g.t?'#76eaff':['#9cda69','#d5bdff','#73ebff'][m.native]||types[id][4]
 c.save();c.translate(m.x,m.y)
 if(m.boss)c.scale(1.95,1.95)
 c.fillStyle='#08091699';c.beginPath();c.ellipse(0,14,16,6,0,0,7);c.fill()
 const bob=Math.sin(g.t*9+m.x*.08)*2
 c.translate(0,bob)
 if(!hero&&id===8){
 c.save();c.rotate(Math.atan2(g.p.y-m.y,g.p.x-m.x))
 for(let i=1;i<=4;i++)dot(-i*8,Math.sin(g.t*24+i)*4,14-i*2,'#8d45f967')
 path('M-30 -15 Q-7 -10 4 -17 L20 0 4 17 Q-8 11 -30 15 L-14 0Z',col)
 dot(0,0,14,'#190b32')
 for(const side of [-1,1])line(3,side*10,9,side*3,4,'#ff62b0')
 c.restore()
 }else if(!hero&&(id===9||id===10)){
 const size=id===9?1.3:.55
 c.scale(size,size*(1+.09*Math.sin(g.t*8)))
 path('M-18 8 Q-18 -17 0 -17 Q18 -17 18 8 Q17 16 0 14 Q-17 16 -18 8','#218773')
 path('M-17 5 Q-15 -17 0 -17 Q16 -17 17 4 Q12 12 0 9 Q-12 13 -17 5',col)
 dot(-7,-10,3,'#e7ffdf')
 for(const x of [-6,6])rect(x-2,-4,4,7,'#15283d')
 if(id===9){
 path('M-9 -16 L-12 -27 L-4 -22 L0 -30 L5 -22 L12 -27 L9 -16Z','#ffd263')
 dot(0,-20,2,'#ff5579')
 }
 }else if(!hero&&id===11){
 dot(7,6,10,'#b36b36');rect(-7,0,14,12,'#863957')
 path('M-11 -11 L-22 -16 L-12 -3 Q0 7 12 -3 L22 -16 L10 -11Z',col)
 dot(0,-9,11,col);rect(-10,-12,20,6,'#392440')
 for(const x of [-5,5])dot(x,-9,2,'#fff279')
 path('M-13 -14 Q-5 -29 9 -20 L17 -11Z','#e55950')
 if(m.stolen)text('+'+m.stolen+' XP',0,-32,'#ffda62',13)
 }else if(!hero&&id===12){
 path('M-19 14 L-13 -7 L-20 -27 L-4 -16 L4 -16 L20 -27 L13 -7 L19 14 L7 10 L0 19 L-7 10Z',col)
 path('M-14 -10 L0 -5 L14 -10 L7 3 L0 9 L-7 3Z','#50405b')
 for(const x of [-1,1])line(4*x,-4,11*x,-7,4,'#ff413a')
 path('M-7 2 L7 2 L0 10Z','#18132e')
 if(m.mark)text('!',0,-32,'#ff594c',23)
 }else if(!hero&&id===6){
 dot(0,0,25,'#ab70ff30')
 path('M-15 17 Q-21 -21 0 -21 Q17 -21 16 17 L9 10 L2 17 L-6 10Z',col)
 dot(0,-5,11,'#382659')
 for(const x of [-5,5])dot(x,-6,2.5,'#89ffff')
 if(m.cast-g.t<.65)dot(0,12,8,'#f3baff')
 }else if(!hero&&id===7){
 path('M-29 22 L-16 5 L-22 -22 L-9 -12 L12 -13 L28 -27 L17 4 L31 22 L8 17 L0 24 L-10 16Z','#89513e')
 for(const x of [-17,0,17]){
 dot(x,-23+Math.abs(x)*.38,16,'#36532e')
 dot(x,-29+Math.abs(x)*.38,12,col)
 }
 for(const x of [-8,8])dot(x,-3,3.6,'#ffab46')
 path('M-10 6 L0 10 L10 6 L5 14 L-5 14Z','#271822')
 }else if(m.reaper){
 dot(0,0,26,'#f02b6344')
 path('M-17 19 L-10 -12 Q0 -38 11 -12 L18 20 L6 14 L0 22 L-6 15Z','#ac3159')
 path('M-15 16 L-9 -12 Q0 -34 10 -12 L16 17 L4 10 L0 19 L-7 12Z','#110b20')
 path('M-8 -10 L0 -16 L8 -10 L5 -3 L3 0 L-3 0Z','#f2ded1')
 for(const x of [-4,4])dot(x,-8,2.4,'#ce1238')
 line(10,19,19,-28,2,'#b37e76')
 path('M21 -24 Q-4 -40 -22 -14 Q-4 -30 20 -19Z','#ffe2ec')
 c.restore();return
 }
 else if(hero){
 if(m.inv>0)c.globalAlpha=.68
 c.rotate(m.a)
 path('M22 -6 L34 0 L22 6 L25 0Z','#ffda90');c.rotate(-m.a)
 path('M-10 -4 L-23 18 L0 13 L18 19 L9 -5Z','#238c98')
 rect(-9,5,7,12,'#151120');rect(3,5,7,12,'#151120');rect(-10,-4,20,15,'#356074')
 path('M-16 1 Q-17 -20 0 -24 Q17 -20 16 1 L0 7Z',col)
 path('M-12 0 L-9 -10 L0 -15 L9 -10 L12 0 L0 6Z','#13142b')
 rect(-7,-6,4,4,'#c7fffa');rect(3,-6,4,4,'#c7fffa');rect(-12,3,24,5,'#ffad57')
 }else if(id===0){
 const flap=Math.sin(g.t*14)*8
 for(const a of [-1,1]){c.save();c.scale(a,1);path('M3 0 L14 '+(-12+flap)+' L25 '+(-6+flap)+' L18 0 L16 8 L6 5Z',m.golden?'#ffb723':m.native===2?'#4ac5ec':'#875eb0');c.restore()}
 path('M-10 -13 L-3 -7 L3 -7 L10 -13 L8 7 L0 12 L-8 7Z',col)
 rect(-6,-2,4,3,'#4d173e');rect(2,-2,4,3,'#4d173e')
 }else{
 if(id===4)path('M-4 -8 L-24 -17 L-14 0 L-23 19 L23 19 L14 0 L24 -17Z','#8b244d')
 rect(-10,-3,20,15,col);rect(-9,11,6,6,'#101222');rect(3,11,6,6,'#101222')
 if(id===3)path('M-14 -4 L-15 -25 L0 -14 L15 -25 L14 -4Z',col)
 rect(-13,-16,26,18,col);rect(-10,-19,20,4,col)
 if(id===2){rect(-14,-17,20,5,'#38494b');rect(-16,1,32,5,'#6a9883')}
 if(id===1)for(let j=0;j<3;j++)rect(-8,2+j*4,16,2,'#393046')
 if(id===4)path('M-13 -18 L-9 -23 L12 -20 L14 -12 L6 -15 L0 -10 L-8 -15 L-13 -9Z','#271528')
 if(id===5)for(let j=0;j<7;j++)rect(-11,-16+j*4,22,2,'#fcdda5')
 rect(-10,-10,20,6,'#23152b');for(const a of [-1,1])rect(a*6-2,-9,4,3,id===1?'#79edff':'#ff5b55')
 if(id===3)rect(-6,-4,12,6,'#cdd3e1')
 if(m.boss)path('M-13 -21 L-16 -34 L-6 -27 L0 -37 L6 -27 L16 -34 L13 -21Z','#ffca65')
 }
 c.restore()
 if(!hero&&m.hp<m.max)bar(m.x,m.y-(m.boss?79:id===7?48:30),m.boss?70:28,m.hp/m.max,'#fa657b')
}
function draw(){
 const p=g.p
 c.save();c.translate(W/2-p.x,H/2-p.y)
 land(p)
 for(const b of g.leaders){
 c.save()
 dot(b.x,b.y,auraRadius,'#ffab410f')
 c.beginPath();c.arc(b.x,b.y,auraRadius,0,Math.PI*2)
 c.setLineDash?.([9,8]);c.lineDashOffset=-g.t*16;c.lineWidth=2;c.strokeStyle='#ffb85b99';c.stroke()
 c.restore()
 }
 for(const m of g.mobs)if(m.aura){
 dot(m.x,m.y,m.aura,'#b8f75220')
 c.beginPath();c.arc(m.x,m.y,m.aura,0,7);c.strokeStyle='#c8ed7699';c.lineWidth=2;c.stroke()
 dot(m.x,m.y,30+76*(g.t%1),'#bada5520')
 }
 landmarks();merchant()
 $('#merchant').hidden=g.mode!=='play'||!nearby(g)
 if(g.mode==='start'){
 for(let i=0;i<6;i++){
 const a=i*Math.PI/3
 sprite({id:i,x:Math.cos(a)*W*.415,y:Math.sin(a)*H*.435,flash:0,hp:1,max:1})
 }
 }
 for(const s of g.shots){
 if(s.id===6){
 c.save();c.translate(s.x,s.y);c.scale(s.r/46,s.r/46)
 dot(0,0,46,s.evo?'#62811499':'#a2e15935')
 if(s.evo){c.beginPath();c.arc(0,0,45,0,7);c.strokeStyle='#bcff56';c.lineWidth=1.5;c.stroke()}
 for(let j=0;j<7;j++)dot(30*Math.cos(j*5),25*Math.sin(j*5+s.ttl),7,s.evo?'#cdff7388':'#b4eb673a');c.restore()
 }else{
 c.save();c.translate(s.x,s.y);c.rotate(s.a)
 if(s.id===5&&s.evo){
 c.rotate(s.ttl*6);c.scale(s.r/23,s.r/23)
 path('M-24 1 L-16 -18 L4 -23 L21 -11 L23 8 L9 23 L-13 18Z','#67463c')
 path('M-21 0 L-14 -16 L4 -20 L17 -10 L9 4 L-7 10Z','#ba9073')
 path('M-14 -12 L0 -17 L-5 -7 L-18 1Z','#ffe1aa')
 }else{
 c.scale(s.r/7,s.r/7)
 if(s.id===4)line(s.evo?-36:-22,0,0,0,4,s.evo?"#ffbd60":"#ff804eaa")
 if(s.id===4){dot(0,0,11,'#ff714544');dot(0,0,6,'#ff7950');dot(0,0,3,'#fff3a9')}
 else if(s.id===2){rect(-12,-2,9,4,'#ad6951');path('M-4 -4 L14 0 L-4 4Z','#e6eeff')}
 else{rect(-15,-1,25,2,'#c89662');path('M7 -6 L18 0 L7 6Z','#b0ffce')}}
 c.restore()
 }
 }
 for(const item of g.loot){
 c.save();c.translate(item.x,item.y+Math.sin(g.t*4)*3)
 if(item.item){
 const [name,color]=({heal:['♥','#fc7096'],bomb:['✹','#ff9e57'],magnet:['∪','#7ae3ff']})[item.item]
 dot(0,0,17,'#100f26');text(name,0,7,color,23)
 }else if(item.tail){
 dot(0,0,16,'#ff9a4033')
 path('M-9 11 Q-18 -2 2 -6 L8 -15 Q15 8 -9 11','#ff913c')
 path('M-1 -5 L8 -15 L9 -3 L4 -6 L2 -2Z','#fff2b4')
 }else if(item.box){
 dot(0,0,28,'#ffd85333');rect(-16,-12,32,24,'#ffcb60');rect(-13,-9,26,18,'#a14e30');rect(-16,-3,32,4,'#ffca5f');rect(-4,-4,8,9,'#fff1ad');text('SANDIK',0,-30)
 }else{
 const tier=item.tier||0,col=gems[tier][0]
 c.scale(1+tier*.16,1+tier*.16)
 dot(0,0,10,col+'40');path('M0 -7 L5 0 L0 7 L-5 0Z',col)
 path('M0 -6 L0 2 L-4 0Z','#ffffffba')
 }
 c.restore()
 }
 for(const m of g.mobs)if(m.mark){
 const {x,y}=m.mark,charge=Math.max(0,(m.launch-g.t)*2)
 line(m.x,m.y,x,y,23,'#ff39482d')
 line(m.x,m.y,x,y,3,'#ff6978')
 dot(x,y,18,'#ff304955')
 c.beginPath();c.arc(x,y,16+charge*18,0,7);c.strokeStyle='#ffb199';c.lineWidth=3;c.stroke()
 }
 for(const m of g.mobs){
 sprite(m)
 if(g.boosted(m)){
 c.save();c.translate(m.x+m.r,m.y-m.r)
 path('M-6 -5 L0 -7 L6 -5 L5 2 L0 7 L-5 2Z','#ffca68')
 path('M-3 -3 L0 -4 L3 -3 L3 1 L0 4 L-3 1Z','#8c4732')
 c.restore()
 }
 }
 for(const b of g.missiles){
 for(let i=5;i>0;i--)dot(b.x-i*5*Math.cos(b.a),b.y-i*5*Math.sin(b.a),8-i,'#c564ff85')
 dot(b.x,b.y,13,'#b049ff66');dot(b.x,b.y,8,'#cd60ff');dot(b.x,b.y,4,'#fff8ff')
 }
 if(g.arms.some(a=>a.id===3))for(const o of g.orbs()){
 dot(o.x,o.y,18*p.area,'#c78aff35');dot(o.x,o.y,11*p.area,'#a172ec');dot(o.x-2,o.y-3,5,'#f7d9ff')
 }
 for(const f of g.fx){
 c.save();c.translate(f.x,f.y)
 if(f.radius){
 const u=1-f.life/.46,r=5+f.radius*(1-(1-u)**2)
 c.globalAlpha=1-u
 dot(0,0,r,f.color+'24')
 c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.strokeStyle=f.color;c.lineWidth=7;c.stroke()
 for(let j=0;j<24;j++){
 const a=j*Math.PI/12+u*.35
 dot(Math.cos(a)*r,Math.sin(a)*r,3+4*(1-u),f.radius===64?'#eadcff':'#ffe895')
 }
 c.restore();continue
 }
 c.rotate(f.a);c.globalAlpha=Math.min(1,f.life*5)
 c.scale(f.range*(f.id===0?f.area:1),f.area*(f.id===0?f.range:1))
 if(f.id===0){
 c.beginPath();c.arc(0,0,126,-Math.PI/2,Math.PI/2);c.strokeStyle=f.evo?'#ff386ea8':'#ff9f4366';c.lineWidth=22;c.stroke()
 c.strokeStyle='#ffedaf';c.lineWidth=5;c.stroke()
 line(0,0,126*Math.cos(1.57-15.7*f.life),126*Math.sin(1.57-15.7*f.life),3,'#ffe0a4')
 }else{line(0,0,660,0,20,'#41dbffa8');line(0,0,660,0,5,'#c5ffff')}
 c.restore()
 }
 if(p.shield&&p.wait===0){
 c.strokeStyle='#c7a9ff';c.lineWidth=2;c.beginPath();c.arc(p.x,p.y-4,30,0,Math.PI*2);c.stroke()
 }
 sprite(p,true);bar(p.x,p.y+26,56,p.hp/p.max,'#eb546f')
 for(const f of g.numbers){
 const u=1-f.life/.68
 c.save();c.translate(f.x+f.drift*u,f.y-9-47*u)
 c.globalAlpha=Math.min(1,f.life*3.5)
 c.font='italic 900 '+((f.fatal?22:17)+7*Math.sin(Math.min(1,u*5)*Math.PI))+'px system-ui'
 c.textAlign='center';c.strokeStyle='#180e2c';c.lineWidth=4
 c.strokeText(f.value,0,0);c.fillStyle=f.fatal?'#ffcd64':'#fff9ed';c.fillText(f.value,0,0)
 c.restore()
 }
 directions(p)
 c.restore()
 if(pad){
 const a=Math.atan2(pad.dy,pad.dx),r=Math.min(40,Math.hypot(pad.dx,pad.dy))
 dot(pad.x/z,pad.y/z,45,'#ffffff22');dot((pad.x+r*Math.cos(a))/z,(pad.y+r*Math.sin(a))/z,16,'#ffffff88')
 }
 const boss=g.mobs.find(m=>m.boss)
 const status=g.reaped?'Grim Reaper · Tek vuruş':g.t>=890?'Grim Reaper · '+Math.ceil(900-g.t)+' sn':boss?'Vampir Lordu · '+Math.ceil(boss.hp)+' can':g.loot.some(i=>i.box)?'Sandığı al':'Boss '+time(Math.ceil(g.nextBoss-g.t))
 const events=[zones[zone(p.x,p.y)],'◈ '+bank+' altın','Hasarsız '+Math.floor(g.safe)+'/30 sn']
 const thief=g.mobs.find(m=>m.id===11)
 if(thief)events.push('Goblin · '+thief.stolen+' XP · '+Math.ceil(thief.escape-g.t)+' sn')
 if(boss)events.push('Boss alanı · +%25 hız · %25 hasar direnci')
 if(g.trader)events.push('Tanuki '+Math.ceil(g.trader.until-g.t)+' sn')
 if(poisoned(p))events.push('☠ Zehirli bataklık')
 if(g.bat)events.push('Altın yarasayı yakala · '+Math.ceil(g.bat.until-g.t)+' sn · +200 altın ve 1 seviye')
 if(g.shrine?.progress)events.push('Tapınak '+g.shrine.progress.toFixed(1)+'/10 sn')
 if(g.t<g.noticeUntil)events.push(g.notice)
 const eventText=events.join('   ·   ')
 if($('#missions').textContent!==eventText)$('#missions').textContent=eventText
 const features=[]
 if(p.chance)features.push('Kuyruk '+(p.tails%9)+'/9 · +%'+(p.tails*5))
 if(p.shield)features.push(p.wait>0?'Kalkan '+p.wait.toFixed(1)+' sn':'Kalkan hazır')
 if(p.soul)features.push('Ruh '+p.souls+'/30')
 if(p.breath&&p.hp<p.max/2)features.push('Son Nefes')
 const row=features.join('   •   ')
 if($('#effects').textContent!==row)$('#effects').textContent=row
 const info='♥ '+Math.ceil(p.hp)+'/'+p.max+'  ·  Sv. '+g.level+'  ·  '+time(g.t)+'  ·  '+status
 if($('#stats').textContent!==info)$('#stats').textContent=info
 $('#xp').style.width=(100*Math.min(1,g.xp/g.need))+'%'
 const layout=JSON.stringify(g.arms.map(a=>[a.id,a.lv,g.ranks[pairs[a.id]]]))
 if(slots!==layout){
 slots=layout;$('footer').replaceChildren()
 for(let i=0;i<7;i++){
 const a=g.arms[i],el=document.createElement('span')
 if(a){const active=g.evolved(a.id);el.title=active?forms[a.id]+' · '+powers[a.id]:weapons[a.id][0]+' + '+buffs[pairs[a.id]][0]+' '+Math.min(5,g.ranks[pairs[a.id]])+'/5 → '+forms[a.id];el.style.color=active?'#ffda78':weapons[a.id][3];el.innerHTML=(active?'✦':'')+icons[a.id]+'<small>'+a.lv+'</small>'}
 else el.textContent='·'
 $('footer').append(el)
 }
 }
}
let bank=0
try{bank=Number(localStorage.nightGold)||0}catch{}
function saveGold(){try{localStorage.nightGold=bank}catch{}}
function frame(now){
 let dt=Math.min(.08,Math.max(0,(now-last)/1000));last=now
 if(g.mode==='play'){
 const key=(a,b)=>Number(keys.has(a)||keys.has(b))
 let dx=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),dy=key('KeyS','ArrowDown')-key('KeyW','ArrowUp')
 if(pad&&Math.hypot(pad.dx,pad.dy)>7){dx=pad.dx;dy=pad.dy}
 g.width=W;g.height=H;const gold=g.gold,kills=g.kills,bosses=g.bosses
 while(dt>0){const step=Math.min(dt,1/60);g.tick(step,dx,dy);dt-=step}
 if(g.kills>kills)chime(g.bosses>bosses)
 if(g.gold>gold){bank+=g.gold-gold;saveGold()}
 draw();menu()
 }
 requestAnimationFrame(frame)
}
window.addEventListener('resize',draw)
menu();draw();requestAnimationFrame(frame)
