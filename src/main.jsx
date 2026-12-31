import React,{lazy,Suspense,useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {createRoot} from 'react-dom/client'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {site as s} from './site'
import '@fontsource/barlow-condensed/latin-800-italic.css'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-600.css'
import './style.css'
import {Header,Footer,Contact} from './Contact'
import './contact.css'
import Branches from './Branches'
import {Builder,BranchSheet} from './Builder'
gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ignoreMobileResize:true})
const Scene=lazy(()=>import('./Scene'))
class SceneBoundary extends React.Component {
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.onFailure()}
 render(){return this.state.failed?null:this.props.children}
}

const mobileQuery='(max-width:760px), (pointer:coarse)'

function MobileScene({section,plan,progress,redraw,onFailure}){
 const [host]=useState(()=>document.createElement('div'))
 const [inPlans,setInPlans]=useState(false)
 React.useLayoutEffect(()=>{
   const hero=section.current.querySelector('.stage')
   const plans=document.querySelector('.plan-stage')
   host.className='mobile-renderer'
   function place(usePlans){
     const target=usePlans ? plans : hero
     if(host.parentNode===target)return
     target.classList.remove('ready')
     target.appendChild(host)
     setInPlans(usePlans)
   }
   place(false)
   const observer=new IntersectionObserver(([entry])=>{
     place(entry.boundingClientRect.top < entry.rootBounds.bottom)
   },{rootMargin:'0px 0px 100px 0px'})
   observer.observe(plans)
   return()=>{observer.disconnect();host.remove()}
 },[host,section])
 return createPortal(
   <Scene mobile count={inPlans ? plan?.plates ?? 0 : undefined}
     progress={progress} redraw={redraw} onFailure={onFailure}/>,host)
}

