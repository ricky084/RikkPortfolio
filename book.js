/* Every physical leaf lives in one sequence. Mobile readers see the same
   photographs one at a time, with the two introductory pages combined. */
const scrapbook = (()=>{
 const book=el('#book'), spread=el('.spread'),binding=el('.binding'),marks=el('.bookmarks');
 const proof=el('.proofs'),sheetButton=el('.contact-sheet'),prev=el('#earlier'),next=el('#later');
 const single=matchMedia('(max-aspect-ratio: 1/1)');
 const labels=['Festival','Street','Model','Pre-wedding'];
 const notes=[
  ['Mirrors, silver and a flash of red','A face framed in silver','A pause between performances','The gold catches the light','Painted lines','A drum against the orange wall','Under the flags','One more beat'],
  ['The street wakes up','A patch of light','Blue, gold and a white scooter','A flash of saffron','A window seat','Hands at work','After dark'],
  ['Red frames, late sun','Light on the scooter','At the edge of the shade','Silver in the rain','Against the old wall','By the river','Jasmine in her hair','One last sweep of the sari'],
  ['Across the arch','In the shade','On the stone steps','A shared laugh','Looking out','A quiet moment','Above the courtyard','That afternoon','Through the leaves','Walking in the rain','Sunday blue','A flower and a phone booth','Back to back','Something blue','Pink and powder blue','Down the lane','Just a little closer','The ring']
 ];
 const leaves=[{intro:true,cover:true},{intro:true}];
 const starts=[],allPhotos=[],photoPage=[];
 chapters.forEach((project,c)=>{
  starts.push(leaves.length);
  project.media.forEach(([key,alt],i)=>{
   const no=allPhotos.length;
   photoPage.push(leaves.length);
   allPhotos.push(project.media[i]);
   leaves.push({key,alt,c,i,no,caption:notes[c][i]});
  });
  if(c===1)leaves.push({c,film:true});
 });
 let page=0,returnURL,turn=null,drag=null,skipClick=false,animation,soundEnabled=false,audioContext;
 const width=()=>single.matches?1:2;
 const align=n=>n<2?0:n-n%width();
 const last=()=>align(leaves.length-1);
 const toNext=()=>page===0?2:page+width();
 const toPrevious=()=>page<=2?0:page-width();
 const tape='<i class="tape" aria-hidden="true"></i>';
 const title='<div class="book-title"><b lang="mr">रिक्कीची नजर</b><span>Through My Eyes</span></div>';
 function makePage(n,side){
  const data=leaves[n],leaf=document.createElement('div');
  leaf.className='leaf '+side;
  leaf.dataset.leaf=n;
  const paper=document.createElement('div');
  paper.className='paper';
  leaf.append(paper);
  if(data.intro){
   if(data.cover&&!single.matches){
    leaf.classList.add('cover');
    paper.innerHTML='<div class="cover-border"></div>'+title+'<img class="press-camera" src="art/press-camera.svg" alt="An eye in the lens of a hand-printed camera surrounded by flowers"><div class="credit">Photographs by<br><b>Ricky Palkurtiwar</b></div><div class="cover-border"></div>';
   }else{
    leaf.classList.add('contents');
    paper.innerHTML=(single.matches?'<div class="mobile-cover"><img src="art/press-camera.svg" alt="">'+title+'</div>':'<div class="pick">Pick a chapter<svg aria-hidden="true" viewBox="0 0 79 42" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3"><path d="M4 20Q44-15 66 36M52 28l15 10 6-16"/></svg></div>')+
     '<div class="mini-prints">'+chapters.map((project,c)=>'<button data-jump="'+starts[c]+'" class="polaroid p'+c+'" aria-label="Open '+labels[c]+' chapter">'+tape+'<img alt="" draggable="false" src="'+file(project.media[0][0])+'"><span>'+labels[c]+'</span></button>').join('')+'</div><div class="count">'+(single.matches?'Ricky Palkurtiwar &nbsp; / &nbsp; ':'')+allPhotos.length+' photographs</div>';
   }
   return leaf;
  }
  const {c,i,no,caption,key,alt}=data;
  leaf.dataset.chapter=c;
  if(data.film){
   leaf.classList.add('feature-film');
   paper.innerHTML='<div class="news-head" lang="mr">पुणे</div><div class="motion-name">Mandai</div><span class="small-label">Street film &nbsp; / &nbsp; 35 seconds</span><button class="mandai-frame" aria-label="Watch Mandai" data-film><img alt="A vendor sorting green leaves at Mandai" draggable="false" src="'+file('mandai')+'"><i class="play"></i></button><span class="hand">The street in motion</span><button class="ticket" data-film><i class="play"></i><span>Watch film</span></button>';
   return leaf;
  }
  const landscape=['fest-03','01274','04305','04410','04414','pre-arch','pre-ring','model-silhouette'].includes(key);
  const dir=n%2===0?-1:1;
  leaf.style.setProperty('--angle',dir*[1.9,2.4,1.4,1.25,2,1.6][i%6]+'deg');
  leaf.classList.add(landscape?'wide-shot':'tall-shot','photo-leaf');
  if(i===0)leaf.classList.add('chapter-start');
  const heading=i===0?'<div class="chapter-title">'+chapters[c].name+'</div>':'';
  const description=i===0 && landscape?'<p class="album-note">'+chapters[c].note+'</p>':'';
  paper.innerHTML=heading+'<button class="mounted" data-full="'+no+'" aria-haspopup="dialog">'+tape+
   '<span class="print-area"><img draggable="false" alt="" decoding="async"></span><span class="magnify" aria-hidden="true">+</span></button>'+
   '<div class="hand"></div>'+description+'<span class="leaf-number">'+(no+1)+'</span>';
  const photo=paper.querySelector('.print-area img');
  photo.src=file(key);
  photo.alt=alt;
  const btn=paper.querySelector('.mounted');
  btn.setAttribute('aria-label','Enlarge photograph. '+alt);
  paper.querySelector('.hand').textContent=caption;
  if(c===0){
   const crops={'fest-03':4/3,'fest-02':.816,'fest-04':.8,'fest-05':.772,'fest-06':.8,'fest-07':.772,'fest-08':.76,'fest-09':.814};
   btn.style.setProperty('--ratio',crops[key]);
   btn.classList.add('bordered-original');
  }else{
   const size=imageRatios[key]?.split('/').map(Number);
   const ratio=size?size[0]/size[1]:key==='01274'?4/3:['01280','01316','01537'].includes(key)?.8:.75;
   btn.style.setProperty('--ratio',ratio);
  }
  return leaf;
 }
 marks.innerHTML=labels.map((name,c)=>'<button data-jump="'+starts[c]+'">'+name+'</button>').join('');
 function layout(n){
  return width()===1?[makePage(n,'solo')]:[makePage(n,'left'),makePage(n+1,'right')];
 }
 function updateURL(){
  if(!book.open)return;
  const url=new URL(location.href);
  const data=leaves[page], project=chapters[data.c];
  url.searchParams.set('view','photography');
  url.searchParams.set('series',project?(project.slug||project.id):'book');
  if(data.i>0||data.film)url.searchParams.set('page',String(page));
  else url.searchParams.delete('page');
  url.hash='work';
  if(url.href!==location.href)history.replaceState(null,'',url);
 }
 function paint(n,ready){
  page=align(n);
  book.classList.toggle('one-up',single.matches);
  spread.replaceChildren(...(ready||layout(page)));
  const c=leaves[page].c;
  Array.from(marks.children).forEach((mark,i)=>mark.setAttribute('aria-pressed',i===c));
  const first=leaves[page],second=!single.matches && leaves[page+1];
  let label=single.matches?'Swipe to turn':'Drag to turn';
  if(first.film)label='Street · Mandai';
  else if(!first.intro){
   const range=String(first.no+1)+(second && second.key?'–'+(second.no+1):'');
   label=labels[c]+' · '+range+' / '+allPhotos.length;
  }
  el('.folio').textContent=label;
  prev.disabled=page===0;
  const end=page===last();
  next.textContent=end?'Contents':page?'Next':'Start';
  next.setAttribute('aria-label',end?'Back to contents':'Next page');
  updateURL();
  // Only load the next turn, keeping the rest of the book off the network.
  for(let i=toNext();i<Math.min(leaves.length,toNext()+width());i++){
   if(leaves[i].key){const im=new Image();im.fetchPriority='low';im.src=file(leaves[i].key)}
  }
 }
 function playRustle(){
  if(!soundEnabled||!audioContext)return;
  const ac=audioContext,now=ac.currentTime;
  const buffer=ac.createBuffer(1,Math.floor(.34*ac.sampleRate),ac.sampleRate);
  const samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*(.7+.3*Math.sin(i*.002));
  const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
  src.buffer=buffer;
  filter.type='bandpass';
  filter.frequency.setValueAtTime(830,now);
  filter.frequency.exponentialRampToValueAtTime(4200,now+.23);
  gain.gain.setValueAtTime(.0001,now);
  gain.gain.linearRampToValueAtTime(.075,now+.1);
  gain.gain.exponentialRampToValueAtTime(.003,now+.23);
  gain.gain.linearRampToValueAtTime(.045,now+.26);
  gain.gain.exponentialRampToValueAtTime(.0001,now+.34);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
 }
 const rustle=el('.rustle');
 if(!window.AudioContext&&!window.webkitAudioContext)rustle.hidden=true;
 rustle.onclick=()=>{
  if(!audioContext)audioContext=new (window.AudioContext||window.webkitAudioContext)();
  audioContext.resume().catch(()=>{});
  soundEnabled=!soundEnabled;
  rustle.setAttribute('aria-pressed',soundEnabled);
  playRustle();
 };
 // The moving sheet has two different printed faces. The inner stack stays still.
 function prepare(n){
  if(n===page||n<0||n>last()||turn)return false;
  const forward=n>page,one=single.matches,top=forward&&!one?1:0,other=one?0:1-top;
  const prior=[...spread.children],fresh=layout(n);
  if(spread.contains(document.activeElement))next.focus({preventScroll:true});
  const sheet=document.createElement('div');
  sheet.className='moving-sheet '+(one?'from-solo':forward?'from-right':'from-left');
  sheet.inert=true;
  sheet.setAttribute('aria-hidden','true');
  function addFace(leaf,kind){
   const copy=leaf.cloneNode(true);copy.classList.add(kind);sheet.append(copy);
  }
  if(one){
   addFace(forward?prior[0]:fresh[0],'front');
   addFace(forward?prior[0]:fresh[0],'reverse');
   if(forward)spread.replaceChildren(fresh[0]);
  }else{
   addFace(prior[top],'front');addFace(fresh[other],'reverse');
   prior[top].replaceWith(fresh[top]);
  }
  binding.append(sheet);
  turn={n,prior,fresh,sheet,one,forward,progress:0};
  move(0);
  return true;
 }
 function move(amount){
  if(!turn)return;
  const t=turn;
  t.progress=Math.min(1,Math.max(0,amount));
  const p=t.progress,shade=Math.sin(Math.PI*p);
  const angle=t.one?-144*(t.forward?p:1-p):180*(t.forward?-p:p);
  t.sheet.style.transform='rotateY('+angle+'deg)';
  t.sheet.style.setProperty('--shade',shade);
  if(t.one)t.sheet.style.opacity=Math.min(1,3*(t.forward?1-p:p));
 }
 function settle(keep){
  if(!turn)return;
  cancelAnimationFrame(animation);
  const t=turn;turn=null;
  t.sheet.remove();
  if(keep)paint(t.n,t.fresh);
  else spread.replaceChildren(...t.prior);
 }
 function animate(keep){
  if(!turn)return;
  const origin=turn.progress,goal=keep?1:0;
  const duration=Math.max(90,Math.abs(goal-origin)*490),start=performance.now();
  if(keep)playRustle();
  function tick(now){
   const pct=Math.min(1,(now-start)/duration);
   move(origin+(goal-origin)*(.5-.5*Math.cos(pct*Math.PI)));
   if(pct===1)settle(keep);
   else animation=requestAnimationFrame(tick);
  }
  animation=requestAnimationFrame(tick);
 }
 function go(n){
  if(turn)settle(true);
  n=align(n);
  if(n<0||n>last()||page===n)return;
  if(reduce.matches){
   if(spread.contains(document.activeElement))next.focus({preventScroll:true});
   playRustle();paint(n);return;
  }
  if(prepare(n))animate(true);
 }
 function step(d){
  if(turn)settle(true);
  go(d>0?(page===last()?0:toNext()):toPrevious());
 }
 prev.onclick=()=>step(-1);
 next.onclick=()=>step(1);
 binding.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||turn||drag)return;
  skipClick=false;
  const rect=binding.getBoundingClientRect();
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,width:rect.width,side:(e.clientX-rect.left)/rect.width,active:false};
 });
 binding.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.active){
   if(Math.abs(dx)<8)return;
   if(Math.abs(dx)<Math.abs(dy)){drag=null;return}
   drag.sign=dx<0?1:-1;
   drag.target=dx<0?toNext():toPrevious();
   if(drag.target<0||drag.target>last()){drag=null;return}
   drag.active=true;
   binding.setPointerCapture(e.pointerId);
   if(!reduce.matches)prepare(drag.target);
  }
  drag.delta=-drag.sign*dx;
  move(drag.delta/(drag.width*.79));
 });
 function release(e,cancel=false){
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;
  drag=null;
  if(d.active){
   skipClick=true;
   if(binding.hasPointerCapture(e.pointerId))binding.releasePointerCapture(e.pointerId);
   const keep=!cancel&&d.delta>Math.min(d.width*.14,70);
   if(turn)animate(keep);
   else if(keep)go(d.target);
  }else if(!cancel && !e.target.closest?.('button') && (d.side<.12||d.side>.88)){
   step(d.side>.88?1:-1);
  }
 }
 window.addEventListener('pointerup',e=>release(e));
 window.addEventListener('pointercancel',e=>release(e,true));
 binding.addEventListener('click',e=>{
  if(skipClick&&e.detail){e.stopPropagation();e.preventDefault();skipClick=false}
 },true);
 function toggleProof(on){
  proof.hidden=!on;
  book.classList.toggle('show-proofs',on);
  sheetButton.setAttribute('aria-pressed',on);
  sheetButton.querySelector('span').textContent=on?'Back to book':'All photos';
  sheetButton.setAttribute('aria-label',on?'Back to book':'All photos');
  sheetButton.title=sheetButton.getAttribute('aria-label');
  if(on&&!proof.children.length){
   proof.innerHTML=chapters.map((p,c)=>'<section><h3>'+p.name+'</h3><div>'+p.media.map(([key,alt],i)=>'<button data-jump="'+(starts[c]+i)+'"><img alt="'+alt+'" loading="lazy" src="'+file(key)+'"></button>').join('')+'</div></section>').join('');
  }
  if(on)proof.scrollTop=0;
 }
 sheetButton.onclick=()=>toggleProof(proof.hidden);
 el('.index-link').onclick=()=>{toggleProof(false);go(0)};
 book.addEventListener('click',e=>{
  const action=e.target.closest('button');
  if(!action)return;
  if(action.hasAttribute('data-jump')){
   const fromSheet=!proof.hidden;
   toggleProof(false);
   const target=align(Number(action.dataset.jump));
   if(fromSheet){settle(false);paint(target);sheetButton.focus({preventScroll:true})}
   else go(target);
  }else if(action.hasAttribute('data-full')){
   if(turn)return;
   const index=Number(action.dataset.full);
   openPhoto(allPhotos[index],allPhotos,index);
   photoView.addEventListener('close',()=>{
    if(!book.open)return;
    const target=align(photoPage[photoIndex]);
    if(page!==target){settle(false);paint(target)}
    spread.querySelector('[data-full="'+photoIndex+'"]')?.focus({preventScroll:true});
   },{once:true});
  }else if(action.hasAttribute('data-film')){
   if(turn)return;
   show('mandai',true);
  }
 });
 book.addEventListener('keydown',e=>{
  if(!proof.hidden||e.metaKey||e.altKey||e.ctrlKey)return;
  if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){
   e.preventDefault();
   if(e.key==='Home'||e.key==='End')go(e.key==='Home'?0:last());
   else step(e.key==='ArrowRight'?1:-1);
  }
 });
 book.addEventListener('cancel',e=>{
  if(!proof.hidden){e.preventDefault();toggleProof(false);sheetButton.focus()}
  else if(book.classList.contains('reading')){e.preventDefault();exitReading()}
 });
 const expand=el('.expand-book');
 expand.hidden=false;
 let ownsScreen=false;
 function setReading(active){
  book.classList.toggle('reading',active);
  expand.classList.toggle('expanded',active);
  expand.title=active?'Exit expanded view':'Expand book';
  expand.setAttribute('aria-label',expand.title);
 }
 function exitReading(){
  if(ownsScreen&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
  ownsScreen=false;
  setReading(false);
 }
 setReading(false);
 expand.onclick=async()=>{
  if(book.classList.contains('reading')){exitReading();return}
  setReading(true);
  // Embedded previews and some phone browsers only support an in-window reader.
  if(document.fullscreenEnabled&&!document.fullscreenElement){
   try{
    await document.documentElement.requestFullscreen();
    ownsScreen=true;
    if(!book.open||!book.classList.contains('reading'))exitReading();
   }catch{ownsScreen=false}
  }
 };
 document.addEventListener('fullscreenchange',()=>{
  if(ownsScreen&&!document.fullscreenElement)exitReading();
 });
 single.addEventListener('change',()=>{
  if(!book.open)return;
  drag=null;settle(false);paint(page);
 });
 el('.dismiss-book').onclick=()=>book.close();
 book.addEventListener('close',()=>{
  drag=null;settle(false);
  spread.replaceChildren();
  exitReading();
  if(returnURL)history.replaceState(null,'',returnURL);
 });
 function open(p,linked=false){
  const url=new URL(location.href);
  let n=p?starts[chapters.indexOf(p)]:0;
  if(linked){
   const requested=Number(url.searchParams.get('page'));
   if(Number.isInteger(requested)&&requested>1&&leaves[requested]?.c===chapters.indexOf(p))n=requested;
   url.searchParams.delete('series');url.searchParams.delete('page');
  }
  returnURL=url.href;
  toggleProof(false);
  book.showModal();
 window.rikkTrack?.('project_view', {project_id:p?.id || 'photo-book',project_type:'Photography',project_name:p?.name || 'Photo book'});
  paint(n);
  el('.dismiss-book').focus({preventScroll:true});
 }
 document.addEventListener('click',e=>{
  const link=e.target.closest('[data-book]');
  if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();open();
 });
 const series=new URLSearchParams(location.search).get('series');
 const linked=chapters.find(p=>(p.slug||p.id)===series);
 if(linked||series==='book')open(linked,true);
 return {open};
})();
