const $ = selector => document.querySelector(selector)
const scenes = school.scenes
document.title = $('#name').textContent = school.name
$('#welcome span').textContent=school.name
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const canvas = $('.stage > canvas:last-of-type'), ctx = canvas.getContext('2d')
const headingColours = school.headingColours
const pages = scenes.map(([label,title,accent,body],i)=>{
  const page = document.createElement('article')
  page.innerHTML = '<small></small><h2></h2><p></p>'
  page.firstChild.textContent = i ? label : school.location+'  ·  '+label
  const heading = document.createElement(i?'h2':'h1')
  const emphasis = document.createElement('em')
  emphasis.textContent = accent
  const letters = document.createElement('span')
  letters.className = 'letters'
  letters.setAttribute('aria-hidden','true')
  heading.setAttribute('aria-label',title+' '+accent)
  for(const [order,letter] of Array.from(accent).entries()){
    const glyph = document.createElement('span')
    glyph.textContent = letter
    glyph.style.setProperty('--order',order)
    letters.append(glyph)
  }
  if([0,9,13].includes(i)){
    page.classList.add('depth-scene')
    emphasis.append(letters)
  }
  heading.dataset.effect = ['bounce','turn','wave'][i%3]
  if(i===0){
    const tiles=document.createElement('span')
    tiles.className='tiles'
    tiles.setAttribute('aria-hidden','true')
    heading.setAttribute('aria-label',title+' '+accent)
    for(const letter of title){
      const tile=document.createElement('span')
      tile.className='patch'
      tile.textContent=letter
      tiles.append(tile)
    }
    heading.append(tiles)
  }else{
    heading.append(title)
  }
  heading.append(document.createElement('br'),emphasis)
  heading.style.setProperty('--heading',headingColours[i%headingColours.length])
  page.children[1].replaceWith(heading)
  page.lastChild.textContent = body
  if(i<scenes.length-1){
    const paragraph=page.lastChild
    paragraph.replaceChildren()
    for(const [index,word] of body.split(' ').entries()){
      const token=document.createElement('span')
      token.textContent=word
      token.style.setProperty('--word',index)
      paragraph.append(token,' ')
    }
  }
  if(i===scenes.length-1){
    page.lastChild.textContent=school.address+'\n'+body
  }
  if(i===9 || i>=11){
    const link=document.createElement('a')
    link.className='action'
    link.href=i===9?school.gallery:'tel:'+school.phone.replace(/ /g,'')
    link.textContent=i===9?'View school photos ↗':school.phone
    if(i===scenes.length-1){
      const maps=document.createElement('a')
      maps.href=school.maps
      maps.target='_blank'
      maps.rel='noopener'
      const contact=page.lastChild
      contact.textContent=school.address
      const social=document.createElement('a')
      social.href=school.social
      social.target='_blank'
      social.rel='noopener'
      const row=document.createElement('div')
      row.className='contacts'
      function icon(button,label,paths){
        button.title=label
        button.setAttribute('aria-label',label)
        button.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true">'+paths+'</svg>'
      }
      icon(maps,'Open Google Maps','<path fill="#34a853" d="M16 31C14 24 5 18 5 12A11 11 0 1 1 27 12C27 19 19 24 16 31"/> <path fill="#4285f4" d="M5 12A11 11 0 0 1 19 1.4L5.8 16Z"/><path fill="#ea4335" d="M9 3.5Q17 -2 24 4L16 12Z"/><path fill="#fbbc04" d="M24 4L27 9L11 24L7 18Z"/><circle cx="16" cy="12" r="4.5" fill="white"/>')
      icon(social,'Instagram','<defs><linearGradient id="insta" x2="25%" y2="100%"><stop stop-color="#7822bf"/><stop offset=".6" stop-color="#e92d68"/><stop offset="1" stop-color="#ffae32"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#insta)"/><g stroke="white" stroke-width="2" fill="none"><rect x="6" y="6" width="20" height="20" rx="6"/><circle cx="16" cy="16" r="5"/></g><circle cx="22" cy="10" r="1.5" fill="white"/>')
      icon(link,'Call '+school.phone,'<path fill="#087847" d="M4 3L10 2L14 10L10 14Q13 20 19 22L23 18L30 22L29 28Q26 32 18 28Q4 21 2 8Z"/><path fill="none" stroke="#087847" stroke-width="2.4" stroke-linecap="round" d="M19 4Q27 5 28 13 M19 9Q22 9 23 13"/>')
      link.className='dial'
      link.append(school.phone)
      row.append(maps,social,link)
      page.append(row)
      if(school.email){
        const email=document.createElement('a')
        email.href='mailto:'+school.email
        email.textContent=school.email
        row.append(document.createElement('br'),email)
      }
    }
    if(i!==scenes.length-1) page.append(link)
  }
  const copy=document.createElement('div')
  copy.className='chapter-copy'
  copy.append(...page.childNodes)
  page.append(copy)
  $('#slides').append(page)
  return page
})
const phoneView=matchMedia('(max-width:760px), (max-height:500px) and (max-width:940px) and (pointer:coarse)')
const compact=matchMedia('(max-width:1050px),(max-height:600px)')
const menu=$('#menu')
function toggleMenu(open){
  $('aside').classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
  menu.textContent=open?'×':'☰'
}
menu.onclick=()=>toggleMenu(!$('aside').classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)})
let width,height,span,current=0,stops=[]
let lastPhoneScroll=null
function resize(){
  lastPhoneScroll=null
  stops=pages.map(page=>page.offsetTop)
  width=innerWidth
  height=canvas.clientHeight
  const ratio=Math.min(devicePixelRatio,phoneView.matches?1.5:2)
  canvas.width=width*ratio
  canvas.height=height*ratio
  ctx.scale(ratio,ratio)
  span=$('main').offsetHeight-height
}
resize()
addEventListener('resize',resize)
new ResizeObserver(resize).observe($('#slides'))
function go(i){
  toggleMenu(false)
  if(compact.matches){
    pages[i].scrollIntoView({behavior:reduced?'instant':'smooth'})
    return
  }
  window.scrollTo({top:span*i/(pages.length-1),behavior:reduced?'instant':'smooth'})
}
const buttons=pages.map((page,i)=>{
  const button=document.createElement('button')
  button.setAttribute('aria-label',scenes[i][0])
  button.style.setProperty("--n",i)
  button.textContent=scenes[i][0]
  button.onclick=()=>go(i)
  $('aside').append(button)
  return button
})
function connectChapter(link,index){
  link.href='#chapter-'+index
  link.onclick=e=>{e.preventDefault();go(index)}
}
connectChapter($('.brand'),0)
for(const [label,index] of school.navigation){
  const link=document.createElement('a')
  link.textContent=label
  connectChapter(link,index)
  $('nav').append(link)
}
$('#visitLabel').textContent=school.visitLabel
connectChapter($('header .action'),scenes.length-1)
$('#next').onclick=()=>go((current+1)%pages.length)
const random=Math.random, tau=2*Math.PI
let stars,particles
// Draw each chapter as a field of points in local coordinates.
const artOrder = school.artOrder
// Sample a shape only once it enters the scroll transition.
const drawings=[]
function drawingFor(chapter,count){
  if(!drawings[chapter] || drawings[chapter].length<count){
    drawings[chapter]=illustration(artOrder[chapter],count)
  }
  return drawings[chapter]
}
const colours=['#cb800b','#e9a31c','#ffc438','#ffda65','#ffe895','#fffad8']
const stage=$('.stage')
const backdropColours=pages.map((_,i)=>{
  const colour=i===0?'#573b87':headingColours[i%headingColours.length]
  return colour.slice(1).match(/../g).map(hex=>parseInt(hex,16)*.53)
})
const photos=school.photos.map((src,i)=>{
  const photo=new Image()
  photo.className='campus-photo'
  photo.alt=''
  photo.referrerPolicy='no-referrer'
  photo.onload=()=>{
    stage.insertBefore(photo,canvas)
    lastPhoneScroll=null
  }
  photo.onerror=()=>{
    photo.onerror=null
    photo.src=school.photos[i%2]
  }
  photo.decoding='async'
  if(i===0){
    photo.fetchPriority='high'
    photo.src=src
  }
  return photo
})
const storyButton=document.createElement('button')
storyButton.setAttribute('aria-label','Make the butterfly fly in a loop')
storyButton.style.cssText='position:fixed;z-index:3;width:56px;height:56px;translate:-50% -50%;border-radius:50%;display:none'
stage.append(storyButton)
let loopStart=-Infinity
storyButton.onclick=()=>{loopStart=performance.now()}
const clampUnit=value=>Math.min(1,Math.max(0,value))
function drawStory(ms,progress,cx,cy,scale){
  const visibility=clampUnit(Math.min((progress+.16)/.16,(1.16-progress)/.16))
  const growth=clampUnit((progress-.17)/.78)
  const fold=.37+.22*growth
  const turn=Math.PI*clampUnit(progress*1.8)
  ctx.save()
  ctx.translate(cx,cy)
  ctx.scale(scale,scale)
  ctx.globalAlpha=visibility
  ctx.lineWidth=.012
  ctx.strokeStyle='#ffce58'
  function leaf(side,colour,lift){
    ctx.save()
    ctx.translate(0,fold)
    ctx.transform(side, -lift,0,1,0,0)
    ctx.beginPath()
    ctx.moveTo(0,0)
    ctx.quadraticCurveTo(.34,-.2,.87,-.09)
    ctx.lineTo(.87,-.65)
    ctx.quadraticCurveTo(.39,-.78,0,-.57)
    ctx.closePath()
    ctx.fillStyle=colour
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle='#aa6626'
    ctx.lineWidth=.009
    for(let row=0;row<4;row++){
      const y=-.47+row*.096
      ctx.beginPath()
      ctx.moveTo(.11,y)
      ctx.quadraticCurveTo(.39,y-.13,.75,y-.07)
      ctx.stroke()
    }
    ctx.restore()
  }
  leaf(-1,'#ffdfa1',0)
  leaf(1,'#fff0c4',0)
  if(turn>0 && turn<Math.PI)leaf(Math.cos(turn),'#fff9dc',.43*Math.sin(turn))
  ctx.restore()
  const travel=clampUnit(progress*1.25)
  const loop=clampUnit((ms-loopStart)/1050)*tau
  const bx=cx+scale*(.76-1.31*travel+.35*Math.sin(loop))
  const by=Math.max(88,cy+scale*(fold-.65-.34*Math.sin(travel*Math.PI)-.13*travel-.13*(1-Math.cos(loop))))
  storyButton.style.display=visibility>.5?'block':'none'
  storyButton.style.top=Math.max(88,by)+'px'
  storyButton.style.left=bx+'px'

  ctx.save()
  ctx.globalAlpha=visibility
  ctx.translate(bx,by)
  ctx.rotate(-.32+.25*Math.sin(ms*.006))
  const wing=scale*(.115+.044*Math.cos(ms*.012))
  ctx.fillStyle='#ffdc58'
  ctx.strokeStyle='#a7540e'
  ctx.lineWidth=1.2
  for(const side of [-1,1]){
    for(const lobe of [-1,1]){
      ctx.beginPath()
      ctx.ellipse(side*wing*.58,lobe*wing*.42,wing*(lobe<0?.68:.5),wing*.41,side*lobe*.69,0,tau)
      ctx.fill()
      ctx.stroke()
    }
  }
  ctx.fillStyle='#522340'
  ctx.fillRect(-1.6,-wing*.69,3.2,wing*1.48)
  ctx.restore()
}

