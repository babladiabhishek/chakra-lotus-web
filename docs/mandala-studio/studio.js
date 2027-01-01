import {chantCopy, chantDuration, chantPosition, cuePlayer, keepChantAwake} from '../chant.js?v=18';
import {recording} from '../tutor-sounds.js?v=18';
import {makeCoach} from '../pronunciation.js?v=18';
import {lessonText} from '../pronunciation-copy.js';
import {studioCopy,reflection} from '../studio-copy.js';
import {copy,sounds,vowels,hint,spanishCue,chakraNames,languageNames} from '../translations.js';
import {annotationImage,labelRing} from '../mandala.js';
import {createLight} from './light.js?v=17.1';
import {createTrails} from './trails.js';

const chakras = [
  {id:'muladhara', name:'Mūlādhāra', title:'Root', petals:4, element:'Earth', tint:'#ffaf9f', halo:'#c53045'},
  {id:'svadhisthana', name:'Svādhiṣṭhāna', title:'Sacral', petals:6, element:'Water', tint:'#ffc192', halo:'#dc5816'},
  {id:'manipura', name:'Maṇipūra', title:'Solar Plexus', short:'Solar', petals:10, element:'Fire', tint:'#ffe698', halo:'#c78c14'},
  {id:'anahata', name:'Anāhata', title:'Heart', petals:12, element:'Air', tint:'#90efca', halo:'#067965'},
  {id:'vishuddha', name:'Viśuddha', title:'Throat', petals:16, element:'Space', tint:'#98deff', halo:'#0759c7'},
  {id:'ajna', name:'Ājñā', title:'Third Eye', short:'Brow', petals:2, element:'Mind', tint:'#b2b5ff', halo:'#4336dc'},
  {id:'sahasrara', name:'Sahasrāra', title:'Crown', petals:1000, rings:20, tint:'#e4beff', halo:'#7431c0'}
];
chakras.forEach((item,index)=>item.index=index);
const $ = id => document.getElementById(id);
const body = document.body;
const surface = $('surface');
const viewport = $('viewport');
const canvas = $('radiance');
const trailLayer = $('light-trails');
let trails;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const settings = new URLSearchParams(location.search);
const preferenceKey = 'chakra-lotus.preferences.v1';
let temporary = false;
function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(preferenceKey));
    if (saved && typeof saved === 'object') return saved;
  } catch (error) { if (!(error instanceof SyntaxError)) temporary = true; }
  return {};
}
const preferences = readPreferences();
function remember(changes) {
  try {
    localStorage.setItem(preferenceKey, JSON.stringify({...readPreferences(), ...changes}));
  } catch { temporary = true; }
}
// A link to a particular practice should open the same way on every device.
const linkedPractice = ['view','chakra','style'].some(key => settings.has(key));
const practice = linkedPractice ? Object.fromEntries(settings) : preferences;
const destinations = Array.from($('destinations').children);
const routeNames = destinations.map(link => link.hash.slice(1));
function currentRoute() {
  const route = location.hash.slice(1);
  return routeNames.includes(route) ? route : linkedPractice && practice.view !== 'fractals' ? 'learn' : 'explore';
}
let section = currentRoute();
let study = section === 'learn' || (section === 'meditate' && (practice.meditateStudy ?? practice.view === 'study'));
let requestedSize = 4096;
const saved = new Set(chakras.filter(item => Array.isArray(preferences.saved) && preferences.saved.includes(item.id)).map(item => item.id));
let completed = Number.isSafeInteger(preferences.completed) ? preferences.completed : 0;
let totalMinutes = Number.isSafeInteger(preferences.totalMinutes) ? preferences.totalMinutes : 0;

function renderLibrary() {
  const t = studioCopy(lang);
  const marked = saved.has(active.id);
  icon($('bookmark'),'mark',marked ? t.remove : t.add);
  $('bookmark').setAttribute('aria-pressed',String(marked));
  const chant = chantCopy(lang);
  $('chant-heading').textContent = chant.title;
  $('chant-path').textContent = chant.path + ' · ' + $('minutes').querySelector('[value="15"]').textContent;
  const voices = new Set(sounds.filter(item => item.seed).map(item =>
    recording(item.seed[0], $('voice').value).tutor ? 0 : 1));
  const names = [...voices].map(i => $('voice').options[i].textContent);
  $('chant-voice').textContent = chant.cues + ' · ' + names.join(' / ');
  $('chant-sound').title = chant.cues;
  $('chant-sound').setAttribute('aria-label',chant.cues);
  $('saved-title').textContent = t.saved;
  $('storage-note').textContent = temporary ? t.temporary : t.local;
  $('totals').innerHTML = [[completed,t.sessions],[totalMinutes,t.minutes]].map(([value,label]) =>
    `<div><strong>${number(value)}</strong><span>${label}</span></div>`).join('');
  $('saved').replaceChildren();
  if (!saved.size) $('saved').textContent = t.empty;
  for (const item of chakras.filter(item => saved.has(item.id))) {
    const button = document.createElement('button');
    button.innerHTML = `<img src="mandala-studio/fractals/${item.id}-icon.webp" alt="">${item.name}`;
    button.setAttribute('aria-pressed',String(item === active));
    button.onclick = () => {
      choose(item);
      $('saved').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
    };
    $('saved').append(button);
  }
}
$('bookmark').onclick = () => {
  if (saved.has(active.id)) saved.delete(active.id);
  else saved.add(active.id);
  remember({saved:[...saved]});
  renderLibrary();
  announce(temporary ? studioCopy(lang).temporary : studioCopy(lang).saved + ' · ' + number(saved.size));
};
function recordSession() {
  completed++;
  totalMinutes += session.duration/60;
  remember({completed,totalMinutes});
  renderLibrary();
}

