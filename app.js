'use strict';

const root = document.querySelector('#app');
const dialog = document.querySelector('#viewer');
const data = window.weekData;
const groups = data.collections;
const advent = 'https://sektaschool.ru/files/softpower_2026/sekta-prikol-advent-2026.html';
const house = 'assets/exterior-aligned.jpg';
const plan = 'assets/floor-week.jpg';
const features = window.weekExtras;
const rooms = {
  porch: {name:'Крыльцо', x:50,y:84, photo:'porch-scene', points:[['pets','По следам лап',34,74],['welcome','Здесь всем рады',50,29]]},
  veranda: {name:'Веранда', x:10,y:46, photo:'veranda-scene', points:[['talks','Разговоры',21,72],['gossip','Пятничные сплетни',61,64],['finds','Бесплатные дни отменены',65,35],['quiz','Игра Жени',39,52]]},
  kitchen: {name:'Кухня', x:33,y:42, photo:'kitchen-scene', points:[['table','За столом',51,82],['recipes','Книга рецептов',78,50]]},
  gym: {name:'Спортзал', x:74,y:23, photo:'gym-aligned', centered:true, points:[['workouts','Наши тренировки',50,50]]},
  dance: {name:'Танцзона', x:51,y:23, photo:'dance-aligned', centered:true, points:[['dances','Танцы',50,50]]},
  living: {name:'Гостиная', x:72,y:52, photo:'living-room', points:[['tree','Мой год в картинках',62,38],['advent','Адвент',88,24],['radio','Радио Тася',84,51]]}
};
const albums = {
  welcome:['Здесь всем рады','Крыльцо','porch'],pets:['По следам лап','Крыльцо','floor'],talks:['Разговоры на веранде без контекста','Веранда','veranda'],finds:['Бесплатные дни отменены','Веранда','veranda'],quiz:['Игра Жени','Веранда','veranda'],gossip:['Пятничные сплетни','Веранда','veranda'],
  table:['За общим столом','Кухня','kitchen'],recipes:['Книга рецептов','Кухня','kitchen'],
  workouts:['Наши тренировки','Спортзал','floor'],dances:['Танцы','Танцзона','floor'],tree:['Мой год в картинках','Гостиная','living'],radio:['Радио Тася','Гостиная','living']
};
const ns = (tag, cls, text) => {
  const item=document.createElement(tag);
  if(cls) item.className=cls;
  if(text !== undefined && text !== null) item.textContent=text;
  return item;
};
function button(text, cls, callback) {
  const b=ns('button',cls,text);b.type='button';b.addEventListener('click',callback);return b;
}
function anchor(text,url,cls) {
  const a=ns('a',cls,text);a.href=url;return a;
}
function external(text,url,cls) {
  const a=anchor(text,url,cls);a.target='_blank';a.rel='noopener noreferrer';return a;
}
function image(src,alt='',cls='',lazy=false) {
  const i=ns('img',cls);i.src=src;i.alt=alt;if(lazy)i.loading='lazy';i.decoding='async';return i;
}
function head(text,cls='') {
  const h=ns('h1',cls,text);h.tabIndex=-1;return h;
}
function inflect(n,one,two,many) {return n%10===1 && n%100!==11?one:n%10>=2 && n%10<=4 && !(n%100>=12 && n%100<=14)?two:many;}
function back(target,label='Назад') {return anchor(label,'#'+target,'back');}
let cleanup=()=>{};
let lastRoute='';
const jingle=new Audio('assets/jingle.mp3');
jingle.preload='auto';
const qMusic='(prefers-reduced-motion: reduce)';
function silentMedia(parent) {parent.querySelectorAll('audio,video').forEach(el=>el.pause());}
function warmPanorama(id){
  const scene=features.scenes[id],mode=matchMedia('(max-aspect-ratio:149/100)').matches?'portrait':'wide';
  const link=ns('link');link.rel='preload';link.as='image';link.href=scene[mode].src;
  if(!Array.from(document.querySelectorAll('link[rel="preload"]')).some(node=>node.href===link.href))document.head.append(link);
}
function frame(className,photo,alt,source='',name='') {
  const s=ns('section','scene '+className);
  s.style.setProperty('--scene','url("'+photo+'")');
  const box=ns('div','scene-image');
  const view=ns('div','scene-pan');
  const art=features.scenes?.[className];
  if(art){
    const panorama=ns('div','panorama'), picture=ns('picture','panorama-art');
    const portrait=document.createElement('source');portrait.media='(max-aspect-ratio: 149/100)';portrait.srcset=art.portrait.src;
    const illustration=image(art.wide.src,alt,'full-art');illustration.decoding='sync';illustration.fetchPriority='high';
    picture.append(portrait,illustration);panorama.append(picture,box);view.append(panorama);
    for(const mode of ['portrait','wide']){
      const shot=art[mode];
      panorama.style.setProperty('--'+mode+'-vw',shot.size[0]/shot.size[1]*100+'dvh');
      panorama.style.setProperty('--'+mode+'-ratio',shot.size[0]+' / '+shot.size[1]);
      for(const [index,axis] of ['left','top','width','height'].entries()){
        panorama.style.setProperty('--'+mode+'-'+axis,shot.box[index]*100+'%');
      }
    }
  }else{
    box.append(image(photo,alt,'full-art'));view.append(box);
  }
  if(className==='street'||className==='floor'||className.includes('room-kitchen')){
    const shelf=image('assets/shelf-front.jpg','','fitted-shelf');
    shelf.setAttribute('aria-hidden','true');box.append(shelf);
  }
  s.append(view);
  if(source)s.append(back(source));
  if(name)s.append(head(name,'scene-title'));
  return [s,box];
}
function mark(label,to,x,y,extra=''){
  const a=to==='advent'?external(label,advent,'marker '+extra):anchor(label,'#'+to,'marker '+extra);
  if(to==='advent')a.setAttribute('aria-label','Открыть адвент в новой вкладке');
  a.style.setProperty('--x',x+'%');a.style.setProperty('--y',y+'%');return a;
}
function intro(){
  const s=ns('section','intro-screen');
  const identity=head('','intro-logo');
  identity.append(image('assets/reality-logo-sharp.svg','Зимнее реалити #SEKTA'));
  const season=ns('p','intro-week','Первая неделя');
  const controls=ns('div','intro-actions');
  const advance=()=>{location.hash='bricks';};
  const skip=button('Дальше','ghost',advance);
  let live=true,playing=false;
  async function play(){
    if(!live||playing)return;
    try{await jingle.play();if(!live){jingle.pause();return;}playing=true;s.classList.add('is-playing');sound.textContent='Выключить звук';}
    catch{s.classList.add('needs-tap');sound.textContent='Включить джингл';}
  }
  const sound=button('Включить джингл','primary sound',()=>{
    if(playing){jingle.muted=!jingle.muted;sound.textContent=jingle.muted?'Включить звук':'Выключить звук';}
    else play();
  });
  const sceneTap=e=>{if(!e.target.closest('button,a')){if(!playing)play();else advance();}};
  s.addEventListener('click',sceneTap);
  controls.append(sound,skip);s.append(season,identity,controls);root.append(s);
  const completed=()=>{if(live)advance();};jingle.muted=false;jingle.currentTime=0;
  jingle.addEventListener('ended',completed);
  const start=setTimeout(play,2000);
  cleanup=()=>{live=false;clearTimeout(start);jingle.removeEventListener('ended',completed);jingle.pause();};
}
function brickScreen(){
  warmPanorama('street');
  const s=ns('section','brick-screen'), inner=ns('div','brick-copy');
  s.append(back('intro'));
  const n=window.weekBricks.total;
  const h=head('За неделю чат собрал');
  h.append(ns('strong','brick-count',n.toLocaleString('ru-RU')),ns('span','brick-word',inflect(n,'кирпич','кирпича','кирпичей')));
  const note=ns('p','brick-note',features.intros.bricks);
  inner.append(h,note,anchor('Посмотреть дом','#home','primary forward'));s.append(inner);root.append(s);
}
function facade(){
  warmPanorama('floor');
  const [s,box]=frame('street',house,'Кирпичный дом в горах с боковой верандой, центральным крыльцом и тёплыми окнами. Над первым этажом деревянный каркас.','bricks');
  const h=head('Наш зимний дом','sr-only');s.prepend(h);
  box.append(mark('Первый этаж','floor',50,70,'entrance'));root.append(s);
}
function map(){
  const [s,box]=frame('floor',plan,'План со стороны парадного входа. Слева веранда и кухня. Справа гостиная. Танцзона и спортзал находятся в глубине дома.','home','Первый этаж');
  for(const [id,r] of Object.entries(rooms)){
    const pin=mark(r.name,id,r.x,r.y);pin.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||matchMedia(qMusic).matches)return;
      e.preventDefault();
      const subject=box.closest('.panorama')||box, area=subject.getBoundingClientRect(), point=pin.getBoundingClientRect();
      subject.style.transformOrigin=(point.left+point.width/2-area.left)+'px '+(point.top+point.height/2-area.top)+'px';
      const zoom=subject.animate([{scale:'1',opacity:1},{scale:'1.22',opacity:.8}],{duration:280,easing:'ease-in',fill:'forwards'});
      zoom.onfinish=()=>{if(box.isConnected)location.hash=id;};
    });box.append(pin);
  }
  const indices=ns('nav','map-index');indices.setAttribute('aria-label','Комнаты первого этажа');
  Object.entries(rooms).forEach(([id,r])=>indices.append(anchor(r.name,'#'+id,'map-link')));
  s.append(indices);root.append(s);
}
function room(id){
  const r=rooms[id];const [s,box]=frame('inside room-'+id,'assets/'+r.photo+'.jpg',r.name+' зимнего дома.','floor',r.name);
  if(id==='veranda'){
    const print=image(features.quiz[0].media[0].poster,'','veranda-card');print.setAttribute('aria-hidden','true');box.append(print);
  }
  const pinLayer=r.centered?s:box;
  for(const [to,label,x,y] of r.points)pinLayer.append(mark(label,to,x,y,r.centered?'room-entry':''));
  if(r.points.length>1){
    s.classList.add('many-objects');const actions=ns('nav','room-actions');
    actions.setAttribute('aria-label','Предметы в комнате');
    for(const [to,label] of r.points)actions.append(to==='advent'?external(label,advent,'map-link'):anchor(label,'#'+to,'map-link'));
    s.append(actions);
  }
  root.append(s);
  const position=()=>{
    if(!s.isConnected||!matchMedia('(max-aspect-ratio:1/1)').matches)return;
    const scroller=s.querySelector('.scene-pan');
    const focus={porch:.5,veranda:.475,kitchen:.625,gym:.5,dance:.5,living:.755}[id];
    scroller.scrollLeft=box.clientWidth*focus-scroller.clientWidth/2;
  };
  const scroller=s.querySelector('.scene-pan');
  const visiblePins=()=>{
    if(!s.isConnected)return;
    const portrait=matchMedia('(max-aspect-ratio:1/1)').matches;
    const pins=Array.from(box.querySelectorAll('.marker')).sort((a,b)=>
      Number.parseFloat(a.style.getPropertyValue('--y'))-Number.parseFloat(b.style.getPropertyValue('--y')));
    const title=s.querySelector('.scene-title').getBoundingClientRect();
    const actions=s.querySelector('.room-actions')?.getBoundingClientRect();
    const start=title.bottom+18;
    const end=(actions?.top||s.clientHeight)-16;
    for(const [index,a] of pins.entries()){
      a.style.visibility='';
      if(!portrait){a.style.left='';a.style.top='';continue;}
      if(actions)a.style.top=(start+(index+.5)*(end-start)/pins.length)+'px';
      const half=a.offsetWidth/2;
      const desired=Number.parseFloat(a.style.getPropertyValue('--x'))/100*box.clientWidth;
      const minimum=scroller.scrollLeft+half+14;
      const maximum=scroller.scrollLeft+scroller.clientWidth-half-14;
      a.style.left=Math.max(minimum,Math.min(desired,maximum))+'px';
    }
  };
  scroller.addEventListener('scroll',visiblePins,{passive:true});
  const align=()=>{position();visiblePins();};
  requestAnimationFrame(align);document.fonts.ready.then(align);window.addEventListener('resize',align);
  cleanup=()=>window.removeEventListener('resize',align);
}
function replaceHash(route,params){
  const q=params.toString();history.replaceState(null,'','#'+route+(q?'?'+q:''));lastRoute=location.hash;
}
function meta(p){return p.author||'';}
function closeViewer(){if(dialog.open)dialog.close();}
dialog.addEventListener('close',()=>{silentMedia(dialog);dialog.replaceChildren();});
dialog.addEventListener('click',e=>{if(e.target===dialog)closeViewer();});
function player(media,label){
  const el=ns(media.kind==='audio'?'audio':'video',media.round?'round-player':'');
  el.controls=true;el.playsInline=true;el.preload='metadata';el.src=media.src;if(media.poster && media.kind==='video')el.poster=media.poster;
  el.setAttribute('aria-label',label);
  el.addEventListener('play',()=>{document.querySelectorAll('video,audio').forEach(other=>{if(other!==el)other.pause();});});return el;
}
function responses(container,item){
  if(!item.responses?.length)return;
  const discussion=ns('details','responses');
  discussion.append(ns('summary','','Ответы в чате · '+item.responses.length));
  for(const r of item.responses){
    const reply=ns('div','reply');
    reply.append(ns('strong','',r.author||''),ns('p','full-text',r.text||''));
    for(const m of r.media||[]){if(m.kind==='photo')reply.append(image(m.src,'Фото из ответа','',true));else reply.append(player(m,'Вложение из ответа'));}
    discussion.append(reply);
  }
  container.append(discussion);
}
function showItem(item,group,neighbours){
  silentMedia(dialog);dialog.replaceChildren();
  const panel=ns('article','viewer-content');panel.append(button('Закрыть','close',closeViewer));
  const h=ns('h2','',item.title && item.title!==item.author ? item.title:item.author || albums[group]?.[0] || 'Из чата');
  panel.append(h);
  const m=meta(item);if(m && h.textContent!==m)panel.append(ns('p','byline',m));
  if(group!=='talks' && group!=='shelf' && group!=='finds' && item.parentText && (item.text||'').trim().length<135){
    const context=ns('details','responses');
    context.append(ns('summary','','На что отвечали'),ns('p','full-text',item.parentText));panel.append(context);
  }
  if(item.collage && item.media.length>1)panel.append(image(item.collage.src,'Коллаж всех фотографий из сообщения'));
  for(const [i,media] of item.media.entries()){
    if(media.kind==='photo')panel.append(image(media.src,'Фото '+(i+1)+(item.author?' · '+item.author:''),'',i>0));
    else panel.append(player(media,item.title||item.author||'Запись из чата'));
  }
  if(item.text)panel.append(ns('p','full-text',item.text));
  if(group==='finds')productLinks(panel,item);
  if(!['shelf','talks','radio','finds'].includes(group))responses(panel,item);
  if(neighbours){
    const nav=ns('nav','viewer-nav');nav.setAttribute('aria-label','Листать истории');
    const prev=button('Предыдущая','quiet',()=>neighbours.open(neighbours.index-1));
    const next=button('Следующая','quiet',()=>neighbours.open(neighbours.index+1));
    prev.disabled=neighbours.index===0;next.disabled=neighbours.index===neighbours.total-1;
    nav.append(prev,ns('span','',(neighbours.index+1)+' / '+neighbours.total),next);panel.append(nav);
  }
  dialog.append(panel);if(!dialog.open)dialog.showModal();panel.scrollTop=0;dialog.scrollTop=0;panel.querySelector('.close').focus({preventScroll:true});
}
function card(item,group,onOpen){
  const b=button('','story-card',onOpen);
  const thumb=item.collage || item.media.find(m=>m.kind==='photo'||m.kind==='video'&&m.poster);
  const snippet=(item.text||'').replace(/\s+/g,' ').trim();
  if(thumb){
    const pic=ns('span','card-pic');pic.append(image(thumb.poster||thumb.src,'','',true));
    if(item.media.some(m=>m.kind==='video'))pic.append(ns('span','media-label','Видео'));
    else if(item.media.length>1)pic.append(ns('span','media-label',String(item.media.length)+' фото'));
    b.append(pic);
  } else b.classList.add('text-card');
  b.dataset.entry=item.id;
  if(meta(item))b.append(ns('span','card-meta',meta(item)));
  if((group==='finds' || [4797,4854].includes(item.id)) && item.title)b.append(ns('strong','card-title',item.title));
  if(group!=='tree' && snippet)b.append(ns('span','snippet',snippet));
  if(group==='finds' && item.links?.length)b.append(ns('span','find-link-hint','Ссылка из чата ↗'));
  b.setAttribute('aria-label',[item.title,item.author].filter(Boolean).join(' · ') || 'Открыть историю');
  return b;
}
function productLinks(host,item){
  for(const entry of item.links||[]){
    try{
      const url=new URL(entry.url);
      if(['http:','https:'].includes(url.protocol))host.append(external((entry.label||url.hostname)+' ↗',url.href,'product-link'));
    }catch{continue;}
  }
}
function listing(host,items,group,params){
  const form=ns('div','tools'),label=ns('label','search');
  const input=ns('input');input.type='search';input.placeholder='Имя или слова из чата';input.setAttribute('aria-label','Найти имя или слова из чата');input.value=params.get('q')||'';
  label.append(input);form.append(label);
  const select=ns('select');select.setAttribute('aria-label','Вид материалов');
  const types=[['all','Всё'],['photo','Фото'],['video','Видео'],['text','Только текст']];
  for(const [value,title] of types){
    if(value!=='all' && !items.some(p=>value==='text'?!p.media.length:p.media.some(m=>m.kind===value)))continue;
    const o=ns('option','',title);o.value=value;select.append(o);
  }
  if(select.options.length>2)form.append(select);
  select.value=Array.from(select.options).some(o=>o.value===params.get('type'))?params.get('type'):'all';
  const summary=ns('p','results');summary.setAttribute('aria-live','polite');
  const grid=ns('div','cards');host.append(form,summary,grid);
  function paint(){
    const query=input.value.toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
    const rows=items.filter(p=>{
      if(![p.author,p.text,p.title].join(' ').toLocaleLowerCase('ru').replace(/ё/g,'е').includes(query))return false;
      if(select.value==='all')return true;
      return select.value==='text'?!p.media.length:p.media.some(m=>m.kind===select.value);
    });
    summary.textContent=rows.length?rows.length+' '+inflect(rows.length,'история','истории','историй'):'Ничего не нашлось. Попробуйте другое имя или слово.';
    const open=index=>showItem(rows[index],group,{index,total:rows.length,open});
    grid.replaceChildren(...rows.map((entry,i)=>card(entry,group,()=>open(i))));
    const p=new URLSearchParams();if(input.value)p.set('q',input.value);if(select.value!=='all')p.set('type',select.value);
    replaceHash(group,p);
  }
  input.addEventListener('input',paint);select.addEventListener('change',paint);paint();
}
function book(host,items,params){
  const catalogue=ns('div','book-controls');const label=ns('label','','Оглавление');const select=ns('select');label.append(select);catalogue.append(label);
  items.forEach((v,i)=>{const o=ns('option','',(i+1)+'. '+(v.title||v.author));o.value=String(i);select.append(o);});
  const leaf=ns('article','book-spread');host.append(catalogue,leaf);
  let n=Math.max(0,Math.min(items.length-1,(Number.parseInt(params.get('r'),10)||1)-1));
  function turn(){
    select.value=String(n);const p=items[n];leaf.replaceChildren();
    const cover=ns('div','book-illustration');
    const dish=features.recipes[p.id];
    if(dish){cover.append(image(dish.src,p.title||'Блюдо'));if(dish.illustration)cover.append(ns('span','illustration-note','Иллюстрация к рецепту'));}
    else if(p.media[0]?.kind==='photo')cover.append(image(p.media[0].src,p.title||'Блюдо'));
    const copy=ns('div','book-page');copy.append(ns('span','folio',(n+1)+' / '+items.length),ns('h2','',p.title||'Рецепт'),ns('p','byline',meta(p)),ns('div','recipe-text',p.text));
    if(p.attachmentText)copy.append(ns('div','recipe-attachment',p.attachmentText));
    if(p.media.length)copy.append(button('Вложения из чата','quiet',()=>showItem(p,'recipes')));
    responses(copy,p);
    const nav=ns('div','book-nav');const prev=button('Назад','back book-back',()=>{n--;turn();});const next=button('Следующий рецепт','quiet',()=>{n++;turn();});prev.disabled=n===0;next.disabled=n===items.length-1;nav.append(prev,next);copy.append(nav);leaf.append(cover,copy);
    const qs=new URLSearchParams();if(n)qs.set('r',n+1);replaceHash('recipes',qs);
  }
  select.addEventListener('change',()=>{n=Number(select.value);turn();});if(items.length)turn();
}
function radio(host,items){
  const ordered=[...items].sort((a,b)=>a.id-b.id);
  const rack=ns('div','records');
  for(const [index,item] of ordered.entries()){
    const row=ns('article','record');
    const src=item.media.find(v=>v.kind==='audio');
    const disc=ns('button','vinyl');disc.type='button';
    const number=String(index+1);
    const episode='Выпуск '+number;
    disc.append(ns('span','disc-label',number));disc.setAttribute('aria-label','Включить пластинку. '+episode);disc.setAttribute('aria-pressed','false');
    const copy=ns('div','record-copy');copy.append(ns('h2','',episode));
    if(item.text)copy.append(ns('p','radio-note',item.text));
    if(src){
      const audio=player(src,episode);
      audio.addEventListener('play',()=>{row.classList.add('running');disc.setAttribute('aria-pressed','true');disc.setAttribute('aria-label','Пауза. '+episode);});
      audio.addEventListener('pause',()=>{row.classList.remove('running');disc.setAttribute('aria-pressed','false');disc.setAttribute('aria-label','Включить пластинку. '+episode);});
      disc.addEventListener('click',()=>{if(audio.paused)audio.play().catch(()=>audio.focus());else audio.pause();});
      copy.append(audio);
    }else disc.disabled=true;
    row.append(disc,copy);rack.append(row);
  }
  host.append(rack);
}
function gossip(host,items){
  for(const p of items){const article=ns('article','gossip-paper');article.append(ns('h2','','В предыдущих сериях'),ns('p','byline',meta(p)));
    if(p.text)article.append(ns('p','full-text',p.text));
    const video=p.media.find(m=>m.kind==='video');if(video)article.append(player(video,'Пятничный выпуск сплетен'));else article.append(ns('p','missing-film','Выпуск появится здесь, когда загрузится исходное видео.'));
    responses(article,p);host.append(article);}
}
function quiz(host){
  const rounds=features.quiz, layout=ns('div','quiz-layout');
  const photo=ns('figure','quiz-photo'), pic=image(rounds[0].media[0].src,'Карточка Жени');
  photo.append(pic,ns('figcaption','',rounds[0].author));
  const form=ns('section','quiz-options'), answers=ns('div','choices'), step=ns('p','folio'), prompt=ns('h2');
  const feedback=ns('p','quiz-result');feedback.setAttribute('aria-live','polite');
  const nav=ns('div','book-nav');
  let current=0;
  function paint(moveFocus=false){
    const game=rounds[current];step.textContent='Карточка '+(current+1)+' из '+rounds.length;
    prompt.textContent=game.question;prompt.tabIndex=-1;
    pic.src=game.media[0].src;pic.alt='Лицевая сторона карточки. '+game.question;
    feedback.textContent='';nav.replaceChildren();answers.replaceChildren();
    for(const [index,text] of game.options.entries()){
      const choice=button(text,'choice',()=>{
        for(const entry of answers.children)entry.disabled=true;
        choice.dataset.result=index===game.correctIndex?'right':'miss';
        answers.children[game.correctIndex].dataset.result='right';
        feedback.textContent=(index===game.correctIndex?'Точно! ':'На карточке другой ответ. ')+game.reveal;
        pic.src=game.media[1].src;pic.alt='Оборот карточки с ответом. '+game.options[game.correctIndex];
        const last=current===rounds.length-1;
        nav.append(button(last?'Сыграть ещё раз':'Следующая карточка','quiet',()=>{
          current=last?0:current+1;paint(true);
        }));
      });
      answers.append(choice);
    }
    if(moveFocus)prompt.focus({preventScroll:true});
  }
  form.append(step,prompt,answers,feedback,nav);layout.append(photo,form);host.append(layout);paint();
}
function welcome(host,items){
  const cards=ns('div','welcome-cards');
  const titles=['Хочу написать в чат, но…','Все уже свои','Сначала прочитаю всё','А что вообще происходит?','Нужен переводчик с местного','У всех успехи, а у меня сложный день','Теперь ещё и в активностях успевать?','Социальная батарейка','Давно не захожу'];
  const open=index=>showItem({...items[index],title:titles[index]},'welcome',{index,total:items.length,open});
  for(const [index,item] of items.entries()){
    const entry=button('','welcome-card',()=>open(index));
    entry.append(image(item.media[0].src,titles[index],'',index>1));
    entry.setAttribute('aria-label','Открыть карточку «'+titles[index]+'»');
    cards.append(entry);
  }
  host.append(cards);
  const post=ns('div','welcome-post');
  post.append(ns('p','full-text',items[0].text));host.append(post);
}
function album(id,params){
  const [name,owner,returnTo]=albums[id],items=groups[id]||[];
  const sec=ns('section','album album-'+id);const bar=ns('div','album-bar');
  bar.append(back(returnTo),ns('span','room-name',owner));
  const hero=ns('header','album-hero');
  const heading=head(name), intro=ns('div','album-intro');
  intro.append(bar,heading);if(features.intros[id])intro.append(ns('p','album-summary',features.intros[id]));
  hero.append(intro);sec.append(hero);root.append(sec);
  const body=ns('div','album-body');sec.append(body);
  if(id==='welcome')return welcome(body,items);
  if(id==='recipes')return book(body,items,params);
  if(id==='radio')return radio(body,items);
  if(id==='gossip')return gossip(body,items);
  if(id==='quiz')return quiz(body);
  listing(body,items,id,params);
}
function render(){
  const old=lastRoute;lastRoute=location.hash;
  cleanup();cleanup=()=>{};silentMedia(root);closeViewer();root.replaceChildren();
  const [id,query]=location.hash.slice(1).split('?');
  if(id==='shelf'){location.replace('#kitchen');return;}
  if(id==='bricks')brickScreen();
  else if(id==='home')facade();
  else if(id==='floor')map();
  else if(Object.hasOwn(rooms,id))room(id);
  else if(Object.hasOwn(albums,id))album(id,new URLSearchParams(query));
  else intro();
  document.title=(root.querySelector('h1')?.textContent||'Зимнее реалити')+' · #SEKTA';
  if(old){root.querySelector('h1')?.focus({preventScroll:true});window.scrollTo(0,0);}
}
function snowfall(){
  const layer=ns('div','snowfall');layer.setAttribute('aria-hidden','true');
  for(let i=0;i<42;i++){
    const dot=ns('i');const n=i+1;
    dot.style.cssText='--left:'+((n*43.7)%100)+'%;--size:'+(1+n%3*.65)+'px;--alpha:'+(0.28+n%4*.13)+';--duration:'+(9+n%9)+'s;--delay:-'+((n*7.9)%19)+'s;--wind:'+((n%6-2)*14)+'px';
    layer.append(dot);
  }
  document.body.append(layer);
}
snowfall();
window.addEventListener('hashchange',render);
render();
