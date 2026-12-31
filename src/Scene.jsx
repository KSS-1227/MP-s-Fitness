import React,{useEffect,useMemo,useRef,useState} from 'react'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {Environment,Lightformer} from '@react-three/drei'
import * as T from 'three'
import {site} from './site'
function faceTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const c=canvas.getContext('2d');c.fillStyle='#292b2c';c.fillRect(0,0,512,512)
 let seed=9;for(let i=0;i<32000;i++){seed=(seed*16807)%2147483647;let x=seed%512;seed=(seed*16807)%2147483647;c.fillStyle=i%2?'#333536':'#1e2021';c.fillRect(x,seed%512,1,1)}
 c.translate(256,256);c.textAlign='center';c.fillStyle='#b6b7b6';c.font='bold 27px Arial'
 const arc=(str,r,step)=>{[...str].forEach((ch,i)=>{c.save();c.rotate((i-(str.length-1)/2)*step);c.fillText(ch,0,-r);c.restore()})}
 arc(site.plateBrand,178,.112);c.font='bold 37px Arial';c.fillText(site.weight,0,205)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;return tex
}
function knurlTexture(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=64
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#aaaaaa'
 ctx.fillRect(0,0,64,64)
 for(const slope of [-1,1]){
   for(let offset=-64;offset<=128;offset+=32){
     for(const [shift,color] of [[0,'#666666'],[4,'#d5d5d5']]){
       ctx.strokeStyle=color
       ctx.lineWidth=4
       ctx.beginPath()
       ctx.moveTo(0,offset+shift)
       ctx.lineTo(64,offset+shift+slope*64)
       ctx.stroke()
     }
   }
 }
 const texture=new T.CanvasTexture(canvas)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.repeat.set(7,13)
 return texture
}
function Bar({progress,redraw,count,mobile}){
 const rim=useMemo(()=>mobile ? getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() : '#981826',[mobile])
 const group=useRef(),stacks=useRef([]),collars=useRef([]),map=useMemo(faceTexture,[]),knurl=useMemo(knurlTexture,[])
 const load=useRef(0), hardware=useRef(), covers=useRef([]), hubs=useRef([])
 useEffect(()=>()=>{map.dispose();knurl.dispose()},[map,knurl])
 const invalidate=useThree(state=>state.invalidate)
 useEffect(()=>{redraw.current=invalidate;invalidate();return()=>{redraw.current=null}},[invalidate,redraw])
 useEffect(()=>{invalidate()},[count,invalidate])
 useFrame(({camera,size,gl},delta)=>{
   if(count!==undefined){
     const step=matchMedia('(prefers-reduced-motion: reduce)').matches?3:Math.min(delta,.05)*5
     load.current+=T.MathUtils.clamp(count-load.current,-step,step)
     group.current.rotation.set(.09,-.52,.12)
     camera.zoom=Math.min(size.width/8,size.height/3.2)
     camera.updateProjectionMatrix()
     stacks.current.forEach((plate,i)=>{
       const n=i%3, t=T.MathUtils.clamp(load.current-n,0,1), side=i<3?-1:1
       plate.visible=t>0
       plate.position.x=side*(2.06+n*.33+(1-t)*.85)
       plate.scale.setScalar(.7+.3*t)
     })
     collars.current.forEach((c,i)=>{
       c.visible=load.current>0
       c.position.x=(i===0?-1:1)*(2.47+load.current*.33-3.16)
     })
     gl.domElement.closest('.plan-stage')?.classList.add('ready')
     if(load.current!==count)invalidate()
     return
   }
   const p=progress.current, smooth=(a,b)=>T.MathUtils.smoothstep(p,a,b)
   const wide=window.matchMedia('(min-width:601px) and (min-aspect-ratio:1/1)').matches
   const base=wide ? Math.min(size.width/16.8,size.height/5.8) : Math.min(size.width/(mobile ? 7.22 : 7.65),size.height/5.8)
   const fall=Math.min(1,p/.22)**2
   const impact=T.MathUtils.clamp((p-.22)/(.333-.22),0,1)
   const bounce=Math.sin(impact*Math.PI*3)*(1-impact)
   const lift=smooth(2/3,.92), wipe=smooth(.79,1)
   const angle=-.28-.55*smooth(1/3,2/3)-(Math.PI/2-.83)*lift
   const zoom=T.MathUtils.lerp(base*(1+.08*smooth(1/3,2/3)),Math.hypot(size.width,size.height)*.54,wipe**1.5)
   camera.zoom=zoom;camera.updateProjectionMatrix()
   group.current.rotation.set(.08*(1-lift),angle,.22*(1-lift)+bounce*.025)
   const centerX=wide ? size.width*.235*(1-smooth(.83,.97))/zoom : 0
   const centerY=((mobile && !wide ? -.035 : .035)-.085*fall+.023*bounce+.16*lift)*(1-wipe)*size.height/zoom
   group.current.position.set(centerX-2.39*Math.cos(angle)*wipe,centerY,0)
   stacks.current.forEach((plate,index)=>{
     const pair=index%3, start=1/3+pair/6, travel=smooth(start,start+1/6)
     plate.visible=pair<2&&p>start
     plate.scale.setScalar(smooth(start,start+.045))
     plate.position.x=(index<3?-1:1)*T.MathUtils.lerp(3.6,2.06+pair*.33,travel**1.65)
   })
   collars.current.forEach((collar,i)=>{
     collar.visible=p>.615
     collar.scale.setScalar(smooth(.615,.64))
     collar.position.x=(i===0?-1:1)*(T.MathUtils.lerp(3.6,2.79,smooth(.615,2/3))-3.16)
   })
   const finish=smooth(.89,.99), metalSize=1-.75*finish
   hardware.current.scale.set(1,metalSize,metalSize)
   covers.current.forEach(material=>{material.opacity=finish*.72})
   hubs.current.forEach(hub=>hub.scale.set(1,metalSize,metalSize))
   gl.domElement.closest('.stage')?.classList.add('ready')
 })
 const cylinder=(x,r,length,color,metal=0.6,rough=.28)=> <mesh position-x={x} rotation-z={Math.PI/2}><cylinderGeometry args={[r,r,length,64]}/><meshStandardMaterial color={color} metalness={metal} roughness={rough}/></mesh>
 const ring=(x,r,t,color)=><mesh position-x={x} rotation-y={Math.PI/2}><torusGeometry args={[r,t,mobile?5:8,mobile?40:80]}/><meshStandardMaterial color={color} metalness={.55} roughness={.37}/></mesh>
 return <group ref={group}><group ref={hardware}>{cylinder(0,.115,7.35,'#dadcde',.96)}{[-1,1].map((side,k)=><group key={side}><mesh position-x={side*.99} rotation-z={Math.PI/2}><cylinderGeometry args={[.119,.119,1.4,48]}/><meshStandardMaterial map={knurl} bumpMap={knurl} bumpScale={.012} metalness={.9} roughness={.36}/></mesh>{cylinder(side*2.85,.19,1.66,'#dee1e5',.96)}{ <group ref={el=>collars.current[k]=el}>{cylinder(side*3.16,.285,.28,'#96999b',.68)}</group>}
 {Array.from({length:mobile?6:18},(_,i)=><React.Fragment key={i}>{ring(side*(3.32+i*(mobile ? .06 : .02)),.19,.008,'#757779')}</React.Fragment>)}
 </group>)}</group>{[-1,1].map((side,k)=><group key={side}>
 {(count===undefined?[0,1]:[0,1,2]).map((n)=><group key={n} ref={el=>stacks.current[k*3+n]=el}>{cylinder(0,1.22,.31,'#242627',.42,.43)}
 {[1,-1].map(f=><group key={f}>{ring(f*.144,1.16,.064,rim)}{ring(f*.165,.76,.032,'#393b3c')}
 <mesh position-x={f*.158} rotation-y={f*Math.PI/2}><circleGeometry args={[1.16,80]}/><meshStandardMaterial map={map} roughness={.48} metalness={.36}/></mesh>{n===1&&<mesh position-x={f*.162} rotation-y={f*Math.PI/2}><circleGeometry args={[1.16,80]}/><meshBasicMaterial ref={el=>{if(el)covers.current[k*2+(f===1?0:1)]=el}} transparent opacity={0} color="#090909" toneMapped={false}/></mesh>}
 <group ref={el=>{if(el)hubs.current[k*6+n*2+(f===1?0:1)]=el}}>{cylinder(f*.17,.33,.035,'#777b80',.92)}</group></group>)}</group>)}</group>)}</group>
}
export default function Scene({progress,redraw,onFailure,count,mobile=false}){
 const [lost,setLost]=useState(false)
 if(lost)return null
 return <Canvas frameloop="demand" orthographic dpr={mobile ? [1,1.5] : [1,1.4]} camera={{position:[0,0,9],zoom:60}} gl={options=>{try{return new T.WebGLRenderer({...options,alpha:true,antialias:true,powerPreference:'low-power'})}catch(error){onFailure();throw error}}} style={{position:'absolute',inset:0}}  onCreated={({gl})=>{gl.domElement.addEventListener('webglcontextlost',()=>{if(gl.domElement.isConnected){setLost(true);onFailure()}},{once:true})}}><ambientLight intensity={1.2}/><directionalLight position={[-3,6,4]} intensity={3}/><Environment resolution={64}><Lightformer intensity={5} position={[0,4,2]} scale={[12,2,1]} rotation-x={Math.PI/2}/><Lightformer intensity={4} position={[0,0,5]} scale={[10,1,1]}/><Lightformer intensity={3} position={[-4,-3,-2]} scale={[8,2,1]}/></Environment><Bar key={count===undefined?'hero':'plans'} mobile={mobile} count={count} progress={progress} redraw={redraw}/></Canvas>
}