function renderLengths() {
  for (const button of $('lengths').children) {
    button.setAttribute('aria-pressed', String(button.value === minutesControl.value));
  }
}
function renderSize() {
  const max = style === 'fractal' ? 4096 : 1600;
  const size = section === 'create' ? Math.min(max, requestedSize) : max;
  const sizes = max === 4096 ? [1080,1600,2048,4096] : [1080,1600];
  $('resolution').replaceChildren(...sizes.map(n => new Option(n+' × '+n+' px',n)));
  $('resolution').value = size;
  $('export').title = labels.save+' · '+size+' × '+size;
  $('export').setAttribute('aria-label',$('export').title);
}
$('resolution').onchange = () => {
  requestedSize = Number($('resolution').value);
  renderSize();
};
function renderRotation() {
  const rotation = section === 'create' && !study ? Number($('angle').value) : 0;
  $('degrees').value = number(rotation) + '°';
  surface.style.rotate = trailLayer.style.rotate = rotation+'deg';
}
$('angle').oninput = renderRotation;
function renderSection(title,count,noun) {
  const t = studioCopy(lang);
  body.dataset.section = section;
  for (const link of destinations) {
    const key = link.hash.slice(1);
    link.querySelector('span').textContent = t[key];
    if (section === key) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  document.title = t[section] + ' · Chakra Lotus';
  $('name').textContent = section === 'practice' ? t.practice : active.name;
  $('name').dir = section === 'practice' ? 'auto' : 'ltr';
  $('chakra-label').textContent = section === 'practice' ? active.name : title;
  $('invitation').textContent = section === 'learn' ? lessonText(lang).tap
    : section === 'explore' ? reflection(lang,active.index) : labels.gaze;
  $('petal-count').textContent = count+' '+noun;
  $('element').textContent = t.elements[active.index];
  const seed = sounds[active.index].seed;
  $('seed-link').hidden = !seed;
  $('seed-link').title = labels.study;
  $('seed-link').firstElementChild.textContent = seed?.[0] || '';
  $('seed-link').lastElementChild.textContent = seed?.[1] || '';
  $('timer-setup').hidden = section !== 'meditate';
  $('facts').hidden = section !== 'explore';
  $('journal').hidden = section !== 'practice';
  $('designer').hidden = section !== 'create';
  $('panel').hidden = section !== 'learn';
  $('invitation').hidden = ['practice','create'].includes(section);
  $('material').hidden = $('rule').hidden = section === 'create';
  $('export').hidden = !['create','learn'].includes(section);
  $('switcher').setAttribute('aria-label',labels.title);
  $('finishes').setAttribute('aria-label',t.create);
  $('duration-title').textContent = labels.duration;
  $('angle-label').textContent = t.rotation;
  $('size-label').textContent = t.size;
  for (const id of ['fractal','sculpted']) {
    $(id).textContent = labels[id];
    $(id).setAttribute('aria-pressed',String(id===style));
  }
  renderSize();
  renderRotation();
  renderLengths();
  renderLibrary();
}
function navigate() {
  announce("");
  if (body.dataset.mode) leave();
  if ($('sheet').open) $('sheet').close();
  const previous = section;
  section = currentRoute();
  const preferredStudy = readPreferences().meditateStudy ?? (previous === 'learn');
  study = section === 'learn' || (section === 'meditate' && preferredStudy);
  choose(active);
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',navigate);
for (const finish of ['fractal','sculpted']) {
  $(finish).onclick = () => {style=finish;choose(active)};
}
$('jewels').innerHTML = Array.from({length:12},(_,i) =>
  `<g transform="rotate(${30*i}) translate(0 -486)">${i%3===0?'<path d="M0-15Q2-2 9 0Q2 2 0 15Q-2 2-9 0Q-2-2 0-15Z"/>':'<circle r="3.2"/>'}</g>`).join('');


let active = chakras.find(item => item.id === practice.chakra) || chakras[practice.view === 'fractals' && linkedPractice ? 6 : 4];
let style = (practice.style ?? preferences.style) === 'sculpted' ? 'sculpted' : 'fractal';
let moving = !reduce.matches && preferences.motion !== false;
let light;
let playhead = 0;
let lastTick = 0;
let frame;
let zoom = 100;
let offset = {x:0,y:0};
let drag;
let imageRequest = 0;
let session;
let isExporting = false;
let statusTimer;

function announce(message) {
  clearTimeout(statusTimer);
  $('status').textContent = message;
  statusTimer = setTimeout(() => $('status').textContent = '', 3800);
}

function icon(button, symbol, label) {
  button.querySelector('use').setAttribute('href', '#' + symbol);
  button.setAttribute('aria-label', label);
  button.title = label;
}

function printURL(item, collection, full = false) {
  if (collection === 'sculpted') return 'mandala-studio/art/' + item.id + '.webp';
  return 'mandala-studio/fractals/' + item.id + (full ? '.webp' : '-preview.webp');
}

function loadPrint(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not load ' + src));
    image.src = src;
  });
}

