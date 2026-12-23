import {ikon} from './ikon.js';
import {T,make,room,lights,setMood,glow,tex} from './models.js';
import {wake,sfx,setMute} from './sound.js';
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(t,x,p,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;p?.append(e);return e};

/* ===== angka rancangan: dipakai game DAN ditampilkan di halaman ===== */
const C={speed:6.6,dashDist:4.8,dashT:.18,inv:.24,range:9,tether:3,bind:20,hp:100,en:100,pakai:{dash:20,ikat:18,jurus:45},pulih:17,jeda:.45,tukar:[18,45]};
/* atk = lama tiap tebasan, luka, jangkauan, lebar sudut; urutan: tebasan 1, 2, 3, tebasan dash */
const WP={
 arit:{n:'Arit',d:'Seimbang. Tebasan ketiga memutar dan mengenai semua sisi.',atk:[.26,.24,.44,.3],dmg:[14,14,26,24],reach:2.4,arc:[1.3,1.3,9,.85],j:'Panen',jd:'Dua putaran lebar, mendorong semua hantu di sekitar.'},
 celurit:{n:'Celurit',d:'Sepasang dan paling cepat, tapi harus menempel ke hantu.',atk:[.16,.16,.3,.24],dmg:[9,9,19,18],reach:2,arc:[1.4,1.4,9,1],j:'Kilat',jd:'Melesat menebas sampai lima hantu terdekat berturut-turut.'},
 tombak:{n:'Tombak',d:'Paling jauh dan paling sakit, tapi lambat dan sempit.',atk:[.36,.34,.5,.32],dmg:[21,21,33,30],reach:3.8,arc:[.36,.36,1.6,.42],j:'Tembus',jd:'Menerjang lurus dan menusuk semua hantu di jalurnya.'}};
const MOVES=[
 ['Gratis','Tebas (J)','Tiga tebasan berantai. Pukulan yang kena mengembalikan sedikit tenaga.'],
 [`${C.pakai.dash} tenaga`,'Dash (Spasi)',`${C.dashDist} m dalam ${C.dashT} detik, kebal, dan bisa melompati kolam. Tekan J saat dash untuk menerjang.`],
 [`${C.pakai.ikat} tenaga`,'Selendang (K)','Ikat hantu, lalu K lagi untuk menarik atau mengadunya. Ke tiang merah, Raras berayun.'],
 [`${C.pakai.jurus} tenaga`,'Jurus (L)','Tiap senjata punya jurus sendiri: Panen, Kilat, atau Tembus.'],
 [`${C.pulih} per detik`,'Tenaga pulih','Mulai mengisi setelah '+C.jeda+' detik tanpa memakai tenaga.'],
 [`${C.tukar[0]} darah`,'Tukar (R)',`Bayar darah untuk ${C.tukar[1]} tenaga seketika, saat sedang terdesak.`],
 ['x1,5','Hindar tepat','Dash tepat saat serangan masuk: waktu melambat, tenaga dash kembali, tebasan berikutnya lebih sakit.'],
 ['+30 tenaga','Lepaskan (E)','Melepas hantu yang lemah mengisi tenaga. Menghabisinya dengan J hanya memberi 6 darah.']];
for(const[a,b,c]of MOVES){const d=el('div',null,$('moves'));el('strong',a,d);el('h3',b,d);el('p',c,d)}

const BOON=[
 {id:'nafas',n:'Napas panjang',e:'Tenaga pulih 60% lebih cepat',m:'Nama teman kecil',f:'Satu nama di cerita jadi kosong'},
 {id:'dmg',n:'Arit membara',e:'Tebasan 40% lebih sakit',m:'Wajah Ayah',f:'Potret Ayah di cerita jadi kosong'},
 {id:'dash',n:'Kaki angin',e:'Dash hanya makan separuh tenaga',m:'Lagu Ibu',f:'Senandung di tempat istirahat berhenti'},
 {id:'bind',n:'Simpul mati',e:'Hantu yang diadu pingsan 2 kali lebih lama',m:'Nama adik',f:'Tujuan berubah dari "Cari Bayu" jadi "Cari ____"'},
 {id:'skin',n:'Kulit batu',e:'Luka berkurang 35%',m:'Jalan pulang',f:'Nama ruangan hilang dari layar'}];
for(const b of BOON){const r=el('tr',null,$('mem'));for(const k of['n','e','m','f'])el('td',b[k],r)}

const INFO={
 raras:{n:'Raras',sub:'Tokoh utama, 19 tahun',d:[['Senjata','Arit, sepasang celurit, atau tombak, ditambah selendang merah'],['Bentuk','Pelindung bahu emas, kain batik terbuka di depan supaya langkahnya bebas, rambut kuncir yang ikut bergerak'],['Rahasia','Ia sudah mati sebelum permainan dimulai']]},
 pocong:{n:'Pocong',hp:80,sub:'Pelompat',d:[['Serangan','Merunduk, lalu melompat dan mendarat di lingkaran merah'],['Cara lawan','Dash keluar lingkaran, balas saat ia mendarat'],['Dilepas','Raras memotong tali kafannya'],['Petunjuk','Ia selalu membelakangi gerbang, seperti menjaga']]},
 tuyul:{n:'Tuyul',hp:46,sub:'Pengganggu',d:[['Serangan','Lari berkelok, memukul, lalu kabur'],['Cara lawan','Ikat dengan selendang supaya berhenti lari'],['Dilepas','Raras mengembalikan buntalan curiannya'],['Petunjuk','Isi buntalannya barang milik warga yang masih hidup']]},
 kunti:{n:'Kuntilanak',hp:78,sub:'Penyerang jarak jauh',d:[['Serangan','Menjerit dan melepas 3 gelombang suara'],['Cara lawan','Ia menghilang kalau didekati, jadi tarik dengan selendang'],['Dilepas','Raras menyisir rambutnya'],['Petunjuk','Jeritannya kata "balik" yang diperpanjang']]},
 genderuwo:{n:'Genderuwo',hp:300,sub:'Badan besar',d:[['Serangan','Angkat dua tangan, lalu hantam area luas'],['Cara lawan','Terlalu berat ditarik. Selendang justru menarik Raras ke belakangnya'],['Dilepas','Raras mencabut paku di punggungnya'],['Petunjuk','Ia berhenti mengejar kalau Raras menjauhi gerbang']]},
 banaspati:{n:'Banaspati',hp:95,sub:'Penyeruduk',d:[['Serangan','Meluncur lurus dan meninggalkan api'],['Cara lawan','Ikat saat meluncur, lalu adu dengan genderuwo'],['Dilepas','Raras menutup apinya dengan selendang'],['Petunjuk','Apinya tidak pernah membakar Juru Kunci']]},
 juru:{n:'Juru Kunci',hp:1500,sub:'Penjaga terakhir',d:[['Serangan','Hantaman tongkat, lalu 10 lentera ke segala arah'],['Cara lawan','Ia baru melawan setelah dipukul'],['Rahasia','Ia Bayu, adik Raras, yang meninggal tua dan memilih menjaga kakaknya'],['Petunjuk','Pergelangan kirinya diikat kain merah dari selendang yang sama']]},
 nyai:{n:'Nyai Sedasa',sub:'Pemberi kekuatan, musuh sebenarnya',d:[['Peran','Menawarkan kekuatan seusai tiap ruangan'],['Bentuk','Di awal hanya dua tangannya yang terlihat. Delapan sisanya muncul satu per satu tiap ingatan dibayar'],['Rahasia','Ia pemilik perjanjian dan peniru suara Bayu'],['Arti nama','Sedasa berarti sepuluh dalam bahasa Jawa krama']]}};
const SOULS={pocong:['Karto. Kunci lumbung masih kusimpan.','Aku yang menggali sumur ini.','Tolong, jangan naik.'],tuyul:['Ini punya Mbok Darmi.','Kakak yang kemarin juga, ya?','Aku cuma disuruh.'],kunti:['Balik, Nduk. Balik.','Anakku lahir setelah kamu keluar.'],genderuwo:['Aku mandor pabrik ini. Aku ingat wajahmu.'],banaspati:['Rumahku yang pertama kamu datangi.','Dingin. Akhirnya dingin.']};
const ROOMS=[
 {n:'Dasar sumur',s:90,v:[['pocong','pocong','pocong'],['pocong','pocong','tuyul','tuyul'],['pocong','pocong','pocong','kunti']],l:'Belajar dash dan membaca lingkaran merah.',b:'Halaman bundar dengan kolam di tengah, dua teras samping, dan satu ceruk. Kolamnya bisa dilompati dengan dash.',c:'Nama warga terukir di batu. Satu nama bertambah tiap Raras menang.'},
 {n:'Kebun bambu',s:110,v:[['tuyul','tuyul','tuyul','tuyul','pocong'],['tuyul','tuyul','kunti','kunti'],['tuyul','tuyul','tuyul','pocong','pocong','kunti']],l:'Belajar mengikat musuh yang susah dikejar.',b:'Empat petak yang bersambung, dipotong parit. Rumpun bambu memagari sisi belakang.',c:'Barang curian tuyul berasal dari rumah yang masih ditempati.'},
 {n:'Makam kemboja',s:130,v:[['kunti','kunti','pocong','pocong'],['pocong','pocong','pocong','banaspati','kunti'],['kunti','kunti','kunti','pocong','pocong','banaspati']],l:'Memilih target: dekati pelempar atau urus pelompat dulu.',b:'Empat teras makam. Nisan menahan jeritan kuntilanak, liang terbuka memotong jalur lari.',c:'Satu nisan masih kosong, ukurannya pas untuk Raras.'},
 {n:'Pabrik gula tua',s:150,v:[['genderuwo','banaspati'],['banaspati','banaspati','kunti','tuyul','tuyul'],['genderuwo','genderuwo','banaspati','kunti']],l:'Memakai musuh sebagai senjata dengan mengadu mereka.',b:'Lantai pabrik dengan tiga kolam gula mendidih, plus ruang ketel dan gudang di samping.',c:'Mandornya mengenali Raras dari kedatangan sebelumnya.'},
 {n:'Gerbang desa',s:180,v:[['juru']],l:'Ujian semua gerakan, melawan penjaga yang tidak mau bertarung.',b:'Jalan panjang berlentera menuju lapangan bundar. Gapura bentar menunggu di ujungnya.',c:'Ia hanya bilang "Jangan pulang" dan tidak menyerang duluan.'}];
