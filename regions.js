export const zones=['Bambu Ormanı','Mezarlık','Donmuş Göl','Fener Avlusu']
export function noise(i,j){
 let h=Math.imul(i,374761393)+Math.imul(j,668265263)
 h=Math.imul(h^(h>>>13),1274126177)
 return ((h^(h>>>16))>>>0)/4294967296
}
// Warp world coordinates before comparing irregularly placed regional centers.
export function zone(x,y=0){
 const u=(x+790*Math.sin(y/960)+328*Math.sin((x+y)/420)+104*Math.sin(y/123))/8200
 const v=(y+990*Math.sin(x/1130)+445*Math.sin((x-y)/505)+101*Math.sin(x/154))/8200
 const a=Math.round(u),b=Math.round(v)
 let min=Infinity,result=3
 for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
 const center=!i&&!j
 const dx=u-i-(center?0:(noise(i,j)-.5)*.46)
 const dy=v-j-(center?0:(noise(j+81,i)-.5)*.46)
 const d=dx*dx+dy*dy
 if(d>=min)continue
 min=d
 result=center?3:!j&&i===-1?0:!j&&i===1?2:!i&&Math.abs(j)===1?1:Math.floor(noise(i+30,j)*4)
 }
 return result
}
export const goods=[['Seviye atla',400],['Augment seç',300],['Canı tamamen doldur',100]]
const mod=(a,b)=>(a%b+b)%b
// Staggered openings in the vertical hedges. Horizontal spurs leave a passage.
export function bamboo(i,j){
 if(zone(i*80+40,j*80+40)!==0)return false
 const k=-i-8,col=Math.floor(k/4)
 if(k%4===1)return mod(j-col*3,7)>1
 return k%4===2&&mod(j-col*3,7)===4
}
let seed=0
export function shuffleForest(){seed=Math.floor(Math.random()*2147483647)}
function feature(i,j){
 if(i>=-2&&i<=1&&j>=-2&&j<=1)return 0
 const a=Math.floor(i/7),b=Math.floor(j/7)
 let x=mod(i,7),y=mod(j,7)
 if(x===6||y===6)return 0
 const n=noise(a+seed,b)
 if(n<.5)[x,y]=[y,x]
 if(n%0.5<.25)x=5-x
 const row=1+Math.floor(noise(a+seed,b+33)*3)
 const len=2+Math.floor(noise(a+seed,b+62)*4)
 const shape=Math.floor(noise(a+seed,b-27)*5)
 const stone=(y===row&&x<len)||(shape===1&&x===0&&y>row&&y<=row+2)||
 (shape===2&&x===len-1&&y<row)||(shape===3&&y===row+2&&x>2)
 const tree=Math.abs(y-row)>=2&&noise(i+seed,j+317)<.13
 if(!stone&&!tree)return 0
 const z=zone(i*80+40,j*80+40)
 return stone&&z===3?1:tree&&(z===3||z===1)?2:0
}
export const wall=(i,j)=>feature(i,j)===1
export const tree=(i,j)=>feature(i,j)===2
const solid=(i,j)=>feature(i,j)!==0||bamboo(i,j)
export function blocked(x,y,r=12){
 for(const a of [-r,r])for(const b of [-r,r])if(solid(Math.floor((x+a)/80),Math.floor((y+b)/80)))return true
 return false
}
export function free(o){
 if(blocked(o.x,o.y,10)){
 const i=Math.floor(o.x/80),j=Math.floor(o.y/80)
 for(let d=0;d<8;d++)for(const [a,b] of [[i+d,j],[i-d,j],[i,j+d],[i,j-d]]){
 if(!solid(a,b)){o.x=a*80+40;o.y=b*80+40;return o}
 }
 }
 return o
}
export function swamp(i,j){
 return noise(i+17,j-43)>.965&&zone(i*80+40,j*80+40)<2&&!solid(i,j)
}
export function poisoned(p){
 const i=Math.floor(p.x/80),j=Math.floor(p.y/80)
 return swamp(i,j)&&Math.hypot((p.x-i*80-40)/38,(p.y-j*80-40)/32)<1
}
export function move(p,dx,dy,dt){
 const len=Math.hypot(dx,dy)
 const s=p.speed*(poisoned(p) ? .65 : 1)
 const k=zone(p.x,p.y)===2?1-Math.exp(-dt*(len>.05?3.1:1.35)):1
 p.vx=(p.vx||0)*(1-k)+(len>.05?dx/len*s:0)*k
 p.vy=(p.vy||0)*(1-k)+(len>.05?dy/len*s:0)*k
 if(!blocked(p.x+p.vx*dt,p.y))p.x+=p.vx*dt
 if(!blocked(p.x,p.y+p.vy*dt))p.y+=p.vy*dt
}
export function graves(g){
 const p=g.p
 if(g.cell===Math.floor(p.y/80)&&g.strip===Math.floor(p.x/80))return
 g.cell=Math.floor(p.y/80);g.strip=Math.floor(p.x/80)
 g.stones=[]
 for(let i=g.strip-12;i<=g.strip+12;i++)for(let j=g.cell-11;j<=g.cell+11;j++){
 const key=i+','+j
 if(noise(i,j)>.08||zone(i*80+40,j*80+40)!==1||tree(i,j)||swamp(i,j)||g.broken.has(key))continue
 g.stones.push({key,x:i*80+18+noise(i+12,j)*44,y:j*80+18+noise(j+32,i)*44,hp:24,r:16,orb:0})
 }
}
export function wander(g,dt){
 const a=g.trader,p=g.p
 if(!a)return
 if(Math.hypot(a.x-p.x,a.y-p.y)>78){
 const angle=g.t*.45
 const x=a.x+Math.cos(angle)*dt*38,y=a.y+Math.sin(angle)*dt*38
 if(!blocked(x,y,20)){a.x=x;a.y=y}
 }
}
export function nearby(g){return !!g.trader&&Math.hypot(g.p.x-g.trader.x,g.p.y-g.trader.y)<80}
export function trade(g,id,money){
 if(g.mode!=='trade'||!nearby(g)||!goods[id]||money<goods[id][1]||!Number.isFinite(money))return money
 if(id===2){
 if(g.p.hp>=g.p.max)return money
 g.p.hp=g.p.max;g.mode='play';g.note('Can tamamen yenilendi')
 }else{
 if(id===0){g.advance()}
 g.pick('up',id===0?'Tanuki · Seviye '+g.level:'Tanuki · Ek augment')
 }
 return money-goods[id][1]
}
// Share one shortest-path grid across all enemies in the current player cell.
export function chase(g,m,step){
 const p=g.p
 if(!m.reaper&&!(Math.hypot(p.x-m.x,p.y-m.y)<130&&[.25,.5,.75,1].every(t=>!blocked(m.x+(p.x-m.x)*t,m.y+(p.y-m.y)*t,10)))&&([0,3].includes(zone(m.x,m.y))||[0,3].includes(zone(p.x,p.y)))){
 free(m)
 const i=Math.floor(p.x/80),j=Math.floor(p.y/80)
 if(g.flow?.i!==i||g.flow?.j!==j){
 const queue=[[i,j]],routes=new Map([[i+','+j,null]])
 for(let k=0;k<queue.length;k++){
 const [a,b]=queue[k]
 for(const [x,y] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){
 const key=x+','+y
 if(Math.abs(x-i)>14||Math.abs(y-j)>14||solid(x,y)||routes.has(key))continue
 routes.set(key,{x:a*80+40,y:b*80+40});queue.push([x,y])
 }
 }
 g.flow={i,j,routes}
 }
 const next=g.flow.routes.get(Math.floor(m.x/80)+','+Math.floor(m.y/80))||p
 const angle=Math.atan2(next.y-m.y,next.x-m.x)
 const x=m.x+step*Math.cos(angle),y=m.y+step*Math.sin(angle)
 if(!blocked(x,m.y,10))m.x=x
 if(!blocked(m.x,y,10))m.y=y
 }else{
 const a=Math.atan2(p.y-m.y,p.x-m.x)
 m.x+=step*Math.cos(a);m.y+=step*Math.sin(a)
 }
}