function setReady(ready) {
  viewport.setAttribute('aria-busy',String(!ready));
  $('export').disabled = !ready || isExporting;
  $('start').disabled = !ready;
}

function drawTrails(breath) {
  if (trails && !trailLayer.hidden) {
    trails.draw(playhead,breath,session?.chant ? cues.level() : 0,!!session,style==='sculpted');
  }
}

function syncTrails() {
  trailLayer.hidden = true;
  if (!moving || zoom>100) return;
  if (trails === undefined) trails = createTrails(trailLayer);
  if (!trails) return;
  trails.size(surface.clientWidth);
  trails.select(active.id);
  trailLayer.hidden = false;
  drawTrails(breathAmount());
}

function installLight(image) {
  canvas.hidden = true;
  if (style !== 'fractal' || zoom > 100 || !moving) return;
  try {
    if (light === undefined) light = createLight(canvas);
    if (light) {
      light.size(surface.clientWidth);
      light.setPrint(image,active.petals / (active.rings || 1),active.tint);
      light.draw(playhead, breathAmount());
      canvas.hidden = false;
    }
  } catch (error) {
    console.warn('WebGL unavailable. Using the print with canvas lighting.', error);
    light = null;
  }
}

canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  canvas.hidden = true;
  light = null;
});
canvas.addEventListener('webglcontextrestored', () => {
  light = undefined;
  installLight($('mandala'));
});

async function displayPrint() {
  const request = ++imageRequest;
  const full = zoom > 100 && style === 'fractal';
  // Changing the lesson layer never swaps the print or restarts its light.
  // Incrementing imageRequest above also cancels an older, in-flight choice.
  const src = printURL(active,style,full);
  const current = $('mandala');
  if (current.dataset.loaded === src) {
    syncTrails();
    viewport.removeAttribute('data-failed');
    setReady(true);
    return;
  }
  setReady(false);
  surface.style.filter = '';
  let image;
  try {
    image = await loadPrint(src);
  } catch {
    if (request !== imageRequest) return;
    try {
      image = await loadPrint(printURL(active,style,!full));
    } catch {
      if (request !== imageRequest) return;
      viewport.setAttribute('aria-busy','false');
      viewport.setAttribute('data-failed','true');
      announce(labels.retry);
      return;
    }
  }
  if (request !== imageRequest) return;
  image.dataset.loaded = image.getAttribute('src');
  image.id = 'mandala';
  image.dataset.lotus = active.id;
  image.alt = active.name + ' · ' + chakraNames[lang][active.index];
  image.draggable = false;
  viewport.removeAttribute('data-failed');
  const dissolve = moving && !reduce.matches && !full && current.dataset.lotus &&
    current.dataset.lotus !== active.id && !session?.paused;
  surface.querySelector('.outgoing-print')?.remove();
  current.replaceWith(image);
  syncTrails();
  installLight(image);
  setReady(true);
  if (dissolve) {
    // Keep a single outgoing print, even when the user changes chakra rapidly.
    current.removeAttribute('id');
    current.className = 'outgoing-print';
    current.alt = '';
    surface.append(current);
    const fade = current.animate([{opacity:1},{opacity:0}], {
      duration:session?.chant ? 1450 : 650, easing:'ease-in-out', fill:'forwards'
    });
    fade.onfinish = fade.oncancel = () => current.remove();
  }
  updateMotion();
}

