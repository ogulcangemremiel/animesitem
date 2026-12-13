export const linesOn=(clock,end)=>clock<end
export function encounter(t){
 const phase=t%40
 return {phase,warning:phase>=36?Math.ceil(40-phase):0,active:t>=40&&phase<10}
}
export function freshBoss(){
 return {shots:[],next:0,stacks:0,until:0}
}
export const movement=b=>[1,.78,.58,.42][b.stacks]
function position(time){
 return {x:.5+.32*Math.sin(time*1.35),y:.29+.032*Math.cos(time*3.8)}
}
export function updateBoss(b,time,w,h,player,protectedNow){
 const {phase,active}=encounter(time)
 if(time>=b.until)b.stacks=0
 if(active&&phase>=.6&&phase<9&&time>=b.next){
 const origin=position(phase)
 b.shots.push({origin,aim:player/w,born:time})
 b.next=time+1.05
 }
 let struck=false
 b.shots=b.shots.filter(s=>{
 const u=(time-s.born)/1.08
 s.x=w*(s.origin.x+(s.aim-s.origin.x)*u)
 s.y=h*s.origin.y+(h-49-h*s.origin.y)*u
 if(Math.abs(s.y-(h-49))<32&&Math.abs(s.x-player)<34){
 if(!protectedNow){
 b.stacks=Math.min(3,b.stacks+1)
 b.until=time+3
 struck=true
 }
 return false
 }
 return s.y<h+25
 })
 return struck
}
export function lantern(c,w,h,t){
 const {active,phase}=encounter(t)
 if(!active)return
 const fade=Math.min(1,phase/.7,(10-phase)/.8)
 c.save()
 c.globalAlpha=fade*fade*(3-2*fade)
 c.translate(w*.5,h*.5)
 c.scale(w*.5,h*.95)
 const shade=c.createRadialGradient(0,0,.42,0,0,1.14)
 shade.addColorStop(0,'rgba(0,0,0,0)')
 shade.addColorStop(.32,'rgba(0,0,0,.12)')
 shade.addColorStop(.82,'rgba(0,0,0,.49)')
 shade.addColorStop(1,'rgba(0,0,0,.60)')
 c.fillStyle=shade
 c.fillRect(-1,-1,2,2)
 c.restore()
}
export function speedLines(c,w,h,t,active,reduced){
 if(!active)return
 c.save()
 c.translate(w/2,h/2)
 const time=(t*1.5)%12
 const style=Math.floor(time/4)
 const f=Math.max(0,(time%4-3.4)/.6)
 const mix=f*f*(3-2*f)
 layer(style,1-mix)
 if(mix>0)layer((style+1)%3,mix)
 c.restore()
 function layer(kind,opacity){
 const count=kind===1?48:(w<550?66:104)
 for(let i=0;i<count;i++){
 const cycle=i*.618034+t*(1.35+i%7*.17)
 const p=cycle%1
 const alpha=opacity*Math.min(1,p*5,(1-p)*7)*(reduced ? .08 : .20+(i%3)*.05)
 c.globalAlpha=alpha
 if(kind===1){
 // Two bands of parallel streaks above and below the play area.
 const x=w*(.56-1.38*p)
 const y=(i%2?1:-1)*h*(.32+.17*((i*.317)%1))
 const length=w*(.11+.045*(i%5))
 c.fillStyle=i%3?'#b5faff':'#ffffff'
 c.beginPath()
 c.moveTo(x,y)
 c.lineTo(x+length,y-length*.055)
 c.lineTo(x+length,y-length*.055+1.5+i%3)
 c.fill()
 continue
 }
 const a=i*2.39996+Math.floor(cycle)*.19+(kind===2?t*.68:0)
 const dx=Math.cos(a),dy=Math.sin(a)
 const r=Math.min(w/Math.abs(dx),h/Math.abs(dy))/2
 const tail=r*(.51+.56*p+i%3*.025)
 const head=tail+r*(.105+i%5*.036)*(.6+p)
 const thickness=(.6+i%4*.48)*(.65+p)
 c.fillStyle=i%4?'#fffaff':'#ffcaed'
 if(kind===2){
 // Tapered arcs rotating around the clear center.
 c.fillStyle=i%3?'#e1c2ff':'#ff91cd'
 c.beginPath()
 for(let j=0;j<=7;j++){
 const u=j/7,angle=a+u*.32,radius=tail+(head-tail)*u
 const px=Math.cos(angle)*radius,py=Math.sin(angle)*radius
 if(j===0)c.moveTo(px,py)
 else c.lineTo(px,py)
 }
 for(let j=7;j>=0;j--){
 const u=j/7,angle=a+u*.32,radius=tail+(head-tail)*u+thickness*u*2.5
 c.lineTo(Math.cos(angle)*radius,Math.sin(angle)*radius)
 }
 c.fill()
 continue
 }
 c.beginPath()
 c.moveTo(dx*tail,dy*tail)
 c.lineTo(dx*head+dy*thickness,dy*head-dx*thickness)
 c.lineTo(dx*head-dy*thickness,dy*head+dx*thickness)
 c.fill()
 }
 }
}
export function paintBoss(c,b,time,w,h){
 const {active,phase}=encounter(time)
 const shape=(d,color)=>{c.fillStyle=color;c.fill(new Path2D(d))}
 function ghost(x,y,size,big){
 c.save();c.translate(x,y);c.scale(size,size)
 c.shadowColor='#a960ff';c.shadowBlur=big?20:9
 shape('M-35 0 C-38 -51 37 -53 36 0 Q38 26 48 33 Q30 35 22 26 Q19 39 4 47 L-10 30 Q-23 43 -40 37 Q-32 21 -35 0','#b284ff')
 c.shadowBlur=0
 shape('M-32 0 C-32 -46 33 -46 33 0 L38 29 L20 20 L4 39 L-9 23 L-33 31Z','#271249')
 if(big){
 shape('M-30 -13 Q-47 -32 -40 -51 Q-31 -34 -14 -30 M30 -13 Q47 -32 40 -51 Q31 -34 14 -30','#ffcf86')
 shape('M-31 -9 Q-22 -36 0 -26 Q22 -36 31 -9 L21 15 L0 26 L-21 15Z','#fff2df')
 shape('M0 -24 L6 -15 L0 -6 L-6 -15Z','#eb367a')
 }
 for(const sign of [-1,1]){
 c.save();c.scale(sign,1)
 shape('M4 2 L26 -9 Q19 14 4 2',big?'#301440':'#ff608f')
 if(big)shape('M10 2 L21 -4 L15 4Z','#fa326a')
 c.restore()
 }
 shape('M-10 12 Q0 17 10 12 L6 20 L0 16 L-6 20Z',big?'#60235d':'white')
 c.restore()
 }
 if(active){
 const pos=position(phase)
 ghost(w*pos.x,h*pos.y,Math.min(1.15,w/470,h/450)*Math.min(1,phase*3,(10-phase)*3),true)
 }
 for(const s of b.shots)ghost(s.x,s.y,.41,false)
}
