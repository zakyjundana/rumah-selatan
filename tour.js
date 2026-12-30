import * as T from './assets/three.module.min.js'
export function initTour({$,group,press,icon,selectHome}){
 const V=$('#viewport'),stage=$('#stage'),range=$('.track input'),play=$('#play'),marks=$('#markers'),note=$('#simnote')
 let renderer
 try{renderer=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){
 V.innerHTML='<img class="fallback" src="'+document.querySelector('.scene img').src+'" alt="Fasad rumah">'
 note.textContent='WebGL 2 belum tersedia di browser ini. Gunakan browser dengan akselerasi grafis untuk tur 3D. Denah, video dan peta tetap dapat dibuka.'
 for(const el of ['#modes','.controls','.hint','.deck'])$(el).style.display='none'
 return}
 V.append(renderer.domElement)
 const scene=new T.Scene(), cam=new T.PerspectiveCamera(38,1,.06,400),vec=(...p)=>new T.Vector3(...p),clamp=T.MathUtils.clamp
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const sun=new T.DirectionalLight(0xfff0d6,2.12);sun.position.set(-25,67,53);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-65,right:65,top:65,bottom:-65,near:.5,far:180});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00035;sun.shadow.normalBias=.025
 scene.add(sun,sun.target,new T.HemisphereLight(0xf0f6ff,0xd9d1c8,1.86))
 const groups=Array.from({length:8},()=>new T.Group());scene.add(...groups)
 const [city,base,frame,low,high,roof,finish,trail]=groups
 const box=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(1,0),ball=new T.IcosahedronGeometry(1,1),batches=new Map()
 const obj=new T.Object3D(),material=new T.MeshStandardMaterial({roughness:.86,flatShading:true})
 let seed=201;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function add(g,c,x,y,z,w,h,d,rz=0,ry=0,geo=box){
  const key=g.id+'-'+geo.id;if(!batches.has(key))batches.set(key,{g,geo,rows:[]})
  obj.position.set(x,y,z);obj.rotation.set(0,ry,rz,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix()
  batches.get(key).rows.push([obj.matrix.clone(),new T.Color(c)])
 }
 function flush(){for(const{g,geo,rows}of batches.values()){
  const m=new T.InstancedMesh(geo,material,rows.length);rows.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)})
  m.receiveShadow=true;m.castShadow=g!==trail;g.add(m)
 }batches.clear()}
 const white=0xf9faf6,blue=0x9db3bb,slate=0x506572,glass=0x405665,cream=0xe9e5d9,steel=0x6e7777
 function slab(g,c,x,y,z,w,h,d){add(g,c,x,y+h/2,z,w,h,d)}
 function slope(g,c,x1,y1,x2,y2,z,d,h=.14){add(g,c,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),h,d,Math.atan2(y2-y1,x2-x1))}
 function wedge(g,c,x1,y1,x2,y2,z,depth,bottom){
 const shape=new T.Shape();shape.moveTo(x1,bottom);shape.lineTo(x1,y1);shape.lineTo(x2,y2);shape.lineTo(x2,bottom);shape.closePath()
 const m=new T.Mesh(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),new T.MeshStandardMaterial({color:c}));m.position.z=z;m.castShadow=m.receiveShadow=true;g.add(m)}
 function tree(g,x,z,h){slab(g,0x756857,x,0,z,h*.066,h*.73,h*.066)
 for(let i=0;i<6;i++){const a=i*2.4,r=i?h*.19:0,s=h*(.21+rand()*.1)
 add(g,[0x65845a,0x71905b,0x91a875,0x547350,0x7b9565,0x5c7b51][i],x+r*Math.cos(a),h*(i?.64+rand()*.12:.87),z+r*Math.sin(a),s,s*1.13,s,0,a,leaf)}}
 // Building coordinates in metres. Each unit has a 5.55 m front. The simplified massing omits the rear taper.
 slab(base,0xb7b4aa,0,-.32,0,11.2,.32,11.35)
 for(let s of [-1,1]){
 const b=(g,c,x,y,z,w,h,d)=>slab(g,c,x*s,y,z,w,h,d)
 const pole=(g,c,x,y,z,w,h,d)=>b(g,c,x,y,z,w,h,d)
 b(base,cream,2.77,0,-1.47,5.51,.15,8.35)
 for(let x of [.1,2.61,5.42])for(let z of [-5.48,-3.26,-1.16,1.55,2.44]){
 if(x<2.61&&z>1.6)continue
 b(base,steel,x,-.12,z,.48,.34,.48)
 pole(frame,0xc2bfb6,x,.15,z,.16,3.01,.16)
 }
 for(let z of [-5.48,-3.26,-1.16,1.55])b(frame,0xbdb9b2,2.76,2.97,z,5.46,.18,.16)
 for(let x of [.1,2.61,5.42])b(frame,0xbdb9b2,x,2.98,-1.5,.16,.18,8.04)
 b(low,white,5.43,.15,-1.45,.17,3,8.3);b(low,white,2.76,.15,-5.54,5.5,3,.16)
 b(low,white,.05,.15,-2.0,.1,3,7.3);b(low,blue,1.34,.15,1.63,2.67,3,.15);b(low,blue,4.07,.15,2.65,2.89,3,.12)
 b(low,white,2.65,.15,.87,.14,3,3.65);b(low,white,1.33,.15,-1.22,2.67,3,.13)
 b(low,white,1,.15,-3.25,2,3,.14)
 for(let j=0;j<14;j++)b(low,cream,1.48,.16,-1.36-j*.136,1,.205*(j+1),.14)
 // Upper floor with balcony, landing, partitions, and bedroom windows.
 b(high,white,3.97,3.12,-1.04,3.13,.19,9.16);b(high,white,1.24,3.12,-2.23,2.48,.19,2.13)
 b(high,white,5.43,3.31,-1.53,.17,2.88,8.18);b(high,white,3.96,3.31,-5.54,3.04,2.88,.16)
 b(high,blue,3.99,3.31,2.58,2.99,2.88,.15);b(high,white,2.49,3.31,-1.55,.15,2.88,8.08)
 b(high,white,4.43,3.31,-.96,2.13,2.88,.12);b(high,white,4.43,3.31,-3.16,2.13,2.88,.12)
 for(let x of [2.52,5.42])b(high,white,x,3.3,3.03,.21,2.96,1.04)
 b(high,white,3.97,3.29,3.43,3.12,.75,.2);b(high,white,3.97,5.65,3.43,3.12,.53,.22)
 b(high,slate,3.97,6.12,3.03,3.12,.13,1.02)
 // Steep recessed twin gables, central valley and tile seams.
 for(let dir of [-1,1]){
 const x1=s*3.97,x2=s*(3.97+dir*1.59)
 wedge(roof,0x5c7582,x1,7.53,x2,6.13,2.51,.16,6.1)
 wedge(roof,blue,x1,7.53,x2,6.13,-5.64,.12,6.1)
 slope(roof,slate,x1,7.56,x2,6.13,-1.02,9.25)
 slope(roof,white,x1,7.56,x2,6.13,3.63,.13,.16)
 for(let j=1;j<=8;j++){let f=j/8;add(roof,0x687a83,x1+(x2-x1)*f,7.65-f*1.43,-1.02,.045,.045,9.2)}
 }
 for(let [z,d,y] of [[-2.55,6.38,4.18],[1.11,1.15,3.26]]){
 wedge(roof,blue,0,y,2.49*s,y+2.04,z+d/2-.13,.13,3.14)
 slope(roof,slate,0,y,2.51*s,y+2.1,z,d)
 slope(roof,white,0,y,2.51*s,y+2.1,z+d/2+.02,.09)
 }
 function windowAt(x,y,z,w,h){
 b(finish,white,x,y,z,w,h,.12);b(finish,glass,x,y+.065,z+.068,w-.13,h-.13,.04)
 b(finish,white,x,y+h*.32,z+.1,w,.055,.05)
 if(w>1)b(finish,white,x,y,z+.1,.062,h,.06)
 }
 windowAt(3.46,3.34,2.71,1.27,2.25);windowAt(4.55,.85,2.77,1.16,1.4);windowAt(.57,.84,1.74,.54,1.38)
 b(finish,white,3.42,.16,2.76,.86,2.13,.12);b(finish,steel,3.69,1.09,2.86,.05,.16,.05)
 b(finish,white,.1,.12,1.78,.15,3.06,.16);b(finish,white,2.52,.12,2.19,.23,3.03,1)
 b(finish,cream,4.02,.01,3.12,2.85,.15,.87)
 for(let x of [5.48,.04]){b(finish,white,x,0,4.13,.13,1.4,3);wedge(finish,white,x*s,2.99,(x+.12)*s,2.99,2.68,.2,1.39)}
 b(finish,0x849a58,4.43,.015,4.55,1.92,.16,1.98);b(finish,steel,4.45,0,5.55,2.09,.31,.14)
 for(let i=0;i<9;i++)tree(finish,s*(4.1+rand()*1.1),3.8+rand()*1.4,.35+rand()*.69)
 for(let i=0;i<5;i++)for(let j=0;j<6;j++)b(finish,0x8e989b,.44+i*.644,.002,1.99+j*.61,.52,.024,.49)
 }
 // Neighborhood context. The intersection and turns are schematic, not a cadastral model.
 slab(city,0xbabcad,0,-.7,0,260,.61,260)
 const road=0x717977
 slab(city,road,0,-.09,54,242,.085,10.8);slab(city,road,30,-.09,8,4.1,.084,82)
 slab(city,0x93958f,0,-.09,7.22,155,.084,3.1)
 slab(city,road,0,-.09,78,242,.08,9);slab(city,0x969993,0,-.09,-17,144,.08,3.5)
 slab(city,0x76886a,0,-.09,66,230,.08,13)
 for(let z of [52.25,55.75,78])for(let x=-100;x<100;x+=5)add(city,white,x,.006,z,2.46,.015,.11)
 for(let z of [64,68]){
 for(let x=-99;x<100;x+=.84)add(city,0x8c847a,x,.017,z,.19,.07,2.38)
 for(let k of [-.72,.72])add(city,steel,0,.098,z+k,201,.12,.09)}
 for(let x=-88;x<91;x+=4){if(Math.abs(x-30)>4)add(city,cream,x,.08,48.57,3.98,.18,.43)
 if(x%8===0){tree(city,x,61,4+rand()*3);tree(city,x-2,71.8,4+rand()*4)}}
 for(let x=-58;x<70;x+=12){slab(city,steel,x,0,59,.14,6.6,.14);add(city,steel,x,6.61,58.14,.14,.1,1.86);add(city,cream,x,6.49,57.27,.33,.13,.7)}
 function block(x,z,w,d,h){
 let tint=[0xe4e1db,0xd5d5cc,0xdbd9d1,0xeeeae1][Math.floor(rand()*4)]
 slab(city,tint,x,-.08,z,w,h,d)
 if(rand()<.86){let rc=rand()<.35?0xb8aca1:0xc5c3b9
 for(let k of [-1,1])slope(city,rc,x,h+.96,x+k*(w*.5+.15),h-.03,z,d+.3,.18)
 slab(city,rc,x,h-.12,z,w*.52,.57,d)
 }else slab(city,cream,x,h-.12,z,w+.22,.23,d+.26)
 for(let k of [-1,1]){
 for(let j=0;j<3;j++){let xx=x+(j-1)*w*.29
 slab(city,j===0?0x9b9f98:0x849296,xx,j===0?0:.93,z+k*d*.502,w*.19,j===0?2.35:1.22,.08)}
 slab(city,0xc2c5bf,x,2.47,z+k*d*.51,w*.95,.13,.67)
 for(let j of [-1,1])slab(city,0x96a2a2,x+k*w*.503,1.02,z+j*d*.23,.08,1.26,d*.23)
 }
 }
 for(let [a,end] of [[-77,27.5],[32.5,88]])for(let [z,d] of [[-35,12],[-23,9],[-11,7],[-.7,11],[14.4,9.8],[25.4,9.8],[36,9],[45,6]]){
 let left=a;while(left<end-4){
 let span=Math.min(end-left,5.8+rand()*4.7),x=left+span/2;left+=span
 if(z===-.7&&Math.abs(x)<6+span/2)continue
 if(z===14.4&&Math.abs(x)<5){tree(city,x,17,5);continue}
 if(rand()<.09){tree(city,x,z,6.5);tree(city,x+2,z-1,4);continue}
 block(x,z,span-.55,d-.46-rand(),2.95+(rand()<.25?2.29:rand()*.65))
 if(rand()<.32)tree(city,x-span*.43,z-d*.5,2.5+rand()*2.6)
 }}
 for(let z of [3,14,23,31,39,46]){tree(city,32.35,z,3.4+rand()*2.6);slab(city,steel,27.84,0,z,.125,5.6,.125)}
 for(let x of [-13,-7,7,13,20,26]){tree(city,x,9.33,2.36+rand()*1.4);slab(city,cream,x,0,9,5.8,1.2,.13)}
 function car(x,z,c){slab(city,c,x,.25,z,4.25,.77,1.75);slab(city,glass,x,.96,z,2.46,.62,1.64);slab(city,c,x,1.55,z,2.43,.09,1.67)
 for(let s of [-1,1])for(let k of [-1,1])add(city,0x343639,x+s*1.29,.38,z+k*.84,.37,.37,.16,0,0,ball)}
 car(-5,57,white);car(23,51,white);car(6,54,0x51666b);car(60,57,0xb7b9bc);car(52,51,cream)
 // Sidewalks, crossing lines, small shops, utility poles, and garden walls.
 for(let z of [10,18,26,34,42]){
 for(let k=0;k<6;k++)slab(city,0x7e8782,27.6,0,z+k*.6,.105,1.38,.08)
 for(let y of [.32,1.3])slab(city,0x798482,27.6,y,z+1.5,.08,.1,3.1)
 }
 for(let z=11;z<48;z+=1)for(let x of [28.22,31.78])slab(city,0xb3b4ad,x,-.035,z,.32,.06,.96)
 for(let x of [1,9,16,24,36,45,55]){
 let c=x%3===0?0x678e89:x%2===0?0xcc9777:0xc9c5ac
 slab(city,c,x,2.54,48.21,5.29,.17,1.15)
 slab(city,c,x,2.27,48.76,5.29,.31,.085)
 for(let i=0;i<11;i++)slab(city,cream,x-2.5+i*.5,2.32,48.82,.24,.22,.05)
 for(let k of [-1,1])slab(city,steel,x+k*2.49,0,48.73,.08,2.54,.08)
 }
 for(let x of [28.6,29.3,30,30.7,31.4])slab(city,cream,x,.002,47.88,.37,.015,1.01)
 for(let x of [-22,-14,-7,7,14,21,27]){
 for(let k=0;k<8;k++)slab(city,0x898f8d,x-1.8+k*.45,.01,5.42,.09,1.24,.12)
 for(let y of [.22,1.18])slab(city,0x737e7d,x,y,5.42,3.6,.085,.12)
 }
 const gold=0xffbb46
 for(let [x,z,w,d]of [[40,53,20,.51],[30,30.1,.52,46],[15,7.22,30,.52]]){add(trail,white,x,.03,z,w+.2,.02,d+.2);add(trail,gold,x,.049,z,w,.025,d)}
 for(let [x,z]of [[30,53],[30,7.22],[0,7.22]])add(trail,gold,x,.14,z,.72,.24,.72,0,0,ball)
 flush()
 const stopNames=[[],['Lenteng Agung','Jl. SD','Gg. SD','Rumah Selatan'],['Fondasi','Struktur','Lantai 1','Lantai 2','Atap','Fasad']]
 const stops=[[],[0,.22,.68,1],[0,.2,.4,.6,.8,1]]
 const cameras=[[0,50,2.8,53,-1.53,-.02],[.16,34,2.65,53,-1.47,-.026],[.22,30.1,2.5,51.5,-.29,-.03],[.29,30,2.05,45,0,0],[.6,30,1.82,12.4,-.13,.01],[.68,29.35,1.8,7.4,-1.32,.012],[.74,24,1.75,7.24,-1.54,.038],[.88,10,1.72,7.24,-1.35,.13],[.95,4,1.76,7.25,-.78,.32],[1,0,1.92,8.64,0,.276]]
 let mode=0,p=0,playing=false,yaw=0,pitch=0,zoom=1,last=0,dirty=true
 const reset=()=>{yaw=pitch=0;zoom=1;dirty=true}
 function setPlay(x){playing=x;play.innerHTML='<i>'+icon(x?'pause':'play')+'</i>';play.setAttribute('aria-label',x?'Jeda':'Putar');last=performance.now()}
 function scrub(n){
 p=clamp(n,0,1);dirty=true;range.value=Math.round(p*1000)
 $('#openPlan').hidden=!(mode>0&&p>=.999)
 if(mode===1){
 const t=p<.22?p/.22*32:p<.68?32+(p-.22)/.46*57:89+(p-.68)/.32*70
 $('#walker').setAttribute('cx',t<=32?116-t:t<=89?84:84-(t-89));$('#walker').setAttribute('cy',t<=32?81:t<=89?113-t:24)
 $('#pathMini').setAttribute('stroke-dashoffset',1-t/159)
 }
 if(mode){let current=0;stops[mode].forEach((pt,i)=>{if(p>=pt-.001)current=i})
 press('#steps',current);$('#place').textContent=stopNames[mode][current]
 range.setAttribute('aria-valuetext',stopNames[mode][current])}
 if(mode===2)groups.slice(1,7).forEach((g,i)=>{const f=i===0?1:clamp(p*5-i+1,0,1);g.visible=f>.001;g.position.y=(1-f)*1.1;g.scale.y=.001+.999*f})
 }
 function change(i,value=0){
 stage.classList.toggle('playback',!!i);$('#returnMap').hidden=!i;$('.routeMini').style.display=i===1?'block':'none';resize()
 mode=i;setPlay(false);reset();press('#modes',mode)
 city.visible=i!==2;trail.visible=i===0;marks.hidden=i!==0;$('#overview').hidden=i!==0;$('#timeline').hidden=i===0
 groups.slice(1,7).forEach(g=>{g.visible=true;g.position.y=0;g.scale.y=1})
 $('#steps').innerHTML=stopNames[i].map(s=>'<button>'+s+'</button>').join('')
 group('#steps',k=>{setPlay(false);reset();scrub(stops[mode][k])})
 note.textContent=i===2?'Simulasi tahapan berdasarkan denah Alternatif 1 dan video fasad. Urutan ini bersifat ilustratif.':'Maket ini menunjukkan urutan belokan dari jalan raya ke rumah. Lebar gang, posisi rumah dan bangunan sekitar merupakan perkiraan.'
 V.style.background=i===1?'linear-gradient(#89b3d3,#ebf1f3 62%)':i===2?'radial-gradient(ellipse at 50% 60%,#d7dbd6,#f1f2ee)':'#e8e8e1'
 scene.fog=i===2?null:new T.Fog(i===1?0xdce6ea:0xe8e8e1,i===1?29:66,i===1?95:170)
 const r=i===2?12:68;Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r});sun.shadow.camera.updateProjectionMatrix()
 scrub(value)
 }
 group('#modes',i=>change(i));change(0)
 $('#returnMap').onclick=()=>change(0)
 $('#openPlan').onclick=()=>{if(stage.classList.contains('wide'))$('#full').click();selectHome(0)}
 const pins=[['Jl. Raya Lenteng Agung',15,1,53,0],['Jl. SD',30,1,29,.35],['Gg. SD',18,1,7.2,.76],['Rumah Selatan',0,8,0,1]].map(([title,x,y,z,v])=>{
 const b=document.createElement('button');b.textContent=title;b.className='point';b.onclick=()=>change(1,v);marks.append(b);return [b,vec(x,y,z)]})
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('wide'))$('#full').click()})
 $('#full').onclick=()=>{const full=stage.classList.toggle('wide');$('#full').setAttribute('aria-label',full?'Kecilkan':'Layar penuh');$('#full i').innerHTML=icon(full?'close':'expand');resize()}
 $('#reset').onclick=reset
 $('#zoomIn').onclick=()=>{zoom=Math.min(zoom*1.22,2.65);dirty=true}
 $('#zoomOut').onclick=()=>{zoom=Math.max(zoom/1.22,.66);dirty=true}
 $('#start').onclick=()=>{change(1);setPlay(true)}
 range.oninput=()=>{setPlay(false);reset();scrub(range.value/1000)}
 play.onclick=()=>{if(p>=1)scrub(0);reset();setPlay(!playing)}
 function rotate(dx,dy){yaw+=dx*.008;pitch=clamp(pitch+dy*.006,mode===1?-1.2:-.92,1.2);dirty=true}
 let drag=null
 V.onpointerdown=e=>{V.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];setPlay(false)}
 V.onpointermove=e=>{if(!drag)return;rotate((e.clientX-drag[0])*(mode===1?-1:1),e.clientY-drag[1]);drag=[e.clientX,e.clientY]}
 V.onlostpointercapture=()=>drag=null
 V.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();rotate(({ArrowRight:16,ArrowLeft:-16})[e.key]||0,({ArrowUp:15,ArrowDown:-15})[e.key]||0)}}
 function resize(){cam.aspect=V.clientWidth/V.clientHeight;renderer.setSize(V.clientWidth,V.clientHeight,false);dirty=true}
 new ResizeObserver(resize).observe(V);resize()
 function render(){
 if(mode===1){
 const j=cameras.findIndex((f,k)=>k&&p<=f[0]),a=cameras[j-1],b=cameras[j],t=(p-a[0])/(b[0]-a[0])
 const [,x,y,z,h,v]=a.map((n,k)=>T.MathUtils.lerp(n,b[k],k>3?t*t*(3-2*t):t))
 const endShift=clamp((p-.92)*12.5,0,1)*clamp((1.05-cam.aspect)*6,0,2.3);cam.position.set(x,y,z+endShift);const hd=h+yaw,vt=clamp(v+pitch,-1.36,1.36)
 cam.lookAt(x+Math.sin(hd),y+Math.tan(vt),z+endShift-Math.cos(hd))
 cam.fov=clamp(((cam.aspect<1?91:72)+clamp((p-.88)*100,0,12))/zoom,30,109)
 }else{
 const build=mode===2,center=build?vec(0,1.15+p*1.88,0):vec(15,1,28),h=(build?.49:-.44)-yaw,t=clamp((build?1.04-p*.68:.84)+pitch,.16,1.52)
 let radius=(build?25:98)*Math.max(1,(build?1.12:1.08)/cam.aspect)/zoom
 if(!build){radius=Math.min(147,radius);scene.fog.near=radius*.69;scene.fog.far=radius+74}
 cam.fov=build?39:cam.aspect<.8?47:39
 cam.position.copy(center).add(vec(radius*Math.sin(h)*Math.cos(t),radius*Math.sin(t),radius*Math.cos(h)*Math.cos(t)));cam.lookAt(center)
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 if(mode===0)for(let [b,pos]of pins){let pt=pos.clone().project(cam),x=(pt.x+1)*V.clientWidth/2,y=(1-pt.y)*V.clientHeight/2
 if(V.clientWidth<490&&b===pins[3][0])y-=24; b.style.left=clamp(x,b.offsetWidth/2+3,V.clientWidth-b.offsetWidth/2-3)+'px';b.style.top=y+'px';b.style.visibility=(pt.z>1||Math.abs(pt.x)>1.06||y<25||y>V.clientHeight-10)?'hidden':'visible'}
 renderer.render(scene,cam);dirty=false
 }
 let visible=true
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)setPlay(false)}).observe(stage)
 renderer.setAnimationLoop(now=>{if(!visible)return;if(playing){scrub(p+clamp(now-last,0,80)/(mode===2?11500:24500));last=now;if(p>=1)setPlay(false)}if(dirty)render()})
}