let lang=Object.hasOwn(languageNames,preferences.language)?preferences.language:'en';
const openVowels = active.index === 4 && settings.get('view') === 'vowels';
let labels=copy[lang], selected=openVowels?0:-1, page=0, bare=openVowels, dragged=false;
const minutesControl = $('minutes');
if (Array.from(minutesControl.options).some(option => option.value === preferences.minutes)) {
  minutesControl.value = preferences.minutes;
}
minutesControl.onchange = () => {
  remember({minutes:minutesControl.value});
  renderLengths();
};
const number=value=>new Intl.NumberFormat(lang).format(value);
const entries=()=>bare && active.index===4?vowels:sounds[active.index].petals;

const coach = makeCoach({
  remember, preferences, announce,
  getLesson: () => {
    const seed = sounds[active.index].seed;
    const list = entries();
    return {
      index:selected, current:selected === -1 ? seed : list[selected],
      seed: active.index === 4 && bare ? null : seed, entries:list
    };
  },
  select: index => {
    const nextPage = active.index === 6 && index >= 0 ? Math.floor(index/10) : page;
    if (nextPage !== page) {
      page = nextPage;
      selected = index;
      drawRing();
    } else selectSound(index);
  }
});
function hearSound(index) {
  coach.stop();
  selectSound(index);
  if (section === 'learn' && !session) coach.hear();
}
function selectSound(index) {
  selected=index;
  const data=sounds[active.index];
  const letter=index===-1?data.seed:entries()[index];
  const throat=active.index===4;
  const label=index===-1?labels.seed:(active.index===6||throat&&bare?labels.letter:labels.petal)+' '+number(index+1);
  if(letter){
    const [glyph,roman]=letter;
    const cue=spanishCue(roman);
    const origin=throat && index>=0?(bare?data.petals:vowels)[index]:null;
    const pair=origin && origin[1]!==roman?` · <bdi>${origin.join(' ')}</bdi>`:'';
    $('reading').innerHTML=`<div class="selected-sound" dir="ltr"><span lang="sa">${glyph}</span> ${roman}</div>
      <div class="detail"><div class="ordinal">${label}${pair}${lang==='es'?' · '+cue:''}</div><bdi>${hint(roman,lang)}</bdi></div>`;
    if(session) for(const a of $('chant').getAnimations?.()||[]) a.currentTime=0;
    $('chant').textContent=[...new Set([glyph,roman,spanishCue(roman)])].join(' · ');
  }else{
    $('reading').textContent=labels.silent;
    $('chant').textContent='';
  }
  document.querySelectorAll('[data-petal]').forEach(button=>button.setAttribute('aria-pressed',String(+button.dataset.petal===selected)));
  $('chant').hidden=!study || !letter;
  coach.refresh();
}

function drawRing() {
  labelRing($('lotus'),{item:active,entries:entries(),seed:sounds[active.index].seed,page,labels,number});
  const buttons = Array.from($('lotus').querySelectorAll('[data-petal]'));
  const petals = buttons.filter(button => button.dataset.petal !== '-1');
  for(const button of buttons){
    button.onclick=()=>{if(!dragged)hearSound(+button.dataset.petal)};
    button.onkeydown=event=>{
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const next = event.key === 'ArrowRight' || event.key === 'ArrowDown';
      const previous = event.key === 'ArrowLeft' || event.key === 'ArrowUp';
      if (next || previous) {
        event.preventDefault();
        const current = petals.indexOf(button);
        const index = current < 0 ? (next ? 0 : petals.length-1)
          : (current + (next ? 1 : -1) + petals.length) % petals.length;
        const target = petals[index];
        hearSound(+target.dataset.petal);
        target.focus({preventScroll:true});
        return;
      }
      if(event.key==='Enter'||event.key===' '){
        event.preventDefault();
        hearSound(+button.dataset.petal);
      }
    };
  }
  for(const button of $('pages').children)button.setAttribute('aria-pressed',String(+button.dataset.page===page));
  selectSound(selected);
}

function showSounds() {
  coach.stop();
  const data=sounds[active.index];
  const list=entries();
  const crown=active.index===6;
  const throat=active.index===4;
  const vowelList=throat&&bare;
  $('sheet-title').textContent=active.name+' · '+(vowelList?labels.vowels:labels.all);
  $('description').textContent=vowelList?labels.tap:crown?labels.crown:throat?labels.throat:labels.normal;
  $('chart').hidden=vowelList;
  $('tray').replaceChildren();
  for(let i=vowelList?0:-1;i<list.length;i++){
    const letter=i===-1?data.seed:list[i];
    const button=document.createElement('button');
    button.dataset.petal=i;
    button.setAttribute('aria-pressed',String(selected===i));
    if(letter){
      const [glyph,roman]=letter;
      const cue=spanishCue(roman);
      const title=i<0?labels.seed:(crown||vowelList?labels.letter:labels.petal)+' '+number(i+1);
      button.innerHTML=`<span lang="sa">${glyph}</span> ${roman} <span lang="es">${cue}</span>`;
      button.setAttribute('aria-label',title+' · '+roman+' · '+cue);
    }else button.textContent=labels.silent;
    button.onclick=()=>{
      $('sheet').close();
      if(i>=0&&crown)page=Math.floor(i/10);
      selected=i;
      openLesson();
    };
    $('tray').append(button);
  }
  $('sheet').showModal();
  document.querySelector('.scroll').scrollTop=0;
}

