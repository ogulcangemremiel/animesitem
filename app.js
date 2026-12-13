const $=s=>document.querySelector(s)
const meURL='/api/me'
const live='https://anime-katalog-og-324.moderncastle8.chatgpt.site/'
const openLive=()=>location.assign(live)
const me={},list=new Set(),progress={}
$('#profile').onclick=$('#join').onclick=openLive
const profile=openLive
let selected
const body=$('#reply textarea')
function comments(x){selected=x;$('#reply').hidden=true;$('#join').textContent='Yorumlar için canlı siteye git'}
let state
try{
 const res=await fetch('./catalog.json')
 if(!res.ok)throw Error()
 state=await res.json()
}catch(e){
 $('main').innerHTML='<p>Katalog yüklenemedi. <button onclick="location.reload()">Tekrar dene</button></p>'
 throw e
}
let data,mine=false,slides,index=0,filtered,count,active,localURL
const ratings=[7.1,7.5,8.3,7.6,8.7,7.9,7.3,8.6,8.4,8.2,8.5,8.7,9.1,8.9,8.2,8.4,8.3,8.8]
const defaults=Object.fromEntries(ratings.map((v,i)=>[['trending/trend','popular/popular','recent/recent'][Math.floor(i/6)]+'-'+(1+i%6)+'.jpg',v]))
function sync(){
 data=state.items.map(x=>({...x,score:x.score??defaults[x.id.slice(4)]??''}))
 $('nav img').src=state.logo
 $('#admin').hidden=!state.owner
 const genre=$('#genre'),before=genre.value
 genre.length=1
 for(const g of new Set(data.map(x=>x.genre)))genre.add(new Option(g,g))
 genre.value=before
 const banners=['hero/hero-1','tv-1','tv-3','tv-5']
 slides=[7,0,5,8].map((n,i)=>{
 const x=data.find(x=>x.id==='img/'+Object.keys(defaults)[n])
 return x&&{x,src:x.image===x.id?'img/'+banners[i]+'.jpg':x.image}
 }).filter(Boolean)
 if(slides.length<2)for(const x of data.slice(0,4))if(!slides.some(s=>s.x===x))slides.push({x,src:x.image})
 $('#slides').replaceChildren();$('#dots').replaceChildren()
 slides.forEach(({x,src},i)=>{
 const img=new Image();img.alt='';img.src=src
 $('#slides').append(img)
 const dot=document.createElement('button')
 dot.ariaLabel=x.title;dot.onclick=()=>slide(i)
 $('#dots').append(dot)
 })
 $('#hero').classList.remove('loading')
 slide(0);render();
}
const score=x=>x.score===''?'Puansız':'★ '+Number(x.score).toFixed(1)
function favorite(button,x){
 button.textContent=list.has(x.id)?'♥ Favorilerde':'♡ Favorilere ekle'
 button.onclick=openLive
}
function slide(i){
 if(!slides.length)return
 index=(i+slides.length)%slides.length
 const {x}=slides[index]
 for(const el of [$('#slides'),$('#dots')])Array.from(el.children).forEach((e,j)=>e.classList.toggle('current',j===index))
 $('#hero h1').textContent=x.title.replace(': Unlimited Blade Works','')
 $('#hero p').textContent=(x.title.includes('Unlimited Blade Works')?'Unlimited Blade Works   ·   ':'')+score(x)+'  ·  '+x.genre
 $('#detail').onclick=()=>show(x)
 $('#play').onclick=()=>play(x)
 favorite($('#add'),x)
}
let paused=false,start
function pause(){ $('#pause').textContent=paused?'▶':'Ⅱ';$('#pause').ariaLabel=paused?'Oynat':'Durdur' }
pause()
$('#pause').onclick=()=>{paused=!paused;pause()}
$('#hero').ontouchstart=e=>start=e.touches[0].clientX
$('#hero').ontouchend=e=>{const d=start-e.changedTouches[0].clientX;if(Math.abs(d)>60)slide(index+Math.sign(d))}
setInterval(()=>{if(!paused&&slides?.length&&!document.hidden&&!$('dialog[open]'))slide(index+1)},5500)
function show(x){
 choices(x)
 body.value='';comments(x);$('#modal').scrollTop=0
 desc.textContent=x.description
 $('#modal img').src=x.image
 $('#modal small').textContent=score(x)+'  ·  '+x.genre
 $('#modal h2').textContent=x.title
 favorite($('#modal .plus'),x)
 $('#watch').onclick=()=>{$('#modal').close();play(x)}
 $('#modal').showModal()
}
$('#modal button').onclick=()=>$('#modal').close()
function play(x){openLive()}
function historyRow(){}
const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(isIntersecting){target.classList.add('visible');reveal.unobserve(target)}
}))
const next=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)&&count<filtered.length)appendPage()},{rootMargin:'160px'})
function appendPage(){
 next.disconnect()
 for(const x of filtered.slice(count,count+10)){
 const card=document.createElement('div')
 card.className='tile'
 card.innerHTML='<div class="poster loading"><img loading="lazy" alt=""><button class="info"></button><div class="overlay"><strong></strong><p></p><button class="red">▶ İzle</button></div></div><button class="title"></button><small></small>'
 const img=card.querySelector('img')
 img.onload=()=>img.parentElement.classList.remove('loading')
 img.src=x.image
 card.querySelector('.info').ariaLabel=x.title+' detayları'
 card.querySelector('.title').textContent=x.title
 card.querySelector('small').textContent=x.genre
 card.querySelector('strong').textContent=score(x)+'  ·  '+x.genre
 card.querySelector('p').textContent=x.description
 card.querySelector('.red').onclick=()=>play(x)
 card.querySelector('.title').onclick=card.querySelector('.info').onclick=()=>show(x)
 $('#grid').append(card);reveal.observe(card);count++
 }
 if(count<filtered.length)next.observe($('#more'))
}
function render(){
 const q=$('#query').value.trim().toLowerCase(),g=$('#genre').value
 $('#hero').hidden=mine||!!q||!!g||!slides.length
 $('#heading').textContent=mine?'Favoriler':q?'Arama sonuçları':'Anime kataloğu'
 historyRow()
 filtered=data.filter(x=>(!mine||list.has(x.id))&&(!g||g===x.genre)&&x.title.toLowerCase().includes(q))
 reveal.disconnect();$('#grid').replaceChildren();count=0;appendPage()
 if(!count)$('#grid').innerHTML='<p id="empty">'+(mine&&!list.size?'Henüz favori eklemedin.':'Eşleşen anime bulunamadı.')+'</p>'
}
for(const id of ['home','saved'])$('#'+id).onclick=()=>{
 if(id==='saved'&&!me.name)return profile()
 mine=id==='saved'
 $('#home').classList.toggle('on',!mine)
 $('#saved').classList.toggle('on',mine)
 $('#query').value=$('#genre').value=''
 render()
}
$('nav form').onsubmit=e=>e.preventDefault()
$('#query').oninput=$('#genre').onchange=render
const desc=document.createElement('p')
$('#modal h2').after(desc)
function choices(x){$('#prefMsg').textContent='İzleme ve üyelik işlemleri canlı sitede açılır.'}
for(const id of ['calendar','alerts','follow'])$('#'+id).onclick=openLive
for(const id of ['rating','status'])$('#'+id).onchange=openLive
sync()
