// La portada estática sigue siendo un enlace normal si la animación no está disponible.
const link = document.querySelector('.cta')
const photo = document.querySelector('.cover img')
const target = document.querySelector('#contexto')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const ns = 'http://www.w3.org/2000/svg'
let art, running = false

async function prepare() {
  const response = await fetch(photo.src)
  if (!response.ok) return
  const root = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement
  if (root.querySelectorAll('.floor').length !== 30 || !root.querySelector('.hotel-sign')) return
  art = document.importNode(root,true)
}
if (!reduced.matches) prepare().catch(()=>{})

// Reproducir el recorte exacto de object-fit: cover, también en móvil.
function mount() {
  const box = document.createElement('div')
  const style = getComputedStyle(photo)
  const [x,y] = style.objectPosition.split(' ').map(v=>parseFloat(v)/100)
  const w = photo.clientWidth, h = photo.clientHeight, side = Math.max(w,h)
  box.className = 'hotel-motion'
  box.setAttribute('aria-hidden','true')
  Object.assign(box.style,{
    position:'absolute',overflow:'hidden',pointerEvents:'none',maskImage:style.maskImage,
    top:photo.offsetTop+'px',left:photo.offsetLeft+'px',width:w+'px',height:h+'px'
  })
  const svg = art.cloneNode(true)
  Object.assign(svg.style,{position:'absolute',width:side+'px',height:side+'px',
    left:(w-side)*x+'px',top:(h-side)*y+'px'})
  box.append(svg)
  photo.after(box)
  photo.style.visibility='hidden'
  return {box,svg}
}

// Las plantas se alinean en cuatro barras decorativas, sin escala estadística.
function transformHotel(svg){
 const floors=[...svg.querySelectorAll('.floor')]
 const counts=[5,9,6,10]
 const palette=['#a6c5dc','#65b6ff','#ffbf83','#4ce0ca']
 svg.querySelector('.hotel-sign').animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'})
 const root=svg.getScreenCTM()
 let i=0
 counts.forEach((count,col)=>{
  for(let j=0;j<count;j++){
   const floor=floors[i++], b=floor.getBBox()
   const x=339+col*87,y=499-32*j
   const dest=floor.parentNode.getScreenCTM().inverse().multiply(root).translate(x,y)
     .scale(69/b.width,29/b.height).translate(-b.x,-b.y)
   const delay=12*j+col*18
   floor.animate([{transform:'none',opacity:1},{transform:dest.toString(),opacity:1,offset:.81},
     {transform:dest.toString(),opacity:0}],{duration:480,delay,fill:'forwards',easing:'ease-in-out'})
   const block=document.createElementNS(ns,'rect')
   for(const [k,v] of Object.entries({x,y,width:69,height:29,rx:2,fill:palette[col]}))block.setAttribute(k,v)
   svg.append(block)
   block.animate([{opacity:0},{opacity:1}],{delay:delay+320,duration:150,fill:'both'})
  }
 })
}

link.addEventListener('click',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.button!==0||reduced.matches||!art||!Element.prototype.animate)return
  e.preventDefault()
  if(running)return
  running=true
  const {box,svg}=mount()
  const controller=new AbortController()
  let timer,cleanup
  function restore(){
    clearTimeout(timer)
    clearTimeout(cleanup)
    controller.abort()
    box.remove()
    photo.style.visibility=''
    running=false
  }
  function enter(){
    controller.abort()
    target.focus({preventScroll:true})
    location.hash='contexto'
    if(location.hash==='#contexto')target.scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
    cleanup=setTimeout(restore,950)
  }
  for(const event of ['wheel','touchstart','keydown','resize','hashchange','pagehide']){
    window.addEventListener(event,restore,{once:true,signal:controller.signal})
  }
  try{
    transformHotel(svg)
    timer=setTimeout(enter,635)
  }catch{
    restore()
    location.hash='contexto'
  }
})
