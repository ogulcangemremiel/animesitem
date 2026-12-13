import {blocked,chase,move,zone,graves,free,poisoned,wander} from './regions.js'
export const weapons=[
 ['Kamçı','Önünde ters C biçiminde geniş bir yay çizer.',.79,'#ffd581'],
 ['Lazer','En yakın düşmana yönelir ve hattaki herkesi deler.',2.2,'#6af6ff'],
 ['Bıçak','Baktığın yöne hızlı bıçaklar fırlatır.',.38,'#c5d9ff'],
 ['Yörünge','Üç küre etrafında dönerek temas hasarı verir.',.5,'#bfa1ff'],
 ['Çapraz ateş','Aynı anda dört çapraz yöne ateş eder.',1.18,'#ff9074'],
 ['Ok','En yakın düşmana yönelip beş hedefi delebilir.',1.42,'#8de9b5'],
 ['Zehirli iz','Arkanda üç saniye kalan zehir bulutu bırakır.',1.25,'#c1f064']
]
export const auraRadius=240
export const gems=[['#3afecc',1],['#ffd454',2],['#ff4765',4],['#c37bff',8]]
export const types=[
 ['Yarasa',12,72,6,'#b094e9'],['İskelet',26,49,9,'#eee1c5'],['Zombi',42,40,11,'#83bf92'],['Kurtadam',65,85,14,'#9cafca'],['Vampir',92,63,17,'#e2577e'],['Mumya',135,31,21,'#d7b880'],
 ['Hayalet',145,57,9,'#b69aff'],['Kadim Ağaç',360,25,24,'#96cd56'],
 ['Gölge Canavarı',88,204,17,'#a274ff'],['Ana Slime',245,36,16,'#52e092'],
 ['Yavru Slime',19,113,5,'#9cff99'],['Hırsız Goblin',65,158,6,'#b9dc4c'],
 ['Ak Kurtadam',180,107,22,'#f0e7de']
]
export const buffs=[
 ['Yaşam özü','+25 maksimum can ve 35 can yenileme',p=>{p.max+=25;p.hp=Math.min(p.max,p.hp+35)}],
 ['Kızıl mühür','Tüm saldırılara %25 ek hasar',p=>p.dmg+=.25],
 ['Zaman bükümü','Bekleme süreleri %15 kısalır',p=>p.cd*=.85],
 ['Seri saldırı','Saldırı hızı ve küre dönüş hızı +%20',p=>p.rate+=.2],
 ['Rüzgâr adımı','Yürüme hızı +%12',p=>p.speed+=21],
 ['Ay zırhı','Alınan hasar %12 azalır',p=>p.armor*=.88],
 ['Ruh çekimi','Deneyim toplama menzili +50',p=>p.pull+=50],
 ['Tilki Ateşi','Ölen düşmanlar %15 olasılıkla patlar ve yakınındakilere hasar verir.',p=>p.fire=true],
 ['Dokuz Kuyruk','',p=>p.chance=Math.min(90,p.chance+10)],
 ['Ruh Emici','Her 30 öldürmede 5 can yenile.',p=>p.soul=true],
 ['Cam Tilki','Hasar ×1,5. Azami can %30 azalır.',p=>{p.glass=true;p.max=Math.round(p.max*.7);p.hp=Math.min(p.hp,p.max)}],
 ['Gölge Kalkanı','',p=>{p.shield=shieldNext(p);p.wait=Math.min(p.wait,p.shield)}],
 ['İkiz Yankı','',p=>p.echo=echoNext(p)],
 ['Buz Pençesi','Vurduğun düşmanlar 1,5 saniye boyunca %35 yavaşlar.',p=>p.frost=true],
 ['Son Nefes','Canın yarının altındayken %45 daha hızlı saldır.',p=>p.breath=true],
 ['Hayalet Avcısı','Bosslara %10 daha fazla hasar ver.',p=>p.hunter=true],
 ['Açgözlü Tilki','%20 ek deneyim. Düşmanlar %10 hızlanır, hasarları %3 artar.',p=>p.greedy=true],
 ['Tilkinin Kolu','Tüm silahların etki alanı +%15.',p=>p.area+=.15],
 ['Çoklu Atış','+1 mermi. Bıçak, çapraz atış ve oku etkiler.',p=>p.extra++],
 ['Uzun Menzil','Saldırı menzili ve zehir bulutu yarıçapı +%15.',p=>p.range+=.15]
]
export const pairs=[0,2,12,17,18,1,19]
export const forms=['Kan Kamçısı','Prizma Lazeri','İkiz Hançer','Güneş Halkası','Yıldız Patlaması','Kaya Güllesi','Zehirli Balçık']
export const powers=['İki yöne vurur ve isabette 3 can verir.','Üç delici ışın yollar.','İki kat bıçak fırlatır.','İkinci bir küre halkası oluşturur.','Işınlar düşmanları delip geçer.','Çarpınca alan hasarı veren kayalar atar.','Zehirli zemin düşmanları %55 yavaşlatır.']
const shieldNext=p=>p.shield?Math.max(.5,p.shield*.9):12
const echoNext=p=>Math.min(.99,p.echo+.2*(1-p.echo))
const once={7:'fire',9:'soul',10:'glass',13:'frost',14:'breath',15:'hunter',16:'greedy'}
export function describe(i,p){
 const fmt=n=>Number(n.toFixed(2)).toLocaleString('tr-TR')
 if(i===8)return 'Kuyruk düşme şansı %'+(p.chance+10)+'. Her kuyruk +%5 hasar. Her 9 kuyrukta alev dalgası.'
 if(i===11)return fmt(shieldNext(p))+' saniyede bir gelen ilk hasarı engelle.'
 if(i===12)return 'Her silah %'+fmt(echoNext(p)*100)+' olasılıkla iki kez çalışır.'
 return buffs[i][1]
}
const tau=Math.PI*2,cos=Math.cos,sin=Math.sin
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function clearPath(a,b){
 const steps=Math.ceil(dist(a,b)/24)
 for(let i=1;i<steps;i++)if(blocked(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps,4))return false
 return true
}
const shift=(p,a,d)=>({x:p.x+d*cos(a),y:p.y+d*sin(a)})
function sample(ids){
 let out=[]
 while(ids.length&&out.length<3)out.push(ids.splice(Math.floor(Math.random()*ids.length),1)[0])
 return out
}
export class Night{
 constructor(){
 this.ranks=Array(buffs.length).fill(0)
 this.p={area:1,extra:0,range:1,x:0,y:0,a:0,hp:100,max:100,dmg:1,rate:1,cd:1,speed:175,armor:1,pull:98,inv:0,tails:0,chance:0,echo:0,shield:0,wait:0,souls:0}
 this.arms=[{id:0,lv:1,wait:0}]
 this.nextGoblin=75;this.nextWolf=180;this.nextMother=38;this.nextShadow=22
 this.numbers=[];this.missiles=[];this.auraAt=0;this.repeats=[];this.mobs=[];this.leaders=[];this.shots=[];this.fx=[];this.loot=[]
 this.t=this.kills=this.xp=this.spawn=this.turn=0
 this.level=1;this.need=6;this.nextBoss=45;this.bosses=0;this.mode='start';this.initWorld()
 }
 initWorld(){
 this.broken=new Set();this.stones=[];this.trader=null;this.nextTrader=180;this.nextLamp=10;this.reaped=false;this.minute=0;this.nextEvent=20;this.poisonAt=0
 this.width=900;this.height=650
 this.gold=0;this.safe=0;this.bat=null;this.nextBat=30
 this.shrine=null;this.curse=null
 this.lamps=[];this.magnet=0;this.noticeUntil=0
 }
 outside(margin=155){
 // Sweep the perimeter for walkable ground beyond the current viewport.
 const start=Math.random()*tau
 for(let i=0;i<120;i++){
 const a=start+i*2.39996
 const d=Math.min((this.width/2+margin)/Math.abs(cos(a)),(this.height/2+margin)/Math.abs(sin(a)))+Math.floor(i/20)*95
 const spot=shift(this.p,a,d)
 if(!blocked(spot.x,spot.y,30)&&!poisoned(spot)&&[this.curse,this.shrine,this.trader,...this.lamps].every(o=>!o||dist(spot,o)>175))return spot
 }
 return free(shift(this.p,start,Math.hypot(this.width,this.height)+300))
 }
 timedEvents(){
 if(this.trader&&this.t>=this.trader.until)this.trader=null
 if(this.shrine&&this.t>=this.shrine.until&&!this.shrine.progress)this.shrine=null
 if(this.curse&&this.t>=this.curse.until)this.curse=null
 this.lamps=this.lamps.filter(l=>l.hp>0&&!(this.t>=l.until))
 if(this.t+1e-7>=this.nextLamp){
 this.nextLamp+=10
 this.lamp({...this.outside(),until:this.t+55})
 }
 if(this.t+1e-7>=this.nextEvent){
 this.nextEvent+=20
 const pool=[]
 if(!this.shrine)pool.push('shrine')
 if(!this.curse)pool.push('curse')
 const kind=pool[Math.floor(Math.random()*pool.length)]||(this.shrine.progress||this.curse.until<this.shrine.until?'curse':'shrine')
 const spot={...this.outside(),until:this.t+55}
 if(kind==='shrine')this.shrine={...spot,progress:0}
 else if(kind==='curse')this.curse=spot
 this.note({shrine:'Ruh tapınağı belirdi',curse:'Lanetli sandık belirdi'}[kind])
 }
 if(this.t+1e-7>=this.nextTrader){
 this.nextTrader+=180
 this.trader={...this.outside(110),until:this.t+45}
 this.note('Tanuki geldi · 45 sn')
 }
 }
 lamp(point){
 this.lamps.push({...free(point),lamp:true,r:14,hp:1,orb:0})
 }
 note(msg){this.notice=msg;this.noticeUntil=this.t+2.5}
 breakLamp(m){
 m.hp=0
 const item=['heal','magnet','bomb'][Math.floor(Math.random()*3)]
 this.loot.push({x:m.x,y:m.y,item})
 this.fx.push({x:m.x,y:m.y,radius:35,color:'#ffce67',life:.46})
 }
 useItem(item){
 const p=this.p
 if(item==='heal'){
 const before=p.hp;p.hp=Math.min(p.max,p.hp+25)
 this.note(before===p.hp?'Canın dolu':'Can +'+Math.ceil(p.hp-before))
 }else if(item==='magnet'){
 this.magnet=this.t+5;this.note('Mıknatıs · 5 sn')
 }else{
 for(const m of this.mobs)if(Math.abs(m.x-p.x)<=this.width/2+m.r&&Math.abs(m.y-p.y)<=this.height/2+m.r)this.hurt(m,m.hp+1,true)
 this.fx.push({x:p.x,y:p.y,radius:Math.hypot(this.width,this.height)/2,color:'#ffb75b',life:.46})
 this.note('Bomba · Alan temizlendi')
 }
 }
 openCurse(accept){
 if(this.mode!=='curse')return
 this.mode='play'
 if(!accept){this.curse.skip=true;return}
 this.curse=null
 for(let i=0;i<12;i++)Object.assign(this.enemy(i%2?4:5),shift(this.p,tau*i/12,185))
 this.p.inv=Math.max(1,this.p.inv)
 this.pick('box','Lanetli sandık')
 this.double=true
 }
 world(dt,damaged){
 const p=this.p
 this.safe=damaged?0:this.safe+dt
 if(this.safe>=30-1e-7){
 this.safe=0
 this.loot.push({...free(shift(p,p.a,90)),box:true,source:'Hasarsızlık sandığı'})
 this.note('30 sn hasarsız · Sandık kazandın')
 }
 this.timedEvents()
 if(this.t+1e-7>=this.nextBat){
 this.bat={...this.outside(60),until:this.t+15}
 this.nextBat+=60
 }
 if(this.bat){
 const b=this.bat
 if(this.t>=b.until){this.bat=null;this.note('Altın yarasa kaçtı')}
 else if(dist(p,b)<34){
 this.gold+=200;this.bat=null;this.advance()
 this.pick('up','Altın yarasa · +200 altın · +1 seviye');return
 }else Object.assign(b,shift(b,Math.atan2(b.y-p.y,b.x-p.x)+Math.sin(this.t*3)*.7,92*dt))
 }
 if(this.shrine){
 const s=this.shrine
 s.progress=dist(p,s)<=105?s.progress+dt:0
 if(s.progress>=10-1e-7){
 this.shrine=null
 this.pick('up','Ruh tapınağı · Ücretsiz eklenti');return
 }
 }
 if(this.curse){
 const r=dist(p,this.curse)
 if(r>70)this.curse.skip=false
 if(r<34&&!this.curse.skip)this.mode='curse'
 }
 }
 pick(kind,source=''){
 this.source=source;this.double=false
 this.mode=kind
 if(kind==='up'){
 const p=this.p
 this.choices=sample(buffs.map((_,i)=>i).filter(i=>!(i>=17&&this.ranks[i]>=5||p[once[i]]||i===8&&p.chance>=90||i===11&&p.shield===.5||i===12&&p.echo>=.99||i===2&&p.cd<.45||i===3&&p.rate>=2.6||i===4&&p.speed>=320||i===5&&p.armor<.35)))
 }else{
 const free=weapons.map((_,i)=>i).filter(i=>!this.arms.some(a=>a.id===i))
 this.choices=free.concat(this.arms.map(a=>a.id))
 }
 }
 choose(i){
 if(!['up','box'].includes(this.mode)||!this.choices.includes(i))return
 const id=this.mode==='up'?pairs.indexOf(i):i
 const before=this.evolved(id)
 if(this.mode==='up'){buffs[i][2](this.p);this.ranks[i]++}
 else{
 const arm=this.arms.find(a=>a.id===i)
 if(arm)arm.lv+=this.double?2:1
 else if(this.arms.length<7)this.arms.push({id:i,lv:this.double?2:1,wait:0})
 }
 if(!before&&this.evolved(id))this.note('Evrim · '+forms[id])
 this.mode='play'
 }
 evolved(id){
 return this.ranks[pairs[id]]>=5&&this.arms.some(a=>a.id===id&&a.lv>=5)
 }
 advance(){
 const n=this.level++
 this.need+=3+Math.floor(n*0.65)
 }
 boosted(m){
 return !m.boss&&this.leaders.some(b=>b.hp>0&&dist(b,m)<=auraRadius)
 }
 enemy(id,boss=false){
 if(this.t<180&&(id===3||id===12))id=2
 const [,hp,speed,damage]=types[id],life=Math.round((boss?285+this.t*3.3:hp)*(1+.15*Math.floor(this.t/60)))
 const m={...shift(this.p,Math.random()*tau,390),id,boss,hp:life,max:life,r:boss?31:14,speed:boss?81:speed+Math.min(40,this.t*.09),damage:boss?24:damage,flash:0,orb:0}
 if(id===6)m.cast=this.t+1.4
 if(id===7){m.r=25;m.aura=106;m.speed=25+Math.min(17,this.t*.03)}
 if(id===9){m.r=22;m.bud=this.t+2.5}
 if(id===10)m.r=9
 if(id===11){m.r=10;m.stolen=0;m.escape=this.t+16}
 if(id===12){m.r=18;m.ready=this.t}
 if(boss)this.leaders.push(m)
 this.mobs.push(free(m));return m
 }
 get rate(){const p=this.p;return p.rate*(p.breath&&p.hp<p.max/2?1.45:1)}
 get damage(){const p=this.p;return p.dmg*(p.glass?1.5:1)*(1+p.tails*.05)}
 nearest(){
 let best=null
 for(const m of this.mobs)if(m.hp>0&&(!best||dist(this.p,m)<dist(this.p,best)))best=m
 return best
 }
 blast(origin,radius,n,color){
 const {x,y}=origin
 this.fx.push({x,y,radius,color,life:.46})
 for(const m of this.mobs)if(m.hp>0&&dist(origin,m)<=radius+m.r)this.hurt(m,n)
 }
 pickup(item){
 const p=this.p
 if(item.item){this.useItem(item.item);return}
 if(item.tail){
 p.tails++
 if(p.tails%9===0)this.blast(p,420,145*this.damage,'#ff984f')
 }else this.xp+=item.xp*(p.greedy?1.2:1)
 }
 hurt(m,n,ignoreArmor=false){
 if(m.reaper||m.hp<=0)return
 if(m.key){
 m.hp-=n
 if(m.hp<=0&&!this.broken.has(m.key)){
 this.broken.add(m.key)
 for(const id of [1,2])Object.assign(this.enemy(id),{x:m.x+(id===1?-20:20),y:m.y})
 this.fx.push({x:m.x,y:m.y,radius:48,color:'#a6a2df',life:.46})
 this.note('Mezar açıldı!')
 }
 return
 }
 if(m.lamp){this.breakLamp(m);return}
 const p=this.p
 const hit=n*(m.boss&&p.hunter?1.1:1)*(!ignoreArmor&&this.boosted(m)?.75:1)
 m.hp-=hit;m.flash=.1
 this.numbers.push({x:m.x,y:m.y-m.r,value:Math.round(hit),fatal:m.hp<=0,life:.68,drift:Math.sin(this.t*17+m.x)*22})
 if(this.numbers.length>90)this.numbers.shift()
 if(m.hp>0){
 const a=Math.atan2(m.y-p.y,m.x-p.x),kick=(m.boss?44:m.id===7?85:195)
 m.kx=cos(a)*kick;m.ky=sin(a)*kick
 }
 if(p.frost)m.chill=this.t+1.5
 if(m.hp>0)return
 this.kills++
 this.gold+=m.boss?15:1
 if(p.soul&&++p.souls===30){p.souls=0;p.hp=Math.min(p.max,p.hp+5)}
 if(p.chance&&Math.random()*100<p.chance)this.loot.push(free({x:m.x+15,y:m.y,tail:true}))
 if(m.boss)this.bosses++
 if(m.stolen){this.xp+=m.stolen;this.note('Geri aldın · +'+m.stolen+' XP')}
 const tier=m.boss?3:[0,0,1,1,2,2,2,3,2,3,0,1,3][m.id]
 if(m.boss)this.loot.push(free({x:m.x,y:m.y,box:true}))
 this.loot.push(free({x:m.x+(m.boss?36:0),y:m.y,tier,xp:gems[tier][1]}))
 if(this.loot.length>350){
 const g=this.loot.find(i=>!i.box&&!i.tail&&!i.item)
 if(g){this.pickup(g);this.loot.splice(this.loot.indexOf(g),1)}
 }
 if(p.fire&&Math.random()<.15)this.blast(m,108,45*this.damage,'#ff6137')
 }
 fire(arm){
 const {id,lv}=arm,p=this.p
 const target=id===1||id===5?this.nearest():null
 const a=target?Math.atan2(target.y-p.y,target.x-p.x):p.a
 const d=this.damage*(1+.45*(lv-1))
 const evo=this.evolved(id),area=p.area,range=p.range
 const attack=(n,angle,v,pierce=1,ttl=1.25)=>this.shots.push({x:p.x,y:p.y,id,a:angle,v,left:pierce,ttl:ttl*range,hit:new Set(),dmg:n*d,evo,r:(id===5&&evo?23:7)*area})
 if(id===0||id===1){
 const offsets=!evo?[0]:id===0?[0,Math.PI]:[0,-.23,.23]
 let heal=false
 for(const offset of offsets){
 const angle=a+offset
 this.fx.push({x:p.x,y:p.y,id,a:angle,life:.2,area,range,evo})
 for(const m of this.mobs.concat(this.lamps,this.stones)){
 const x=m.x-p.x,y=m.y-p.y,along=x*cos(angle)+y*sin(angle),across=Math.abs(y*cos(angle)-x*sin(angle))
 if(id===0?Math.hypot(x,y)<127*area*range+m.r&&along>=-m.r:along>=0&&along<660*range&&across<10*area+m.r){
 if(id===0&&evo&&m.hp>0&&!m.lamp&&!m.key&&!m.reaper)heal=true
 this.hurt(m,(id===0?24:58)*d)
 }
 }
 }
 if(heal)p.hp=Math.min(p.max,p.hp+3)
 }
 if(id===2||id===5){
 const count=(1+p.extra)*(id===2&&evo?2:1)
 for(let j=0;j<count;j++){
 const angle=a+(j%2?1:-1)*Math.ceil(j/2)*.14
 if(id===2)attack(18,angle,455,evo?3:1)
 else attack(evo?82:49,angle,evo?350:510,evo?1:5,evo?1.82:1.25)
 }
 }
 if(id===4){
 const count=4+p.extra
 for(let j=0;j<count;j++)attack(27,Math.PI/4+j*tau/count,288,evo?Infinity:2)
 }
 if(id===6)this.shots.push({...shift(p,a,-35),id,ttl:evo?5:3,hit:new Map(),dmg:12*d,evo,r:46*area*range})
 }
 orbs(){
 const ring=(turn,r)=>[0,1,2].map(i=>shift(this.p,turn+i*tau/3,r*this.p.range))
 const inner=ring(this.turn,82)
 return this.evolved(3)?inner.concat(ring(-this.turn,135)):inner
 }
 reinforcements(){
 const t=this.t
 if(t>=this.nextShadow){
 this.enemy(8);this.nextShadow=t+Math.max(3,10-t/85)
 }
 if(t>=this.nextMother){
 if(this.mobs.filter(m=>m.id===9&&m.hp>0).length<2)this.enemy(9)
 this.nextMother=t+Math.max(18,32-t/60)
 }
 if(t>=this.nextWolf){
 if(!this.mobs.some(m=>m.id===12&&m.hp>0))this.enemy(12)
 this.nextWolf=t+Math.max(14,26-t/65)
 }
 if(t>=this.nextGoblin&&this.loot.some(o=>o.xp&&dist(o,this.p)<650)&&!this.mobs.some(m=>m.id===11)){
 this.enemy(11);this.nextGoblin=t+90+Math.random()*45
 this.note('Hırsız goblin · Kristallerini koru!')
 }
 }
 steal(m,step){
 if(this.t>=m.escape){
 if(m.stolen)this.note('Goblin '+m.stolen+' XP ile kaçtı')
 m.hp=0;return
 }
 let best=null,d=740
 for(const gem of this.loot)if(gem.xp&&!gem.box&&!gem.item&&!gem.tail){
 const r=dist(gem,m)
 if(r<d){best=gem;d=r}
 }
 if(!best){if(dist(m,this.p)>115)chase(this,m,step);return}
 if(d<18){
 this.loot.splice(this.loot.indexOf(best),1)
 m.stolen+=best.xp
 this.fx.push({x:m.x,y:m.y,radius:26,color:'#ffe264',life:.46})
 }else{
 const spot=shift(m,Math.atan2(best.y-m.y,best.x-m.x),step)
 if(!blocked(spot.x,spot.y,10))Object.assign(m,spot)
 else chase(this,m,step)
 }
 }
 lunge(m,dt){
 if(!m.mark){
 const d=dist(m,this.p)
 if(this.t<m.ready||d>235||!clearPath(m,this.p))return false
 m.mark={x:this.p.x,y:this.p.y};m.launch=this.t+.5
 m.kx=m.ky=0
 }
 if(this.t+1e-8<m.launch)return true
 const d=dist(m,m.mark),step=Math.min(d,840*dt)
 const spot=shift(m,Math.atan2(m.mark.y-m.y,m.mark.x-m.x),step)
 const stopped=blocked(spot.x,spot.y,10)
 if(!stopped)Object.assign(m,spot)
 if(stopped||step>=d){m.mark=null;m.ready=this.t+3.6}
 return true
 }
 tick(dt,dx=0,dy=0){
 if(this.mode!=='play')return
 const p=this.p
 p.wait=Math.max(0,p.wait-dt)
 this.t+=dt;this.spawn-=dt;p.inv-=dt;this.turn+=dt*2.7*this.rate
 move(p,dx,dy,dt);graves(this);wander(this,dt)
 const length=Math.hypot(dx,dy)
 if(length>.05){
 p.a=Math.atan2(dy,dx)
 }else{
 const nearest=this.mobs.reduce((v,m)=>!v||dist(p,m)<dist(p,v)?m:v,null)
 const aim=nearest||this.lamps.find(l=>l.hp>0&&dist(p,l)<140)
 if(aim)p.a=Math.atan2(aim.y-p.y,aim.x-p.x)
 }
 const minute=Math.floor(this.t/60)
 if(minute>this.minute){
 for(const m of this.mobs)if(!m.reaper){
 const max=Math.round(m.max*(1+.15*minute)/(1+.15*this.minute))
 m.hp=Math.ceil(m.hp*max/m.max);m.max=max
 }
 this.minute=minute
 }
 if(this.t>=900&&!this.reaped){
 this.reaped=true
 Object.assign(this.enemy(5,true),shift(p,Math.random()*tau,380),{reaper:true,speed:235})
 this.nextBoss=945
 }else if(this.t>=this.nextBoss){this.enemy(5,true);this.nextBoss+=45}
 if(this.spawn<=0){
 this.reinforcements()
 this.spawn=1/(1.2+.016*Math.min(900,this.t))
 if(this.mobs.length<100+Math.min(210,minute*15)){
 const region=zone(p.x,p.y)
 const id=Math.floor(Math.random()*Math.min(6,1+Math.floor(this.t/18)))
 const special=Math.random()
 if(this.t>=65&&special<.065)this.enemy(7)
 else if(this.t>=30&&special<.16)this.enemy(6)
 else if(region!==3&&Math.random()<.42){
 const m=this.enemy([3,1,0][region])
 m.native=region
 m.speed*=region===0?1.18:region===2?1.32:1
 m.hp=m.max=Math.round(m.hp*(region===1?1.3:1))
 }else this.enemy(id)
 }
 }
 for(const m of this.mobs){
 m.flash-=dt;m.orb-=dt
 if(m.hp<=0)continue
 if(m.id===12&&this.lunge(m,dt))continue
 if(m.id===9&&this.t>=m.bud){
 m.bud=this.t+3
 const kids=this.mobs.filter(k=>k.id===10&&k.hp>0)
 if(kids.length<16&&kids.filter(k=>k.parent===m).length<8){
 const child=this.enemy(10)
 child.parent=m
 Object.assign(child,free(shift(m,Math.random()*tau,32)))
 }
 }
 if(m.kx||m.ky){
 const dx=m.kx*dt,dy=m.ky*dt,fade=Math.exp(-11*dt)
 if(!blocked(m.x+dx,m.y,10))m.x+=dx
 if(!blocked(m.x,m.y+dy,10))m.y+=dy
 m.kx*=fade;m.ky*=fade
 if(Math.abs(m.kx)+Math.abs(m.ky)<1)m.kx=m.ky=0
 }
 const step=m.speed*dt*(this.boosted(m)?1.25:1)*(p.greedy?1.1:1)*(m.sludge>this.t ? .45 : m.chill>this.t ? .65 : 1)
 if(dist(p,m)>820)Object.assign(m,free(shift(p,Math.random()*tau,440)))
 else if(m.id===11)this.steal(m,step)
 else if(m.id===8&&dist(p,m)>12&&clearPath(m,p)){
 const spot=shift(m,Math.atan2(p.y-m.y,p.x-m.x),step)
 if(blocked(spot.x,spot.y,10))chase(this,m,step)
 else Object.assign(m,spot)
 }
 else if(m.id===6&&dist(p,m)<300&&clearPath(m,p)){
 if(this.t>=m.cast){
 const a=Math.atan2(p.y-m.y,p.x-m.x)
 this.missiles.push({x:m.x,y:m.y,a,life:3})
 m.cast=this.t+2.8
 }
 }
 else if(dist(p,m)>12)chase(this,m,step)
 }
 this.repeats=this.repeats.filter(e=>{
 if(e.at>this.t)return true
 if(e.arm.id===3)this.hurt(e.target,e.n)
 else this.fire(e.arm)
 return false
 })
 for(const arm of this.arms){
 arm.wait-=dt
 if(arm.id!==3&&arm.wait<=0){
 this.fire(arm)
 if(p.echo&&Math.random()<p.echo)this.repeats.push({at:this.t+.115,arm})
 arm.wait=Math.max(.055,weapons[arm.id][2]*p.cd/this.rate)
 }
 }
 for(const lamp of this.lamps.concat(this.stones))lamp.orb-=dt
 const targets=this.mobs.concat(this.lamps,this.stones)
 const orbit=this.arms.find(a=>a.id===3)
 if(orbit)for(const o of this.orbs())for(const m of targets)if(m.orb<=0&&dist(o,m)<m.r+12*p.area){
 const n=22*this.damage*(1+.45*(orbit.lv-1))
 this.hurt(m,n);m.orb=.36*p.cd/this.rate
 if(p.echo&&Math.random()<p.echo)this.repeats.push({at:this.t+.115,arm:orbit,target:m,n})
 }
 for(const s of this.shots){
 s.ttl-=dt
 if(s.v)Object.assign(s,shift(s,s.a,s.v*dt))
 for(const m of targets){
 if(m.hp<=0||dist(s,m)>m.r+s.r)continue
 if(s.id===6){
 if((s.hit.get(m)||0)>this.t)continue
 s.hit.set(m,this.t+.4)
 if(s.evo)m.sludge=this.t+1.6
 }else{
 if(s.hit.has(m))continue
 s.hit.add(m)
 }
 if(s.id===5&&s.evo)this.blast(s,4*s.r,s.dmg*.7,'#ffb566')
 if(m.hp>0)this.hurt(m,s.dmg)
 if(s.v&&--s.left<=0){s.ttl=0;break}
 }
 }
 this.shots=this.shots.filter(s=>s.ttl>0)
 this.numbers=this.numbers.filter(f=>(f.life-=dt)>0)
 this.fx=this.fx.filter(f=>(f.life-=dt)>0)
 this.mobs=this.mobs.filter(m=>m.hp>0)
 this.leaders=this.leaders.filter(m=>m.hp>0)
 if(this.mobs.some(m=>m.reaper&&dist(m,p)<m.r+12)){
 p.hp=0;this.mode='over';return
 }
 let damaged=false
 const hits=this.mobs.filter(m=>dist(m,p)<m.r+12)
 this.missiles=this.missiles.filter(b=>{
 b.life-=dt
 Object.assign(b,shift(b,b.a,205*dt))
 if(b.life<=0||blocked(b.x,b.y,4))return false
 if(dist(b,p)>19)return true
 hits.push({damage:12});return false
 })
 if(this.t>=this.auraAt&&this.mobs.some(m=>m.aura&&dist(m,p)<=m.aura)){
 hits.push({damage:5})
 this.auraAt=this.t+1
 }
 for(const m of hits)if(p.inv<=0){
 p.inv=.58
 if(p.shield&&p.wait<=0){
 p.wait=p.shield
 this.fx.push({x:p.x,y:p.y,radius:64,color:'#bfa5ff',life:.46})
 continue
 }
 damaged=true
 p.hp=Math.max(0,p.hp-Math.max(1,m.damage*p.armor*(p.greedy?1.03:1)))
 if(!p.hp){this.mode='over';return}
 }
 if(poisoned(p)&&this.t>=this.poisonAt&&p.inv<=0){
 this.poisonAt=this.t+1
 if(p.shield&&p.wait<=0)p.wait=p.shield
 else{p.hp=Math.max(0,p.hp-5);damaged=true}
 if(!p.hp){this.mode='over';return}
 }
 this.world(dt,damaged)
 if(this.mode!=='play')return
 for(let j=this.loot.length-1;j>=0;j--){
 const g=this.loot[j],r=dist(g,p)
 if(r<(g.box?34:22)){
 this.loot.splice(j,1)
 if(g.box){this.pick('box',g.source||'Boss sandığı');return}
 this.pickup(g)
 }else if(!g.box&&(r<p.pull||this.magnet>this.t&&!g.item))Object.assign(g,shift(g,Math.atan2(p.y-g.y,p.x-g.x),Math.min(r,dt*(this.magnet>this.t?1200:450))))
 }
 if(this.xp+1e-8>=this.need){
 this.xp=Math.max(0,this.xp-this.need);this.advance();this.pick('up')
 }
 }
}