function renderControls(){
  const throat=active.index===4;
  const crown=active.index===6;
  const title=chakraNames[lang][active.index];
  const count=number(active.petals);
  const noun=lang==='ru'&&[2,4].includes(active.petals)?'лепестка':labels.petals;
  const chakraTitle=lang==='en'?title+' chakra':title;
  body.dataset.chakra=active.id;
  body.dataset.style=style;
  body.dataset.view=study?'study':'visual';
  body.style.setProperty('--tint',active.tint);
  body.style.setProperty('--halo',active.halo);
  renderSection(chakraTitle,count,noun);
  const artworkLabel = style === 'sculpted' ? labels.sculpted : labels.visual;
  $('visual').textContent = artworkLabel;
  $('focus-view').textContent = study ? artworkLabel : labels.study;
  $('study').setAttribute('aria-pressed',String(study));
  $('visual').setAttribute('aria-pressed',String(!study));
  $('lotus').setAttribute('aria-hidden',String(!study));
  $('lotus').toggleAttribute('inert',!study);
  $('material').textContent=style==='fractal'?labels.sculpted:labels.fractal;
  $('vowels').hidden=!throat;
  $('vowels').textContent=bare?labels.syllables:labels.vowels;
  $('vowels').setAttribute('aria-pressed',String(bare));
  $('pages').hidden=!crown;
  $('pages').replaceChildren();
  if(crown&&study){
    for(let j=0;j<5;j++){
      const tab=document.createElement('button');
      tab.textContent=number(10*j+1)+'–'+number(10*j+10);
      tab.dataset.page=j;
      tab.onclick=()=>{coach.stop();page=j;selected=page*10;setZoom(100);drawRing()};
      $('pages').append(tab);
    }
  }
  for(const button of $('controls').children)button.setAttribute('aria-pressed',String(button.dataset.id===active.id));
  if(study)drawRing();
  else $('chant').hidden=true;
}

function localize(){
  coach.stop();
  document.documentElement.lang=lang;
  document.documentElement.dir=['ar','ur'].includes(lang)?'rtl':'ltr';
  labels=copy[lang];
  coach.localize(lang,labels,number);
  $('language').value=lang;
  for(const [id,title] of Object.entries({language:labels.language,controls:labels.choose,minutes:labels.duration,stage:labels.title,session:labels.start})){
    $(id).setAttribute('aria-label',title);
  }
  document.querySelector('.practice').setAttribute('aria-label',labels.duration);
  for(const id of ['study','reset','sources'])$(id).textContent=labels[id];
  for(const id of ['start','export','all'])$(id).querySelector('span').textContent=id==='export'?labels.save:labels[id];
  for(const option of $('minutes').options)option.textContent=new Intl.NumberFormat(lang,{style:'unit',unit:'minute',unitDisplay:'short'}).format(+option.value);
  $('lengths').replaceChildren(...Array.from(minutesControl.options, option => {
    const button = document.createElement('button');
    button.value = option.value;
    button.textContent = option.textContent;
    button.onclick = () => {minutesControl.value = button.value; minutesControl.onchange()};
    return button;
  }));
  for(const [id,title] of Object.entries({guide:labels.guide,larger:labels.zoomIn,smaller:labels.zoomOut,scale:labels.zoomReset,enlarge:labels.expand,close:labels.close,dismiss:labels.close})){
    $(id).title=title;
    $(id).setAttribute('aria-label',title);
  }
  Array.from($('controls').children).forEach((button,i)=>{
    const name=chakraNames[lang][i];
    button.title=name+' · '+chakras[i].name;
    button.setAttribute('aria-label',name);
    button.lastElementChild.textContent=lang==='en'?chakras[i].short||name:name;
  });
  $('chart').textContent=labels.vowelChart;
  $('key').textContent=labels.petalKey;
  $('guideTitle').textContent=labels.guide;
  if(lang==='en'||lang==='es')$('guideText').innerHTML=labels.guideText;
  else $('guideText').replaceChildren(...labels.guideText.split('|').map(line=>{
    const p=document.createElement('p');p.textContent=line;return p;
  }));
  renderControls();
  updateMotion();
}
function choose(item){
  coach.stop();
  if(item!==active){page=0;selected=-1;active=item}
  if (!body.dataset.mode) remember({chakra:active.id,view:study?'study':'fractals',style});
  renderControls();
  setZoom(100,false);
  displayPrint();
}
function openLesson() {
  if (section !== 'learn') {
    history.pushState(null,'','#learn');
    navigate();
  } else {
    choose(active);
  }
  $('lotus').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  coach.hear();
}
function changeView(next){
  study=next;
  if (section === 'meditate' && !body.dataset.mode) remember({meditateStudy:study});
  choose(active);
}
for(const item of chakras){
  const button=document.createElement('button');
  button.dataset.id=item.id;
  button.style.setProperty('--color',item.tint);
  const mini=document.createElement('span');
  mini.className='mini';
  const thumbnail=new Image();
  thumbnail.src='mandala-studio/fractals/'+item.id+'-icon.webp';
  thumbnail.alt='';
  mini.append(thumbnail);
  button.append(mini,document.createElement('span'));
  button.onclick=()=>choose(item);
  $('controls').append(button);
}
$('study').onclick=()=>changeView(true);
$('visual').onclick=()=>changeView(false);
$('focus-view').onclick=()=>changeView(!study);
$('material').onclick=()=>{
  style=style==='fractal'?'sculpted':'fractal';
  choose(active);
};
$('all').onclick=$('guide').onclick=showSounds;
$('dismiss').onclick=()=>$('sheet').close();
$('sheet').onclick=event=>{if(event.target===$('sheet'))$('sheet').close()};
$('chart').onclick=()=>{
  $('sheet').close();
  bare=true;active=chakras[4];page=0;selected=0;
  openLesson();
};
$('vowels').onclick=()=>{
  coach.stop();
  bare=!bare;
  if(selected===-1)selected=0;
  renderControls();
};
for(const [code,name] of Object.entries(languageNames)){
  const option=new Option(name,code);
  option.lang=code;
  $('language').append(option);
}
$('language').onchange=()=>{
  lang=$('language').value;
  remember({language:lang});
  $('mandala').alt=active.name+' · '+chakraNames[lang][active.index];
  localize();
};

