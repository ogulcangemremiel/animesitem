export const levels=[0,10,25,50,100,300,500,1000,10000]
export function powerState(){
 return {expiry:0,ice:0,magnet:0,charge:0,fever:0,turn:0,peak:0,shield:false,until:0,parts:0,nextPart:25,nextPower:8,nextKind:'shield'}
}
export function special(s,time){
 if(s.parts<4&&time>=s.nextPart){s.nextPart+=25;return 'part'}
 if(time<s.nextPower||s.parts<4&&s.nextPart-time<1)return ''
 const kind=s.nextKind
 s.nextKind=['shield','magnet','star','ice','heart'][++s.turn%5]
 s.nextPower=time+7
 return kind
}
export function collect(s,kind,time,combo){
 if(kind==='ice')s.ice=time+5
 if(kind==='magnet')s.magnet=time+6
 if(kind==='part'){s.parts=Math.min(4,s.parts+1);return 0}
 if(kind==='star'){s.until=time+3;return 0}
 if(kind==='shield'){
 if(s.shield)return 50+combo*5
 s.shield=true
 }
 return 0
}
export function hit(s,t){
 if(t<s.until)return false
 if(s.shield){s.shield=false;return false}
 return true
}
export function pace(s,combo,t){
 s.peak=Math.max(s.peak,combo)
 return 1+Math.min(s.peak,20)*.055+Math.min(.45,t/180)
}
export function wave(t){
 const p=t%56
 const smooth=x=>x*x*(3-2*x)
 return p<12?0:p<16?smooth((p-12)/4):p<52?1:1-smooth((p-52)/4)
}
export function gust(t){
 const p=t%19
 return {warning:p>=13&&p<15,force:p>=15?Math.sin(Math.PI*(p-15)/4)*(Math.floor(t/19)%2?-1:1):0}
}
export function catchBloom(s,t,combo,gold){
 s.expiry=t+10
 const hot=t<s.fever
 if(!hot&&++s.charge>=15){s.charge=0;s.fever=t+8}
 return (10+2*Math.min(combo-1,20))*(gold?5:1)*(hot?2:1)
}
export function drift(item,s,t,x,w,h,dt,wind){
 if(item.bad||item.kind)return
 const dx=x-item.x
 if(t<s.magnet&&item.y>h*.37&&Math.abs(dx)<w*.46)item.x+=dx*(1-Math.exp(-dt*11))
 else item.x+=wind*w*.20*dt
 item.x=Math.max(22,Math.min(w-22,item.x))
}
export const costumes=[['Tilki',0],['Tavşan',30],['Kedi',60],['Köpek',90]]
export function unlock(wallet,id){
 if(!costumes[id])return false
 if(!wallet.owned.includes(id)){
 const price=costumes[id][1]
 if(wallet.coins<price)return false
 wallet.coins-=price
 wallet.owned.push(id)
 }
 wallet.skin=id
 return true
}
export const heal=lives=>Math.min(3,lives+1)
export const earnings=points=>Math.floor(points/25)
export function decay(s,t,dt){
 if(t>=s.fever)s.charge=Math.max(0,s.charge-dt*.15)
}
export function lateGame(t){
 const x=Math.max(0,Math.min(1,(t-270)/90))
 return x*x*(3-2*x)
}

// Mirror overshoots instead of accumulating flowers at the boundaries.
export function bloomX(previous,width,reach,random=Math.random){
 const span=width-62
 if(random()<.30)return 31+random()*span
 const offset=previous-31+(random()*2-1)*reach
 const wrapped=((offset%(2*span))+2*span)%(2*span)
 return 31+Math.min(wrapped,2*span-wrapped)
}

export function oppositeX(player,width){
 const edge=Math.max(32,width*.10)
 return player<width/2?width-edge:edge
}
