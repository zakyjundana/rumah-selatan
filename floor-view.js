import * as T from './assets/three.module.min.js'
import model from './floor-data.js'
const clamp=T.MathUtils.clamp
// Blender is Z-up. Rotate a quarter turn to keep the front of the lot at the bottom.
export function geometry(f){
 const coords=[],cols=[],p=new T.Vector3(),mat=new T.Matrix4()
 for(const [idx,name,transform] of model.levels[f]){
   const [vs,tris]=model.shapes[idx],c=new T.Color('#'+model.colors[name])
   mat.set(...transform)
   for(const j of tris){
     p.fromArray(vs,j*3).applyMatrix4(mat)
     coords.push(p.x,p.z,5.65-p.y);cols.push(c.r,c.g,c.b)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 g.computeVertexNormals();g.computeBoundingBox()
 return g
}
export function coord(f,polygon){
 let u=0,v=0;for(let i=0;i<polygon.length;i+=2){u+=polygon[i];v+=polygon[i+1]}
 u/=polygon.length/2;v=v/(polygon.length/2)-800*f
 const t=(u-267)/586,mid=398-15*t+(f?3:0)
 return new T.Vector3((v-mid)/51.9,.48,5.65-t*11.31)
}
export function floorView({$,press,group,asset,enlarge,select}){
 const target=$('#cut'),img=$('#still'),canvas=$('#orbit'),focus=$('#focusRoom')
 let scene,renderer,models=[],drag,mode=0,zoom=1,angle=0,tilt=0,layout,centered=false
 const cam=new T.OrthographicCamera(-7.15,7.15,7.15,-7.15,.01,150)
 const point=(p)=>p.clone().project(cam)
 const setPose=()=>{
  const origin=centered?coord(layout.floor,layout.rows[layout.room][layout.unit+2]):new T.Vector3(-.16,.1,.12)
  const q=mode===0?1:zoom
  cam.zoom=q
  const th=.2248+angle,el=clamp(1.184+tilt,.42,1.569)
  cam.position.set(28*Math.sin(th)*Math.cos(el),28*Math.sin(el),28*Math.cos(th)*Math.cos(el)).add(origin)
  cam.lookAt(origin);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function setup(){
   if(renderer)return true
   try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{
    $('#viewerNote').textContent='Putaran 3D perlu WebGL 2. Render dan gambar asli tetap tersedia.';return false}
   renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
   scene=new T.Scene();scene.add(new T.HemisphereLight(0xfefefe,0xe3dbd0,1.73))
   const sun=new T.DirectionalLight(0xfff1dc,2.15);sun.position.set(-5,13,4);sun.castShadow=true
   sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.1,far:39});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.012;sun.shadow.bias=-.00018
   scene.add(sun)
   const ground=new T.Mesh(new T.PlaneGeometry(65,65),new T.ShadowMaterial({opacity:.135}))
   ground.rotation.x=-Math.PI/2;ground.position.y=-1.19;ground.receiveShadow=true;scene.add(ground)
   const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide})
   models=[0,1].map(i=>{const m=new T.Mesh(geometry(i),material);m.castShadow=m.receiveShadow=true;scene.add(m);return m})
   return true
 }
 function update(){
   if(!layout)return
   const {floor,rows,room,unit}=layout
   press('#views',mode);target.hidden=mode===2;$('#drawing').hidden=mode!==2
   img.hidden=mode!==0;canvas.hidden=mode!==1;$('#orbitTools').hidden=mode!==1;$('#largeRender').hidden=mode!==0
   if(mode===2)return
   if(img.dataset.floor!==String(floor)){img.src=asset('lantai-'+(floor+1)+'.webp');img.alt='Render denah lantai '+(floor+1);img.dataset.floor=String(floor)}
   setPose()
   if(mode===1){
     models.forEach((m,i)=>m.visible=i===floor)
     const size=Math.max(320,target.clientWidth)
     if(canvas.dataset.width!==String(size)){renderer.setSize(size,size,false);canvas.dataset.width=String(size)}
     renderer.render(scene,cam)
   }
   const pos=point(coord(floor,rows[room][unit+2]))
   focus.style.left=(pos.x+1)*50+'%';focus.style.top=(1-pos.y)*50+'%';focus.title=rows[room][0]
   $('#whichRoom').textContent=rows[room][0]+' · '+(unit?'Kanan':'Kiri')
 }
 function reset(){angle=tilt=0;zoom=1;centered=false}
 group('#views',i=>{reset();mode=i===1&&!setup()?0:i;update()})
 $('#largeRender').onclick=()=>enlarge(img.src,img.alt)
 $('#zoomRoom').onclick=()=>{zoom=clamp(zoom*1.28,.72,3.1);centered=zoom>1.12;update()}
 $('#lessRoom').onclick=()=>{zoom=clamp(zoom/1.28,.72,3.1);centered=zoom>1.12;update()}
 $('#resetRoom').onclick=()=>{reset();update()}
 function pick(e){
   const rect=target.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*2-1,y=1-(e.clientY-rect.top)/rect.height*2
   let best=.33,u=-1,k=-1
   for(const j of [0,1])layout.rows.forEach((row,i)=>{
     const p=point(coord(layout.floor,row[j+2])),d=Math.hypot(p.x-x,p.y-y)
     if(d<best){best=d;u=j;k=i}
   })
   if(k>=0)select(u,k)
 }
 img.onclick=pick
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:angle,t:tilt}}
 canvas.onpointermove=e=>{if(!drag)return;angle=drag.a-(e.clientX-drag.x)*.008;tilt=clamp(drag.t+(e.clientY-drag.y)*.005,-.76,.384);update()}
 canvas.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)pick(e);drag=null}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();angle+=({ArrowRight:.18,ArrowLeft:-.18})[e.key]||0;tilt=clamp(tilt+(({ArrowUp:.12,ArrowDown:-.12})[e.key]||0),-.76,.384);update()}
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(mode===1)update()}).observe(target)
 return next=>{if(next.floor!==layout?.floor)reset();layout=next;update()}
}