function clampOffset() {
  const size = surface.clientWidth * zoom/100;
  const maxX = Math.max(0,(size-viewport.clientWidth)/2);
  const maxY = Math.max(0,(size-viewport.clientHeight)/2);
  offset.x = Math.min(maxX,Math.max(-maxX,offset.x));
  offset.y = Math.min(maxY,Math.max(-maxY,offset.y));
  $('position').style.transform = 'translate('+offset.x+'px,'+offset.y+'px) scale('+zoom/100+')';
}

function setZoom(next, load = true) {
  const previous = zoom;
  zoom = Math.min(250,Math.max(100,next));
  if (zoom === 100) offset = {x:0,y:0};
  viewport.classList.toggle('zoomed',zoom>100);
  $('scale').textContent = zoom+'%';
  $('smaller').disabled = zoom===100;
  $('larger').disabled = zoom===250;
  clampOffset();
  if (load && (zoom===100)!==(previous===100)) displayPrint();
  updateMotion();
}
$('smaller').onclick = () => setZoom(zoom-25);
$('larger').onclick = () => setZoom(zoom+25);
$('scale').onclick = () => setZoom(100);
viewport.addEventListener('pointerdown', event => {
  dragged=false;
  if (zoom===100 || !event.isPrimary) return;
  drag = {x:event.clientX-offset.x,y:event.clientY-offset.y};

});
viewport.addEventListener('pointermove', event => {
  if (!drag || !event.isPrimary || !event.buttons) return;
  if (!dragged) {
    if (Math.hypot(event.clientX-drag.x-offset.x, event.clientY-drag.y-offset.y)<5) return;
    dragged=true;
    viewport.setPointerCapture(event.pointerId);
  }
  offset = {x:event.clientX-drag.x,y:event.clientY-drag.y};
  clampOffset();
});
for(const name of ['lostpointercapture','pointerup','pointercancel']) viewport.addEventListener(name,()=>drag=null);

function refreshSize() {
  if (trails && !trailLayer.hidden) {
    trails.size(surface.clientWidth);
    drawTrails(breathAmount());
  }
  if (light && !canvas.hidden) {
    light.size(surface.clientWidth);
    light.draw(playhead,breathAmount());
  }
  clampOffset();
}
new ResizeObserver(refreshSize).observe(surface);