for(const q of ROOMS)q.w=q.v.flat();

/* ===== omongan dan gumaman ===== */
const NADA={raras:[236,'triangle'],pocong:[98,'sawtooth'],tuyul:[430,'square'],kunti:[318,'triangle'],genderuwo:[60,'sawtooth'],banaspati:[128,'sawtooth'],juru:[104,'triangle'],nyai:[262,'sine']};
const GUMAM={
 raras:{diam:['Bayu, tunggu Mbak.','Hmm... sepi.','Dingin sekali di sini.','Selangkah lagi.','Suara itu... dari atas?'],kena:['Akh!','Ugh...','Sakit.'],lemah:['Belum. Jangan sekarang.','Napasku...'],bunuh:['Maaf.','Minggir.','Cukup.'],lepas:['Pulanglah.','Sudah, istirahat.'],habis:['Tenagaku habis...','Tunggu, napas dulu.']},
 pocong:{diam:['Mmmh... mmh...','Ikatannya... kencang...','Jangan naik...'],serang:['Hmmph!','Mmmrh!'],kena:['Mmh!'],lemah:['Talinya... tolong...']},
 tuyul:{diam:['Hihihi.','Punyaku! Punyaku!','Ssst, jangan bilang.'],serang:['Kejar aku!','Hihi!'],kena:['Aduh!','Aaa!'],lemah:['Ampun, Kak...']},
 kunti:{diam:['Nina bobo... oh...','Hihihihi...','Anakku di mana...'],serang:['Baaaalik!'],kena:['Hhh!'],lemah:['Rambutku... kusut...']},
 genderuwo:{diam:['Hrrrm.','Siapa... masuk...','Grrh. Kerja. Kerja.'],serang:['HRRAAH!'],kena:['Hrh.'],lemah:['Pakunya... cabut...']},
 banaspati:{diam:['Panas... panas...','Kkkrrsss...'],serang:['BAKAR!'],kena:['Ksss!'],lemah:['Padamkan...']},
 juru:{diam:['Hhh. Lagi-lagi.','Sudah berapa kali, ya...'],serang:['Kembali ke bawah!','Maafkan aku.'],kena:['Hmm.','Tidak apa-apa.'],lemah:['Mbak...']}};
const BL=[];
function say(o,k,text,ms=2200){let b=BL.find(q=>q.o==o);if(!b){if(BL.length>3)BL.shift().el.remove();b={o,el:el('div',null,$('bub'))};BL.push(b)}b.el.textContent=text;b.el.className=k=='raras'?'aku':'';b.t=ms/1000;const[f,ty]=NADA[k]??NADA.raras;sfx('gumam',{f,ty,n:Math.min(7,1+Math.round(text.length/6))})}
let jedaOmong=2;const gumam=(o,k,jenis,peluang=1)=>{const l=GUMAM[k]?.[jenis];if(!l||!S.on||Math.random()>peluang||jedaOmong>0&&peluang<1)return;jedaOmong=2.6;say(o,k,l[Math.floor(Math.random()*l.length)],jenis=='kena'?900:2100)};
const bp3=new T.Vector3;function balon(dt){jedaOmong-=dt;if(S.on&&!S.over&&jedaOmong<-2.2){const c=S.E.filter(e=>e.st!='weak'&&e.st!='lahir'&&D(e,P)<13),e=c[Math.floor(Math.random()*(c.length+.6))];e?gumam(e,e.k,'diam'):gumam(P,'raras','diam')}
 for(const b of[...BL]){b.t-=dt;if(b.t<=0||!S.on){b.el.remove();BL.splice(BL.indexOf(b),1);continue}bp3.set(b.o.x,(b.o.o?.h??1.8)+(b.o.bar?.85:.4),b.o.z).project(A.cam);b.el.style.transform=`translate(${((bp3.x+1)/2*A.w).toFixed(1)}px,${((1-bp3.y)/2*A.h).toFixed(1)}px) translate(-50%,-100%)`;b.el.style.opacity=Math.min(1,b.t*5)}}

/* ===== tampilan 3D bersama ===== */
function view(cv,fov){const r=new T.WebGLRenderer({canvas:cv,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.5:2));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;const scene=new T.Scene,cam=new T.PerspectiveCamera(fov,1,.1,200),v={r,scene,cam,on:false,w:1,h:1};
 const fit=()=>{v.w=cv.clientWidth||1;v.h=cv.clientHeight||1;r.setSize(v.w,v.h,false);cam.aspect=v.w/v.h;cam.updateProjectionMatrix();v.paint?.()};v.ro=new ResizeObserver(fit);v.ro.observe(cv);fit();v.io=new IntersectionObserver(e=>v.on=e.at(-1).isIntersecting,{rootMargin:'80px'});v.io.observe(cv);return v}
const drop=o=>{o.traverse(m=>{if(!m.geometry?.userData.simpan)m.geometry?.dispose()});o.removeFromParent()};

/* ===== arena ===== */
const A=view($('cv'),34),W=A.scene;const sun=lights(W,19),sunO=sun.position.clone();
let S={room:0,E:[],H:[],shots:[],fx:[],paid:new Set,freed:0,on:false,over:false},rm,P,time=0,scale=1,stop=0,shake=0,keys={},stick={x:0,z:0};
const redM=new T.MeshBasicMaterial({color:'#ff2f1c',transparent:true,opacity:.42,depthWrite:false,fog:false}),redL=new T.MeshBasicMaterial({color:'#ff5a3c',depthWrite:false,fog:false});
const ringG=new T.RingGeometry(.93,1,48).rotateX(-1.57),discG=new T.CircleGeometry(1,40).rotateX(-1.57);
const link=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:'#c4211a'}));link.visible=false;W.add(link);
const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
let toastT;const toast=(s,ms=2600)=>{$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('show'),ms)};

function load(i,fresh){S.room=i;S.over=false;$('offer').classList.remove('show');for(const e of S.E){drop(e.o.g);if(e.bar)drop(e.bar)}for(const h of S.H)drop(h.g);for(const s of S.shots)drop(s.g);for(const f of S.fx)drop(f.g);S.E=[];S.H=[];S.shots=[];S.fx=[];S.tether=null;if(rm)rm.free();for(const b of BL)b.el.remove();BL.length=0;
 rm=room(i);W.add(rm.g);W.background=new T.Color(rm.sky);W.fog=new T.Fog(rm.sky,26,54);S.spawnQ=[];
 if(!P){P={o:make.raras(W),x:0,z:0,wp:'arit',emax:C.en};W.add(P.o.g)}
 Object.assign(S,{kx:0,kz:0,slo:0,zoom:0,own:null});Object.assign(P,{pd:0,crit:1,critT:0,critHit:0,buf:null,lv:0,x:rm.start[0],z:rm.start[1],f:Math.PI,st:'free',t:0,inv:1,combo:0,cc:0,kcd:0,tk:0,wait:0,q:false,emax:fresh?C.en:P.emax,hp:fresh?C.hp:Math.min(C.hp,P.hp+25)});
 P.en=P.emax;S.wave=0;S.fase=0;if(rm)look.set(P.x,1,P.z);time=0;tutup();if(S.mauTut){S.mauTut=0;latih(0)}else wave();hud();if(S.on){if(S.tut==null)toast(ROOMS[i].n);if(i==4)setTimeout(()=>S.E[0]&&say(S.E[0],'juru','Jangan pulang.',3200),1200)}}
/* titik acak di lantai yang lapang, tidak menempel ke pemain */
function titik(a,b){for(let i=0;i<60;i++){const q=Math.random()*6.283,l=a+Math.random()*(b-a),x=P.x+Math.sin(q)*l,z=P.z+Math.cos(q)*l;if(rm.walk(x,z)<-1.1&&!rm.col.some(c=>Math.hypot(c[0]-x,c[1]-z)<c[2]+.9))return[x,z]}return[0,0].map((_,i)=>rm.start[i])}
function wave(){const i=S.room,l=ROOMS[i].v[S.wave];l.forEach((k,j)=>{if(k=='juru'){const[x,z]=[1.4,-1.4];return spawn(k,x,z,1)}let x,z;if(!S.wave){const a=-Math.PI/2+(j-(l.length-1)/2)*.42,q=rm.start;[x,z]=[q[0]+Math.cos(a)*7.5,q[1]+Math.sin(a)*7.5];if(rm.walk(x,z)>-1||rm.col.some(c=>Math.hypot(c[0]-x,c[1]-z)<c[2]+.8))[x,z]=titik(6,10)}else[x,z]=titik(5.5,10);spawn(k,x,z,.5+j*.3)})}
function spawn(k,x,z,wait){const o=make[k]();W.add(o.g);const e={k,o,x,z,hp:INFO[k].hp,max:INFO[k].hp,f:0,st:S.on&&k!='juru'?'lahir':'move',t:S.on&&k!='juru'?.55+wait*.5:wait,kx:0,kz:0,stun:0,fl:0,y:0,s:{},calm:k=='juru',heavy:k=='genderuwo'||k=='juru',fly:k=='kunti'||k=='banaspati',rad:k=='genderuwo'?.85:k=='juru'?.65:.45,n:0};if(e.st=='lahir')o.g.visible=false;S.E.push(e)}

/* ===== tombol sentuh bergambar ===== */
const SENTUH=matchMedia('(pointer:coarse)').matches,TB={};for(const[k,n]of[['j','Tebas'],[' ','Dash'],['k','Selendang'],['l','Jurus'],['e','Lepaskan hantu'],['r','Tukar darah jadi tenaga']]){const b=TB[k]=el('button',null,$('touch'));b.dataset.k=k;b.setAttribute('aria-label',n)}
const pasangIkon=()=>{for(const k in TB)TB[k].innerHTML=ikon(k,P.wp)};

