import {cueLevels, stepSeconds} from './cue-levels.js?v=18';
import {recording} from './tutor-sounds.js?v=18';

// A full 15 minutes of chanting. Each 10-second round starts with a spoken
// example. The same elapsed clock drives the breath prompt, lotus and sound.
const lengths = [120, 120, 120, 120, 120, 120, 180];
export const chantDuration = lengths.reduce((sum, seconds) => sum + seconds, 0);

export function chantPosition(seconds) {
  const elapsed = Math.min(chantDuration, Math.max(0, seconds));
  let index = 0, within = elapsed;
  while (index < lengths.length - 1 && within >= lengths[index]) {
    within -= lengths[index++];
  }
  return {index, remaining:Math.ceil(lengths[index]-within), round:Math.floor(elapsed/10)};
}

const translations = {
  en: ['Seven-chakra chant', 'Root to Crown', 'Chant {sound}', 'Om or silence', 'Spoken cues'],
  es: ['Canto de los siete chakras', 'De la raíz a la coronilla', 'Entona {sound}', 'Om o silencio', 'Guía de voz'],
  'zh-Hans': ['七轮唱诵', '从海底轮到顶轮', '唱诵 {sound}', '唱诵 Om 或静默', '语音提示'],
  hi: ['सात चक्रों का जप', 'मूलाधार से सहस्रार तक', '{sound} का जप करें', 'ॐ जपें या मौन रहें', 'ध्वनि संकेत'],
  ar: ['ترديد أصوات الشاكرات السبع', 'من الجذر إلى التاج', 'ردّد {sound}', 'أوم أو صمت', 'إرشادات صوتية'],
  fr: ['Chant des sept chakras', 'De la racine à la couronne', 'Chantez {sound}', 'Om ou silence', 'Repères vocaux'],
  bn: ['সাত চক্রের জপ', 'মূলাধার থেকে সহস্রার', '{sound} জপ করুন', 'ওঁ বা নীরবতা', 'কণ্ঠনির্দেশ'],
  pt: ['Canto dos sete chakras', 'Da raiz à coroa', 'Entoe {sound}', 'Om ou silêncio', 'Orientações por voz'],
  ru: ['Пение для семи чакр', 'От корня до макушки', 'Пропойте {sound}', 'Ом или тишина', 'Голосовые подсказки'],
  ur: ['سات چکروں کا جاپ', 'جڑ سے تاج تک', '{sound} کا جاپ کریں', 'اوم یا خاموشی', 'صوتی اشارے']
};

export function chantCopy(lang) {
  const [title, path, chant, crown, cues] = translations[lang] || translations.en;
  return {title, path, chant, crown, cues};
}

// Reuse one media element, started by the user's tap. No separate timers:
// slow frames and resumes can never queue a backlog of spoken examples.
export function cuePlayer(onFailure, voice = () => 'tutor') {
  const audio = new Audio();
  let generation = 0, levels;
  function stop() {
    generation++;
    audio.pause();
  }
  function play(glyph) {
    stop();
    const token = generation;
    const {key, src, tutor} = recording(glyph, voice(), true);
    levels = cueLevels[tutor ? 'tutor/' + key : key];
    if (audio.getAttribute('src') !== src) audio.src = src;
    else audio.currentTime = 0;
    audio.play().catch(() => { if (generation === token) onFailure(); });
  }
  // Follow the actual playback position, including buffering and cancellation.
  // No microphone, audio routing or additional media requests are needed.
  function level() {
    if (!levels || audio.paused || audio.ended || audio.readyState < 2) return 0;
    const sample = audio.currentTime / stepSeconds;
    const i = Math.floor(sample), fraction = sample-i;
    return ((levels[i] || 0)*(1-fraction) + (levels[i+1] || 0)*fraction)/255;
  }
  return {play, stop, level};
}

// Release promptly even if the user pauses while the browser is still
// processing a request. The timer also works without screen wake support.
let wakeRequest;
export function keepChantAwake(active) {
  if (!active) {
    wakeRequest?.then(lock => lock?.release()).catch(() => {});
    wakeRequest = undefined;
  } else if (!wakeRequest && navigator.wakeLock && !document.hidden) {
    wakeRequest = navigator.wakeLock.request('screen').catch(() => null);
  }
}
