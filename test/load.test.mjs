import test from 'node:test'; import assert from 'node:assert/strict';
import { loadInto, MESSAGE } from '../src/load.mjs';
const node = () => ({ dataset: {}, kids: [], seen: [], text: '', setAttribute() {}, addEventListener(t, f) { this.click = f; }, append(...k) { this.kids.push(...k); this.seen.push(...k.map(x => x.textContent)); }, set textContent(t) { this.text = t; this.kids = []; }, get textContent() { return this.text; } });
globalThis.document = { createElement: node };
const ok = d => async () => ({ ok: true, json: async () => d }), last = b => b.kids[0]?.textContent;
test('받으면 안내를 지우고 자료를 준다', async () => { const box = node(); assert.deepEqual(await loadInto('x', { box, get: ok([1]) }), [1]); assert.equal(box.dataset.state, 'done'); assert.equal(last(box), undefined); });
test('빈 결과를 글로 알린다', async () => { const box = node(); assert.equal(await loadInto('x', { box, get: ok([]), isEmpty: d => !d.length }), null); assert.equal(last(box), MESSAGE.empty); });
test('서버 오류를 글로 알리고 다시 불러오기를 준다', async () => { const box = node(); let again = 0; await loadInto('x', { box, get: async () => ({ ok: false, status: 503 }), retry: () => again++ }); assert.equal(last(box), MESSAGE.error); box.kids[1].click({ stopPropagation() {} }); assert.equal(again, 1); });
test('늦으면 늦다고 알리고 끝내 안 오면 오류로 바꾼다', async () => { const box = node(); await loadInto('x', { box, slowMs: 10, stopMs: 40, get: (u, { signal }) => new Promise((_, no) => signal.addEventListener('abort', () => no(new Error('abort')))) }); assert.ok(box.seen.includes(MESSAGE.slow)); assert.equal(last(box), MESSAGE.error); });