/* ===== tutorial =====
   k = tombol, t = judul, d = penjelasan, n = target hitungan, ukur(q) menambah q.n saat pemain melakukannya */
const baru=(q,s)=>P.st==s&&(q.st!=s||P.t<q.pt);
const LATIH=[
 {k:'gerak',t:'Bergerak',d:['Pakai WASD atau panah untuk jalan keliling.','Geser lingkaran di kiri bawah untuk jalan keliling.'],n:5,ukur:(q,dt)=>{if(aim()&&P.st=='free')q.n+=dt*C.speed/1.6}},
 {k:'j',t:'Tebas',d:['Tekan J atau klik kiri. Tiga tekanan beruntun jadi satu rangkaian. Tebasan tidak makan tenaga.','Tekan tombol senjata. Tiga tekanan beruntun jadi satu rangkaian. Tebasan tidak makan tenaga.'],n:3,ukur:q=>{if(baru(q,'atk'))q.n++}},
 {k:' ',t:'Dash',d:['Tekan Spasi sambil bergerak. Raras kebal sesaat dan bisa melompati kolam. Makan 20 tenaga.','Tekan tombol panah sambil bergerak. Raras kebal sesaat dan bisa melompati kolam. Makan 20 tenaga.'],n:2,ukur:q=>{if(baru(q,'dash'))q.n++}},
 {k:'k',t:'Selendang',d:['Tekan K untuk mengikat pocong, lalu K sekali lagi untuk menariknya.','Tekan tombol selendang untuk mengikat pocong, lalu sekali lagi untuk menariknya.'],n:2,ukur:q=>{P.en=Math.max(P.en,40);if(S.tether&&!q.teth)q.n=1;else if(!S.tether&&q.teth)q.n=P.st=='throw'?2:0}},
 {k:'l',t:'Jurus',d:['Tekan L. Jurus tergantung senjatanya dan makan 45 tenaga.','Tekan tombol jurus. Jurus tergantung senjatanya dan makan 45 tenaga.'],n:1,ukur:q=>{if(baru(q,'jur'))q.n++}},
 {k:'r',t:'Tukar darah',d:['Tenaga lo hampir habis. Tekan R untuk membayar 18 darah jadi 45 tenaga.','Tenaga lo hampir habis. Tekan tombol tetes darah untuk membayar 18 darah jadi 45 tenaga.'],n:1,siap:()=>P.en=5,ukur:q=>{if(P.tk>0&&!(q.tk>0)&&P.en>=40)q.n++;else if(P.tk<=0&&P.en>12)P.en=12}},
 {k:' ',t:'Hindari serangan',d:['Sekarang pocongnya menyerang. Dash saat lantai menyala merah.','Sekarang pocongnya menyerang. Dash saat lantai menyala merah.'],n:1,siap:()=>{for(const e of S.E)e.jinak=0},ukur:q=>{if(baru(q,'dash')&&S.E.some(e=>e.st=='wind'||e.st=='act'))q.n++}},
 {k:'e',t:'Lepaskan hantu',d:['Pocong ini sudah lemah. Dekati lalu tekan E: arwahnya bebas dan lo dapat 30 tenaga.','Pocong ini sudah lemah. Dekati lalu tekan tombol hantu: arwahnya bebas dan lo dapat 30 tenaga.'],n:1,siap:()=>S.freed=0,ukur:q=>{for(const e of S.E)if(D(e,P)>6&&e.st!='lahir'){[e.x,e.z]=titik(2.5,3.5);puff(e.x,e.z,'#fff1b8',10)}for(const e of S.E)if(e.st=='weak')e.t=6;else if(e.st!='lahir'){e.hp=1;hit(e,5,P.x,P.z,0)}if(S.freed)q.n++}}];
const sudahLatih=()=>{try{return localStorage.getItem('selapan-latih')}catch{return S.pernah}};
function tutup(){S.tut=null;$('tut').classList.remove('show');for(const k in TB)TB[k].classList.remove('ini')}
function latih(i){const L=LATIH[i];S.tut=i;S.tq={n:0,st:P.st,pt:0,tk:P.tk,teth:S.tether,jeda:0};S.told=1;P.en=P.emax;P.hp=Math.max(P.hp,70);L.siap?.();
 $('tuti').innerHTML=ikon(L.k,P.wp);$('tutn').textContent=`${i+1} dari ${LATIH.length}`;$('tutt').textContent=L.t;$('tutd').textContent=L.d[+SENTUH];$('tutb').style.transform='scaleX(0)';$('tut').classList.add('show');$('tut').classList.remove('beres');for(const k in TB)TB[k].classList.toggle('ini',k==L.k)}
function latihTick(dt){const q=S.tq,L=LATIH[S.tut];if(S.tut&&!S.E.length){const[x,z]=titik(3.5,5);spawn('pocong',x,z,0);const e=S.E[0];e.jinak=S.tut<6;e.hp=e.max=999}
 if(q.jeda){if((q.jeda-=dt)<=0)S.tut+1<LATIH.length?latih(S.tut+1):selesaiLatih();return}
 L.ukur(q,dt);q.st=P.st;q.pt=P.t;q.tk=P.tk;q.teth=S.tether;$('tutb').style.transform=`scaleX(${Math.min(1,q.n/L.n)})`;if(q.n>=L.n){q.jeda=.9;sfx('perfect');$('tut').classList.add('beres')}}
function selesaiLatih(){try{localStorage.setItem('selapan-latih','1')}catch{S.pernah=1}load(0,1);toast('Latihan selesai. Hantu sungguhan datang.',2600);$('cv').focus({preventScroll:true})}

function goal(){const g=$('goal');g.textContent='';el('b',S.paid.has('bind')?'Cari ____':'Cari Bayu',g);g.append(S.paid.has('skin')?'':', '+ROOMS[S.room].n.toLowerCase())}
function hud(){goal();$('hp').style.transform=`scaleX(${Math.max(0,P.hp)/C.hp})`;$('en').style.transform=`scaleX(${Math.max(0,P.en)/P.emax})`;$('hpn').textContent=Math.max(0,Math.ceil(P.hp));$('enn').textContent=Math.floor(P.en);$('st').textContent=S.tether?'Selendang mengikat, '+(SENTUH?'tekan lagi':'K')+' untuk menarik':P.en>=C.pakai.jurus?`Jurus ${WP[P.wp].j} siap`:P.hp>C.tukar[0]+4?(SENTUH?'Bisa':'R:')+' tukar darah jadi tenaga':'Tenaga sedang pulih';$('cnt').textContent=`Hantu ${S.E.length}, dilepas ${S.freed}`;const c={' ':biaya('dash'),k:S.tether?0:biaya('ikat'),l:biaya('jurus')};for(const k in TB)TB[k].classList.toggle('redup',k=='r'?P.hp<=C.tukar[0]+4||P.en>=P.emax:k=='e'?!S.E.some(e=>e.st=='weak'&&e.k!='juru'&&D(e,P)<2.4):P.en<(c[k]??0))}
/* semua pemakaian tenaga lewat sini */
const biaya=k=>C.pakai[k]*(k=='dash'&&S.paid.has('dash')?.5:1);
function bayar(k){const c=biaya(k);if(P.en<c){if(!(P.lt>0)){P.lt=.9;sfx('habis');number(P.x,P.z,'Tenaga kurang');gumam(P,'raras','habis',.5);const b=$('en').parentNode;b.classList.remove('kurang');void b.offsetWidth;b.classList.add('kurang')}return false}P.en-=c;P.wait=C.jeda;return true}
const isi=n=>P.en=Math.min(P.emax,P.en+n);
function tukar(){if(P.st=='dead'||S.over||P.tk>0||P.en>=P.emax)return;if(P.hp<=C.tukar[0]+4){number(P.x,P.z,'Darah kurang');P.tk=.6;return}P.tk=1.2;P.hp-=C.tukar[0];isi(C.tukar[1]);sfx('tukar');number(P.x,P.z,'+'+C.tukar[1],1);puff(P.x,P.z,'#ffd23c',14,1,3);puff(P.x,P.z,'#e0261c',8,1,2)}

