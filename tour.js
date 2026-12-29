(()=>{
const phoneLayout = matchMedia('(max-width:760px), (max-height:500px) and (pointer:coarse)')
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
const tour = document.createElement('div')
tour.id = 'tour'
document.body.append(tour)
const root = tour.attachShadow({mode:'open'})
const call = 'tel:'+school.phone.replaceAll(' ','')
const chapters = [
  ['start','Our school','learning','Ramna, Muzaffarpur','Kids Play','Centre.','A nursery school in the heart of Ramna, welcoming families since 2006.'],
  ['play','Learning through play','play','Play at home','Little','discoveries.',''],
  ['moments','School photos','friends','School moments','Growing','together.',''],
  ['admissions','Admissions & fees','welcome','Admissions & fees','A little','planning.','Call with your child’s age and preferred start date. Ask about available places, fees, documents and the daily routine.'],
  ['visit','Plan a visit','entrance','Visit our school','Come say','hello.',school.address]
]
const ideas = [2,3,4,5,7,8].map(i=>school.scenes[i])
function actions(id){
  switch(id){
    case 'start':return '<a class="explore" href="#play">Explore our school <b>↓</b></a>'
    case 'play':return `<div class="reel" aria-label="Learning activities">
      ${ideas.map(([label,title,accent,body],i)=>`<button class="reel-card" type="button" aria-label="${title} ${accent}" data-index="${i}"><img src="${['play','learning','friends','welcome','entrance','play'][i]}.jpg" alt="" loading="lazy"><span class="reel-card-copy"><small>${label}</small><strong>${title} ${accent}</strong></span></button>`).join('')}
    </div><div class="reel-bottom"><p id="idea" aria-live="polite"></p><div class="reel-controls"><button aria-label="Previous activity">←</button><span>1 / ${ideas.length}</span><button aria-label="Next activity">→</button></div></div>`
    case 'moments':return '<div class="uploaded-gallery" aria-label="Recent school photos"></div><a class="pill" href="gallery.html">See all school photos ↗</a>'
    case 'admissions':return '<a class="pill" href="'+call+'">Call about admissions ↗</a>'
    case 'visit':return '<a class="pill" href="'+call+'">Call '+school.phone+' ↗</a><div class="links"><a href="'+school.maps+'">Directions ↗</a><a href="'+school.social+'">Instagram ↗</a></div>'
  }
}
root.innerHTML = `
<link rel="stylesheet" href="tour.css">
<header><a href="#start"><img width="66" height="56" src="logo.png" alt="Kids Play Centre"></a>
<a class="visit" href="#visit">Plan a visit ↗</a><button class="theme-toggle" type="button" role="switch" aria-checked="false" aria-label="Use dark theme"><span><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.6"/><path d="M12 1.8v2M12 20.2v2M1.8 12h2M20.2 12h2M4.8 4.8l1.4 1.4m11.6 11.6 1.4 1.4m0-14.4-1.4 1.4M6.2 17.8l-1.4 1.4"/></svg><svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19.7 15.2A8.4 8.4 0 0 1 8.8 4.3 8.7 8.7 0 1 0 19.7 15.2Z"/></svg></span></button></header>

<div class="opening" role="button" tabindex="0" aria-label="Enter Kids Play Centre with sound"><div class="opening-mark"><img src="logo.png" alt=""></div><span aria-hidden="true"></span></div>
<main>${chapters.map(([id,name,image,label,title,accent,body],i)=>`
<section id="${id}" aria-label="${name}">
  <div class="frame"><img src="${image}.jpg" alt="" fetchpriority="${i?'auto':'high'}"></div>
  <div class="copy">
    <small>${label}</small>
    <h${i?2:1}><span>${title}</span> <em>${accent}</em></h${i?2:1}>
    ${body?'<p>'+body+'</p>':''}
    ${actions(id)}
  </div>
</section>`).join('')}</main>
<aside class="install-card" hidden><span>Keep Kids Play Centre close by</span><button type="button">Install app</button><button class="install-dismiss" type="button" aria-label="Dismiss install prompt">×</button></aside>
<div class="rail">${chapters.map(([id,name])=>`<a aria-label="${name}" href="#${id}"></a>`).join('')}</div>`
const openingTitle=root.querySelector('#start h1 span')
openingTitle.setAttribute('aria-label',openingTitle.textContent)
openingTitle.innerHTML=[...openingTitle.textContent].map((letter,i)=>`<span class="typed-letter" style="--letter:${i}" aria-hidden="true">${letter===' '?'&nbsp;':letter}</span>`).join('')
const playfulTitle=root.querySelector('#play h2 em')
playfulTitle.setAttribute('aria-label',playfulTitle.textContent)
playfulTitle.innerHTML=[...playfulTitle.textContent].map((letter,i)=>`<span class="bounce-letter" style="--letter:${i}" aria-hidden="true">${letter===' '?'&nbsp;':letter}</span>`).join('')
const themeToggle=root.querySelector('.theme-toggle')
let savedTheme='light'
try{savedTheme=localStorage.getItem('kids-play-theme')||'light'}catch{}
function setTheme(theme){
  const dark=theme==='dark'
  root.host.dataset.theme=theme
  document.documentElement.style.backgroundColor=dark?'#101114':'#102e27'
  document.body.style.backgroundColor=dark?'#101114':'#102e27'
  const browserTheme=document.querySelector('meta[name=theme-color]')
  if(browserTheme)browserTheme.content=dark?'#101114':'#102e27'
  themeToggle.setAttribute('aria-checked',String(dark))
  themeToggle.setAttribute('aria-label',dark?'Use light theme':'Use dark theme')
  try{localStorage.setItem('kids-play-theme',theme)}catch{}
}
setTheme(savedTheme)
themeToggle.onclick=()=>setTheme(root.host.dataset.theme==='dark'?'light':'dark')
let installPrompt=null
const installCard=root.querySelector('.install-card')
const installButton=installCard.querySelector('button:not(.install-dismiss)')
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault()
  installPrompt=event
  installCard.hidden=false
})
installButton.onclick=async()=>{
  if(!installPrompt)return
  installPrompt.prompt()
  await installPrompt.userChoice
  installPrompt=null
  installCard.hidden=true
}
installCard.querySelector('.install-dismiss').onclick=()=>{installCard.hidden=true}
window.addEventListener('appinstalled',()=>{installCard.hidden=true;installPrompt=null})
const main = root.querySelector('main')
const sections = [...main.querySelectorAll('section')]
const dots = [...root.querySelectorAll('.rail a')]
const opening = root.querySelector('.opening')
opening.addEventListener('animationend',event=>{if(event.target===opening && event.animationName==='openingOut')opening.remove()})
let playedOpeningSound=false
let soundEnabled=false
try{soundEnabled=localStorage.getItem('kids-play-opening-sound')==='enabled'}catch{}
async function playOpeningSound(fromGesture=false){
  if(playedOpeningSound || !soundEnabled || !phoneLayout.matches)return
  const AudioContextClass=window.AudioContext || window.webkitAudioContext
  if(!AudioContextClass)return
  const context=new AudioContextClass()
  if(context.state==='suspended'){
    if(!fromGesture){
      context.close()
      return
    }
    await context.resume()
  }
  if(context.state!=='running')return
  playedOpeningSound=true
  if(fromGesture){
    soundEnabled=true
    try{localStorage.setItem('kids-play-opening-sound','enabled')}catch{}
  }
  if(opening.isConnected)opening.classList.add('playing')
  const now=context.currentTime
  const notes=[{pitch:392,at:0},{pitch:523.25,at:.13},{pitch:783.99,at:.3}]
  for(const note of notes){
    const oscillator=context.createOscillator()
    const gain=context.createGain()
    oscillator.type='sine'
    oscillator.frequency.setValueAtTime(note.pitch,now+note.at)
    gain.gain.setValueAtTime(0,now+note.at)
    gain.gain.linearRampToValueAtTime(.065,now+note.at+.025)
    gain.gain.exponentialRampToValueAtTime(.0001,now+note.at+.9)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(now+note.at)
    oscillator.stop(now+note.at+.92)
  }
  setTimeout(()=>context.close(),1500)
}
setTimeout(()=>{if(opening.isConnected){opening.classList.add('playing');setTimeout(()=>opening.remove(),650)}playOpeningSound(false)},1950)
setTimeout(()=>playOpeningSound(false),150)
root.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]')
  if(!link)return
  event.preventDefault()
  const target=root.querySelector(link.hash)
  target.tabIndex=-1
  target.focus({preventScroll:true})
  main.scrollTo({top:target.offsetTop,behavior:motion.matches?'smooth':'instant'})
})
let ideaIndex=0
const reel=root.querySelector('.reel')
const originals=[...reel.querySelectorAll('.reel-card')]
const idea=root.querySelector('#idea')
for(const card of originals){
  const clone=card.cloneNode(true)
  clone.setAttribute('aria-hidden','true')
  clone.tabIndex=-1
  reel.append(clone)
}
for(let i=originals.length-1;i>=0;i--){
  const clone=originals[i].cloneNode(true)
  clone.setAttribute('aria-hidden','true')
  clone.tabIndex=-1
  reel.prepend(clone)
}
const reelCards=[...reel.querySelectorAll('.reel-card')]
let selectedCard=originals[0]
let pauseUntil=0
let settling
function centerCard(card,smooth=false){
  const left=card.getBoundingClientRect().left-reel.getBoundingClientRect().left+reel.scrollLeft-(reel.clientWidth-card.clientWidth)/2
  reel.scrollTo({left,behavior:smooth&&motion.matches?'smooth':'instant'})
}
function selectIdea(index,scroll=true,card=originals[((index%ideas.length)+ideas.length)%ideas.length]){
  ideaIndex=((index%ideas.length)+ideas.length)%ideas.length
  selectedCard=card
  reelCards.forEach(item=>item.classList.toggle('selected',item===card))
  idea.textContent=ideas[ideaIndex][3]
  const backdrop=root.querySelector('#play .frame img')
  const image=card.querySelector('img').getAttribute('src')
  if(backdrop.getAttribute('src')!==image){
    backdrop.src=image
    if(motion.matches)backdrop.animate([{opacity:.35},{opacity:1}],{duration:420,easing:'ease-out'})
  }
  root.querySelector('.reel-controls span').textContent=(ideaIndex+1)+' / '+ideas.length
  if(scroll)centerCard(card,true)
}
selectIdea(0,false)
async function loadUploadedPhotos(){
  try{
    const response=await fetch('/api/photos',{cache:'no-store'})
    if(!response.ok)return
    const uploaded=await response.json()
    let uploadedIndex=0
    for(const photo of uploaded){
      if(!photo || typeof photo.src!=='string' || !(photo.src.startsWith('/uploads/') || /^https:\/\/res\.cloudinary\.com\//.test(photo.src)))continue
      const photoName=String(photo.name||'School photo')
      const card=document.createElement('button')
      card.className='reel-card';card.type='button';card.dataset.index=String(ideas.length+uploadedIndex);card.setAttribute('aria-label',photoName)
      const cardImage=document.createElement('img');cardImage.src=photo.src;cardImage.alt='';cardImage.loading='lazy'
      const cardCopy=document.createElement('span');cardCopy.className='reel-card-copy'
      const label=document.createElement('small');label.textContent='School photo'
      const title=document.createElement('strong');title.textContent=photoName
      cardCopy.append(label,title);card.append(cardImage,cardCopy)
      const insertionIndex=reelCards.length-ideas.length+uploadedIndex
      reel.insertBefore(card,reel.children[insertionIndex]||null)
      reelCards.splice(insertionIndex,0,card)
      card.onclick=()=>{pauseUntil=Date.now()+8000;selectIdea(Number(card.dataset.index),true,card)}
      uploadedIndex++
    }
  }catch{}
}
loadUploadedPhotos()
async function loadMomentsPreview(){
  const gallery=root.querySelector('.uploaded-gallery')
  try{
    const response=await fetch('/api/photos',{cache:'no-store'})
    if(!response.ok)return
    const photos=await response.json()
    for(const photo of photos.slice(0,5)){
      if(!photo||typeof photo.src!=='string')continue
      const link=document.createElement('a');link.href='gallery.html';link.className='moment-card'
      const image=document.createElement('img');image.src=photo.src;image.alt=photo.name||'School moment';image.loading='lazy'
      const caption=document.createElement('span');caption.textContent=photo.name||'School moment'
      link.append(image,caption);gallery.append(link)
    }
  }catch{}
}
loadMomentsPreview()

requestAnimationFrame(()=>centerCard(originals[0]))
reelCards.forEach(card=>card.onclick=()=>{
  pauseUntil=Date.now()+8000
  selectIdea(Number(card.dataset.index),true,card)
})
root.querySelectorAll('.reel-controls button').forEach((button,i)=>button.onclick=()=>{
  pauseUntil=Date.now()+8000
  selectIdea(ideaIndex+(i?1:-1),true,reelCards[reelCards.indexOf(selectedCard)+(i?1:-1)])
})
reel.addEventListener('pointerdown',()=>{pauseUntil=Date.now()+8000})
reel.addEventListener('scroll',()=>{
  clearTimeout(settling)
  settling=setTimeout(()=>{
    const middle=reel.getBoundingClientRect().left+reel.clientWidth/2
    const nearest=reelCards.reduce((best,card)=>Math.abs(card.getBoundingClientRect().left+card.clientWidth/2-middle)<Math.abs(best.getBoundingClientRect().left+best.clientWidth/2-middle)?card:best)
    selectIdea(Number(nearest.dataset.index),false,nearest)
    if(nearest!==originals[Number(nearest.dataset.index)]){
      const center=originals[Number(nearest.dataset.index)]
      centerCard(center)
      selectIdea(Number(center.dataset.index),false,center)
    }
  },180)
},{passive:true})
setInterval(()=>{
  if(!phoneLayout.matches || !motion.matches || document.hidden || Date.now()<pauseUntil || !sections[1].classList.contains('active'))return
  const next=reelCards[reelCards.indexOf(selectedCard)+1]
  if(next)selectIdea(ideaIndex+1,true,next)
},4200)
function paintTour(){
  if(!phoneLayout.matches)return
  const height=main.clientHeight
  if(!height)return
  const position=main.scrollTop
  sections.forEach((section,i)=>{
    const distance=position-section.offsetTop
    const visible=distance>-.48*height && distance<section.offsetHeight-.48*height
    section.classList.toggle('active',visible)
    dots[i].setAttribute('aria-current',String(visible))
    if(distance>=-height && distance<section.offsetHeight){
      const progress=distance/height
      section.style.setProperty('--pan',progress*12+'%')
      section.style.setProperty('--zoom',1.04+Math.abs(progress)*.21)
    }
  })
}
main.addEventListener('scroll',paintTour,{passive:true})
new ResizeObserver(paintTour).observe(main)
function chooseLayout(){
  tour.hidden=!phoneLayout.matches
  document.documentElement.classList.toggle('tour-mode',phoneLayout.matches)
  document.documentElement.classList.remove('mobile-starting')
  if(!phoneLayout.matches && !document.querySelector('script[src="app.js"]')){
    const script=document.createElement('script')
    script.src='app.js'
    document.body.append(script)
  }
  paintTour()
}
phoneLayout.onchange=chooseLayout
chooseLayout()
if('serviceWorker' in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')
})()