const chapterCopies=pages.map(page=>page.querySelector('.chapter-copy'))
if(!reduced && !CSS.supports('animation-timeline:view()') && 'IntersectionObserver' in window){
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting){
        entry.target.classList.remove('waiting')
        reveal.unobserve(entry.target)
      }
    }
  },{threshold:.35})
  for(const page of pages.slice(1)){
    page.classList.add('waiting')
    reveal.observe(page)
  }
}
// Each effect follows scroll distance, so reversing a swipe retraces it.
const phoneChapters=[
  'focus','glide','page','page','float','glide','focus',
  'paint','float','photo','glide','stack','stack','stack'
]
chapterCopies.forEach((copy,i)=>{copy.dataset.motion=phoneChapters[i]??'focus'})
const ease=value=>{
  const t=clampUnit(value)
  return t*t*(3-2*t)
}
const phoneHeader=$('header')
const contactRow=$('.contacts')
function updatePhoneDepth(position){
  phoneHeader.style.setProperty('--progress',(position+1)/pages.length)
  chapterCopies.forEach((copy,i)=>{
    if(Math.abs(i-position)>1.01)return
    // Delay the exit until the bottom of a tall card has been readable.
    const start=stops[i]
    const end=stops[i+1]??span+height
    const remaining=(start-scrollY)/height
    const passed=(scrollY-end+height)/height
    const entry=ease((remaining-.04)/.45)
    const exit=ease((passed-.18)/.53)
    const amount=entry+exit
    const side=i%2===0?1:-1
    let scale=1-.13*amount
    let blur=5*amount
    let opacity=1-.84*amount
    let transform=''
    switch(copy.dataset.motion){
      case 'glide':
        transform='translateX('+side*(entry-exit)*26+'%) rotate('+side*amount*5+'deg)'
        blur=1.5*amount
        break
      case 'page':
        transform='perspective(950px) rotateY('+(entry-exit)*42+'deg)'
        scale=1-.06*amount
        blur=0
        break
      case 'float':
        transform='translateY('+entry*10+'%) rotate('+side*(entry-exit)*8+'deg)'
        scale=1-.2*amount
        blur=2*exit
        break
      case 'paint':
        transform='translateY('+entry*16+'%)'
        scale=1-.09*amount
        blur=2*exit
        copy.style.setProperty('--wash',(1-entry)*145+'%')
        break
      case 'photo':
        transform='perspective(900px) rotateX('+entry*24+'deg) rotate('+exit*4+'deg)'
        scale=1-.21*amount
        blur=3*exit
        break
      case 'stack': {
        // Hold the previous card behind the incoming one, then release it.
        const depth=ease((passed-.08)/.78)
        const lift=clampUnit(passed-.08)*height*.87
        transform='translateY('+lift+'px)'
        scale=1-.09*depth-.04*entry
        blur=2*depth
        opacity=1-.35*entry-ease((passed-.76)/.24)
        break
      }
    }
    copy.style.setProperty('--panel-motion',transform+' scale('+scale+')')
    copy.style.setProperty('--panel-filter',blur?'blur('+blur+'px)':'none')
    copy.style.setProperty('--panel-opacity',opacity)
    copy.style.setProperty('--glint',(115-145*entry)+'%')
    if(i===pages.length-1 && contactRow)contactRow.style.setProperty('--enter',1-entry)
  })
}