function hazard(x,z,r,dur,dmg,after,stay=0){const g=new T.Group,a=new T.Mesh(ringG,redL),b=new T.Mesh(discG,redM);a.scale.setScalar(r);g.position.set(x,.05,z);g.add(a,b);W.add(g);S.H.push({g,b,x,z,r,dur,dmg,t:0,after,stay,own:S.own});if(!stay)sfx('warn')}
function shot(x,z,a,v,c){const g=new T.Group,m=new T.Mesh(new T.TorusGeometry(.26,.08,8,18),glow(c));m.rotation.y=a;g.add(m);g.position.set(x,1,z);W.add(g);S.shots.push({g,x,z,vx:Math.sin(a)*v,vz:Math.cos(a)*v,t:0})}
function puff(x,z,c,n=9,y=.8,up=2){for(let i=0;i<n;i++){const m=new T.Mesh(new T.IcosahedronGeometry(.05+Math.random()*.08,0),new T.MeshBasicMaterial({color:c})),a=Math.random()*6.283,v=1+Math.random()*3;m.position.set(x,y,z);W.add(m);S.fx.push({g:m,t:0,d:.45+Math.random()*.4,vx:Math.cos(a)*v,vy:up*Math.random()+.5,vz:Math.sin(a)*v})}}
const ARC=40;function crescent(a0,a1,r1,w){const ix=[];for(let j=0;j<ARC*2;j+=2)ix.push(j,j+1,j+2,j+1,j+3,j+2);const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array((ARC+1)*6),3));g.setIndex(ix);g.userData={a0,a1,r1,w};return g}
/* ujung depan dan ekor sabetan selalu meruncing mengikuti ayunan */
function sweep(g,b,h){const{a0,a1,r1,w}=g.userData,p=g.attributes.position;for(let i=0;i<=ARC;i++){const v=i/ARC,a=a0+(a1-a0)*(b+(h-b)*v),q=r1-w*Math.pow(Math.max(0,Math.sin(Math.pow(v,1.7)*Math.PI)),.8);p.setXYZ(i*2,Math.sin(a)*r1,0,Math.cos(a)*r1);p.setXYZ(i*2+1,Math.sin(a)*q,0,Math.cos(a)*q)}p.needsUpdate=true}
function tusuk(R,w=.34){const g=new T.Group;for(const[c,q,y]of[['#ff5a2c',1.5,0],['#fffdf2',.8,.03]]){const h=new T.BufferGeometry;h.setAttribute('position',new T.Float32BufferAttribute([0,0,R+.3,w*q,0,R*.55,-w*q,0,R*.55,w*.3*q,0,.4,-w*.3*q,0,.4],3));h.setIndex([0,1,2,1,3,4,1,4,2]);const m=new T.Mesh(h,new T.MeshBasicMaterial({color:c,transparent:true,side:T.DoubleSide,depthWrite:false,fog:false}));m.position.y=y;m.renderOrder=y?6:5;g.add(m)}g.position.set(P.x,1.1,P.z);g.rotation.y=P.f;W.add(g);S.fx.push({g,t:0,d:.16,fade:1})}
function slash(k,besar=0){const Rr=WP[P.wp].reach+besar;if(P.wp=='tombak'&&k!=2)return tusuk(Rr+(k==3?.8:0));const L=[[-1.35,1.35,Rr+.1,.75],[1.35,-1.35,Rr+.1,.75],[-3.6,2.9,Rr+.45,1+besar*.4],[-.5,.5,Rr+.9,1.7]][k],g=new T.Group;for(const[c,d,o]of[['#ff4a22',.18,.95],['#fffdf2',0,1]]){const m=new T.Mesh(crescent(L[0],L[1],L[2]+d,L[3]+d*.4),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false}));m.frustumCulled=false;sweep(m.geometry,0,.25);m.position.y=-d*.3;m.renderOrder=d?5:6;g.add(m)}
 g.position.set(P.x,1.05,P.z);g.rotation.set(k==1?.1:0,P.f,k==1?.2:k==0?-.2:0,'YXZ');W.add(g);S.fx.push({g,t:0,d:k==2?.3:.2,sweep:1})}
const numT={};function number(x,z,v,big){const id=v+(big?'!':'');const L=Math.max(1,String(v).length*.26),t=numT[id]??=tex(160*L,80,(q,w,h)=>{q.font=`600 ${big?66:50}px "Grenze Gotisch",serif`;q.textAlign='center';q.textBaseline='middle';q.lineWidth=11;q.lineJoin='round';q.strokeStyle='#16201d';q.strokeText(v,w/2,h/2);q.fillStyle=big?'#ffd23c':'#fffdf2';q.fillText(v,w/2,h/2)});const g=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,fog:false,transparent:true}));g.scale.set((big?1.7:1.25)*L,big?.85:.62,1);g.position.set(x+(Math.random()-.5)*.6,2.75,z);g.renderOrder=40;W.add(g);S.fx.push({g,t:0,d:.6,num:1,vx:(Math.random()-.5)*1.2,keep:1})}
const ghostM=new T.MeshBasicMaterial({color:'#ff3a22',transparent:true,opacity:.5,depthWrite:false});
function afterimage(){const o=P.o,bones=o.sk.bones.map(b=>{const q=new T.Object3D;q.matrixAutoUpdate=q.matrixWorldAutoUpdate=false;q.matrixWorld.copy(b.matrixWorld);return q}),m=new T.SkinnedMesh(o.mesh.geometry,ghostM);m.bindMode='detached';m.bind(new T.Skeleton(bones,o.sk.boneInverses),o.mesh.bindMatrix);m.frustumCulled=false;W.add(m);S.fx.push({g:m,t:0,d:.22,keep:1,still:1})}
const kick=(a,p)=>{S.kx+=Math.sin(a)*p;S.kz+=Math.cos(a)*p};

function hurt(d){d*=1.25;if(P.st=='dash'&&d>5&&P.pd<=0&&!S.over){P.pd=1.2;P.crit=1.5;P.critT=2.5;S.slo=.42;isi(biaya('dash'));sfx('perfect');number(P.x,P.z,'Tepat',1);puff(P.x,P.z,'#ffd23c',10,1,3);return}
 if(P.inv>0||P.st=='dead'||S.over)return;stop=.09;sfx('hurt');const hv=$('hurt');hv.classList.remove('go');void hv.offsetWidth;hv.classList.add('go');P.hp-=d*(S.paid.has('skin')?.65:1);if(S.tut!=null)P.hp=Math.max(25,P.hp);P.inv=.6;shake=.25;puff(P.x,P.z,'#c4211a',7);gumam(P,'raras',P.hp<30?'lemah':'kena',.5);if(P.hp<=0){P.st='dead';P.t=0;S.tether=null;toast('Satu selapan berlalu. Raras terbangun lagi di dasar sumur.',3400)}hud()}
function hit(e,d,x=P.x,z=P.z,push=5,pw=0){if(e.st=='gone'||e.st=='lahir')return;if(e.calm){e.calm=false;e.t=.8;say(e,'juru','Kalau begitu, maafkan aku.',2600)}
 if(pw<3&&P.crit>1&&push){d*=P.crit;P.critHit=1}d=Math.round(d*(S.paid.has('dmg')?1.4:1));e.hp-=d;e.fl=.09;e.sq=1;if(pw<3&&push)isi(2);gumam(e,e.k,'kena',.16);if(e.k=='juru'&&!S.fase&&e.hp<e.max*.55){S.fase=1;say(e,'juru','Kenapa selalu kembali, Mbak?',3000);sfx('warn');for(const q of['pocong','kunti','pocong'])spawn(q,...titik(6,10),.6)}const strong=pw>1;if(!e.heavy){e.flin=strong?.32:.17;if(strong&&e.st=='wind'){e.st='move';e.t=.7;S.H=S.H.filter(h=>h.own!=e||h.stay||h.done||(drop(h.g),false));number(e.x,e.z,'Batal',1)}}else if(strong)e.t+=.08;if(d>5)number(e.x,e.z,d,strong||P.critHit);const l=Math.hypot(e.x-x,e.z-z)||1,m=e.heavy?.15:1;e.kx+=(e.x-x)/l*push*m;e.kz+=(e.z-z)/l*push*m;puff(e.x,e.z,'#fffdf2',strong?10:5,1,strong?3:2);sfx(pw==3?'bind':'hit',strong?1:0);stop=Math.max(stop,strong?.1:.045);shake=Math.max(shake,strong?.16:.05);if(push)kick(Math.atan2(e.x-x,e.z-z),strong?.32:.12);
 if(e.hp<=0&&e.st!='weak'){sfx('weak');S.H=S.H.filter(h=>h.own!=e||h.stay||h.done||(drop(h.g),false));if(!S.E.some(q=>q!=e&&q.st!='weak')){S.slo=.6;S.zoom=.16}e.flin=0;e.st='weak';e.t=6;gumam(e,e.k,'lemah');e.s={weak:1};e.y=0;if(S.tether==e)S.tether=null;if(e.k=='juru')ending(e);else if(!S.told){S.told=1;toast(SENTUH?'Hantu ini lemah. Tombol hantu untuk melepas, tombol senjata untuk menghabisi.':'Hantu ini lemah. E untuk melepas, J untuk menghabisi.',4200)}}}
function remove(e,free){sfx(free?'free':'kill');if(!free){stop=.12;shake=.2}if(e.bar)drop(e.bar);e.st='gone';S.E=S.E.filter(q=>q!=e);const g=e.o.g;S.fx.push({g,t:0,d:free?1.3:.35,rise:free?1.6:-1.5,shrink:1});if(S.tether==e)S.tether=null;if(free){S.freed++;isi(30);puff(e.x,e.z,'#fff1b8',18,.6,4);const l=SOULS[e.k];say(e,e.k,l[Math.floor(Math.random()*l.length)],3600);jedaOmong=2.5}else{P.hp=Math.min(C.hp,P.hp+6);gumam(P,'raras','bunuh',.3);puff(e.x,e.z,'#c4211a',14)}hud();if(!S.E.length&&S.tut==null)setTimeout(()=>{if(S.on&&!S.E.length&&!S.over&&P.st!='dead'){if(S.wave<ROOMS[S.room].v.length-1){S.wave++;sfx('warn');wave();toast('Gelombang '+(S.wave+1)+' dari '+ROOMS[S.room].v.length,1500)}else{sfx('clear');offer()}}},900)}
const panel=(h,p,list)=>{S.over=true;$('oh').textContent=h;$('op').textContent=p;$('picks').textContent='';for(const[a,b,f]of list){const x=el('button',a,$('picks'));if(b)el('small',b,x);x.onclick=()=>{$('offer').classList.remove('show');$('cv').focus({preventScroll:true});f()}}$('offer').classList.add('show');$('picks').firstChild.focus({preventScroll:true})};
function offer(){const go=()=>load(S.room+1),l=BOON.filter(b=>!S.paid.has(b.id)).sort(()=>Math.random()-.5).slice(0,2),punya=BOON.filter(b=>S.paid.has(b.id)&&!(S.jual??=new Set).has(b.id)),j=punya[Math.floor(Math.random()*punya.length)];panel('Nyai Sedasa menawarkan bantuan',S.paid.has('bind')?'"Kamu mencari siapa tadi, Nduk?"':'"Ambil satu. Kamu cukup melupakan hal kecil."',[...l.map(b=>[b.n+': '+b.e.toLowerCase(),'Dibayar dengan ingatan: '+b.m,()=>{sfx('pick');S.paid.add(b.id);go();toast('Raras lupa: '+b.m)}]),...(j?[['Tukar '+j.n.toLowerCase()+' jadi 40 tenaga tambahan','Kekuatannya hilang, ingatannya tidak kembali',()=>{sfx('tukar');S.paid.delete(j.id);P.emax+=40;go();toast('Tenaga penuh sekarang '+P.emax)}]]:[]),['Tolak','Semua ingatan tetap utuh',go]])}
function ending(e){S.over=true;S.H.forEach(h=>drop(h.g));S.H=[];S.shots.forEach(h=>drop(h.g));S.shots=[];for(const q of[...S.E])if(q!=e){puff(q.x,q.z,'#fff1b8',10);if(q.bar)drop(q.bar);drop(q.o.g)}S.E=[e];say(e,'juru','Mbak, jangan pulang.',3000);setTimeout(()=>panel('Raras sampai di desa',S.paid.has('bind')?'Seorang anak laki-laki menatapnya ketakutan. Raras tidak ingat namanya. Layar gelap, lalu terdengar air menetes.':'Bayu berdiri di depan rumah, selamat, dan menatapnya ketakutan. Layar gelap, lalu terdengar air menetes.',[['Bangun di dasar sumur','Satu nama baru terukir di batu',()=>{S.paid.clear();S.freed=0;load(0,1)}]]),3000)}

