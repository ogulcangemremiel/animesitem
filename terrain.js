import {noise,zone,bamboo,swamp} from './regions.js'
const cache=new Map(),size=480
// Irregular paving and natural patches are clipped against neighboring seeds.
function seed(i,j){
 return {x:(i+.1+.8*noise(i,j))*60,y:(j+.1+.8*noise(j,i+512))*60}
}
function patch(g,i,j){
 const a=seed(i,j),area=zone(a.x,a.y)
 let vertices=[[-120,-120],[120,-120],[120,120],[-120,120]]
 for(let u=i-2;u<=i+2;u++)for(let v=j-2;v<=j+2;v++){
 if(u===i&&v===j)continue
 const b=seed(u,v),dx=b.x-a.x,dy=b.y-a.y,k=(dx*dx+dy*dy)/2
 const out=[]
 let prev=vertices.at(-1),val=prev[0]*dx+prev[1]*dy-k
 for(const q of vertices){
 const f=q[0]*dx+q[1]*dy-k
 if((f>0)!==(val>0)){
 const t=val/(val-f)
 out.push([prev[0]+t*(q[0]-prev[0]),prev[1]+t*(q[1]-prev[1])])
 }
 if(f<=0)out.push(q)
 prev=q;val=f
 }
 vertices=out
 }
 g.beginPath()
 for(const [x,y] of vertices)g.lineTo(a.x+x,a.y+y)
 g.closePath()
 const tint=noise(i+26,j)
 const palette=[['#112e2a','#152f2b','#16352f'],['#26263a','#242436','#29283b'],['#255167','#28556c','#27536a'],['#202238','#24273d','#1f2136']]
 g.fillStyle=palette[area][Math.floor(tint*3)]
 g.fill()
 g.strokeStyle=area===3?'#15182a':g.fillStyle
 g.lineWidth=area===3?1.55:1.3;g.stroke()
 const x=a.x,y=a.y
 if(area===2&&tint<.21){
 g.strokeStyle='#89deff55';g.beginPath();g.moveTo(x-18,y+14);g.lineTo(x,y);g.lineTo(x+3,y-12);g.lineTo(x+20,y-21);g.moveTo(x,y);g.lineTo(x+12,y+4);g.stroke()
 }else if(area<2){
 for(let n=0;n<7;n++){
 const b=noise(i+n,j+21)*30-15
 g.strokeStyle=area?'#77718b43':'#729e6f55'
 g.beginPath();g.moveTo(x+b,y);g.lineTo(x+b*1.4,y-3-noise(j+n,i)*10);g.stroke()
 }
 }
 for(let n=0;n<6;n++){
 g.fillStyle=area===2?'#bcf4ff44':'#aabbff11'
 g.beginPath();g.arc(x+noise(i+4*n,j)*40-20,y+noise(j-31*n,i)*40-20,.5+noise(i+n,j),0,Math.PI*2);g.fill()
 }
}
function chunk(i,j){
 const key=i+','+j
 if(cache.has(key))return cache.get(key)
 const tile=document.createElement('canvas')
 tile.width=tile.height=size
 const g=tile.getContext('2d')
 g.translate(-i*size,-j*size)
 for(let u=i*8-2;u<i*8+10;u++)for(let v=j*8-2;v<j*8+10;v++)patch(g,u,v)
 if(cache.size>=48)cache.delete(cache.keys().next().value)
 cache.set(key,tile)
 return tile
}
export function ground(c,p,w,h){
 for(let i=Math.floor((p.x-w/2)/size);i*size<p.x+w/2;i++)
 for(let j=Math.floor((p.y-h/2)/size);j*size<p.y+h/2;j++)
 c.drawImage(chunk(i,j),i*size,j*size,size+.5,size+.5)
}
export function lights(c,p,w,h,t){
 for(let i=Math.floor((p.x-w/2-180)/360);i*360<p.x+w/2+180;i++)
 for(let j=Math.floor((p.y-h/2-180)/310);j*310<p.y+h/2+180;j++){
 const x=i*360+122+noise(i,j)*95,y=j*310+93+noise(j,i)*100
 if(zone(x,y)!==3)continue
 const r=103+Math.sin(t*4+i)*6+Math.sin(t*7+j)*3
 const glow=c.createRadialGradient(x,y,0,x,y,r)
 glow.addColorStop(0,'#ffbf6b9c');glow.addColorStop(.38,'#ff903a45');glow.addColorStop(1,'#ff863100')
 c.fillStyle=glow;c.fillRect(x-r,y-r,2*r,2*r)
 c.fillStyle='#aa795e';c.fillRect(x-3,y+1,6,12)
 c.fillStyle='#ffb253';c.beginPath();c.ellipse(x,y,4,7+Math.sin(t*6+i),0,0,Math.PI*2);c.fill()
 c.fillStyle='#fff4b2';c.fillRect(x-2,y-2,4,5)
 }
}
