import {recording} from './tutor-sounds.js?v=18';
import {voiceText} from './voice-copy.js?v=18';
import {lessonText,tip} from './pronunciation-copy.js';

// Each run owns exactly one playback or one response timer. Invalidate callbacks
// before changing sounds, even if an earlier play() is still awaiting a gesture.
export function makeCoach({getLesson, select, remember, preferences, announce}) {
  const $ = id => document.getElementById(id);
  const audio = new Audio();
  audio.preload = 'auto';
  let slow = preferences.slow === true;
  const voice = $('voice');
  voice.value = preferences.voice === 'original' ? 'original' : 'tutor';
  let run, timer, generation = 0, text, labels, format;

  function label(id, name) {
    $(id).title = name;
    $(id).setAttribute('aria-label',name);
  }

  function refresh() {
    const {current} = getLesson();
    $('voice-fallback').hidden = !current || voice.value !== 'tutor' || recording(current[0], voice.value).tutor;
    $('listen').disabled = $('echo').disabled = !current;
    $('speed').textContent = slow ? '0.75×' : '1×';
    $('speed').setAttribute('aria-pressed',String(slow));
    $('lesson-active').hidden = !run;
    $('lesson-controls').hidden = !!run;
    $('coach').dataset.phase = run ? run.paused ? 'paused' : run.phase : '';
    $('lesson-tip').hidden = !run;
    if (!run) return;
    $('lesson-tip').textContent = tip(document.documentElement.lang,current[1]);
    $('cue').textContent = run.paused ? labels.paused : run.phase === 'listen' ? text.listen : text.turn;
    $('counter').textContent = format(run.index+1)+' / '+format(run.queue.length);
    $('lesson-progress').max = run.queue.length;
    $('lesson-progress').value = run.index + (run.phase === 'turn' ? 1 : .5);
    $('hold').querySelector('use').setAttribute('href',run.paused ? '#play' : '#pause');
    label('hold',run.paused ? labels.resume : labels.pause);
    $('back-sound').disabled = run.index === 0;
    $('next-sound').disabled = run.index === run.queue.length-1;
  }

  function localize(lang, common, number) {
    const [name,tutor,original,fallback,note] = voiceText[lang].split('|');
    label('voice',name);
    voice.options[0].textContent = tutor;
    voice.options[1].textContent = original;
    $('voice-fallback').textContent = fallback;
    text = lessonText(lang);
    labels = common;
    format = number;
    for (const id of ['listen','echo','journey']) $(id).querySelector('span').textContent = text[id];
    for (const [id,name] of Object.entries({speed:text.speed,'back-sound':text.previous,
      'next-sound':text.next,'stop-guide':text.stop,'lesson-progress':text.journey})) label(id,name);
    $('audio-note').textContent = note+' '+text.note;
    $('audio-credits').textContent = text.credits;
    refresh();
  }

  function silence() {
    generation++;
    clearTimeout(timer);
    audio.onended = audio.onerror = null;
    audio.pause();
    $('listen').classList.remove('playing');
  }
  function stop(restore = false) {
    const trigger = run?.trigger;
    silence();
    run = undefined;
    refresh();
    if (restore) trigger?.focus({preventScroll:true});
  }

  function play(letter, ended) {
    silence();
    if (!letter) return;
    const token = generation;
    const fail = () => {
      if (token !== generation) return;
      stop(true);
      announce(text.error);
    };
    // The slow recordings preserve the initial consonant and extend voiced
    // portions offline. Always play both sets at the device's native speed.
    audio.src = recording(letter[0], voice.value, slow).src;
    audio.onerror = fail;
    audio.onended = () => {
      if (token !== generation) return;
      $('listen').classList.remove('playing');
      ended?.();
    };
    if (!run) $('listen').classList.add('playing');
    audio.play().catch(fail);
  }

  function responseWindow(ms) {
    run.phase = 'turn';
    run.until = performance.now() + ms;
    refresh();
    timer = setTimeout(() => {
      if (run.index + 1 < run.queue.length) step(run.index+1);
      else { stop(true); announce(text.complete); }
    },ms);
  }
  function step(index) {
    if (!run || index < 0 || index >= run.queue.length) return;
    silence();
    run.index = index;
    run.paused = false;
    run.phase = 'listen';
    select(run.queue[index]);
    refresh();
    play(getLesson().current, () => responseWindow(slow ? 3300 : 2300));
  }
  function start(trigger, queue) {
    announce('');
    run = {trigger,queue,index:0,phase:'listen'};
    step(0);
    $('hold').focus({preventScroll:true});
  }
  function togglePause() {
    if (!run) return;
    if (run.paused) {
      run.paused = false;
      if (run.phase === 'turn') responseWindow(run.left);
      else step(run.index);
    } else {
      run.left = Math.max(0,run.until-performance.now());
      run.paused = true;
      silence();
    }
    refresh();
  }

  voice.onchange = () => {
    stop();
    remember({voice:voice.value});
    play(getLesson().current);
  };
  $('listen').onclick = () => play(getLesson().current);
  $('echo').onclick = () => start($('echo'),Array(3).fill(getLesson().index));
  $('journey').onclick = () => {
    const {seed,entries} = getLesson();
    const queue = entries.map((_,i)=>i);
    if (seed) queue.unshift(-1);
    start($('journey'),queue);
  };
  $('speed').onclick = () => {
    slow = !slow;
    remember({slow});
    refresh();
    play(getLesson().current);
  };
  $('hold').onclick = togglePause;
  $('back-sound').onclick = () => step(run.index-1);
  $('next-sound').onclick = () => step(run.index+1);
  $('stop-guide').onclick = () => stop(true);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    if (!run) silence();
    else if (!run.paused) togglePause();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && run) stop(true);
  });
  window.addEventListener('pagehide',()=>stop());
  return {localize, refresh, stop, hear:()=>play(getLesson().current)};
}