function aim(){let x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stick.x,z=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+stick.z;const l=Math.hypot(x,z);return l>.15?{x:x/Math.max(1,l),z:z/Math.max(1,l),l}:null}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),ang=e=>Math.atan2(e.x-P.x,e.z-P.z);
function attack(at){if(P.st=='atk'){P.q=true;return}if(P.st!='free'&&P.st!='dash')return;const lunge=P.st=='dash'&&P.t>.03,w=!lunge&&S.E.find(e=>e.st=='weak'&&e.k!='juru'&&D(e,P)<2);if(w){P.f=ang(w);P.st='atk';P.combo=1;P.t=0;P.done=1;P.lv=0;P.q=false;slash(1);sfx('swing',1);remove(w,false);return}
 P.combo=lunge?3:P.cc>0?(P.combo+1)%3:0;const w_=WP[P.wp],m=aim(),want=at??(m?Math.atan2(m.x,m.z):P.f),n=S.E.filter(e=>e.st!='weak'&&e.st!='lahir'&&D(e,P)<w_.reach+(lunge?3.4:2.1)).map(e=>({e,s:D(e,P)+Math.abs(wrap(ang(e)-want))*(m||at!=null?2.2:.5)})).sort((a,b)=>a.s-b.s)[0]?.e;
 P.f=n&&Math.abs(wrap(ang(n)-want))<(m||at!=null?1.3:3.2)?ang(n):want;const gap=n?D(n,P)-n.rad-w_.reach*.46:0;P.lv=lunge?15:n?Math.max(0,Math.min(11,gap/(w_.atk[P.combo]*.4))):3.5;P.st='atk';P.t=0;P.done=0;P.q=false;if(lunge)P.inv=Math.max(P.inv,.14)}
function dash(){if(!['free','atk','throw','free2'].includes(P.st)||!bayar('dash'))return;const m=aim();if(m)P.f=Math.atan2(m.x,m.z);P.st='dash';P.t=0;P.q=false;P.inv=Math.max(P.inv,C.inv);sfx('dash');P.ai=0;puff(P.x,P.z,'#e6ece2',5,.2,1);hud()}
function release(){if(P.st!='free')return;const w=S.E.filter(e=>e.st=='weak'&&e.k!='juru').sort((a,b)=>D(a,P)-D(b,P))[0];if(!w||D(w,P)>2.4)return;P.f=ang(w);P.st='free2';P.t=0;P.w=w}
function scarf(){if(!['free','atk'].includes(P.st))return;const m=aim(),dir=m?Math.atan2(m.x,m.z):P.f;
 if(S.tether){const a=S.tether,b=S.E.filter(e=>e!=a&&e.st!='weak'&&e.st!='lahir'&&D(e,P)<C.range+1.5&&D(e,a)<9).sort((p,q)=>D(p,a)-D(q,a))[0];S.tether=null;P.kcd=1.1;P.st='throw';P.t=0;P.f=ang(a);
  if(b){const x=a.heavy?a.x:b.heavy?b.x:(a.x+b.x)/2,z=a.heavy?a.z:b.heavy?b.z:(a.z+b.z)/2,l=D(a,b)||1,ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,st=S.paid.has('bind')?3.2:1.6;for(const[e,s]of[[a,-1],[b,1]]){e.st='move';e.t=.5;e.stun=st;e.pull={x:x+ux*s*.5,z:z+uz*s*.5,t:.18,cb:()=>hit(e,C.bind,x,z,0,3)}}S.bond={a,b,t:st};shake=.2;toast('Dua hantu terikat',1200)}
  else if(a.heavy){P.st='zip';P.z2={x:a.x+(a.x-P.x)/D(a,P)*1.6,z:a.z+(a.z-P.z)/D(a,P)*1.6};P.inv=.4}
  else{a.st='move';a.t=.5;a.stun=.9;a.pull={x:P.x+Math.sin(P.f)*1.5,z:P.z+Math.cos(P.f)*1.5,t:.2,cb:()=>hit(a,10,P.x,P.z,0)}}hud();return}
 if(P.kcd>0||!bayar('ikat'))return;const c=[...S.E.filter(e=>e.st!='weak'&&e.st!='lahir').map(e=>({e,x:e.x,z:e.z})),...(S.tut!=null?[]:rm.hooks).map(h=>({x:h[0],z:h[1]}))].map(o=>({...o,d:D(o,P),a:Math.abs(wrap(ang(o)-dir))})).filter(o=>o.d<C.range&&(o.e||o.d>1)&&(o.a<.75||o.e&&(o.d<2||S.tut!=null))).sort((p,q)=>p.d+p.a*7-q.d-q.a*7)[0];
 P.st='throw';P.t=0;P.f=dir;if(!c){P.kcd=.35;return}P.f=ang(c);if(c.e){sfx('latch');S.tether=c.e;S.tt=C.tether;hit(c.e,4,P.x,P.z,0)}else{sfx('latch');P.st='zip';P.z2={x:c.x-Math.sin(P.f)*.9,z:c.z-Math.cos(P.f)*.9};P.hk=c;P.inv=.5;P.kcd=.7}hud()}

/* jurus tiap senjata */
function jurus(){if(!['free','atk','throw'].includes(P.st)||S.over||!bayar('jurus'))return;const m=aim();if(m)P.f=Math.atan2(m.x,m.z);P.st='jur';P.t=0;P.n=0;P.q=false;P.kena=new Set;P.inv=Math.max(P.inv,.6);sfx('jurus');S.zoom=.06;number(P.x,P.z,WP[P.wp].j,1);
 if(P.wp=='celurit')P.jt=S.E.filter(e=>e.st!='weak'&&e.st!='lahir'&&D(e,P)<8.5).sort((a,b)=>D(a,P)-D(b,P)).slice(0,5);else if(P.wp=='tombak'){const n=S.E.filter(e=>e.st!='weak'&&D(e,P)<9&&Math.abs(wrap(ang(e)-P.f))<.8).sort((a,b)=>D(a,P)-D(b,P))[0];if(n)P.f=ang(n)}}
function jurusTick(dt){const hidup=()=>S.E.filter(e=>e.st!='weak'&&e.st!='lahir');
 if(P.wp=='arit'){if(P.n<2&&P.t>.08+P.n*.24){P.n++;slash(2,1.2);sfx('swing',2);for(const e of hidup())if(D(e,P)<4.1+e.rad)hit(e,24,P.x,P.z,P.n==2?14:3,2)}if(P.t>.56)P.st='free';return['putar',P.t/.56]}
 if(P.wp=='tombak'){const v=P.t<.3?27:0;P.x+=Math.sin(P.f)*v*dt;P.z+=Math.cos(P.f)*v*dt;if(P.t>P.n*.05&&P.n<6){P.n++;afterimage();tusuk(3,.5)}for(const e of hidup())if(!P.kena.has(e)&&D(e,P)<1.9+e.rad){P.kena.add(e);hit(e,50,P.x-Math.sin(P.f),P.z-Math.cos(P.f),9,2)}if(P.t>.42)P.st='free';return['tusuk',.6]}
 P.jt=P.jt.filter(e=>e.st!='gone');if(P.t>P.n*.1){const e=P.jt[P.n];P.n++;afterimage();if(e){P.f=ang(e);const l=D(e,P)||1;P.x+=(e.x-P.x)/l*(l+.9);P.z+=(e.z-P.z)/l*(l+.9);solid(P,.35);hit(e,26,P.x,P.z,2,2);slash(P.n%2);sfx('swing',1);P.inv=Math.max(P.inv,.3)}else{P.st='free';P.inv=Math.max(P.inv,.25)}}return['a'+P.n%2,.5]}
/* lantai: di luar tepi atau di atas kolam didorong balik; lompat = boleh melayang di atas kolam */
function solid(o,r,lompat){const f=lompat?rm.luar:rm.walk;for(let i=0;i<3;i++){const d=f(o.x,o.z)+r;if(d<=0)break;const h=.05,gx=f(o.x+h,o.z)-f(o.x-h,o.z),gz=f(o.x,o.z+h)-f(o.x,o.z-h),l=Math.hypot(gx,gz)||1;o.x-=gx/l*d;o.z-=gz/l*d}for(const[x,z,q]of rm.col){const dx=o.x-x,dz=o.z-z,d=Math.hypot(dx,dz)||.01,n=q+r;if(d<n){o.x=x+dx/d*n;o.z=z+dz/d*n}}}