// Reveal the next photo over a full-strength base so the image never flashes
// to the background between two loaded frames.
const foregrounds=new Map()
function updatePhonePhotos(index,blend,position){
  const first=index%photos.length
  const second=(index+1)%photos.length
  const effect=phoneChapters[index+1]
  const origin=index%2===0?'17% 35%':'83% 35%'
  const sweep=['paint','photo','float'].includes(effect)
  const ready=photos[first].naturalWidth && photos[second].naturalWidth
  photos.forEach((photo,i)=>{
    const incoming=i===second
    const active=i===first || incoming
    const depth=clampUnit(position-index)-(incoming?1:0)
    photo.style.setProperty('--layer',incoming?2:0)
    photo.style.setProperty('--wipe',incoming && sweep && ready
      ?'circle('+blend*125+'% at '+origin+')':'none')
    if(!active){
      photo.style.opacity=0
      foregrounds.get(i)?.remove()
      return
    }
    const chapter=incoming?index+1:index
    const framing=['50%','27%','73%'][Math.floor(chapter/photos.length)%3]
    photo.style.setProperty('--framing',framing)
    photo.style.setProperty('--drift',(-5*depth)+'%')
    photo.style.setProperty('--zoom',1.16+.12*depth)
    photo.style.opacity=incoming && ready && !sweep?blend:1
    if(!pages[chapter].classList.contains('depth-scene') || !photo.naturalWidth){
      foregrounds.get(i)?.remove()
      return
    }
    let front=foregrounds.get(i)
    if(!front){
      front=photo.cloneNode()
      front.classList.add('near-plane')
      foregrounds.set(i,front)
    }
    if(!front.isConnected)photo.after(front)
    front.style.cssText=photo.style.cssText
    front.style.setProperty('--drift',(-9*depth)+'%')
    front.style.setProperty('--zoom',1.23+.19*depth)
    front.style.setProperty('--layer',incoming?3:1)
    photo.style.setProperty('--layer',incoming?2:0)
  })
}

