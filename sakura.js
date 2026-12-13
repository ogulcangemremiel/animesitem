import {linesOn,lantern,encounter,freshBoss,movement,updateBoss,speedLines,paintBoss} from './yokai.js'
import {levels,powerState,special,collect,hit,pace,wave,gust,catchBloom,drift,costumes,unlock,heal,earnings,decay,lateGame,bloomX,oppositeX} from './sakura-rules.js'
export function sakura($){
 let boss=freshBoss()
 let power=powerState(),notices=[]
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 const canvas=$('canvas'),bg=document.createElement('canvas')
 let c=canvas.getContext('2d'),countdown=0,previousX=0,nextCross=16
 let wallet={coins:0,owned:[0],skin:0}
 try{if(localStorage.sakuraWallet)wallet=JSON.parse(localStorage.sakuraWallet)}catch{}
 $('#coins').textContent=wallet.coins
 const controller=new AbortController(),listen=(target,name,fn)=>target.addEventListener(name,fn,{signal:controller.signal})
 let w,h,x,target,points=0,combo=0,lives=3,best=0,mode='ready',drops=[],sparks=[],timer=0,clock=0,immune=0,frame,last,serial=0
 try{best=Number(localStorage.sakuraBest)||0}catch{}
 const keys=new Set(),clamp=v=>Math.max(31,Math.min(w-31,v))
 function circle(ctx,x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 function landscape(){
 const g=bg.getContext('2d'),sky=g.createLinearGradient(0,0,0,h)
 ;['#463879','#bb70b0','#ffafa8','#ffc9a0'].forEach((s,i)=>sky.addColorStop(i/3,s))
 g.fillStyle=sky;g.fillRect(0,0,w,h)
 g.shadowBlur=36;g.shadowColor='#ffc995';circle(g,w*.73,h*.31,Math.min(w,h)*.12,'#fff2cd');g.shadowBlur=0
 for(let i=0;i<85;i++)circle(g,(i*257.8)%w,(i*i*5.4)%(h*.45),i%3*.55,'#fff9')
 for(let j=0;j<4;j++){
 g.fillStyle=['#985d99','#764e89','#49386d','#29234d'][j]
 g.beginPath();g.moveTo(0,h)
 for(let i=0;i<=w+4;i+=4)g.lineTo(i,h*(.57+j*.116+.053*Math.sin(i/80+j*4)+.028*Math.cos(i/38+j)+.009*Math.sin(i/9)))
 g.lineTo(w,h);g.fill()
 }
 g.save();g.translate(w*.8,h*.8);g.scale(h/530,h/530)
 g.fillStyle='#39254f'
 for(const a of [-36,30])g.fillRect(a,-106,7,115)
 g.fillRect(-49,-90,98,6);g.fill(new Path2D('M-60 -118 Q0 -106 60 -118 L54 -106 Q0 -99 -54 -106Z'));g.restore()
 for(const side of [0,1]){
 g.save();g.translate(side*w,0);g.scale(side?-1:1,1)
 g.fillStyle='#302048';g.fill(new Path2D('M0 185 Q16 84 120 23 L119 15 Q42 54 0 89Z'))
 for(let i=0;i<150;i++){
 const u=(i*37%151)/151
 circle(g,u*Math.min(210,w*.34),Math.pow(1-u,2)*65+Math.sin(i*42)*31,7+i%9,['#982f69','#c64781','#f474a6','#ff9dc4'][i%4])
 }
 g.restore()
 }
 g.fillStyle='#211b40';g.fillRect(0,h-13,w,13)
 for(let i=0;i<w;i+=13)circle(g,i,h-10+Math.sin(i)*3,2,'#f591bc')
 }
 function resize(){
 const old=w,oh=h,d=Math.min(devicePixelRatio||1,2)
 w=canvas.clientWidth;h=canvas.clientHeight
 canvas.width=bg.width=Math.round(w*d);canvas.height=bg.height=Math.round(h*d)
 c.scale(d,d);bg.getContext('2d').scale(d,d);landscape()
 x=target=old?clamp(x*w/old):w/2
 for(const item of drops){item.x*=w/old;item.y*=h/oh}
 draw()
 }
 function flower(gold){
 if(gold){c.shadowColor='#ff9b00';c.shadowBlur=12;c.scale(1.18,1.18)}
 for(let i=0;i<5;i++){
 c.rotate(Math.PI*.4);c.fillStyle=gold?'#ffbf18':'#ff9bbb';c.strokeStyle='#fff4f8';c.lineWidth=1.6
 const petal=new Path2D('M0 0 C-12 -9 -6 -21 0 -15 C6 -21 12 -9 0 0')
 c.fill(petal);c.stroke(petal)
 }
 circle(c,0,0,5,gold?'#fff':'#ffed8b')
 }
 function bomb(){
 c.strokeStyle='#2b183c';c.lineWidth=4;c.stroke(new Path2D('M2 -12 Q1 -24 12 -21'))
 circle(c,12,-21,5,'#ff5734');circle(c,12,-21,2.5,'#fff083')
 circle(c,0,0,17,'#ff755c');circle(c,0,0,15,'#17132b');circle(c,-6,-6,3,'#756f97')
 c.strokeStyle='#ff674c';c.lineWidth=3;c.stroke(new Path2D('M-6 2 L-2 5 M6 2 L2 5'))
 }
 let happyUntil=0,stars=[]
 function earn(amount){
 if(amount<=0)return
 points+=amount
 happyUntil=clock+.43
 for(let i=0;i<6;i++){
 const side=i%2?1:-1
 stars.push({born:clock,x:x+side*(15+i*2),y:h-63+i*3,vx:side*(24+i*9),vy:-60-i*11,spin:side*(4+i),size:4+i%3})
 }
 }
 function drawStars(){
 stars=stars.filter(s=>clock-s.born<.84)
 for(const s of stars){
 const age=clock-s.born
 c.save()
 c.translate(s.x+s.vx*age,s.y+s.vy*age+238*age*age)
 c.rotate(s.spin*age)
 c.globalAlpha=Math.min(1,(.84-age)*4)
 c.fillStyle=s.spin>0?'#ffde52':'#fff7ac'
 c.strokeStyle='#fff';c.lineWidth=1
 c.beginPath()
 for(let i=0;i<10;i++){
 const a=i*Math.PI/5-Math.PI/2,r=i%2?s.size*.46:s.size
 if(i)c.lineTo(Math.cos(a)*r,Math.sin(a)*r)
 else c.moveTo(0,-r)
 }
 c.closePath();c.fill();c.stroke();c.restore()
 }
 }
 function smile(){
 c.save()
 c.lineCap='round';c.lineWidth=3;c.strokeStyle='#321c34'
 c.stroke(new Path2D('M-16 -9 Q-11 -17 -6 -9 M6 -9 Q11 -17 16 -9'))
 c.fillStyle='#582038'
 c.fill(new Path2D('M-6 -1 Q0 1 6 -1 Q0 11 -6 -1'))
 c.fillStyle='#ff8298'
 c.fill(new Path2D('M-3 3 Q0 0 3 3 Q0 7 -3 3'))
 for(const side of [-1,1])circle(c,side*16,-3,3.6,'#ff9499')
 c.restore()
 }
 function fox(happy){
 c.save();c.translate(x,h-41);if(immune>0&&Math.sin(clock*29)>0)c.globalAlpha=.48
 function path(d,color){c.fillStyle=color;c.fill(new Path2D(d))}
 path('M10 19 Q50 29 43 -12 Q14 -10 10 19','#f47c46')
 path('M43 -12 Q32 -11 26 -6 L36 6 L42 3Z','#fff2da')
 circle(c,0,8,18,'#ef7740');circle(c,0,10,12,'#fff4de')
 for(const a of [-1,1]){
 c.save();c.scale(a,1)
 path('M3 -24 L24 -44 Q31 -21 21 -9Z','#ff944f')
 path('M12 -24 L22 -36 L22 -19Z','#b93855')
 circle(c,9,23,6,'#67324f');c.restore()
 }
 path('M-18 -4 L-39 7 L-27 10 L-31 17 L-9 3Z','#e62b55')
 circle(c,0,-12,25,'#ff9651')
 path('M-26 -14 Q-15 -16 0 -3 Q15 -16 26 -14 Q24 9 0 10 Q-24 9 -26 -14','#fff4df')
 if(happy)smile()
 else for(const a of [-1,1]){
 circle(c,11*a,-10,4,'#351f38');circle(c,11*a+1,-11,1.3,'white');circle(c,17*a,-4,3,'#ffadad')
 }
 circle(c,0,-4,3,'#4c2534')
 path('M-16 5 Q0 13 16 5 L16 12 Q0 19 -16 12Z','#ed305d')
 c.restore()
 }
 function animal(id,happy=false){
 if(!id)return fox(happy)
 c.save();c.translate(x,h-41)
 if(immune>0&&Math.sin(clock*29)>0)c.globalAlpha=.48
 const fur=['','#fff5ee','#72738e','#c57943'][id],detail=['','#f596b1','#383958','#733b2c'][id]
 function oval(a,b,r,s,k,color){
 c.beginPath();c.ellipse(a,b,r,s,k,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 if(id===2){
 c.strokeStyle=fur;c.lineWidth=9;c.lineCap='round';c.stroke(new Path2D('M9 13 Q44 24 34 -4'))
 }else circle(c,20,11,9,id===1?'white':detail)
 circle(c,0,9,18,fur);circle(c,0,13,11,'#fff3db')
 for(const a of [-1,1]){
 oval(a*10,22,8,5,0,fur)
 if(id===1){
 oval(a*12,-39,8,22,a*.18,fur);oval(a*12,-40,4,15,a*.18,detail)
 }else if(id===2){
 c.save();c.scale(a,1)
 c.fillStyle=fur;c.fill(new Path2D('M5 -24 L22 -43 L24 -10Z'))
 c.fillStyle='#f8b4c3';c.fill(new Path2D('M12 -26 L20 -36 L21 -19Z'));c.restore()
 }
 }
 oval(0,-11,25,22,0,fur)
 if(id===3){
 for(const a of [-1,1])oval(24*a,-13,9,19,-a*.34,detail)
 circle(c,-10,-12,10,'#fff1c9')
 }
 if(id===2){
 for(const a of [-1,0,1])oval(7*a,-28,2,5,0,detail)
 c.strokeStyle='#fff';c.lineWidth=1.4;c.stroke(new Path2D('M-15 -3 L-31 -6 M-15 0 L-30 3 M15 -3 L31 -6 M15 0 L30 3'))
 }
 oval(0,-2,10,8,0,'#fff8eb')
 if(happy)smile()
 else for(const a of [-1,1]){
 circle(c,a*10,-11,4,'#271e30');circle(c,a*10+1,-12,1.5,'white');circle(c,a*16,-5,3,'#f995a8')
 }
 circle(c,0,-5,id===3?4:2.5,id===1?'#fa849d':'#2e2030')
 if(!happy){c.strokeStyle='#562b42';c.lineWidth=1.4;c.stroke(new Path2D('M-5 -1 Q-3 3 0 -1 Q3 3 5 -1'))}
 oval(0,9,16,4,0,['','#ef537d','#51d2d1','#518ee6'][id]);circle(c,0,12,4,'#ffcf41')
 c.restore()
 }
 function shop(){
 const wrap=$('#costumes')
 wrap.replaceChildren()
 $('#balance').textContent=wallet.coins+' altın'
 costumes.forEach(([name,cost],id)=>{
 const b=document.createElement('button'),icon=document.createElement('canvas')
 icon.width=180;icon.height=186
 const ctx=icon.getContext('2d')
 ctx.scale(2,2);ctx.translate(45-x,62-(h-41))
 const old=c;c=ctx;animal(id);c=old
 const owned=wallet.owned.includes(id)
 const action=id===wallet.skin?'Seçili':owned?'Seç':cost+' altın'
 b.append(icon,name,document.createElement('br'),action)
 b.disabled=id===wallet.skin||!owned&&cost>wallet.coins
 b.className=id===wallet.skin?'chosen':''
 b.onclick=()=>{if(unlock(wallet,id)){saveWallet();shop();draw()}}
 wrap.append(b)
 })
 }
 function saveWallet(){
 try{localStorage.sakuraWallet=JSON.stringify(wallet)}catch{}
 $('#coins').textContent=wallet.coins
 }
 function damage(){
 lives--
 if(!reduced)$('#stage').animate?.([{transform:'translate(0)'},{transform:'translate(-7px,4px)'},{transform:'translate(6px,-4px)'},{transform:'translate(-4px,2px)'},{transform:'translate(3px,-1px)'},{transform:'translate(0)'}],270)
 }
 function dumpling(){
 c.fillStyle='#fff3ce';c.strokeStyle='#914d69';c.lineWidth=1.8
 const bun=new Path2D('M0 -16 Q4 -11 11 -7 C24 5 13 14 0 14 C-15 14 -22 4 -11 -7 Q-3 -12 0 -16Z')
 c.fill(bun);c.stroke(bun)
 c.strokeStyle='#e7b57f';c.stroke(new Path2D('M-7 -4 Q-5 -9 0 -12 Q5 -9 7 -4 M0 -12 L0 -5'))
 for(const a of [-1,1]){circle(c,a*6,2,2,'#46243d');circle(c,a*10,5,2,'#ff9898')}
 c.strokeStyle='#46243d';c.stroke(new Path2D('M-2 5 Q0 8 2 5'))
 }
 function token(kind){
 const color=kind==='star'?'#ffcb40':kind==='shield'?'#66efff':'#fff3ce'
 c.shadowBlur=14;c.shadowColor=color;circle(c,0,0,20,color);c.shadowBlur=0;circle(c,0,0,17,'#24234c')
 if(kind==='part')return dumpling()
 const symbol={ice:'❄️',heart:'❤️',magnet:'🧲'}[kind]
 if(symbol){c.font='22px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(symbol,0,1);return}
 c.fillStyle=color
 c.fill(new Path2D(kind==='shield'?'M0 -13 L11 -9 Q12 7 0 14 Q-12 7 -11 -9Z':'M0 -14 L4 -5 L14 -4 L7 3 L9 13 L0 8 L-9 13 L-7 3 L-14 -4 L-4 -5Z'))
 }
 function notify(text){
 notices.push({text,start:clock})
 }
 function floatingText(){
 notices=notices.filter(n=>clock-n.start<1.45)
 c.save()
 c.textAlign='center';c.font='italic 900 '+Math.min(26,w*.06)+'px Arial'
 c.lineWidth=4;c.lineJoin='round';c.strokeStyle='#311539';c.fillStyle='#fff1c9'
 let bottom=h*.74
 for(let i=notices.length-1;i>=0;i--){
 const n=notices[i],p=(clock-n.start)/1.45
 const y=Math.min(bottom,h*.74-(reduced?0:Math.min(105,h*.23)*p))
 bottom=y-32
 c.globalAlpha=Math.min(1,(1-p)/.44)
 c.strokeText(n.text,w/2,y);c.fillText(n.text,w/2,y)
 }
 c.restore()
 }
 function effects(){
 const left=Math.max(0,power.until-clock)
 if(left||power.shield){
 c.save();c.strokeStyle=left?'#ffdb60':'#67f7ff';c.lineWidth=3
 c.shadowBlur=12;c.shadowColor=c.strokeStyle
 circle(c,x,h-49,44+2*Math.sin(clock*8),left?'#ffdc5938':'#58efff30');c.stroke();c.restore()
 }
 if(power.parts===4){
 c.save();c.translate(x+(x>w-68?-48:48),h-40+Math.sin(clock*6)*6);dumpling();c.restore()
 }
 const ui=$('#meter')
 $('#streaks').hidden=mode!=='playing'||!linesOn(clock,power.fever)
 const burst=encounter(clock)
 const alert=$('#rush')
 alert.hidden=mode!=='playing'||(!burst.warning&&!burst.active)
 if(!alert.hidden){
 const text=burst.warning?'⚠ YŌKAI · '+burst.warning:'YŌKAI · '+Math.ceil(10-burst.phase)+' sn'
 if(alert.textContent!==text)alert.textContent=text
 alert.classList.toggle('active',burst.active)
 }
 $('#edge').hidden=mode!=='playing'||clock>=power.fever
 $('#wind').hidden=mode!=='playing'||!gust(clock).warning
 $('#fever').hidden=ui.hidden=mode!=='playing'
 if(ui.hidden)return
 const tier=levels.findLastIndex(n=>combo>=n)
 const phase=clock*(1.25+tier*.28)%1
 const pulse=reduced||combo===0?0:Math.pow(1-phase,4)
 const scale=1+pulse*(.055+tier*.021)
 const size=Math.min(50+Math.log2(combo+1)*3.7,96,Math.max(50,h*.155),w*.42/(String(combo).length*.58+.85))
 const hot=clock<power.fever
 $('#fever').classList.toggle('lit',hot)
 $('#heat').style.transform='scaleX('+(hot?(power.fever-clock)/8:power.charge/15)+')'
 $('#heatLabel').textContent=hot?'FEVER ×2 · '+Math.ceil(power.fever-clock):'FEVER'
 $('#line').style.transform='scaleX('+Math.max(0,(power.expiry-clock)/10)+')'
 $('#chain').hidden=!combo
 ui.style.fontSize=size+'px'
 ui.style.color=['#fff','#ffe399','#ffbf5c','#ff9aaf','#ff6a96','#b6f5ff','#50fff1','#ffd755','#fff6a1'][tier]
 $('#combo').style.transform='rotate('+(-5-pulse*tier*.65)+'deg) scale('+scale+')'
 ui.style.textShadow='0 3px #6a235d,0 0 '+(4+tier*2+pulse*20)+'px #ff3388'
 $('#protection').textContent=(boss.stacks?'👻 ×'+boss.stacks+' · '+Math.ceil(boss.until-clock)+' sn ':'')+(power.shield?'🛡️ ':'')+(left?'★ ':'')+(power.ice>clock?'❄️ ':'')+(power.magnet>clock?'🧲':'')
 floatingText()
 }
 function draw(){
 c.drawImage(bg,0,0,w,h)
 if(power.ice>clock){
 c.fillStyle='#40cdff35';c.fillRect(0,0,w,h)
 }
 const wind=gust(clock).force
 if(wind){
 c.save();c.globalAlpha=Math.abs(wind)*.55;c.strokeStyle='white';c.lineWidth=2
 for(let i=0;i<14;i++){
 const start=((clock*410+i*237)%(w+130))-65
 const y=(i*113)%h
 c.beginPath();c.moveTo(wind>0?start:w-start,y);c.lineTo((wind>0?start:w-start)+wind*65,y-5);c.stroke()
 }
 c.restore()
 }
 lantern(c,w,h,clock)
 speedLines(c,w,h,clock+8-power.fever,mode==='playing'&&linesOn(clock,power.fever),reduced)
 paintBoss(c,boss,clock,w,h)
 for(const item of drops){
 c.save();c.translate(item.x,item.y)
 if(item.cross){
 c.strokeStyle='#fff7d7';c.lineWidth=2;c.beginPath();c.arc(0,0,23+Math.sin(clock*8)*2,0,Math.PI*2);c.stroke()
 }
 if(item.kind)token(item.kind);else if(item.bad)bomb();else{c.rotate(item.y/47);flower(item.gold)}
 c.restore()
 }
 animal(wallet.skin,clock<happyUntil);drawStars();effects()
 for(const p of sparks)circle(c,p.x,p.y,p.life*8,p.color)
 }
 function hud(){
 best=Math.max(best,points)
 $('#score').textContent=points;$('#best').textContent=best
 $('#parts').textContent=power.parts===4?'Pet aktif':power.parts+'/4'
 $('#combo').textContent='×'+combo;$('#lives').textContent=lives>4?'♥ ×'+lives:'♥'.repeat(lives)||'0'
 }
 function store(){try{localStorage.sakuraBest=best}catch{}}
 function overlay(next){
 $('#streaks').hidden=$('#edge').hidden=$('#rush').hidden=$('#wind').hidden=$('#fever').hidden=$('#meter').hidden=true;mode=next;keys.clear();store()
 $('#veil').hidden=false;$('#pause').disabled=true
 $('#heading').textContent=next==='paused'?'Oyun duraklatıldı':'Oyun bitti'
 $('#message').textContent='Puanın '+points+' · Rekorun '+best
 if(next==='over'){
 const earned=earnings(points)
 wallet.coins+=earned;saveWallet()
 $('#message').textContent+=' · +'+earned+' altın'
 }
 $('#count').hidden=true
 $('#go').textContent=next==='paused'?'Devam et':'Tekrar oyna'
 }
 function pause(){if(mode==='playing'||mode==='counting')overlay('paused')}
 function start(){
 if(mode==='playing'||mode==='counting')return
 const fresh=mode!=='paused'
 if(fresh){
 power=powerState();notices=[];points=combo=clock=immune=serial=timer=0;lives=3;x=target=w/2;drops=[];sparks=[];stars=[];happyUntil=0;hud()
 }
 countdown=fresh?3.65:Math.max(0,countdown)
 mode=countdown>0?'counting':'playing';$('#count').hidden=!countdown
 if(fresh){boss=freshBoss();nextCross=16;previousX=w/2;$('#count').hidden=false;$('#count').textContent='3';$('#protection').textContent='';draw()}
 $('#veil').hidden=true;$('#pause').disabled=false;last=performance.now()
 cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)
 }
 function tick(now){
 if(mode!=='playing'&&mode!=='counting')return
 const dt=Math.min(.04,(now-last)/1000);last=now
 if(countdown>0){
 countdown-=dt
 $('#count').textContent=countdown>2.65?'3':countdown>1.65?'2':countdown>.65?'1':'Başla!'
 if(countdown<=0){mode='playing';$('#count').hidden=true}
 frame=requestAnimationFrame(tick);return
 }
 clock+=dt;immune-=dt;decay(power,clock,dt)
 const dir=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
 const stride=dt*w*2.4*movement(boss)
 if(dir)target=clamp(x+dir*stride)
 x+=Math.sign(target-x)*Math.min(Math.abs(target-x),stride)
 if(updateBoss(boss,clock,w,h,x,clock<power.until))notify("Yavaşlama ×"+boss.stacks)
 if(combo&&clock>=power.expiry){combo=0;hud()}
 const late=lateGame(clock)
 const intensity=wave(clock)
 const speed=(.96+.51*(pace(power,combo,clock)-1))*(1+.13*intensity)*(1+.58*late)*(power.ice>clock ? .74 : 1)
 const wind=gust(clock).force
 const hot=clock<power.fever
 timer-=dt*speed
 if(power.parts<4&&clock>=power.nextPart){
 const partX=clamp(previousX+(Math.random()-.5)*w*.24)
 drops.push({x:partX,y:-18,bad:false,kind:special(power,clock)})
 timer=Math.max(timer,.34)
 }
 // Give a full-width crossing a short gap on either side.
 const cross=clock>=nextCross
 if(cross&&drops.some(d=>!d.kind&&d.y+18<h*.34*speed*.55/movement(boss)))timer=Math.max(timer,.01)
 const kind=timer<=0&&!cross?special(power,clock):""
 if(timer<=0){
 const bad=!cross&&!kind&&serial>=4&&(serial%6===4||Math.random()<.11+intensity*.10+late*.115)
 const reach=w*(hot ? .16 : .27)*(1+.24*late)
 let pos=w/2
 if(cross){
 pos=oppositeX(x,w)
 nextCross+=16
 }else if(serial)pos=bad||kind?clamp(previousX+(Math.random()*2-1)*reach):bloomX(previousX,w,reach)
 if(bad&&Math.abs(pos-previousX)<75)pos=clamp(previousX+(previousX<w/2?1:-1)*w*.28)
 if(!bad&&!kind)previousX=pos
 drops.push({x:pos,y:-18,bad,kind,cross,gold:!bad&&!kind&&serial>0&&Math.random()<.09})
 serial++;timer=(1.06-.17*intensity)*(hot ? .74 : 1)*(1-.29*late)
 if(cross)timer=Math.max(timer,speed*.55/movement(boss))
 }
 for(const item of drops){
 item.y+=dt*h*.34*speed
 if(!item.cross)drift(item,power,clock,x,w,h,dt,wind)
 if(item.y>=h-87&&item.y<h-15&&Math.abs(item.x-x)<(item.bad?32:41)){
 item.gone=true
 if(item.kind){
 const bonus=collect(power,item.kind,clock,combo)
 earn(bonus)
 const full=lives===3
 if(item.kind==='heart')lives=heal(lives)
 const label={shield:'Kalkan hazır',part:power.parts===4?'Dumpling açıldı!':'Dumpling '+power.parts+'/4',star:'DOKUNULMAZ',magnet:'Mıknatıs',ice:'Buz',heart:full?'Canın dolu':'+1 can'}
 notify(bonus?'Kalkan +'+bonus:label[item.kind])
 }else if(item.bad){
 if(immune>0)continue
 if(hit(power,clock)){
 damage();immune=1.1
 }
 }else{
 const reward=catchBloom(power,clock,++combo,item.gold)
 earn(reward)
 if(item.gold)notify('Altın sakura +'+reward)
 if(!hot&&power.fever>clock&&power.fever===clock+8)notify('FEVER ×2')
 }
 if(item.kind||item.bad)for(let i=0;i<12;i++)sparks.push({x:item.x,y:item.y,vx:Math.cos(i*2.4)*100,vy:Math.sin(i*2.4)*85-60,color:item.bad?'#ff6142':'#fff2ac',life:.42})
 hud()
 if(!lives){overlay('over');break}
 }else if(item.y>=h){
 item.gone=true
 if(!item.bad&&!item.kind){
 damage();hud();notify('Kaçtı! −1 ♥')
 if(!lives){overlay('over');break}
 }
 }
 }
 drops=drops.filter(i=>!i.gone)
 for(const p of sparks){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*230}
 sparks=sparks.filter(p=>p.life>0)
 draw();if(mode==='playing')frame=requestAnimationFrame(tick)
 }
 function move(e){if(mode==='playing')target=clamp(e.clientX-canvas.getBoundingClientRect().left)}
 listen(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);move(e)})
 listen(canvas,'pointermove',move)
 listen(window,'keydown',e=>{
 if(mode!=='playing')return
 if(e.key==='Escape')pause()
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();keys.add(e.key)}
 })
 listen(window,'keyup',e=>keys.delete(e.key))
 listen(window,'blur',pause);listen(document,'visibilitychange',()=>{if(document.hidden)pause()})
 listen(window,'pagehide',store)
 listen($('#shop'),'click',()=>{pause();shop();$('#wardrobe').showModal()})
 listen($('#closeShop'),'click',()=>$('#wardrobe').close())
 listen($('#go'),'click',start);listen($('#pause'),'click',pause)
 const ro=new ResizeObserver(resize);ro.observe(canvas);resize();hud()
 return {pause,dispose(){controller.abort();cancelAnimationFrame(frame);ro.disconnect();store()}}
}