function brain(e,dt){S.own=e;if(e.jinak&&e.st!='lahir'&&e.st!='weak'){e.st='move';e.f=ang(e)+Math.PI;e.s={};return}if(e.st=='lahir'){e.t-=dt;e.s={};if(!e.o.g.visible&&e.t<.5){e.o.g.visible=true;puff(e.x,e.z,rm.rim,14,.2,4);sfx('lahir')}if(e.t<=0){e.st='move';e.t=.35;gumam(e,e.k,'diam',.25)}return}const st0=e.st;if(e.flin>0&&e.st!='weak'&&e.st!='act'){e.flin-=dt;e.s.y=0;return}const busy=S.E.filter(o=>o!=e&&(o.st=='wind'||o.st=='act')).length>2,d=D(e,P),a=Math.atan2(P.x-e.x,P.z-e.z),dead=P.st=='dead'||S.over;e.t-=dt*(e.st=='move'?1.35:1);let v=0,va=a;const s=e.s={mv:0,y:0};
 if(e.st=='weak'){s.weak=1;if(e.t<=0&&e.k!='juru'){e.st='move';e.hp=e.max*.35;e.t=.6;toast(INFO[e.k].n+' bangkit lagi',1500)}return}
 if(e.stun>0){e.stun-=dt;s.weak=1;return}
 if(dead||e.calm){e.f+=wrap((e.calm?0:a)-e.f)*.1;return}
 const slow=S.tether==e?.4:1;if(e.st!='act')e.f+=wrap(a-e.f)*Math.min(1,dt*7);
 switch(e.k){
 case'pocong':if(e.st=='move'){if(e.t<=0){if(d<3.6&&busy)e.t=.2;else if(d<3.6){e.st='wind';e.t=.55;const l=Math.min(d,3.2);e.to={x:e.x+Math.sin(a)*l,z:e.z+Math.cos(a)*l};hazard(e.to.x,e.to.z,1.35,.9,14)}else{e.st='hop';e.t=.42}}}else if(e.st=='hop'){v=5.2;s.y=Math.sin((1-e.t/.42)*3.14)*.55;if(e.t<=0){e.st='move';e.t=.22}}else if(e.st=='wind'){s.wind=1;if(e.t<=0){e.st='act';e.t=.35;e.fr={x:e.x,z:e.z}}}else{const k=1-Math.max(0,e.t)/.35;e.x=e.fr.x+(e.to.x-e.fr.x)*k;e.z=e.fr.z+(e.to.z-e.fr.z)*k;s.y=Math.sin(k*3.14)*1.3;if(e.t<=0){e.st='move';e.t=1;sfx('stomp');puff(e.x,e.z,'#cbbf9f',8,.1,1)}}break;
 case'tuyul':s.mv=1;if(e.st=='move'){v=5;va=a+Math.sin(time*5+e.max+e.x)*.6;if(d<1.1&&e.t<=0){hurt(7);e.st='flee';e.t=1.5}}else{v=5.6;va=a+Math.PI+Math.sin(time*4)*.5;e.f+=wrap(va-e.f)*.4;if(e.t<=0){e.st='move';e.t=.2}}break;
 case'kunti':if(e.st=='move'){v=d>7?2.6:d<4?-2:0;if(d<2.3&&!e.tp&&S.tether!=e){puff(e.x,e.z,'#c9d8d6',12);[e.x,e.z]=titik(6,8.5);e.tp=3.4;puff(e.x,e.z,'#c9d8d6',12)}e.tp=Math.max(0,(e.tp||0)-dt);if(e.t<=0&&d<10&&!busy){e.st='wind';e.t=.7}}else{s.wind=1;if(e.t<=0){sfx('scream');for(const q of[-.5,-.25,0,.25,.5])shot(e.x,e.z,a+q,8,'#ff3a4c');e.st='move';e.t=2.4}}break;
 case'genderuwo':if(e.st=='move'){s.mv=1;v=2.7;if(d<3&&e.t<=0&&!busy){e.st='wind';e.t=.85;hazard(e.x+Math.sin(a)*1.7,e.z+Math.cos(a)*1.7,2.7,.85,26,()=>{shake=.35;sfx('stomp')})}}else if(e.st=='wind'){s.wind=1;if(e.t<=0){e.st='act';e.t=.9}}else{s.act=1;if(e.t<=0){e.st='move';e.t=.7}}break;
 case'banaspati':if(e.st=='move'){v=d>5.5?3:d<3.5?-2:0;if(e.t<=0&&d<9&&!busy){e.st='wind';e.t=.65;e.f=a}}else if(e.st=='wind'){s.wind=1;if(e.t<=0){e.st='act';e.t=.65;e.n=0;e.hitP=0}}else{s.act=1;v=13;va=e.f;if((e.n-=dt)<=0){e.n=.11;hazard(e.x,e.z,.55,.25,4,null,1.6)}if(d<1&&!e.hitP){e.hitP=1;hurt(11)}if(e.t<=0){e.st='move';e.t=1.6}}break;
 case'juru':if(e.st=='move'){v=d>2.8?2.6:0;if(e.t<=0){e.n++;e.st='wind';if(e.n%2){e.t=.75;hazard(P.x,P.z,2.3,.8,18,()=>{shake=.3;sfx('stomp')});if(S.fase)for(let i=0;i<3;i++){const q=i*2.094+e.n;hazard(P.x+Math.sin(q)*3.4,P.z+Math.cos(q)*3.4,1.7,1.05+i*.12,14)}}else e.t=.8}}else if(e.st=='wind'){s.wind=1;if(e.t<=0){e.st='act';e.t=.6;if(e.n%2==0){const n=S.fase?16:11;for(let i=0;i<n;i++)shot(e.x,e.z,i*6.283/n+e.n,6.2,'#ffb02c')}}}else{s.act=1;if(e.t<=0){e.st='move';e.t=e.hp<e.max/2?.5:.95}}}
 if(st0=='move'&&e.st=='wind')gumam(e,e.k,'serang',e.heavy?.6:.3);
 v*=1.1;if(v>0&&!e.fly&&e.st!='act'&&rm.walk(e.x+Math.sin(va)*1.5,e.z+Math.cos(va)*1.5)>-.3){const q=[.9,-.9,1.6,-1.6].map(k=>va+k).sort((p,o)=>rm.walk(e.x+Math.sin(p)*1.5,e.z+Math.cos(p)*1.5)-rm.walk(e.x+Math.sin(o)*1.5,e.z+Math.cos(o)*1.5));e.sisi??=Math.random()<.5?1:-1;const w=va+1.1*e.sisi;va=rm.walk(e.x+Math.sin(w)*1.5,e.z+Math.cos(w)*1.5)<-.3?w:q[0]}
 e.x+=Math.sin(va)*v*slow*dt;e.z+=Math.cos(va)*v*slow*dt}

function player(dt){P.t+=dt;P.inv-=dt;P.kcd-=dt;P.pd-=dt;if((P.critT-=dt)<=0)P.crit=1;if(P.st!='atk')P.cc-=dt;P.tk-=dt;P.lt-=dt;if((P.wait-=dt)<=0)isi(C.pulih*(S.paid.has('nafas')?1.6:1)*dt);
 const m=aim();let st='idle',k=0,v=0,sp=1;
 if(P.st=='free'){if(m&&!S.over){P.f+=wrap(Math.atan2(m.x,m.z)-P.f)*(1-Math.exp(-dt*22));P.x+=m.x*C.speed*dt;P.z+=m.z*C.speed*dt;st='run';sp=Math.min(1,m.l)}}
 else if(P.st=='dash'){v=C.dashDist/C.dashT;st='dash';if(P.t>(P.ai+.4)*.055&&P.ai<3){P.ai++;if(P.o.g.position.z)afterimage()}if(P.t>=C.dashT)P.st='free'}
 else if(P.st=='atk'){const w=WP[P.wp],T0=w.atk[P.combo];k=P.t/T0;st=P.combo==3?(P.wp=='tombak'?'tusuk':'a0'):'a'+P.combo;v=k<.42?P.lv:0;if(k>.26&&!P.done){P.done=1;slash(P.combo);sfx('swing',P.combo);P.critHit=0;for(const e of[...S.E])if(e.st!='weak'&&D(e,P)<w.reach+e.rad+(P.combo==3?.8:0)&&Math.abs(wrap(ang(e)-P.f))<Math.max(w.arc[P.combo],D(e,P)<1.5?1.1:0))hit(e,w.dmg[P.combo],P.x,P.z,P.combo==2?12:P.combo==3?9:4.5,P.combo>1?2:0);if(P.critHit){P.crit=1;P.critHit=0}}if(P.q&&k>.68&&P.combo!=2||k>=1||(k>.72&&m&&!P.q)){P.st='free';P.cc=.35;if(P.q)attack()}}
 else if(P.st=='jur')[st,k]=jurusTick(dt);
 else if(P.st=='throw'){st='throw';k=P.t/.2;if(P.t>.2)P.st='free'}
 else if(P.st=='zip'){st='dash';const d=Math.hypot(P.z2.x-P.x,P.z2.z-P.z),q=Math.min(d,30*dt);if(d<.25||P.t>.5){P.st='free';P.hk=null}else{P.x+=(P.z2.x-P.x)/d*q;P.z+=(P.z2.z-P.z)/d*q}}
 else if(P.st=='free2'){st='free';if(P.w.st!='weak')P.st='free';else if(P.t>.75){P.st='free';remove(P.w,true)}}
 else if(P.st=='dead'){st='dead';if(P.t>2.6){S.paid.clear();S.freed=0;load(0,1)}}
 if(P.buf&&(P.buf[1]-=dt)<=0)P.buf=null;if(P.buf&&P.st=='free'&&!S.over){const q=P.buf[0];P.buf=null;act[q]()}
 P.x+=Math.sin(P.f)*v*dt;P.z+=Math.cos(P.f)*v*dt;solid(P,.35,P.st=='dash'||P.st=='zip'||P.st=='jur');
 const g=P.o.g;g.position.set(P.x,0,P.z);g.rotation.y=P.f;P.o.anim(time,dt,st,k,sp)}

