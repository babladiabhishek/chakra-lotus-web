import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, statSync} from 'node:fs';

const root = new URL(existsSync(new URL('../docs/chant.js', import.meta.url)) ? '../docs/' : '../dist/', import.meta.url);
const {chantPosition, chantDuration, chantCopy} = await import(new URL('chant.js',root));
const {sounds, languageNames} = await import(new URL('translations.js',root));

test('90 ten-second rounds advance through all seven lotuses in 15 minutes', () => {
  assert.equal(chantDuration, 900);
  const starts = [0,120,240,360,480,600,720,900];
  for (let i=0; i<7; i++) {
    const end = starts[i+1];
    for (let t=starts[i]; t<end; t++) {
      for(const second of [t, t+.999]) {
        assert.deepEqual(chantPosition(second), {
          index:i, remaining:end-t, round:Math.floor(t/10)
        });
      }
    }
  }
  for(const second of [900, 950]) {
    assert.deepEqual(chantPosition(second), {index:6, remaining:0, round:90});
  }
});

test('the six spoken seeds have local cues and the Crown retains its silent center', () => {
  assert.deepEqual(sounds.map(s=>s.seed?.[1]), ['laṃ','vaṃ','raṃ','yaṃ','haṃ','oṃ',undefined]);
  for(const {seed} of sounds.slice(0,6)) {
    const key = Array.from(seed[0], c=>c.codePointAt(0).toString(16)).join('-');
    assert.ok(statSync(new URL('audio/slow/'+key+'.wav',root)).size>44);
  }
  for(const lang of Object.keys(languageNames)) {
    const text = chantCopy(lang);
    assert.ok(text.title && text.path && text.cues && text.crown && text.chant.includes('{sound}'));
  }
});

test('the light envelope follows the playing cue and falls silent on stop', async t => {
  const {cuePlayer} = await import(new URL('chant.js',root));
  const {cueLevels, stepSeconds} = await import(new URL('cue-levels.js',root));
  let sound;
  const original = globalThis.Audio;
  t.after(() => { if (original) globalThis.Audio = original; else delete globalThis.Audio; });
  globalThis.Audio = class {
    constructor() { sound=this; this.currentTime=0; this.paused=true; this.readyState=4; }
    getAttribute(key) { return this[key]; }
    play() { this.paused=false; return Promise.resolve(); }
    pause() { this.paused=true; }
  };
  const player=cuePlayer(assert.fail);
  assert.equal(player.level(),0);
  for (const {seed} of sounds.slice(0,6)) {
    player.play(seed[0]);
    const key=sound.src.split('/').at(-1).slice(0,-4);
    const samples=cueLevels[key];
    assert.ok(samples.length>10);
    sound.currentTime=samples.indexOf(255)*stepSeconds;
    assert.ok(player.level()>.99);
    sound.readyState=1;
    assert.equal(player.level(),0);
    sound.readyState=4;
    player.stop();
    assert.equal(player.level(),0);
  }
});

test('both players resolve every written form to a real file at each speed', async () => {
  const {tutorSounds, recording} = await import(new URL('tutor-sounds.js',root));
  const {vowels} = await import(new URL('translations.js',root));
  const forms = new Set([...sounds.flatMap(s => [s.seed,...s.petals]),...vowels].filter(Boolean).map(s => s[0]));
  assert.equal(forms.size,98);
  assert.deepEqual([...forms].filter(g => !tutorSounds.has(g)).sort(), ['लं','वं','रं','यं','हं','ॐ','ओं'].sort());
  for (const glyph of forms) {
    for (const voice of ['original','tutor']) for (const slow of [false,true]) {
      const {src,tutor} = recording(glyph,voice,slow);
      assert.equal(tutor,voice==='tutor' && tutorSounds.has(glyph));
      assert.ok(statSync(new URL(src,root)).size>44);
    }
    assert.equal(recording(glyph).tutor,tutorSounds.has(glyph));
  }
});