let previousTint
let lastChapter=-1, arrival=0
function draw(ms){
  requestAnimationFrame(draw)
  const time=reduced?0:ms*.0006
  let position=Math.min(pages.length-1,Math.max(0,scrollY/span*(pages.length-1)))
  const phone=phoneView.matches
  if(compact.matches){
    const next=stops.findIndex(top=>top>scrollY)
    position=scrollY<=0?0:next<1?pages.length-1:next-1+(scrollY-stops[next-1])/(stops[next]-stops[next-1])
  }
  position=Math.max(0,Math.min(pages.length-1,position))
  const index=Math.min(pages.length-2,Math.floor(position))
  const fraction=Math.min(1,Math.max(0,(position-index-.18)/.64))
  const blend=reduced?Math.round(fraction):fraction*fraction*(3-2*fraction)
  const movingBook=phone && !reduced && position>1.65 && position<3.35
  if(phone && !movingBook && lastPhoneScroll===scrollY)return
  lastPhoneScroll=phone?scrollY:null
  current=Math.round(position)
  if(lastChapter!==current){
    lastChapter=current
    arrival=ms
  }
  const elapsed=(ms-arrival)/1000
  const beat=reduced?0:Math.exp(-elapsed*3.7)*Math.sin(elapsed*14)+.12*Math.sin(time*3)
  const tint=backdropColours[index].map((channel,k)=>
    Math.round(channel+(backdropColours[index+1][k]-channel)*blend)
  ).join(' ')
  if(tint!==previousTint){
    stage.style.setProperty('--ink',tint)
    previousTint=tint
  }
  stage.style.setProperty('--side',current%2?'270deg':'90deg')
  const travelling=phone&&!reduced
  if(travelling)updatePhoneDepth(position)
  const motion=index+blend
  photos.forEach((photo,i)=>{
    const distance=Math.abs(motion-i)%photos.length
    const gap=Math.min(distance,photos.length-distance)
    if(gap<=1 && !photo.hasAttribute('src') && (position>0 || phone)){
      photo.src=school.photos[i]
    }
    if(!travelling)photo.style.opacity=Math.max(0,1-gap)
  })
  if(travelling && photos.length)updatePhonePhotos(index,blend,position)
  const direction=Math.cos(Math.PI*(index+blend))
  const mobile=compact.matches
  pages.forEach((page,i)=>{
    buttons[i].classList.toggle('active',i===current)
    const distance=i-index-blend
    page.style.opacity=Math.max(0,Math.min(1,(.82-Math.abs(distance))*3))
    page.inert=!mobile && i!==current
    page.style.pointerEvents=mobile||i===current?"auto":"none"
    const offset=(i%2?1:-1)*Math.abs(distance)*width*.19
    page.style.translate=offset+'px '+distance*height*(mobile?.43:.76)+'px'
    page.style.scale=1+Math.max(0,beat)*.05-Math.abs(distance)*.12
  })
  $('#counter').textContent=String(current+1).padStart(2,'0')+' / '+pages.length
  $('#next').textContent=current===pages.length-1?school.backLabel:school.scrollLabel
  ctx.clearRect(0,0,width,height)
  let cx=width*(mobile&&height<=500&&width>height?.25:.5+direction*(mobile?.085:.228)),cy=height*(mobile?(height<=500&&width>height?.5:.29):.49)
  let scale=Math.min(width*(mobile?.43:.265),height*(mobile?.22:.45))*(1+.16*beat)
  const portrait=phone && !(height<=500 && width>height)
  const flight=travelling?4*blend*(1-blend):0
  if(portrait){
    cx=width*(.5+.14*direction)
    cy=height*.29+flight*height*.055
    scale=Math.min(width*.36,height*.185)*(1+.11*beat)
  }
  stage.style.backgroundPosition='center,center '+position*100/(pages.length-1)+'%'
  const showStory=travelling && motion>1.84 && motion<3.16
  if(showStory)drawStory(ms,motion-2,cx,cy,scale)
  else storyButton.style.display='none'
  if(phone)return
  stage.style.setProperty('--art',cx/width*100+'%')
  stage.style.setProperty('--art-y',cy/height*100+'%')
  if(!particles){
    stars=Array.from({length:180},()=>[random(),random(),random()])
    particles=Array.from({length:6500},()=>({
      phase:random()*tau,brightness:random(),drift:random()
    }))
  }
  const pointCount=particles.length
  const starCount=stars.length
  ctx.fillStyle='#ad6500'
  for(let starIndex=0;starIndex<starCount;starIndex++){
    const [x,y,s]=stars[starIndex]
    ctx.globalAlpha=s*.52
    ctx.fillRect(x*width,(y*height+time*s*5)%height,s*1.7,s*1.7)
  }
  ctx.globalCompositeOperation='source-over'
  const swirl=blend*(1-blend)*4
  const count=pointCount
  const origin=blend<1?drawingFor(index,count):null
  const destination=blend>0?drawingFor(index+1,count):null
  for(let pointIndex=0;pointIndex<count;pointIndex++){
    const {phase,brightness,drift}=particles[pointIndex]
    const from=origin && animatePoint(artOrder[index],origin[pointIndex],time,pointIndex)
    const to=destination && animatePoint(artOrder[index+1],destination[pointIndex],time,pointIndex)
    const [a,b]=from || to
    const [c,d]=to || from
    const angle=phase+time+blend*3
    let x=a+(c-a)*blend+(.018+.55*swirl)*Math.cos(angle)*drift
    let y=b+(d-b)*blend+(.018+.55*swirl)*Math.sin(angle)*drift

    y+=.022*Math.sin(time*2+x*4)
    const px=cx+x*scale
    const py=cy+y*scale-Math.sin(blend*tau)*height*.19*drift
    const size=(.95+brightness**4*2.1)*Math.min(1,scale/210)
    ctx.fillStyle=colours[Math.floor(brightness*6)]
    ctx.globalAlpha=.71+.16*Math.sin(time*2+phase)+brightness*.24
    ctx.fillRect(px,py,size,size)
    if(brightness>.87){
      ctx.globalAlpha=.035
      ctx.fillRect(px-3,py-3,8,8)
    }
  }
  ctx.globalCompositeOperation='source-over'
  ctx.globalAlpha=1
}
function showWelcome(){
  const welcome=$('#welcome')
  if(reduced){welcome.remove();return}
  const title=welcome.querySelector('span')
  if(matchMedia('(max-width:760px)').matches){
    const words=school.name.trim().split(/\s+/)
    const secondLine=document.createElement('strong')
    secondLine.textContent=words.length>1?words.pop():''
    title.replaceChildren()
    for(const word of words){
      const line=document.createElement('b')
      line.className='tiles'
      for(const letter of word.toUpperCase()){
        const tile=document.createElement('b')
        tile.className='patch'
        tile.style.setProperty('--order',title.querySelectorAll('.patch').length)
        tile.textContent=letter
        line.append(tile)
      }
      title.append(line)
    }
    title.append(secondLine)
    welcome.addEventListener('pointerdown',()=>welcome.remove(),{once:true})
  }
  if(title.offsetWidth>innerWidth*.94){
    title.style.fontSize=parseFloat(getComputedStyle(title).fontSize)*innerWidth*.94/title.offsetWidth+'px'
  }
  welcome.addEventListener('animationend',event=>{
    if(event.animationName==='revealHome')welcome.remove()
  })
  welcome.classList.add('ready')
}
showWelcome()
requestAnimationFrame(()=>requestAnimationFrame(draw))
if('serviceWorker' in navigator && location.protocol!=='file:'){
  navigator.serviceWorker.register('./sw.js')
}