function tick(dt){player(dt);
 for(const e of[...S.E]){if(e.pull){const p=e.pull,q=Math.min(1,dt/p.t);e.x+=(p.x-e.x)*q;e.z+=(p.z-e.z)*q;p.t-=dt;if(p.t<=0){e.pull=null;p.cb()}}else brain(e,dt);e.x+=e.kx*dt;e.z+=e.kz*dt;e.kx*=Math.exp(-dt*9);e.kz*=Math.exp(-dt*9);
  if(e.st!='act'||e.k!='pocong')solid(e,e.rad,e.fly||e.pull);for(const o of S.E)if(o!=e&&!e.pull){const d=D(e,o),n=e.rad+o.rad;if(d<n&&d>.01){e.x+=(e.x-o.x)/d*(n-d)*.3;e.z+=(e.z-o.z)/d*(n-d)*.3}}
  const g=e.o.g;g.position.set(e.x,0,e.z);g.rotation.y=e.f;e.o.anim(time+e.max+e.x*0,dt,e.s);e.fl-=dt;e.sq=Math.max(0,(e.sq||0)-dt*7);e.sc??=g.scale.x;const q=e.sq*(e.heavy?.05:.16);g.scale.set(e.sc*(1+q),e.sc*(1-q*1.3),e.sc*(1+q));if(e.flin>0)g.rotation.x=-.28*Math.min(1,e.flin*6);else g.rotation.x=0;
  {const u=e.o.mat.userData;u.hit.value=e.fl>0?.95:e.st=='wind'?.08+Math.max(0,Math.sin(time*26))*.3:e.st=='weak'?.14+Math.sin(time*6)*.1:0;u.tint.value.set(e.st=='wind'&&e.fl<=0?'#ff5a3c':e.st=='weak'?'#ffe08a':'#ffffff')}
  if(e.hp<e.max&&!e.bar){e.bar=new T.Group;const w=e.heavy?1.9:1.1;for(const[c,y,o]of[['#16201d',.2,30],['#c4211a',.11,31]]){const b=new T.Mesh(new T.PlaneGeometry(o>30?w:w+.1,y),new T.MeshBasicMaterial({color:c,depthTest:false,fog:false,transparent:true}));b.renderOrder=o;e.bar.add(b)}e.w=w;e.bar.rotation.x=-.75;W.add(e.bar)}
  if(e.bar){const v=e.st=='weak'?Math.max(0,e.k=='juru'?0:e.t/6):Math.max(0,e.hp/e.max),f=e.bar.children[1];f.scale.x=Math.max(.001,v);f.position.x=-(1-v)*e.w/2;f.material.color.set(e.st=='weak'?'#ffd23c':'#c4211a');e.bar.position.set(e.x,(e.o.h||1.8)+.45,e.z)}}
 S.H=S.H.filter(h=>{h.t+=dt;h.b.scale.setScalar(Math.max(.01,h.r*Math.min(1,h.t/h.dur)));if(h.t>=h.dur){if(!h.done){h.done=1;h.after?.()}if(D(h,P)<h.r+.2)hurt(h.dmg);if(h.t>=h.dur+h.stay){drop(h.g);return false}}return true});
 S.shots=S.shots.filter(s=>{s.t+=dt;s.x+=s.vx*dt;s.z+=s.vz*dt;s.g.position.set(s.x,1,s.z);s.g.scale.setScalar(1+s.t*.35);if(D(s,P)<.7)hurt(10);if(s.t>3||rm.luar(s.x,s.z)>2||rm.col.some(([x,z,q])=>Math.hypot(x-s.x,z-s.z)<q)){drop(s.g);return false}return true});
 if(S.tether&&(S.tt-=dt)<=0){S.tether=null;P.kcd=.6}if(S.bond&&(S.bond.t-=dt)<=0)S.bond=null;
 const t=S.tether?[P,S.tether]:P.hk?[P,P.hk]:S.bond&&S.bond.a.st!='gone'&&S.bond.b.st!='gone'?[S.bond.a,S.bond.b]:null;link.visible=!!t;if(t){const[a,b]=t;link.position.set((a.x+b.x)/2,1.15,(a.z+b.z)/2);link.scale.set(.07,.16,Math.max(.1,D(a,b)));link.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)}hud()}
function effects(dt){S.fx=S.fx.filter(f=>{f.t+=dt;const k=f.t/f.d;if(k>=1){f.keep?f.g.removeFromParent():drop(f.g);return false}if(f.sweep){f.g.children.forEach(m=>{sweep(m.geometry,Math.max(0,(k-.35)/.65)*.9,Math.min(1,.25+k*2.4));m.material.opacity=1-k*k*k})}else if(f.num){f.g.position.y+=dt*(2.6-k*2.4);f.g.position.x+=f.vx*dt;f.g.material.opacity=k<.6?1:1-(k-.6)/.4}else if(f.fade)f.g.children.forEach(m=>{m.material.opacity=1-k*k;m.scale.x=1-k*.7});else if(f.still)ghostM.opacity=.5*(1-k);else if(f.shrink){f.g.position.y=f.rise*k;f.g.scale.multiplyScalar(1-dt*1.6)}else{f.vy-=7*dt;f.g.position.x+=f.vx*dt;f.g.position.y=Math.max(.05,f.g.position.y+f.vy*dt);f.g.position.z+=f.vz*dt;f.g.scale.setScalar(1-k)}return true})}

const look=new T.Vector3(0,1,0),want=new T.Vector3,pos=new T.Vector3;
function arena(dt){S.slo-=dt;S.zoom=Math.max(0,S.zoom-dt*.22);setMood(S.room);const d=stop>0?0:dt*scale*(S.slo>0?.3:1);time+=d;if(stop>0)stop-=dt;else if(S.on){tick(d);if(S.tut!=null)latihTick(d)}else{P.o.g.position.set(P.x,0,P.z);P.o.g.rotation.y=.25;P.o.anim(time,d,'idle');for(const e of S.E){e.o.g.position.set(e.x,0,e.z);e.o.g.rotation.y=.1;e.o.anim(time+e.x,d,{})}}
 rm.anim(performance.now()/1000,dt);balon(dt);sun.target.position.set(Math.round(P.x),0,Math.round(P.z));sun.position.copy(sunO).add(sun.target.position);
 effects(dt*scale*(S.slo>0?.4:1));const tall=A.w/A.h<.9;
 if(S.on){want.set(P.x,.7,P.z-.5);pos.set(want.x,tall?17.5:12.6,want.z+(tall?15.5:13.2))}else if(tall){want.set(P.x,2.3,P.z);pos.set(P.x+.5,2.6,P.z+7.5)}else{want.set(P.x-1.15,1.12,P.z);pos.set(P.x-.5,1.5,P.z+4.4)}
 if(S.on&&!still)pos.lerp(want,S.zoom);S.kx*=Math.exp(-dt*14);S.kz*=Math.exp(-dt*14);const a=time<.1?1:1-Math.exp(-dt*(S.on?7:3));look.lerp(want,a);A.cam.position.lerp(pos,a);shake=Math.max(0,shake-dt);A.cam.lookAt(look);const cp=A.cam.position,ox=cp.x,oy=cp.y,oz=cp.z;if(!still&&S.on){const n=performance.now()/1000,q=shake*shake*4;cp.x+=S.kx+Math.sin(n*83)*q;cp.y+=Math.sin(n*97+1)*q;cp.z+=S.kz}A.r.render(W,A.cam);cp.set(ox,oy,oz);window.t1??=performance.now()}

/* ===== kontrol ===== */
const act={j:attack,' ':dash,k:scarf,e:release,l:jurus,r:tukar};
const press=k=>{const a=P.st,t=P.t;act[k]();if(P.st==a&&P.t==t&&a!='free'&&a!='dead'&&!(k=='j'&&a=='atk'))P.buf=[k,.22]};
function play(i,fresh=1,tut=0){wake();S.on=true;S.mauTut=tut;$('stage').classList.add('on');if(i!=null){if(fresh){S.paid.clear();S.freed=0}load(i,fresh)}$('cv').focus({preventScroll:true})}
function quit(){S.on=false;S.mauTut=0;keys={};$('stage').classList.remove('on');$('offer').classList.remove('show');load(S.room,1);$('start').focus({preventScroll:true})}
/* pilihan senjata di layar awal */
function senjata(k){P.wp=k;P.o.weapon(k);for(const b of $('wp').children)b.setAttribute('aria-pressed',b.dataset.w==k);pasangIkon();$('wpd').textContent=`${WP[k].d} Jurus ${WP[k].j}: ${WP[k].jd[0].toLowerCase()+WP[k].jd.slice(1)}`}
for(const k in WP){const b=el('button',WP[k].n,$('wp'));b.dataset.w=k;b.onclick=()=>senjata(k)}
const mulai=t=>{play(0,1,t);if(SENTUH)setFull(true)};
$('start').onclick=()=>mulai(!sudahLatih());$('ajar').onclick=()=>mulai(1);$('lewat').onclick=()=>selesaiLatih();
$('cv').addEventListener('keydown',e=>{if(!S.on){if(e.key=='Enter')mulai(!sudahLatih());const w=Object.keys(WP)[e.key-1];if(w)senjata(w);return}const k=e.key.toLowerCase();if(k=='escape')return isFull()?setFull(false):quit();if(act[k]||/^arrow|^[wasd]$/.test(k)){e.preventDefault();if(!e.repeat&&act[k]&&!S.over)press(k);keys[k]=1}});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);addEventListener('blur',()=>keys={});$('cv').addEventListener('blur',()=>keys={});
const ray=new T.Raycaster,pl=new T.Plane(new T.Vector3(0,1,0),-.8);
$('cv').addEventListener('pointerdown',e=>{if(!S.on||S.over||e.pointerType=='touch')return;const b=$('cv').getBoundingClientRect(),q=new T.Vector3;ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),A.cam);if(ray.ray.intersectPlane(pl,q))attack(Math.atan2(q.x-P.x,q.z-P.z))});
/* layar penuh: pakai fitur browser kalau boleh, kalau tidak arena memenuhi halaman */
const stage=$('stage'),isFull=()=>stage.classList.contains('full');
function setFull(on){stage.classList.toggle('full',on);$('full').textContent=on?'Kecilkan':'Layar penuh';if(on)stage.requestFullscreen?.({navigationUI:'hide'})?.catch(()=>{});else{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});stage.scrollIntoView()}if(S.on&&!S.over)$('cv').focus({preventScroll:true})}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&isFull())setFull(false)});
$('full').onclick=()=>setFull(!isFull());
$('quit').onclick=()=>S.on&&quit();
$('snd').onclick=e=>{const on=e.target.getAttribute('aria-pressed')!='true';e.target.setAttribute('aria-pressed',on);setMute(!on);wake()};
$('slow').onclick=e=>{scale=scale==1?.3:1;e.target.setAttribute('aria-pressed',scale!=1)};
for(const k in TB)TB[k].addEventListener('pointerdown',e=>{e.preventDefault();if(!S.over)press(k)});
{const s=$('stick'),n=s.firstChild,mv=e=>{const b=s.getBoundingClientRect();let x=(e.clientX-b.left-62)/50,z=(e.clientY-b.top-62)/50;const l=Math.max(1,Math.hypot(x,z));stick={x:x/l,z:z/l};n.style.transform=`translate(${stick.x*37}px,${stick.z*37}px)`};s.onpointerdown=e=>{s.setPointerCapture(e.pointerId);mv(e)};s.onpointermove=e=>s.hasPointerCapture(e.pointerId)&&mv(e);s.onpointerup=s.onpointercancel=()=>{stick={x:0,z:0};n.style.transform=''}}