function App(){
 const section=useRef(null), progress=useRef(0), redraw=useRef(null), dialog=useRef(null)
 const [compact,setCompact]=useState(()=>matchMedia(mobileQuery).matches)
 const [plan,selectPlan]=useState(null), [action,setAction]=useState('')
 const [scene,setScene]=useState(false), [beat,setBeat]=useState(0)
 useEffect(()=>{
   const media=matchMedia('(prefers-reduced-motion: reduce)')
   const mobile=matchMedia(mobileQuery)
   const mast=section.current.querySelector('.mast')
   let animation
   const root=document.querySelector('#root')
   root.inert=document.documentElement.classList.contains('opening')
   const stage=section.current.querySelector('.stage')
   let frame
   function reveal(){
     if(!document.documentElement.classList.contains('opening'))return
     if(performance.now()-window.openingStarted<1000 || !(media.matches || stage.classList.contains('ready') || section.current.classList.contains('unavailable'))){
       frame=requestAnimationFrame(reveal)
       return
     }
     root.inert=false
     document.documentElement.classList.remove('opening')
   }
   if(root.inert)frame=requestAnimationFrame(reveal)
   const deadline=root.inert && setTimeout(()=>{
     if(document.documentElement.classList.contains('opening') && !stage.classList.contains('ready') && !media.matches)fallback()
   },6000)
   function update(trackProgress){
     const p=Math.min(1,trackProgress*4/3)
     if(p===progress.current && p===1)return
     progress.current=p
     const beat=Math.min(2,Math.floor(p*3))
     setBeat(beat)
     const offset=p*3-beat
     const shift=Math.max(0,1-offset/.11)*(beat>0?1:0)-Math.max(0,(offset-.89)/.11)*(beat<2?1:0)
     section.current.style.setProperty('--shift',shift*100+'%')
     section.current.style.setProperty('--light',1-Math.min(1,Math.max(0,(p-.72)/.12)))
     const reveal=gsap.utils.clamp(0,1,(p-.86)/.085)
     const eased=reveal*reveal*(3-2*reveal)
     section.current.style.setProperty('--badge-opacity',eased)
     section.current.style.setProperty('--badge-scale',.45+.55*eased)
     section.current.classList.toggle('signature-visible',reveal>0)
     const impact=Math.max(0,Math.min(1,(p-.22)/.11))
     section.current.style.setProperty('--impact',Math.sin(impact*Math.PI*5)*(1-impact)*13+'px')
     const fade=Math.min(1,Math.max(0,(p-.74)/.09))
     section.current.style.setProperty('--ink',1-fade)
     if(mast.inert!==(fade===1))mast.inert=fade===1
     redraw.current?.()
   }
   function sync(){
     animation?.scrollTrigger?.kill()
     animation?.kill()
     if(mobile.matches){
       root.inert=false
       document.documentElement.classList.remove('opening')
     }
     setCompact(mobile.matches)
     setScene(!media.matches)
     update(0)
     if(media.matches)return
     const state={position:0}
     animation=gsap.to(state,{
       position:1,ease:'none',onUpdate:()=>update(state.position),
       scrollTrigger:{trigger:section.current,start:'top top',end:()=>'+='+ (section.current.offsetHeight-section.current.querySelector('.poster').offsetHeight),scrub:mobile.matches ? .2 : .42}
     })
     animation.progress(animation.scrollTrigger.progress)
   }
   sync()
   mobile.addEventListener('change',sync)
   media.addEventListener('change',sync)
   return()=>{mobile.removeEventListener('change',sync);cancelAnimationFrame(frame);clearTimeout(deadline);root.inert=false;animation?.scrollTrigger?.kill();animation?.kill();media.removeEventListener('change',sync)}
 },[])
 function fallback(){section.current.classList.add('unavailable');setScene(false);setBeat(0);ScrollTrigger.refresh()}
 function contact(label){setAction(label);dialog.current.showModal()}
 return <main><button className="trial" onClick={()=>contact(s.trial)}>{s.trial} <span aria-hidden="true">&#8599;</span></button>
 <div className="hero-track" ref={section}><div className="poster">
 <Header chat={()=>contact(s.whatsapp)}/>
 <div className="poster-copy"><h1>{['REP ONE','LOAD','LIFT'][beat]}<span>.</span></h1>
   {compact && beat===0 && <p>3 gyms. CBD Belapur + Turbhe.</p>}
 </div>
 <div className="studio" aria-hidden="true"/>
 <div className="stage" aria-hidden="true"><div className="still"><i/><b/><i/></div>{scene&&<SceneBoundary onFailure={fallback}><Suspense fallback={null}>{compact
   ? <MobileScene section={section} plan={plan} progress={progress} redraw={redraw} onFailure={fallback}/>
   : <Scene progress={progress} redraw={redraw} onFailure={fallback}/>}</Suspense></SceneBoundary>}</div>
 <div className="plate-signature" aria-hidden="true">
   {!compact && <div className="signature-lines">{s.signatureLines.map(line=><div className="signature-row" key={line}>
     <div className="signature-strip"><span>{line}</span><span>{line}</span></div>
   </div>)}</div>}
   <div className="plate-badge"><img src={s.logo} alt=""/></div>
 </div>
 </div>
 {/* Rest on the landed bar, loaded plates, lift and completed wipe. */}
 {!compact && [0,.27,.565,.78,1].map(position=>
   <div key={position} aria-hidden="true" className="scene-stop" style={{top:'calc(var(--story-distance) * '+position+')'}}/>
 )}
 </div><Builder Scene={scene && !compact ? Scene : null} SceneBoundary={SceneBoundary} plan={plan} select={selectPlan} contact={contact}/>
 <Branches compact={compact} plan={plan}/>
 <BranchSheet dialog={dialog} action={action} plan={plan}/></main>
}
const isContact=location.pathname.replace(/\/$/,'')==='/contact'
if(isContact){
 document.documentElement.classList.add('contact-page')
 document.title='Contact | '+s.brand
}
createRoot(document.querySelector('#root')).render(<>{isContact?<Contact/>:<App/>}<Footer/></>)