function setMode(mode) {
  coach.stop();
  if (mode && !body.dataset.mode) {
    body.dataset.previousView = study ? 'study' : 'visual';
    window.scrollTo(0,0);
  }
  if (mode) body.dataset.mode = mode;
  else delete body.dataset.mode;
  $('close').hidden = mode !== 'expanded';
  const chanting = !!session?.chant;
  body.toggleAttribute('data-chant', chanting);
  $('chant-header').hidden = $('chant-seed').hidden = !chanting;
  $('focus-view').hidden = !mode || chanting;
  $('session').hidden = mode !== 'meditation';
  $('enlarge').hidden = !!mode;
  if (mode === 'expanded') $('close').focus({preventScroll:true});
  requestAnimationFrame(refreshSize);
}
function leave() {
  const original = session?.chant?.original;
  const button = original ? $('start-chant') : session ? $('start') : $('enlarge');
  cues.stop();
  keepChantAwake(false);
  session = null;
  setMode('');
  const wasStudy = body.dataset.previousView === 'study';
  if (original) {
    active = original;
    study = wasStudy;
    renderControls();
    setZoom(100,false);
    displayPrint();
  } else if (study !== wasStudy) {study=wasStudy;choose(active)}
  else setZoom(100);
  button.focus({preventScroll:true});
  button.scrollIntoView({block:'nearest'});
}
$('enlarge').onclick = () => setMode('expanded');
$('close').onclick = leave;
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && body.dataset.mode) leave();
  if (body.dataset.mode === 'expanded') {
    if (event.key === '+' || event.key === '=') setZoom(zoom+25);
    if (event.key === '-') setZoom(zoom-25);
  }
});

// One relaxed cycle every ten seconds. Timing uses elapsed time, not frame
// counts, so pausing, resizing, and slower devices cannot shorten a session.
function elapsed() {
  return session.played + (session.paused ? 0 : performance.now()-session.started);
}
function breathAmount() {
  const seconds = session ? elapsed()/1000 : playhead;
  const t = seconds%10;
  const eased = t<4 ? t/4 : (10-t)/6;
  return .5-.5*Math.cos(Math.PI*eased);
}

const cues = cuePlayer(() => {
  $('chant-sound').setAttribute('aria-pressed','false');
  announce(lessonText(lang).error);
}, () => $('voice').value);
const soundOn = () => $('chant-sound').getAttribute('aria-pressed') === 'true';
for (const item of chakras) {
  for (const id of ['chant-preview','chant-track']) {
    const dot = document.createElement('i');
    dot.style.setProperty('--gem',item.halo);
    $(id).append(dot);
  }
}

function renderChant(seconds) {
  const state = session.chant;
  const {index, remaining, round} = chantPosition(seconds);
  if (state.index !== index) {
    state.index = index;
    active = chakras[index];
    // The Crown has no seed in Learn. Here Om is an optional continuation
    // of the Brow chant, without altering the pronunciation library.
    state.sound = sounds[index].seed ?? sounds[index-1].seed;
    const [glyph, roman] = state.sound;
    $('chant-seed').firstElementChild.textContent = glyph;
    $('chant-seed').lastElementChild.textContent = roman;
    $('chant-step').textContent = number(index+1)+' / '+number(chakras.length)+' · '+chakraNames[lang][index];
    $('chant-name').textContent = active.name;
    Array.from($('chant-track').children).forEach((dot,i) => {
      dot.classList.toggle('current',i===index);
      dot.classList.toggle('next',i>index);
    });
    renderControls();
    displayPrint();
    if (index+1 < chakras.length) {
      const next = new Image();
      next.fetchPriority = 'low';
      next.src = printURL(chakras[index+1],style);
    }
  }
  if (remaining !== state.remaining) {
    state.remaining = remaining;
    $('chant-left').textContent = clockText(remaining);
  }
  if (!session.paused && seconds < chantDuration && state.round !== round) {
    state.round = round;
    if (soundOn() && seconds%10 < 4) cues.play(state.sound[0]);
  }
  if (seconds%10 < 4) return labels.inhale;
  return index === 6 ? state.text.crown : state.text.chant.replace('{sound}',state.sound[1]);
}

$('chant-sound').onclick = () => {
  const enabled = !soundOn();
  $('chant-sound').setAttribute('aria-pressed',String(enabled));
  remember({chantCues:enabled});
  if (enabled && session?.chant && !session.paused) cues.play(session.chant.sound[0]);
  else cues.stop();
};
$('chant-sound').setAttribute('aria-pressed',String(preferences.chantCues !== false));

function clockText(seconds) {
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}

function renderSession() {
  const seconds = elapsed()/1000;
  const remaining = Math.max(0, Math.ceil(session.duration-seconds));
  $('progress').style.width = Math.min(100,100*seconds/session.duration)+'%';
  const clock = clockText(remaining);
  if ($('remaining').textContent !== clock) $('remaining').textContent = clock;
  let prompt = session.chant ? renderChant(seconds) : seconds%10<4 ? labels.inhale : labels.exhale;
  if (!remaining) {
    if (!session.done) {
      cues.stop();
      keepChantAwake(false);
      recordSession();
    }
    session.played = session.duration*1000;
    session.done = true;
    session.paused = true;
    prompt = labels.complete;
    $('end').textContent = labels.finished;
    icon($('pause-session'),'play',labels.start);
  } else if (session.paused) {
    prompt = labels.paused;
  }
  if ($('prompt').textContent !== prompt) $('prompt').textContent = prompt;
}