load(0,1);senjata('arit');P.o.g.position.set(P.x,0,P.z);P.o.g.rotation.y=.25;for(let i=0;i<40;i++)P.o.anim(i*.03,.03,'idle');A.on=true;arena(0);A.paint=()=>arena(0);let last=performance.now(),ready=false;requestAnimationFrame(frame);await new Promise(f=>setTimeout(f,900));

/* ===== jajaran tokoh ===== */
const B=view($('cast'),28),cast=[];B.scene.background=new T.Color('#5a2a38');B.scene.fog=new T.Fog('#5a2a38',22,46);lights(B.scene,13);
{const f=new T.Mesh(new T.PlaneGeometry(120,60).rotateX(-1.57),new T.MeshLambertMaterial({color:'#7a4048'}));f.receiveShadow=true;B.scene.add(f);
 let x=0;for(const[k,w]of[['raras',.8],['pocong',.75],['tuyul',.7],['kunti',.9],['genderuwo',1.2],['banaspati',1],['juru',1],['nyai',1.2]]){x+=w;const o=make[k](B.scene);o.g.position.set(x,0,0);B.scene.add(o.g);cast.push({k,o,x});x+=w}cast.mid=x/2;cast.w=x}
let sel=0,spin=0,lw='arit';const poses=['idle','run','dash','a0','a1','a2','throw','free'];let pose=null,pt=0;
function pickCast(i){sel=i;[...$('castb').children].forEach((b,j)=>b.setAttribute('aria-pressed',j==i));const box=$('casti');box.textContent='';if(i==0){const d=el('div',null,box);el('h3','Dari kiri ke kanan',d);el('p','Tuyul paling kecil, genderuwo paling besar. Pilih satu untuk melihat dari dekat.',box);return}
 const c=INFO[cast[i-1].k],d=el('div',null,box);el('h3',c.n,d);el('p',c.sub+(c.hp?`, tenaga ${c.hp}`:''),d);const r=el('div',null,box),l=el('dl',null,r);for(const[a,b]of c.d){el('dt',a,l);el('dd',b,l)}
 if(i==1){const q=el('div',null,r,'row');for(const[n,p]of[['Diam','idle'],['Lari','run'],['Dash','dash'],['Tiga tebasan','combo'],['Lempar selendang','throw'],['Melepas hantu','free']])el('button',n,q).onclick=()=>{pose=p;pt=0};const q2=el('div',null,r,'row');for(const k in WP)el('button',WP[k].n,q2).onclick=()=>{lw=k;cast[0].o.weapon(k);pose='combo';pt=0}}
 else if(ROOMS.some(q=>q.w.includes(cast[i-1].k))){const q=el('div',null,r,'row'),n=ROOMS.findIndex(z=>z.w.includes(cast[i-1].k));el('button','Lawan di '+ROOMS[n].n.toLowerCase(),q).onclick=()=>{play(n);$('stage').scrollIntoView()}}}
['Semua',...cast.map(c=>INFO[c.k].n)].forEach((n,i)=>el('button',n,$('castb')).onclick=()=>pickCast(i));pickCast(0);
const bl=new T.Vector3(cast.mid,1,0),bp=new T.Vector3(cast.mid,2,30);let bt=0;
function castView(dt){bt+=dt;pt+=dt;const c=cast[sel-1];if(c&&!still)spin+=dt*.5;cast.forEach((q,i)=>{const on=i==sel-1;q.o.g.rotation.y=on?Math.sin(spin)*.9:0;if(i==0){let s='idle',k=0;if(on&&pose=='combo'){let t=pt%1.8,j=0;while(j<3&&t>WP[lw].atk[j]*1.3){t-=WP[lw].atk[j]*1.3;j++}if(j<3){s='a'+j;k=t/WP[lw].atk[j]/1.3}}else if(on&&pose){s=pose;k=Math.min(1,(pt%1.2)/.4)}q.o.anim(bt,dt,s,k)}else{const w=on&&bt%4>2.9;q.o.anim(bt+i,dt,{mv:on,wind:w&&q.k!='tuyul',y:on&&q.k=='pocong'?Math.max(0,Math.sin(bt*5))*.35:0})}});
 const tn=Math.tan(B.cam.fov*Math.PI/360),h=c?Math.max(c.o.h*1.35,2.1):0,dist=c?Math.max(h/2/tn,1.5/tn/B.cam.aspect):(cast.w/2+.5)/tn/B.cam.aspect;want.set(c?c.x:cast.mid,c?c.o.h*.5:1.15,0);pos.set(want.x,want.y+dist*.08,dist);const a=bt<.1?1:1-Math.exp(-dt*5);bl.lerp(want,a);bp.lerp(pos,a);B.scene.fog.near=dist+4;B.scene.fog.far=dist+26;B.cam.position.copy(bp);B.cam.lookAt(bl);setMood(-1);B.r.render(B.scene,B.cam)}

/* ===== lima ruangan bertumpuk ===== */
const Tw=view($('tower'),32),floors=[],GAP=17;Tw.scene.background=new T.Color('#141a26');Tw.scene.fog=new T.Fog('#141a26',34,66);lights(Tw.scene,18);
/* dibuat saat dibutuhkan, supaya halaman tidak berat di awal */
function lantai(i){if(floors[i])return floors[i];const r=room(i,1024),x=Math.sin(i*2)*3;r.g.position.set(x,i*GAP,0);r.g.scale.setScalar(.62);Tw.scene.add(r.g);const v=ROOMS[i].v.at(-1),es=v.map((k,j)=>{const o=make[k](),a=j/v.length*6.283+.6,q=v.length>1?5.4:0;o.g.position.set(Math.cos(a)*q,0,Math.sin(a)*q);r.g.add(o.g);return o});return floors[i]={r,es,x}}
let fl=0;const tl=new T.Vector3(0,0,0),tp=new T.Vector3(0,20,40);let tt=0;
function pickRoom(i){fl=i;const q=ROOMS[i],b=$('roomi');[...$('roomb').children].forEach(x=>x.setAttribute('aria-pressed',+x.dataset.i==i));b.textContent='';el('h3',q.n,b);const t=el('dl',null,b,'txt');const cnt={};q.w.forEach(k=>cnt[k]=(cnt[k]||0)+1);for(const[x,y]of[['Tujuan',q.l],['Bentuk',q.b],['Isi',Object.entries(cnt).map(([k,n])=>`${n} ${INFO[k].n.toLowerCase()}`).join(', ')+(i<4?', tiga gelombang':'')],['Petunjuk cerita',q.c]]){el('dt',x,t);el('dd',y,t)}const g=el('button','Main ruangan ini',b,'go');g.onclick=()=>{play(i);$('stage').scrollIntoView()}}
for(let i=4;i>=0;i--){const b=el('button',null,$('roomb'));b.dataset.i=i;el('span',ROOMS[i].n,b);el('span',`target ${ROOMS[i].s} detik`,b);b.onclick=()=>pickRoom(i)}pickRoom(0);
function towerView(dt){tt+=dt;const f=lantai(fl);if(tt>1)for(const i of[fl-1,fl+1])if(ROOMS[i]&&!floors[i]){lantai(i);break}floors.forEach((q,i)=>{q.r.g.visible=Math.abs(i-fl)<2;if(i==fl)q.es.forEach((o,j)=>o.anim(tt+j,dt,{}))});f.r.anim(tt,dt);setMood(fl);Tw.scene.fog.color.set(f.r.sky);Tw.scene.background.set(f.r.sky);const d=Math.max(1,.95/Tw.cam.aspect);want.set(f.x,fl*GAP+.5,0);pos.set(f.x+Math.sin(still?0:tt*.25)*7,fl*GAP+27*d,32*d);const a=tt<.1?1:1-Math.exp(-dt*4);tl.lerp(want,a);tp.lerp(pos,a);Tw.cam.position.copy(tp);Tw.cam.lookAt(tl);Tw.r.render(Tw.scene,Tw.cam)}


/* di perangkat lambat, ketajaman adegan turun bertahap supaya gerakannya tetap lancar */
let fN=0,fT=0;function ringan(q){if(!A.on||q>.2)return;fT+=q;if(++fN<45)return;const a=fT/fN,p=A.r.getPixelRatio();fN=fT=0;if(a>.024&&p>.8)A.r.setPixelRatio(Math.max(.8,p*.8))}
function frame(n){ringan((n-last)/1000);const dt=Math.min(.04,(n-last)/1000);last=n;if(A.on&&!document.hidden)arena(dt);if(ready&&B.on)castView(dt);if(ready&&Tw.on)towerView(dt);requestAnimationFrame(frame)}ready=true;
window.selapan={press,S,get P(){return P},keys,act,play,load,arena,castView,towerView,pickCast,pickRoom,tick,senjata,say,latih,LATIH,get rm(){return rm},A};
