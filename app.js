import {floorView} from './floor-view.js'
import {initTour} from './tour.js'
const asset=n=>'assets/'+n
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const paths={
pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1116 0ZM15 10a3 3 0 11-6 0 3 3 0 016 0',
calendar:'M4 5h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V6q0-1 1-1M7 3v5m10-5v5M3 10h18M7 14h2m3 0h2m3 0h1M7 17h2',
cube:'M12 2 22 7.5v10L12 23 2 17.5v-10ZM2 7.5 12 13l10-5.5M12 13v10M7 5l10 5.5',
play:'M6 4q0-2 2-1l12 8q1 1 0 2L8 21q-2 1-2-1Z',pause:'M7 4v16M17 4v16',
bed:'M2 20v-7h20v7M2 17h20M4 13V6q0-1 1-1h14q1 0 1 1v7M6 13V9h5v4m2 0V9h5v4',
bath:'M2 12h20M3 12l1 5q.4 2 3 2h10q2.6 0 3-2l1-5M5 12V5q0-4 4-2l1 1M8 7l4-4M6 19v2m12-2v2',
floor:'M2 8l10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
sun:'M17 12a5 5 0 11-10 0 5 5 0 0110 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',moon:'M21 14A9 9 0 0110 3a9.3 9.3 0 1011 11Z',
mouse:'M5 9a7 7 0 0114 0v6a7 7 0 01-14 0ZM12 6v4',rotate:'M5 7c-7 3-4 10 7 10s14-7 7-10M9 14l3 3-3 3M12 5v5',
menu:'M3 8h18M3 16h18',close:'M5 5l14 14M5 19 19 5',plus:'M4 12h16M12 4v16',minus:'M4 12h16',reset:'M4 5v6h6M4 11a8 8 0 118 9',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'}
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'
const press=(s,k)=>$$(s+' button').forEach((b,i)=>b.setAttribute('aria-pressed',k===i))
const group=(s,fn)=>$$(s+' button').forEach((b,i)=>b.onclick=()=>{press(s,i);fn(i)})
group('.times',i=>$('#beranda').classList.toggle('night',!!i))
const head=$('header'),menu=$('.mob')
menu.onclick=()=>menu.setAttribute('aria-expanded',head.classList.toggle('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target)){head.classList.remove('open');menu.setAttribute('aria-expanded',false)}})
function active(){let a=$$('main>section').filter(e=>e.getBoundingClientRect().top<innerHeight*.36).pop();$$('nav a').forEach(e=>e.classList.toggle('active',e.hash==='#'+a?.id))}
addEventListener('scroll',active,{passive:true});active()
const pop=$('#popup'),inside=$('#inside')
function show(html){inside.innerHTML=html;pop.showModal();pop.scrollTo(0,0)}
$('.close').onclick=()=>pop.close()
pop.onclick=e=>{if(e.target===pop)pop.close()}
pop.onclose=()=>inside.replaceChildren()
$$('.movie').forEach(b=>b.onclick=()=>{show($('#film').innerHTML);$('video').play().catch(()=>{})})
const gallery=[['abu','Tampak depan abu-abu'],['putih','Tampak samping putih'],['depan','Tampak depan oker'],['kiri','Sudut kiri'],['kanan','Sudut kanan']]
function enlarge(src,alt){show('<img src="'+src+'" alt="'+alt+'">');$('#inside img').onclick=e=>e.target.classList.toggle('big')}
gallery.forEach(([name,label])=>{let b=document.createElement('button');b.innerHTML='<img loading="lazy" src="'+asset(name+'.jpg')+'" alt="'+label+'"><i data-i="expand"></i>';b.onclick=()=>enlarge(b.querySelector('img').src,label);$('.gallery').append(b)})
$('#original').onclick=()=>enlarge($('#plan image').getAttribute('href'),'Denah dua lantai Alternatif 1')
$$('i[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
let unit=0,floor=0,room=0
// Pixel coordinates on the unrotated 1040 × 1600 original. The road is at the left edge.
const data=[
[['Ruang keluarga','Dari teras, ruang duduk menyambung langsung ke meja makan tanpa sekat.',[415,120,624,127,624,229,415,238],[427,550,634,547,634,647,427,668]],
['Kamar bawah','Satu kamar di lantai dasar memberi pilihan untuk anggota keluarga yang ingin menghindari tangga.',[470,238,626,231,629,386,474,392],[475,396,630,391,634,543,479,549]],
['Ruang makan','Meja untuk empat orang berada di antara ruang duduk dan dapur.',[625,128,728,133,728,226,625,229],[635,545,742,540,742,636,635,646]],
['Dapur','Area memasak mengikuti dinding luar di bagian belakang rumah.',[729,134,850,139,851,222,729,226],[743,540,853,534,854,621,744,635]],
['Kamar mandi','Kamar mandi bawah bersebelahan dengan tangga.',[631,341,730,337,731,383,632,386],[634,390,732,387,733,434,634,437]],
['Teras & taman','Jalur masuk pejalan kaki berada di sisi taman depan.',[270,114,411,120,411,240,270,244],[270,554,422,551,425,668,270,686]],
['Carport','Satu tempat parkir digambar di depan kamar bawah. Lebar akses gang pada maket bersifat ilustratif.',[267,247,466,241,471,391,267,397],[267,402,470,397,475,548,267,553]]],
[['Kamar depan','Kamar di sisi jalan memiliki akses langsung ke balkon pribadi.',[441,922,621,929,624,1077,444,1086],[452,1299,632,1295,640,1439,457,1459]],
['Balkon','Balkon di atas teras menghadap ke jalan depan rumah.',[378,919,437,921,440,1086,382,1090],[391,1303,448,1300,452,1459,395,1465]],
['Kamar belakang','Kamar ketiga berada di ujung lorong, terpisah dari kamar depan oleh area tangga.',[730,935,850,938,850,1070,732,1076],[744,1292,851,1290,852,1417,747,1428]],
['Kamar mandi','Kedua kamar di lantai atas berbagi kamar mandi di sisi lorong.',[627,930,727,934,727,1000,628,1003],[641,1371,738,1364,740,1430,645,1438]],
['Tangga','Tangga di tengah rumah menghubungkan lantai dasar dengan lorong kedua kamar.',[629,1081,731,1078,733,1180,630,1183],[633,1190,735,1187,738,1285,636,1288]]]]
const updateFloor=floorView({$,press,group,asset,enlarge,select:(u,k)=>{unit=u;room=k;draw()}})
function draw(){
 press('#units',unit);press('#floors',floor)
 const rows=data[floor],plan=$('#plan'),offset=floor?800:0
 updateFloor({unit,room,floor,rows})
 plan.innerHTML='<g transform="translate(-'+offset+' 1040) rotate(-90)"><image href="'+asset('denah.jpg')+'" width="1040" height="1600"/>'+[0,1].map(u=>rows.map((r,j)=>'<polygon class="zone '+(u===unit&&j===room?'selected':'')+'" points="'+r[2+u].join(' ')+'" data-u="'+u+'" data-j="'+j+'" tabindex="0" role="button" aria-label="'+r[0]+(u?' kanan':' kiri')+'"><title>'+r[0]+'</title></polygon>').join('')).join('')+'</g>'
 $$('.zone').forEach(z=>{z.onclick=()=>{unit=+z.dataset.u;room=+z.dataset.j;draw()};z.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();z.onclick();$$('.zone')[unit*rows.length+room].focus({preventScroll:true})}}})
 $('#detail').innerHTML='<h3>'+rows[room][0]+'</h3><p>'+rows[room][1]+'</p>'
 $('#rooms').innerHTML=rows.map((r,j)=>'<button aria-pressed="'+(j===room)+'">'+r[0]+'</button>').join('')
 group('#rooms',i=>{room=i;draw();$$('#rooms button')[i].focus({preventScroll:true})})
}
group('#units',i=>{unit=i;draw()});group('#floors',i=>{floor=i;room=0;draw()});draw()
function selectHome(i){unit=i;floor=0;room=0;draw();location.hash='denah'}
$$('.pin').forEach(b=>b.onclick=()=>selectHome(+b.dataset.unit))
const watcher=new IntersectionObserver(entries=>{if(!entries.some(e=>e.isIntersecting))return;watcher.disconnect();initTour({$,group,press,icon,selectHome})},{rootMargin:'400px'})
watcher.observe($('#tur'))