function start(sequence = false, paused = false) {
  cues.stop();
  const chant = sequence ? {original:session?.chant?.original ?? active, text:chantCopy(lang)} : null;
  const duration = chant ? chantDuration : Number($('minutes').value)*60;
  session = {started:performance.now(), duration, played:0, paused, done:false, chant};
  keepChantAwake(!!chant && !paused);
  setZoom(100);
  setMode('meditation');
  $('end').textContent = labels.end;
  icon($('pause-session'),paused?'play':'pause',paused?labels.resume:labels.pause);
  $('pause-session').focus({preventScroll:true});
  renderSession();
  updateMotion();
}

function pause() {
  if (session.done) return start(!!session.chant);
  cues.stop();
  if (!session.paused) session.played = elapsed();
  session.started = performance.now();
  session.paused = !session.paused;
  keepChantAwake(!!session.chant && !session.paused);
  if (session.paused) icon($('pause-session'),'play',labels.resume);
  else icon($('pause-session'),'pause',labels.pause);
  renderSession();
  updateMotion();
}

$('start').onclick = () => start();
$('start-chant').onclick = () => start(true);
$('end').onclick = leave;
$('reset').onclick = () => start(!!session.chant,true);
$('pause-session').onclick = pause;
function animate(now) {
  if (now-lastTick >= 32) {
    if (session) renderSession();
    if (session?.paused) return;
    if (moving && zoom===100) {
      playhead += Math.min(.08,(now-lastTick)/1000);
      const breath = breathAmount();
      const amplitude = session ? .095 : .034;
      surface.style.transform = trailLayer.style.transform = 'scale('+(1+amplitude*(breath-.5))+')';
      drawTrails(breath);
      if (light && !canvas.hidden) light.draw(playhead,breath);
      else surface.style.filter = 'brightness('+(.94+breath*.13)+')';
    }
    lastTick = now;
  }
  frame = requestAnimationFrame(animate);
}

function updateMotion() {
  cancelAnimationFrame(frame);
  icon($('motion'),moving?'pause':'play',moving?labels.stopMotion:labels.playMotion);
  $('motion').disabled = zoom>100;
  if (zoom>100 || !moving) {
    surface.style.transform = trailLayer.style.transform = '';
    trailLayer.hidden = true;
    surface.querySelector('.outgoing-print')?.remove();
    surface.style.filter = '';
  }
  const outgoing = surface.querySelector('.outgoing-print');
  if (outgoing) {
    for (const fade of outgoing.getAnimations()) {
      if (session?.paused || document.hidden) fade.pause();
      else if (fade.playState === 'paused') fade.play();
    }
  }
  if (session?.paused || document.hidden) return;
  if ((moving && zoom===100) || session) {
    lastTick = performance.now();
    frame = requestAnimationFrame(animate);
  }
}

$('motion').onclick = () => {
  moving = !moving;
  remember({motion:moving});
  installLight($('mandala'));
  syncTrails();
  updateMotion();
};
reduce.addEventListener('change', () => {
  moving = !reduce.matches && readPreferences().motion !== false;
  installLight($('mandala'));
  syncTrails();
  updateMotion();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && session && !session.paused) pause();
  else updateMotion();
});

$('export').onclick = async () => {
  const item = active;
  const collection = style;
  const size = Number($('resolution').value);
  const rotation = section === 'create' && !study ? Number($('angle').value) : 0;
  const annotation = study ? annotationImage($('lotus')) : null;
  const version = study ? (active.index===4 && bare ? 'vowels' : 'sounds') : collection;
  isExporting = true;
  $('export').disabled = true;
  announce(labels.save+' · '+size+' × '+size+'…');
  const poster = document.createElement('canvas');
  try {
    const [source,overlay] = await Promise.all([
      loadPrint(printURL(item,collection,true)),
      annotation ? loadPrint(annotation) : null
    ]);
    poster.width = poster.height = size;
    const ctx=poster.getContext('2d');
    ctx.save();
    if (rotation) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0,0,size,size);
      ctx.translate(size/2,size/2);
      ctx.rotate(rotation*Math.PI/180);
      ctx.translate(-size/2,-size/2);
    }
    ctx.drawImage(source,0,0,size,size);
    ctx.restore();
    if(overlay)ctx.drawImage(overlay,0,0,size,size);
    const blob = await new Promise(resolve => poster.toBlob(resolve,'image/png'));
    if (!blob) throw new Error('PNG encoding failed');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = item.id+'-'+version+'-'+size+'.png';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href),60000);
    announce(item.name+' · '+size+' × '+size+' PNG ✓');
  } catch {
    announce(labels.retry);
  } finally {
    poster.width = poster.height = 1;
    isExporting = false;
    $('export').disabled = $('start').disabled;
  }
};
localize();
displayPrint();
