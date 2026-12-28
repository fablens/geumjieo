import test from 'node:test'; import assert from 'node:assert/strict'; import { readFile } from 'node:fs/promises';
import { walk, suggest, pack, unpack, josa } from '../src/core.mjs';
const P = JSON.parse(await readFile('data/places.json', 'utf8')).map(p => ({ ...p, models: 5 })), s = P.find(p => p.id === 'seongsan');
test('무릎이 안 좋으면 예보가 줄지 않는다', () => { for (const p of P) assert.ok(walk(p, { month: 3, legs: 1.5 }).length >= walk(p, { month: 3, legs: .7 }).length, p.id); });
test('권한 쉬는 곳은 예보를 늘리지 않는다', () => { for (const p of P) { const o = { month: 3, legs: 1 }; assert.ok(walk(p, { ...o, rests: suggest(p, o) }).length <= walk(p, o).length, p.id); } });
test('기온에 따라 첫마디가 바뀐다', () => { const g = P.find(p => p.id === 'gyeongbok'); assert.equal(walk(g, { month: 0 })[0].w, 'cold'); assert.equal(walk(g, { month: 7 })[0].w, 'hot'); });
test('성산일출봉은 계단 말이 나온다', () => assert.ok(walk(s, { month: 3 }).some(e => e.w === 'sit')));
test('서약서 주소를 되돌려 읽는다', () => { const d = { n: '남이섬', a: '엄마, 아빠', w: ['far'] }; assert.deepEqual(unpack(pack(d)), d); });
test('조사', () => { assert.equal(josa('남이섬', '을', '를'), '남이섬을'); assert.equal(josa('해운대', '을', '를'), '해운대를'); });
