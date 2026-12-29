'use strict';
/* Node tests for Vexel Pro pure logic: node tests/pro.test.js */
global.window = global;
global.addEventListener = () => {};
global.document = { getElementById: () => null, addEventListener: () => {} };
require('../pro.js');
const P = global.VexelPro;
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : (fail++, console.log('FAIL', name)); };

const clip = { speed: 1, dur: 2, caption: 'hello world' };
P.ensure(clip);
ok('ensure defaults', clip.pro.opacity === 1 && Array.isArray(clip.pro.overlays));
clip.pro.kf.opacity = [{ t: 0, v: 0 }, { t: 1, v: 1 }];
ok('kf start', P.kfVal(clip, 'opacity', 1, 0) === 0);
ok('kf end', P.kfVal(clip, 'opacity', 1, 1) === 1);
ok('kf mid smooth', Math.abs(P.kfVal(clip, 'opacity', 1, 0.5) - 0.5) < 0.01);
ok('kf fallback', P.kfVal(clip, 'zoom', 1.5, 0.5) === 1.5);
ok('filter string', P.filterFor(clip, 0).includes('brightness(1)'));
clip.pro.lut = 'bw';
ok('lut applied', P.filterFor(clip, 0).includes('grayscale'));

const clips = [{ dur: 2, caption: 'first line' }, { dur: 3, caption: 'second line' }];
const srt = P.toSRT(clips);
ok('srt format', srt.includes('00:00:00,000 --> 00:00:02,000') && srt.includes('second line'));
ok('srt parse', P.parseSRT(srt).length === 2 && P.parseSRT(srt)[1].caption === 'second line');

const c2 = [{ dur: 1, caption: '' }, { dur: 3, caption: '' }];
P.autoSplitCaptions('one two three four five six seven eight', c2);
ok('auto captions split', c2[0].caption.split(' ').length >= 1 && c2[1].caption.length > c2[0].caption.length);

ok('templates exist', Object.keys(P.TEMPLATES).length >= 6 && P.TEMPLATES.decoding.clips.length === 5);

const mk = o => ({ ...o });
const json = P.serialize([{ name: 'A', type: 'video', dur: 2, pro: clip.pro }], '9:16');
const back = P.deserialize(json, mk);
ok('project roundtrip', back.ratio === '9:16' && back.clips[0].name.includes('re-add media'));
let threw = false; try { P.deserialize('{"app":"nope"}', mk); } catch (e) { threw = true; }
ok('bad project rejected', threw);

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
