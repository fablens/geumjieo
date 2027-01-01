import { loadInto } from './load.mjs';
import { atHome, between, lineOf, table2, walk, suggest, scene, plan, reason, tipOf, quieter, meal, mealWhy, verdict, GOOD, PRICE, place, stairAt, minutes, won, WORDS, WHO, isWho, say, QUIZ, typeOf, LEG, leg, score, josa, esc, pack, unpack, readPlan, readList, isList, askList, dayPlan, askBack, readPoll, mergeVotes, tally } from './core.mjs';
const $ = i => document.getElementById(i), root = document.documentElement.dataset.root;
const store = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장이 막힌 브라우저에서도 화면은 그대로 쓴다 */ } } };
const copy = async (text, note) => { try { await navigator.clipboard.writeText(text); note.textContent = '복사했어요. 가족 단톡방에 붙여 넣으세요.'; } catch { note.textContent = '복사가 막혀 있어요. 아래 글을 길게 눌러 복사하세요.'; const p = document.createElement('p'); p.className = 'raw'; p.textContent = text; note.after(p); } };
const share = async (title, text, url, note) => { if (navigator.share) { try { await navigator.share({ title, text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } copy(`${text}\n${url}`, note); };
const tuneOf = w => { const t = Number((store.get('tune') || {})[w]); return t >= .6 && t <= 1.8 ? t : 1; };
// 부모님 목소리. 이 브라우저 안의 저장소에만 둔다.
const voice = {
  ctx: null, buf: {},
  db: () => new Promise((ok, no) => { const q = indexedDB.open('geumjieo', 1); q.onupgradeneeded = () => q.result.createObjectStore('voice'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }),
  run: async (mode, act) => { const d = await voice.db(); return new Promise((ok, no) => { const q = act(d.transaction('voice', mode).objectStore('voice')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); },
  wake: () => { voice.ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (voice.ctx.state === 'suspended') voice.ctx.resume(); return voice.ctx; },
  set: async (k, blob) => { const raw = await blob.arrayBuffer(), b = await voice.wake().decodeAudioData(raw.slice(0)); if (b.duration > 12) throw new Error('long'); await voice.run('readwrite', o => o.put(raw, k)); voice.buf[k] = b; },
  del: async k => { await voice.run('readwrite', o => o.delete(k)); delete voice.buf[k]; },
  load: async k => { if (k in voice.buf) return voice.buf[k]; const raw = await voice.run('readonly', o => o.get(k)); return raw ? voice.buf[k] = await voice.wake().decodeAudioData(raw.slice(0)) : null; },
  play: async k => { try { const b = await voice.load(k); if (!b) return; const n = voice.wake().createBufferSource(); n.buffer = b; n.connect(voice.ctx.destination); n.start(); } catch { /* 소리를 못 내도 말풍선은 그대로 나온다 */ } },
};
const link = (path, data) => new URL(root + path, location.href).href.replace(/index\.html$/, '') + '#' + pack(data);

// 영수증 그림. 서버 없이 이 화면에서 그리고, 식당 이름은 넣지 않는다.
const slip = async ({ h, price, bite, heads }) => {
  const head = '"Do Hyeon","Apple SD Gothic Neo","Malgun Gothic",sans-serif', body = '"Gowun Dodum","Apple SD Gothic Neo","Malgun Gothic",sans-serif'; await Promise.race([Promise.all([document.fonts.load(`60px ${head}`, '이 돈이면 집에서 먹지'), document.fonts.load(`40px ${body}`, '삼겹살 원')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
  const W = 1080, H = 1350, e = document.createElement('canvas'), c = e.getContext('2d'); e.width = W; e.height = H; c.fillStyle = '#c2185b'; c.fillRect(0, 0, W, H);
  const L = 110, R = W - 110, put = (t, x, y, px, f, col, al = 'left', max = R - L - 120) => { c.textAlign = al; c.fillStyle = col; do c.font = `${px}px ${f}`; while (c.measureText(t).width > max && (px -= 2) > 20); c.fillText(t, x, y); };
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(L, 90); c.lineTo(R, 90); c.lineTo(R, 1240); for (let i = 0; i < 20; i++) c.lineTo(R - (i + .5) * (R - L) / 20, i % 2 ? 1240 : 1212); c.lineTo(L, 1240); c.closePath(); c.fill();
  const l = L + 60, r = R - 60, rule = y => { c.strokeStyle = '#2b1019'; c.lineWidth = 3; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(l, y); c.lineTo(r, y); c.stroke(); c.setLineDash([]); }, row = (a, b, y, px = 42, f = body, col = '#2b1019') => { put(b, r, y, px, f, col, 'right', 360); put(a, l, y, px, f, col, 'left', 390); };
  put('집밥 영수증', W / 2, 190, 64, head, '#2b1019', 'center'); put(`오늘 밥값, 1인 ${won(price)}원`, W / 2, 250, 38, body, '#74525f', 'center'); rule(296);
  row(`밖에서 ${heads}명`, `${won(h.out)}원`, 372, 50, head); h.rows.forEach(([t, w], i) => row(`집에서 ${t}`, `${won(w)}원`, 452 + i * 66)); rule(560);
  row('남는 돈', `${won(h.left)}원`, 650, 66, head, '#b01350'); put(`이 돈이면 집에서 ${h.name} ${h.times}번`, W / 2, 740, 46, head, '#2b1019', 'center'); rule(790);
  c.fillStyle = '#ffd83d'; c.fillRect(l, 830, r - l, 210); put(bite, W / 2, 958, 84, head, '#2b1019', 'center', r - l - 60);
  put('설거지는 별도입니다', W / 2, 1100, 36, body, '#74525f', 'center'); put('fablens.github.io/geumjieo', W / 2, 1160, 34, body, '#74525f', 'center');
  return new Promise((ok, no) => e.toBlob(b => b ? ok(b) : no(new Error('blob')), 'image/png'));
};
// 한 번 열면 여행지에서 인터넷이 끊겨도 열리게 담아 둔다.
if (root !== undefined && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register(root + 'sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active.postMessage([location.href.split('#')[0], ...performance.getEntriesByType('resource').map(x => x.name).filter(x => /^https:\/\/fonts\./.test(x))])).catch(() => { /* 막힌 브라우저에서는 평소처럼 쓴다 */ });
// 식사 예보. 길 예보 쪽에서도, 식사만 보는 쪽에서도 같은 자리를 쓴다.
const table = { w: [], m: null };
if ($('meal')) {
  const L = JSON.parse($('eats').textContent), s = { helps: {}, tired: 0, n: '' }, who = () => $('who').value, purse = () => { const v = Number((store.get('purse') || {})[who()]); return v >= .4 && v <= 4 ? v : 1; };
  const COST = $('costs') ? JSON.parse($('costs').textContent) : [];
  const show = () => {
    const w = who(), c = WHO[w], m = { price: Math.max(0, Number($('price').value) || 0), kind: $('kind').value, wait: Number($('wait').value), floor: $('floor').checked, tired: s.tired }, p = purse(), now = meal({ ...m, ...s.helps }, w, p), base = meal(m, w, p);
    const top = ['water', 'cost', ...now].find(x => now.includes(x)), line = lineOf(w, p);
    if ($('dish')) {
      $('dish').innerHTML = table2(m.price, now, w); $('cash').value = Math.min(70000, m.price); $('cashnow').textContent = m.price ? `${won(m.price)}원` : '값 없음';
      $('bite').textContent = `"${!m.price ? '얼마짜리냐' : top ? say(top, w) : c.group === '부모님' ? GOOD[m.price < 8000 ? 1 : 0] : c.praise}"`;
      $('bitewhy').textContent = !m.price ? '1인 가격을 밀어서 맞춰 보세요.' : c.skip?.includes('cost') ? `${josa(c.name, '은', '는')} 값으로 한마디 하지 않는다고 봤어요. 아래에서 음식과 자리를 골라 보세요.` : now.includes('cost') || now.includes('water') ? `${josa(c.name, '은', '는')} 1인 ${won(line)}원부터 한마디 하신다고 봤어요.${p !== 1 ? ' 우리 집 기준이에요.' : ''}`.replace('하신다고', c.group === '부모님' ? '하신다고' : '한다고') : s.helps.paid && m.price >= line ? '먼저 계산해 두셔서 값을 못 보셨어요.' : `아직 괜찮아요. ${won(line - m.price)}원 더 비싸지면 한마디 나와요.`;
      $('mine').hidden = !!c.skip?.includes('cost') || !m.price; $('mine').textContent = p !== 1 && Math.abs(m.price - line) < 250 ? '처음 기준으로 되돌리기' : '우리 집은 이 값부터예요';
      const over = COST.filter(v => v >= line).length; $('many').textContent = c.skip?.includes('cost') ? `${$('many').dataset.town}AI가 값을 적은 식당은 ${COST.length}곳이에요.` : `${$('many').dataset.town}AI가 값을 적은 식당 ${COST.length}곳 중 ${over}곳이 ${josa(c.name, '이', '가')} 한마디 할 값이에요.`; $('bars').querySelectorAll('i').forEach(b => { b.classList.toggle('hot', !c.skip?.includes('cost') && Number(b.dataset.from) + 4999 >= line); b.classList.toggle('now', Math.floor((Math.min(69999, Math.max(5000, m.price)) - 5000) / 5000) * 5000 + 5000 === Number(b.dataset.from)); });
      $('faces').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.face === w)); bill(m.price, $('bite').textContent);
    }
    table.w = now; table.m = { n: ($('eat').value === '' ? $('eatname').value.trim() : $('eat').selectedOptions[0].dataset.n).slice(0, 30), p: m.price };
    $('helps').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !!s.helps[b.dataset.help]));
    $('mealsum').textContent = !m.price ? '1인 가격을 넣으면 예보해 드려요' : now.length ? `밥상 앞에서 ${now.length}마디가 예보됐어요` : '밥상 앞은 조용할 것 같아요';
    $('mealdiff').textContent = now.length < base.length ? `미리 해 둔 일 덕분에 ${base.length}마디가 ${now.length}마디로 줄었어요.` : p !== 1 && !c.skip?.includes('cost') ? `우리 집 기준에 맞춰 1인 ${won(Math.round(PRICE * p * (c.purse || 1) * c.hold / 100) * 100)}원부터 비싸다고 보고 있어요.` : '';
    $('mealsay').innerHTML = now.map(x => `<li><b class="say">"${esc(say(x, w))}"</b>${c.real[x] ? `<p>속뜻은 "${esc(c.real[x])}"예요.</p>` : ''}<p>${esc(mealWhy(x, m, w, p))}</p><p class="do">${esc(tipOf(x, w))}</p></li>`).join('') || `<li><b class="say">"${c.group === '부모님' ? GOOD[0] : c.praise}"</b><p>값과 음식, 자리가 모두 무난해요.</p></li>`;
  };
  // 같은 돈이면 집에서: 식당 값과 장바구니 값을 한 장짜리 영수증으로 견준다.
  const V = $('cart') && JSON.parse($('cart').textContent); let heads = Math.min(9, Math.max(1, Number(store.get('heads')) || 4)), last = null;
  const bill = (price, bite) => {
    if (!V) return; const h = atHome(price, heads, V), b = between(price, V.out.list), one = x => `${x[0]}(${won(x[1])}원)`; last = { h, price, bite };
    $('billhead').textContent = h ? `이 돈이면 집에서 ${h.name} ${h.times}번` : '이 돈이면 나가서 드세요'; $('heads').textContent = `${heads}명`;
    $('billavg').textContent = !price ? '1인 가격을 넣으면 집에서 먹는 값과 견줘 드려요.' : `서울 식당 평균값으로 보면 ${[b.over && `${one(b.over)}보다 비싸`, b.under && `${one(b.under)}보다 싸`].filter(Boolean).join('고 ')}요.`;
    $('slipout').textContent = `밖에서 ${heads}명`; $('slipsum').textContent = `${won(price * heads)}원`; $('sliprows').innerHTML = (h?.rows || []).map(([t, w]) => `<li><span>집에서 ${t}</span><b>${won(w)}원</b></li>`).join('');
    $('slipleft').textContent = `${won(h?.left || 0)}원`; $('slipsay').textContent = bite; $('less').disabled = heads < 2; $('more').disabled = heads > 8; $('billsend').disabled = !h;
  };
  if (V) {
    const turn = n => { heads += n; store.set('heads', heads); show(); }; $('less').addEventListener('click', () => turn(-1)); $('more').addEventListener('click', () => turn(1));
    $('billsend').addEventListener('click', async () => {
      const { h, price, bite } = last, say = `1인 ${won(price)}원, ${heads}명이면 ${won(h.out)}원. 이 돈이면 집에서 ${h.name} ${h.times}번.`, url = new URL(root + 'meal/', location.href).href.replace(/index\.html$/, '');
      try {
        const blob = await slip({ h, price, bite, heads }), file = new File([blob], '집밥 영수증.png', { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text: `${say}\n${url}` }); return; } catch (e) { if (e.name === 'AbortError') return; } }
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); $('billok').textContent = '영수증 그림을 받았어요. 가족 단톡방에 올려 보세요.';
      } catch { copy(`${say}\n${url}`, $('billok')); }
    });
  }
  const pick = () => {
    const e = L[$('eat').value]; $('own').hidden = !!e;
    if (e) { $('kind').value = e.k; $('price').value = e.p[0] || ''; }
    $('said').innerHTML = !e ? 'AI가 추천한 집을 고르면 답에 나온 값을 넣어 드려요.' : `<a href="${esc(e.l)}">AI가 ${e.c}번 추천한 집</a>이에요. ${e.p.length ? `AI 답에 나온 값을 넣어 뒀어요. 메뉴마다 다르니 맞는 값을 골라 주세요. ${e.p.map(v => `<button type="button" data-price="${v}">${won(v)}원</button>`).join(' ')}` : 'AI는 값을 말하지 않았어요. 메뉴판을 보고 1인 가격을 넣어 주세요.'}`;
    show();
  };
  $('meal').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.help) s.helps[d.help] = !s.helps[d.help]; else if (d.price) $('price').value = d.price; else return; show(); });
  $('eat').addEventListener('change', pick); ['price', 'kind', 'wait', 'floor', 'eatname'].forEach(i => $(i).addEventListener('input', show));
  document.addEventListener('walked', e => { s.tired = e.detail; show(); });
  $('rate').addEventListener('click', () => { location.href = link('day/', { v: 2, c: who(), f: table.w.map(w => [w, 200]), m: table.m, n: table.m.n || '우리 식사', d: '', t: new Date().toLocaleDateString('sv'), w: table.w, r: [], a: '', k: '', at: 'meal' }); });
  if (!$('pic')) { const ask = new URLSearchParams(location.search).get('with'), t = store.get('trip'); if (isWho(ask || t?.who)) $('who').value = ask || t.who; $('who').addEventListener('change', () => { store.set('trip', { ...store.get('trip'), who: who() }); show(); }); }
  pick();
  if ($('dish')) {
    let demo = 0; const quit = () => { cancelAnimationFrame(demo); demo = -1; }, set = v => { $('price').value = v; show(); };
    $('cash').addEventListener('input', e => { quit(); set(Number(e.target.value)); });
    $('faces').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; quit(); $('who').value = b.dataset.face; $('who').dispatchEvent(new Event('change', { bubbles: true })); $('mineok').textContent = '손잡이를 옮기고 누르면 우리 집 기준으로 바뀌어요.'; show(); });
    $('tags').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; quit(); $('eat').value = ''; $('own').hidden = false; $('eatname').value = b.dataset.n; set(Number(b.dataset.cash)); });
    $('fresh')?.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; quit(); $('eat').value = ''; $('own').hidden = false; $('eatname').value = b.dataset.n; set(Number(b.dataset.cash)); $('dish').closest('header').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
    // 우리 집 기준. 고른 값을 그 유형의 첫마디 값으로 저장하고, 예보와 막대와 일정이 모두 이 값을 쓴다.
    $('mine').addEventListener('click', () => {
      quit(); const w = who(), all = store.get('purse') || {}, base = lineOf(w), v = Number($('price').value) || 0, back = purse() !== 1 && Math.abs(v - lineOf(w, purse())) < 250;
      if (back) delete all[w]; else all[w] = Math.min(4, Math.max(.4, v / base)); store.set('purse', all); show(); const now = lineOf(w, purse());
      $('mineok').textContent = back ? `처음 기준 ${won(base)}원으로 돌아왔어요.` : `${won(now)}원으로 기억했어요. ${$('many').dataset.town}AI가 값을 적은 식당 ${COST.length}곳 중 ${COST.filter(x => x >= now).length}곳이 걸려요.${Math.abs(now - v) > 250 ? ' 여기까지만 바꿀 수 있어요.' : ''}`;
    });
    // 처음 열면 값이 저절로 올라가다가 첫마디가 나오는 데서 멈춘다. 손을 대면 바로 그만둔다.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !location.hash) { const t0 = performance.now(), goal = Math.max(8000, Math.min(60000, lineOf(who(), purse()))); set(6000); const run = t => { const k = Math.min(1, Math.max(0, (t - t0 - 500) / 1700)); set(Math.round((6000 + (goal - 6000) * k) / 500) * 500); if (k < 1 && demo !== -1) demo = requestAnimationFrame(run); }; demo = requestAnimationFrame(run); ['pointerdown', 'keydown'].forEach(n => document.addEventListener(n, quit, { once: true })); }
  }
}
// 다시 열 때 보이는 것: 다가오는 여행, 이번 주말에 조용한 길, 평가해 둔 밥집
if ($('again')) {
  const now = new Date(), iso = d => d.toLocaleDateString('sv'), t = store.get('trip') || {}, Q = JSON.parse($('quiet').textContent), sat = new Date(now); sat.setDate(now.getDate() + (6 - now.getDay()));
  const w = isWho(t.who) && !WHO[t.who].wheels ? t.who : 'plain', left = /^\d{4}-\d\d-\d\d$/.test(t.date || '') ? Math.round((new Date(t.date + 'T00:00') - new Date(iso(now) + 'T00:00')) / 864e5) : -1, trip = Q.find(p => p.id === t.p);
  if (trip && left >= 0) { const n = walk(trip, { month: Number(t.date.slice(5, 7)) - 1, who: w, rests: [], tune: tuneOf(w) }).length; $('soon').innerHTML = `<b class="say">${left ? `${esc(trip.name)} 가는 날까지 ${left}일` : `오늘은 ${esc(trip.name)} 가는 날`}</b><p>${esc(WHO[w].name)} 기준으로 ${n ? `${n}마디가 예보돼 있어요.` : '조용한 길이에요.'} <a href="${root}${left ? `place/${trip.id}/` : 'day/'}">${left ? '쉬는 곳 정하러 가기' : '벌점판 열기'}</a></p>`; $('soon').hidden = false; }
  const wk = Math.floor(sat / 6048e5), r = Q.map(p => ({ p, n: walk(p, { month: sat.getMonth(), who: w, rests: [], tune: tuneOf(w) }).length })).sort((x, y) => x.n - y.n || y.p.answers - x.p.answers).slice(0, 9), three = [0, 1, 2].map(i => r[(wk * 3 + i) % r.length]).sort((x, y) => x.n - y.n);
  $('sat').textContent = `이번 주말(${sat.getMonth() + 1}월 ${sat.getDate()}일)에 조용한 길`; $('satlist').innerHTML = three.map(x => `<li><a class="say" href="${root}place/${x.p.id}/?with=${w}">${esc(x.p.name)}</a><b class="n">${x.n ? `${x.n}마디` : '조용함'}</b></li>`).join('');
  const book = Object.entries(store.get('book') || {}).sort((x, y) => String(y[1].t).localeCompare(String(x[1].t))).slice(0, 5);
  if (book.length) $('book').innerHTML = `<ul class="words">${book.map(([n, b]) => `<li><span class="say">${esc(n)}</span><p>${b.p ? `1인 ${won(Number(b.p) || 0)}원, ` : ''}${esc(b.v)}</p></li>`).join('')}</ul>`;
}

if ($('pic')) {
  let P = JSON.parse($('data').textContent); const ALL = $('all') && JSON.parse($('all').textContent), s = { u: 0, rests: [], said: -1 };
  let ev = [], timer = 0;
  const month = () => { const d = $('date').value; return d ? Number(d.slice(5, 7)) - 1 : 1; };
  const who = () => $('who').value, opt = () => ({ month: month(), who: who(), tune: tuneOf(who()), rests: s.rests });
  const draw = () => { const e = $('pic'), W = e.clientWidth || 390, H = e.clientHeight || 300; e.setAttribute('viewBox', `0 0 ${W} ${H}`); e.innerHTML = scene(P, { W, H, u: s.u, rests: s.rests, events: ev, said: s.said, who: who() }); };
  const speak = () => {
    let i = -1; ev.forEach((e, k) => { if (e.u <= s.u + 1e-6) i = k; });
    if (i > s.said && s.u > 0) { navigator.vibrate?.(60); if (timer) voice.play(who() + ev[i].w); }
    s.said = i;
    const e = ev[i], left = Math.max(0, Math.round((1 - s.u) * P.meters / 10) * 10);
    const c = WHO[who()], here = e && s.u - e.u < .07, real = here && c.real[e.w], big = t => { $('big').textContent = `"${t}"`; };
    if (s.u === 0 && !e) { big('어디 한번 가 보자'); $('why').textContent = `${P.start}에서 ${P.goal}까지 갔다 오면 ${won(P.meters)}m예요. 함께 걸어 보기를 누르면 한마디 나올 자리에서 멈춰요.`; }
    else if (s.u >= 1 && !here) { big(c.praise); $('why').textContent = '다 돌아왔어요. 이 말은 칭찬이에요.'; }
    else if (here) { big(say(e.w, who())); $('why').textContent = [place(P, e.u) + '.', c.wheels && (e.w === 'sit' || e.w === 'far') ? '내가 하면 안 되는 말이에요.' : '', real ? `속뜻은 "${real}"예요.` : '', stairAt(P, e.u) ? (c.wheels ? '여기서 계단이 시작돼서 그림은 멈춰요. 계단 없는 길을 먼저 알아보세요.' : '여기서 계단이 시작돼요.') : '', left && !(c.wheels && stairAt(P, e.u)) ? `${won(left)}m 남았어요.` : ''].filter(Boolean).join(' '); }
    else if (Math.abs(s.u - .5) < .05) { big('여기까지 왔네'); $('why').textContent = `${P.goal}에 도착했어요. 이제 돌아가는 길 ${won(left)}m가 남았어요.`; }
    else { big('…'); $('why').textContent = `조용히 걷고 계세요. ${won(left)}m 남았어요.`; }
    $('walk').value = Math.round(s.u * 100); $('walk').setAttribute('aria-valuetext', `${won(Math.round(s.u * P.meters / 10) * 10)}m 걸음`);
  };
  const list = () => {
    const o = opt(), pl = plan(P, o), base = walk(P, { ...o, rests: [] }).length, now = ev.length;
    const c = WHO[o.who];
    const h = $('head'); if (h) h.textContent = c.wheels ? '내가 어디서 말실수할지 알려 드려요' : `가는 길 어디서 "${say('far', o.who)}" 나올까요`;
    $('sum').textContent = now ? `${c.name}, 금지어 ${now}마디 예보` : c.wheels ? '지도에 표시된 계단이나 가파른 길이 없어요' : '이 길은 조용할 것 같아요';
    $('habit').textContent = c.habit + (c.wheels ? ' 이 예보는 들어갈 수 있는지를 판정하지 않아요. 지도에 빠진 턱과 계단이 있을 수 있어요.' : '');
    $('tune').hidden = o.tune === 1; $('tune').querySelector('span').textContent = `지난 여행 채점을 반영해서 걷는 부담을 ${o.tune}배로 보고 있어요.`;
    $('people').querySelectorAll('[data-who]').forEach(b => { const n = walk(P, { ...o, who: b.dataset.who, tune: tuneOf(b.dataset.who) }).length; b.setAttribute('aria-pressed', b.dataset.who === o.who); b.querySelector('b').textContent = n ? `${n}마디` : '조용함'; });
    $('diff').textContent = s.rests.length ? (now < base ? `쉬는 곳을 정해서 ${base}마디가 ${now}마디로 줄었어요. 쉬는 곳은 ${s.rests.map(u => place(P, u)).join(', ')}이에요.` : `쉬는 곳을 정했지만 아직 ${now}마디예요. 자리를 옮겨 보세요.`) : (ev.some(e => e.w === 'far' || e.w === 'sit') && !WHO[o.who].wheels ? '쉬는 곳을 정하면 줄일 수 있어요.' : '');
    $('list').innerHTML = pl.map(x => `<li><a class="say"${ALL ? '' : ` href="${root}word/${x.w}/"`}>"${esc(say(x.w, o.who))}"</a>${x.n > 1 ? `<b class="n">${x.n}번</b>` : ''}${c.real[x.w] ? `<p>속뜻은 "${esc(c.real[x.w])}"예요.</p>` : ''}<p>${esc(reason(P, x.w, x.at, o.month, o.who))}</p><p class="do">${esc(tipOf(x.w, o.who))}</p></li>`).join('') || `<li><span class="say">"${esc(c.praise)}"</span><p>${c.wheels ? '자료에 빠진 계단이 있을 수 있으니 가기 전에 전화로 확인하세요.' : '걱정되는 말이 없어요.'}</p></li>`;
    $('rest').textContent = s.rests.length ? '쉬는 곳 지우기' : '쉬는 곳 정해 주기';
    $('time').textContent = `쉬지 않고 걸으면 ${minutes(P, o.who)}분쯤 걸려요.`; $('rest').hidden = !!c.wheels; voices(); calm();
  };
  const calc = () => { ev = walk(P, opt()); s.said = -1; speak(); list(); draw(); document.dispatchEvent(new CustomEvent('walked', { detail: ev.length })); };
  // 휠체어 그림은 지도에 표시된 첫 계단 앞에서 멈춘다.
  const end = () => WHO[who()].wheels ? ev.find(e => e.w === 'sit')?.u ?? 1 : 1;
  const step = n => { s.u = Math.min(end(), Math.max(0, s.u + n)); const was = s.said; speak(); draw(); if (s.u >= end() || s.said > was) stop(); };
  const stop = () => { clearInterval(timer); timer = 0; $('go').textContent = s.u >= end() ? '처음부터 다시 걷기' : s.u > 0 ? '계속 걷기' : '함께 걸어 보기'; };
  const start = () => { if (timer) return; try { voice.wake(); } catch { /* 소리 없는 브라우저 */ } if (s.u >= end()) { s.u = 0; s.said = -1; } $('go').textContent = '잠깐 멈추기'; step(.005); timer = setInterval(() => step(.005), 45); };
  // 더 조용한 곳으로 바꾸기. 다른 길 자료는 화면이 뜬 뒤에 받는다.
  let others = ALL, waiting = null;
  const calm = async () => {
    const box = $('calm'), o = opt(), c = WHO[o.who]; box.closest('section').hidden = !!c.wheels; if (c.wheels) return;
    if (!others) {
      if (waiting) return; waiting = true; others = await loadInto(root + 'places.json', { box, retry: calm, isEmpty: d => !d.length }); waiting = null; if (!others) return;
      return calm();
    }
    const q = quieter(P, others, o), m = o.month + 1;
    if (!q.list.length) { box.innerHTML = `<p>${m}월에 ${esc(josa(c.name, '과', '와'))} 가면 길을 재 둔 곳 가운데 여기보다 말이 적은 곳이 없어요.</p>`; return; }
    box.innerHTML = `<p>${m}월에 쉬지 않고 다녀오면 ${esc(josa(P.name, '은', '는'))} ${q.now}마디예요. ${q.near ? `${esc(P.region)}에서 더 적은 곳이에요.` : `${esc(P.region)}에는 더 적은 곳이 없어서 전국에서 골랐어요.`}</p><ul class="words">${q.list.map(x => `<li><b class="say">${esc(x.p.name)}</b><b class="n">${x.n ? x.n + '마디' : '조용함'}</b><p>갔다 오면 ${won(x.p.meters)}m, 오르막 ${x.p.up}m예요. <a href="${esc(x.p.link)}">AI가 ${x.p.answers}번 추천한 곳</a>이에요.</p><button type="button" data-go="${esc(x.p.id)}">${esc(josa(x.p.name, '으로', '로'))} 바꾸기</button></li>`).join('')}</ul>`;
  };
  $('calm').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (!b.dataset.go) return; keep(); if (ALL) { $('place').value = b.dataset.go; $('place').dispatchEvent(new Event('change')); scrollTo(0, 0); } else location.href = `${root}place/${b.dataset.go}/?with=${who()}`; });
  // 목소리 녹음. 마이크나 받은 음성 파일 둘 다 된다.
  let rec = null;
  const voices = async () => {
    const w = who(), box = $('voice'), ks = [...new Set(ev.map(e => e.w))]; box.closest('section').hidden = !!WHO[w].wheels; if (WHO[w].wheels) return;
    const has = await Promise.all((ks.length ? ks : ['far']).map(async k => { try { return [k, !!await voice.run('readonly', o => o.get(w + k))]; } catch { return [k, false]; } }));
    if (who() !== w || rec) return;
    box.innerHTML = has.map(([k, on]) => `<li><span class="say">"${esc(say(k, w))}"</span><div class="row">${on ? `<button type="button" data-play="${k}">들어 보기</button><button type="button" class="line" data-del="${k}">지우기</button>` : `<button type="button" data-rec="${k}">녹음하기</button><label class="btn line">음성 파일 넣기<input type="file" accept="audio/*,video/mp4" data-file="${k}"></label>`}</div></li>`).join('');
  };
  const save = async (k, blob) => { const n = $('vnote'); try { if (blob.size > 5e6) throw new Error('long'); await voice.set(who() + k, blob); n.textContent = '담았어요. 위로 올라가 걸어 보면 그 자리에서 이 목소리가 나와요.'; } catch (e) { n.textContent = e.message === 'long' ? '12초보다 긴 소리예요. 한마디만 잘라서 넣어 주세요.' : '이 소리는 읽지 못했어요. 다른 파일이나 녹음으로 해 보세요.'; } voices(); };
  $('voice').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, n = $('vnote');
    if (d.play) { voice.wake(); voice.play(who() + d.play); return; }
    if (d.del) { await voice.del(who() + d.del); n.textContent = '지웠어요.'; voices(); return; }
    if (rec) { rec.stop(); return; }
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true }), parts = []; rec = new MediaRecorder(st);
      const cut = setTimeout(() => rec?.stop(), 6000);
      rec.ondataavailable = x => parts.push(x.data); rec.onstop = () => { clearTimeout(cut); st.getTracks().forEach(t => t.stop()); const type = rec.mimeType; rec = null; save(d.rec, new Blob(parts, { type })); };
      rec.start(); b.textContent = '다 말했으면 누르기'; n.textContent = '지금 말해 달라고 하세요. 6초가 지나면 저절로 끝나요.';
    } catch { rec = null; n.textContent = '마이크를 쓸 수 없어요. 카톡으로 받은 음성 파일을 넣어도 돼요.'; }
  });
  $('voice').addEventListener('change', e => { const f = e.target.files?.[0]; if (f) save(e.target.dataset.file, f); });
  const go = $('go');
  go.addEventListener('click', () => { if (timer) stop(); else start(); });
  $('walk').addEventListener('input', e => { s.u = Math.min(end(), e.target.value / 100); s.said = -1; speak(); draw(); stop(); });
  $('pic').addEventListener('click', e => { const r = $('pic').getBoundingClientRect(), u = (e.clientX - r.left - 22) / (r.width - 44); if (u < .03 || u > .97) return; const i = s.rests.findIndex(x => Math.abs(x - u) < .05); if (i >= 0) s.rests.splice(i, 1); else if (s.rests.length < 3) s.rests.push(u); else { $('diff').textContent = '쉬는 곳은 세 곳까지 정할 수 있어요. 정한 곳을 누르면 지워져요.'; return; } s.rests.sort((a, b) => a - b); calc(); });
  $('rest').addEventListener('click', () => { if (s.rests.length) s.rests = []; else { s.rests = suggest(P, { ...opt(), rests: [] }); if (!s.rests.length) { calc(); $('diff').textContent = '이 길은 쉬는 곳을 정해도 예보가 달라지지 않아요.'; return; } } calc(); });
  $('place').addEventListener('change', e => { keep(); if (ALL) { P = ALL.find(x => x.id === e.target.value); Object.assign(s, { u: 0, rests: [] }); calc(); return; } location.href = `${root}place/${e.target.value}/`; });
  const keep = () => store.set('trip', { date: $('date').value, who: who(), p: P.id });
  const keepId = () => { const t = store.get('trip'); if (t && !$('again')) store.set('trip', { ...t, p: P.id }); };
  const names = () => { $('by').value = WHO[who()].by; $('kid').value = WHO[who()].to; };
  $('date').addEventListener('change', () => { keep(); calc(); });
  const pick = w => { $('who').value = w; Object.assign(s, { u: 0, rests: [] }); stop(); keep(); names(); calc(); };
  $('who').addEventListener('change', e => pick(e.target.value));
  $('people').addEventListener('click', e => { const b = e.target.closest('[data-who]'); if (!b) return; pick(b.dataset.who); $('sum').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  $('tune').querySelector('button').addEventListener('click', () => { const t = store.get('tune') || {}; delete t[who()]; store.set('tune', t); calc(); });
  document.addEventListener('type', e => pick(e.detail));
  const words = () => { const w = [...new Set(ev.map(e => e.w))]; return w.length || table.w.length ? [...w, ...table.w] : ['far']; };
  const data = () => ({ v: 2, c: who(), f: [...ev.map(e => [e.w, Math.round(e.u * 100)]), ...table.w.map(w => [w, 200])], m: table.m, p: P.id, n: P.name, d: $('date').value, w: words(), r: s.rests.map(u => place(P, u)), a: $('by').value.trim().slice(0, 20), k: $('kid').value.trim().slice(0, 20) });
  $('send').addEventListener('click', () => { const d = data(); share('여행 서약서', `${josa(P.name, '을', '를')} 가기 전에 지장 한 번만 찍어 주세요.`, link('sign/', d), $('ok')); });
  $('ics').addEventListener('click', () => {
    const d = $('date').value; if (!d) { $('ok').textContent = '가는 날을 먼저 골라 주세요.'; return; }
    const day = d.replace(/-/g, ''), nx = new Date(d + 'T00:00:00Z'); nx.setUTCDate(nx.getUTCDate() + 1);
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//geumjieo//KO', 'BEGIN:VEVENT', `UID:${P.id}-${day}@geumjieo`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${nx.toISOString().slice(0, 10).replace(/-/g, '')}`, `SUMMARY:${P.name} 가는 날`, `DESCRIPTION:쉬는 곳 ${s.rests.map(u => place(P, u)).join(' / ') || '아직 안 정함'}\\n여행 당일 벌점판 ${link('day/', data())}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:내일 여행이에요. 금지어 예보를 다시 보세요.', 'TRIGGER:-PT4H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = `${P.name}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    $('ok').textContent = '달력 파일을 받았어요. 열면 가기 전날 저녁 8시에 알려 줘요.';
  });
  const t = store.get('trip'); if (t) { if (/^\d{4}-\d\d-\d\d$/.test(t.date || '')) $('date').value = t.date; if (isWho(t.who)) $('who').value = t.who; }
  const ask = new URLSearchParams(location.search).get('with'); if (isWho(ask)) $('who').value = ask; names();
  keepId(); $('place').value = P.id; calc(); new ResizeObserver(draw).observe($('pic'));
}

// 질문 세 개로 부모님 유형 찾기
if ($('quiz')) {
  const box = $('quiz'), a = []; let i = 0;
  const show = () => {
    if (i < QUIZ.length) { box.innerHTML = `<p class="step">${QUIZ.length}개 중 ${i + 1}번째</p><p class="ask">${esc(QUIZ[i][0])}</p><div class="opts">${QUIZ[i][1].map(([k, t]) => `<button type="button" data-k="${k}">${esc(t)}</button>`).join('')}</div>${i ? '<button type="button" class="line" data-back>앞 질문으로</button>' : ''}`; return; }
    const k = typeOf(a), c = WHO[k], here = !!$('pic');
    box.innerHTML = `<p class="step">우리 부모님은</p><p class="ask">${esc(c.name.replace(/ 부모님$/, ""))}</p><p>${esc(c.line)} ${esc(c.habit)}</p><p class="say">"${esc(say('far', k))}"</p><div class="row">${here ? '<button type="button" data-use>이 유형으로 걸어 보기</button>' : `<a class="btn" href="${root}?with=${k}">이 유형으로 걸어 보기</a>`}<button type="button" class="line" data-share>가족에게 보내기</button><button type="button" class="line" data-again>다시 하기</button></div><p class="ok" id="qok" role="status"></p>`;
    box.dataset.type = k;
  };
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, k = box.dataset.type;
    if (d.k) { a[i++] = d.k; show(); } else if ('back' in d) { i--; show(); } else if ('again' in d) { i = 0; show(); }
    else if ('use' in d) { document.dispatchEvent(new CustomEvent('type', { detail: k })); $('big').scrollIntoView({ block: 'center' }); return; }
    else if ('share' in d) { share('우리 부모님 유형', `우리 부모님은 ${WHO[k].name.replace(/ 부모님$/, "")}이래. 입버릇은 "${say('far', k)}"`, new URL(`${root}with/${k}/`, location.href).href, $('qok')); return; }
    box.querySelector('.ask').focus?.(); 
  }); show();
}

// 새 측정 주 소식. 느리거나 받지 못하면 그대로 알린다.
if ($('news')) {
  const box = $('news'), load = async () => {
    const d = await loadInto(root + 'latest.json', { box, retry: load, isEmpty: d => !d.week }); if (!d) return;
    const seen = store.get('week'); store.set('week', d.week);
    const li = (a, t) => a.length ? `<p><b>${t}</b> ${a.map(x => x.id ? `<a href="${root}place/${esc(x.id)}/">${esc(x.name)}</a>` : esc(x.name)).join(', ')}</p>` : '';
    box.innerHTML = `<p>${seen && seen !== d.week ? '지난번에 보신 뒤로 새 측정이 들어왔어요. ' : ''}${esc(d.week)} 주 AI 답변 기준이에요.</p>` + (li(d.in, '새로 추천된 곳') + li(d.out, '이번 주에 빠진 곳') || '<p>지난주와 추천한 곳이 같아요.</p>');
  }; load();
}

const fromHash = () => { try { const d = unpack(location.hash.slice(1)); if (!d || typeof d.n !== 'string' || !Array.isArray(d.w)) return null; d.w = d.w.filter(w => Object.hasOwn(WORDS, w)); d.c = isWho(d.c) ? d.c : 'plain'; d.r = (Array.isArray(d.r) ? d.r : []).filter(x => typeof x === 'string').map(x => x.slice(0, 40)).slice(0, 3); d.f = (Array.isArray(d.f) ? d.f : []).filter(x => Array.isArray(x) && Object.hasOwn(WORDS, x[0]) && x[1] >= 0 && x[1] <= 200); d.m = d.m && typeof d.m.n === 'string' ? { n: d.m.n.slice(0, 30), p: Number(d.m.p) || 0 } : null; return d; } catch { return null; } };
const dateKo = d => /^\d{4}-\d\d-\d\d$/.test(d || '') ? new Date(d + 'T00:00:00').toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' }) : '';
const print = '<svg viewBox="0 0 100 120" aria-hidden="true"><g fill="none" stroke="#c2185b" stroke-width="4" stroke-linecap="round"><path d="M50 12C24 12 14 34 14 60S24 108 50 108 86 86 86 60 76 12 50 12Z"/><path d="M50 24C32 24 25 42 25 61S33 97 50 97 75 80 75 61 68 24 50 24Z"/><path d="M36 84C32 62 36 37 50 37S68 60 63 85"/><path d="M46 86C43 68 44 50 50 50S57 70 54 87"/><path d="M50 62V76"/></g></svg>';
if ($('signbox')) {
  const d = fromHash() || { n: '성산일출봉', c: 'plain', w: ['sit', 'far', 'cold'], r: [], a: '', k: '', d: '', demo: true }, box = $('signbox');
  const show = () => { box.innerHTML = `${d.demo ? '<p class="note">받은 서약서가 없어서 예시를 보여 드려요.</p>' : ''}<h1>${esc(d.n)} 여행 서약서</h1><p>${esc(dateKo(d.d))}</p><p class="lead">나는 길에서도 ${d.m?.n ? `${esc(d.m.n)} 밥상 앞에서도` : '밥상 앞에서도'} 이 말을 하지 않겠습니다.</p><ol>${d.w.map(w => `<li>${esc(say(w, d.c))}</li>`).join('')}</ol>${d.r.length ? `<p class="lead">대신 ${d.r.map(esc).join(', ')}에서 꼭 쉬어 갑니다.</p>` : ''}<p>서약하는 분 ${esc(d.a || WHO[d.c].by)}<br>받는 사람 ${esc(d.k || WHO[d.c].to)}</p>`; };
  show();
  const pad = $('pad'), done = () => { d.s = 1; pad.innerHTML = print; pad.disabled = true; pad.setAttribute('aria-label', '지장을 찍었어요'); $('back').hidden = false; $('padnote').textContent = '지장을 찍었어요. 이제 돌려보내세요.'; navigator.vibrate?.(80); };
  let h; const down = () => { if (d.s) return; pad.classList.add('on'); h = setTimeout(done, 700); }, up = () => { pad.classList.remove('on'); clearTimeout(h); };
  if (d.s) { done(); $('padnote').textContent = `${d.a || WHO[d.c].by} 지장이 찍힌 서약서예요. 여행 날 벌점판을 여세요.`; $('back').hidden = true; }
  pad.addEventListener('pointerdown', down); ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => pad.addEventListener(t, up)); pad.addEventListener('contextmenu', e => e.preventDefault());
  pad.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); if (!d.s) done(); } });
  $('back').addEventListener('click', () => share('지장 찍은 서약서', `지장 찍었다. ${d.n} 가자.`, link('sign/', d), $('ok')));
  $('today').href = link('day/', d);
}
if ($('board')) {
  const d = fromHash() || { n: '우리 여행', c: 'plain', f: [], w: ['far', 'sit', 'cold', 'wc'], r: [], a: '', k: '' }, onlyMeal = d.at === 'meal', key = 'day2:' + (d.p || '') + (d.d || '') + d.c + (onlyMeal ? `${d.n}${d.t || ''}` : ''), c = Object.assign({ log: [], good: [0, 0, 0], at: onlyMeal ? 'meal' : 'go' }, store.get(key)), by = d.a || WHO[d.c].by, all = [...new Set([...d.w.filter(w => !WORDS[w].meal), 'far', 'sit', 'cold', 'only'])], eat = [...new Set([...d.w.filter(w => WORDS[w].meal), 'cost', 'water', 'salty', 'taste', 'wait'])].filter(w => !(WHO[d.c].skip || []).includes(w)), q = w => say(w, d.c);
  $('dt').textContent = `${d.n} ${onlyMeal ? '식사 평가' : '벌점판'}`;
  const keep = () => { store.set(key, c); const v = rated(), n = d.m?.n; if (n) { const b = store.get('book') || {}; if (v) b[n] = { v, p: d.m.p, t: new Date().toISOString() }; else delete b[n]; store.set('book', b); } }, n = w => c.log.filter(x => x.w === w).length, total = () => c.log.length, fee = () => Math.max(0, Number($('fee').value) || 0);
  const mark = () => {
    if (!d.f.length && !d.m?.p) { $('mark').hidden = true; return; }
    if (!c.done) { $('hit').textContent = onlyMeal ? '다 드셨으면 채점하세요' : '여행이 끝나면 채점하세요'; $('miss').textContent = d.f.length ? `예보는 ${d.f.length}마디였어요. 말과 구간이 모두 맞으면 적중으로 세요.` : '예보는 조용한 밥상이었어요.'; $('grade').textContent = onlyMeal ? '다 먹었어요, 예보 채점하기' : '여행 끝, 예보 채점하기'; return; }
    const r = score(d.f, c.log, c.before), t = r.next;
    $('hit').textContent = d.f.length ? `예보 ${d.f.length}마디 중 ${r.hit.length}마디가 맞았어요` : r.extra ? '조용할 거라는 예보가 빗나갔어요' : '조용할 거라는 예보가 맞았어요';
    $('miss').textContent = [r.miss.length ? `빗나간 말은 ${[...new Set(r.miss)].map(w => `"${q(w)}"`).join(', ')}예요.` : '빗나간 말이 없어요.', r.extra ? `예보에 없던 말도 ${r.extra}번 나왔어요.` : '', !d.f.some(x => x[1] <= 100) ? '' : t > c.before ? '예보보다 더 힘들어하셔서 다음에는 걷는 부담을 더 크게 볼게요.' : t < c.before ? '예보보다 잘 걸으셔서 다음에는 걷는 부담을 더 작게 볼게요.' : '다음 예보도 같은 기준으로 볼게요.'].filter(Boolean).join(' ');
    $('grade').textContent = '채점 취소하고 더 적기';
    if (c.set) $('miss').textContent += ` 다음 식사는 1인 ${won(lineOf(d.c, c.set))}원부터 비싸다고 볼게요.`;
  };
  // 채점 결과를 다음 예보에 반영한다. 다시 열어 보기만 할 때는 아무것도 바꾸지 않는다.
  const apply = () => {
    if (!c.done) return; const all = store.get('tune') || {}, ps = store.get('purse') || {}; all[d.c] = score(d.f, c.log, c.before).next; store.set('tune', all);
    if (c.set) { if (c.purse) ps[d.c] = c.purse; else delete ps[d.c]; delete c.set; }
    if (d.m?.p) {
      const told = d.f.some(x => x[0] === 'cost'), did = c.log.some(x => x.w === 'cost' && x.s === 'meal'), k = PRICE * (WHO[d.c].purse || 1) * WHO[d.c].hold;
      if (told !== did && rated()) c.set = ps[d.c] = Math.min(4, Math.max(.4, Math.round(d.m.p * (did ? 1 : 1.1) / k * 100) / 100));
    }
    store.set('purse', ps);
  };
  const rated = () => verdict(c.good.reduce((a, b) => a + b, 0), c.log.filter(x => x.s === 'meal').length);
  const show = () => {
    $('leg').hidden = onlyMeal; $('tohome').hidden = !c.done; if (onlyMeal) $('dayhow').textContent = '드시면서 나온 말을 누르세요. 껐다 켜도 이 기기에 남아 있어요.'; $('leg').innerHTML = Object.entries(LEG).map(([k, t]) => `<button type="button" data-leg="${k}" aria-pressed="${c.at === k}">${t}</button>`).join('');
    const food = c.at === 'meal';
    $('board').innerHTML = (food ? GOOD.map((t, i) => `<li><button type="button" class="good" data-good="${i}"><span>"${t}"</span><b>${c.good[i]}</b></button><button type="button" class="minus" data-less="${i}" aria-label="${t} 하나 빼기">빼기</button></li>`).join('') : '') + (food ? eat : all).map(w => `<li><button type="button" data-w="${w}"><span>"${esc(q(w))}"</span><b>${n(w)}</b></button><button type="button" class="minus" data-m="${w}" aria-label="${esc(q(w))} 하나 빼기">빼기</button></li>`).join('');
    $('tot').textContent = total() ? `지금까지 ${total()}번, 모인 벌금은 ${won(total() * fee())}원이에요` : '아직 한 번도 안 나왔어요'; const v = rated(); $('eatmark').textContent = food || v ? `${d.m?.n || '오늘 밥집'}: ${v || '들은 말을 눌러서 평가해 주세요'}` : ''; mark();
  };
  $('leg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; c.at = b.dataset.leg; keep(); show(); $('leg').querySelector(`[data-leg=${c.at}]`).focus(); });
  $('board').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const w = b.dataset.w, m = b.dataset.m, g = b.dataset.good ?? b.dataset.less; if (g !== undefined) { c.good[g] = Math.max(0, c.good[g] + (b.dataset.good !== undefined ? 1 : -1)); apply(); keep(); show(); $('board').querySelector(`[data-${b.dataset.good !== undefined ? 'good' : 'less'}="${g}"]`).focus(); return; } if (w) { c.log.push({ w, s: c.at }); navigator.vibrate?.(40); } else { const i = c.log.findLastIndex(x => x.w === m); if (i >= 0) c.log.splice(i, 1); } apply(); keep(); show(); $('board').querySelector(w ? `[data-w=${w}]` : `[data-m=${m}]`).focus(); });
  $('grade').addEventListener('click', () => { if (c.done) { c.done = false; const all = store.get('tune') || {}; all[d.c] = c.before; store.set('tune', all); const ps = store.get('purse') || {}; if (c.set && ps[d.c] === c.set) { if (c.purse) ps[d.c] = c.purse; else delete ps[d.c]; store.set('purse', ps); } delete c.set; } else { c.before = tuneOf(d.c); c.purse = (store.get('purse') || {})[d.c]; c.done = true; apply(); } keep(); show(); });
  $('fee').addEventListener('input', show); show();
  $('res').addEventListener('click', () => { const top = [...all, ...eat].map(w => [w, n(w)]).sort((a, b) => b[1] - a[1])[0], r = c.done ? score(d.f, c.log, c.before) : null; copy(`${d.n} 결산\n${total() ? `${by} 금지어 ${total()}번, 벌금 ${won(total() * fee())}원\n가장 많이 나온 말 "${q(top[0])}" ${top[1]}번${r ? `\n예보 ${d.f.length}마디 중 ${r.hit.length}마디 적중` : ''}${rated() ? `\n${d.m?.n || '밥집'} 평가 ${rated()}` : ''}\n벌금은 저녁값에 보탭니다.` : `${by} 금지어 0번. 서약을 지키셨습니다.`}\n${new URL(root, location.href).href}`, $('ok')); });
}

if ($('plan')) {
  const SAMPLE = '1일차\n오전: 성산일출봉에 올라 바다 풍경을 봅니다.\n점심: 우진해장국에서 고사리육개장\n오후: 우도 산책\n저녁: 흑돼지구이 식당 (1인 35,000원)\n\n2일차\n오전: 해운대 해변 산책\n점심: 금수복국 해운대본점\n오후: 감천문화마을 골목 구경\n저녁: 자갈치시장의 가성비 좋은 회 식당';
  let data = null, items = [], got = [], list = false; const who = () => $('who').value, t = store.get('trip'); if (isWho(t?.who)) $('who').value = t.who;
  const load = async () => data ||= await loadInto(root + 'plan.json', { box: $('pnote'), retry: () => read(), isEmpty: d => !d.places?.length });
  const mate = w => /부모님/.test(WHO[w].name) ? '부모님과' : josa(WHO[w].name, '과', '와');
  const jump = () => { $('psum').focus({ preventScroll: true }); $('day').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  // 식당 목록을 붙여 넣었을 때. 순위를 매기지 않고 적힌 차례대로 두고, 값이 있는지부터 보여 준다.
  const drawList = focus => {
    const w = who(), c = WHO[w], p = Number((store.get('purse') || {})[w]) || 1, line = lineOf(w, p), has = items.filter(x => x.price), ok = has.filter(x => x.price < line), none = items.length - has.length;
    got = items; $('day').hidden = $('lack').hidden = false; $('psum').textContent = has.length ? `식당 ${items.length}곳 가운데 값을 아는 곳은 ${has.length}곳이에요` : `식당 ${items.length}곳 모두 값이 없어요`;
    $('pdiff').textContent = has.length ? `우리 집 기준은 1인 ${won(line)}원이에요. ${ok.length ? `그보다 낮은 곳은 ${ok.slice(0, 3).map(x => x.n).join(', ')}${ok.length > 3 ? ` 등 ${ok.length}곳` : ''}이에요.`.replace(/([가-힣])이에요\.$/, (_, a) => josa(a, '이에요', '예요') + '.') : '값을 아는 곳 중에 그보다 낮은 곳은 아직 없어요.'}` : 'AI가 이름만 주고 값은 적지 않았어요. 아래 말을 보내면 값을 받아 올 수 있어요.';
    $('trip').className = 'words trip pick'; $('trip').innerHTML = items.map((x, i) => { const d = x.price - line; return `<li><div><span class="say">${esc(x.n)}</span><p${x.cheap && !x.price ? ' class="do"' : ''}>${!x.price ? x.cheap ? '싸다고만 적혀 있고 얼마인지는 없어요.' : '값이 없어요.' : !d ? '우리 집 기준과 같은 값이에요.' : `우리 집 기준보다 ${won(Math.abs(d))}원 ${d < 0 ? '아래' : '위'}예요.`}${x.e ? ` <a href="${esc(x.e.l)}">AI가 ${x.e.c}번 추천</a>` : ''}</p></div><label class="won">1인 (원)<input type="number" min="0" step="1000" inputmode="numeric" data-i="${i}" value="${x.price || ''}" placeholder="모름" aria-label="${esc(x.n)} 1인 가격 (원)"></label></li>`; }).join('');
    if (none) $('pdiff').insertAdjacentHTML('beforeend', ' <a href="#lack">빠진 값 되묻기</a>');
    $('lsum').textContent = none ? `값이 없는 ${none}곳, AI에게 다시 물어보세요` : '모든 식당의 값을 알아요'; $('lwhy').textContent = none ? `아래 말을 보내고, 받은 답을 위 칸에 다시 붙여 넣으면 ${c.name} 기준으로 바로 다시 읽어요. 가기 전에는 식당에 전화로 한 번 더 확인하세요.` : '가기 전에는 식당에 전화로 한 번 더 확인하세요.';
    $('ask').textContent = askList(items, line, mate(w)); $('ask').hidden = $('askcopy').hidden = !none; $('psend').textContent = '식구들과 투표로 고르기';
    if (focus) jump();
  };
  const draw = focus => {
    if (list) return drawList(focus); $('trip').className = 'words trip'; $('psend').textContent = '서약서 보내기';
    const w = who(), c = WHO[w], month = Number(($('date').value || '2027-02-07').slice(5, 7)) - 1, p = Number((store.get('purse') || {})[w]) || 1;
    got = dayPlan(items, { month, who: w, tune: tuneOf(w), purse: p }); const n = got.reduce((a, x) => a + x.w.length, 0), hard = got.filter(x => x.t === 'walk').sort((a, b) => b.w.length - a.w.length)[0], q = hard?.w.length ? quieter(hard.p, data.places, { month, who: w, rests: [], tune: tuneOf(w) }) : null, easy = q?.near && q.list.find(x => !got.some(g => g.p?.id === x.p.id));
    $('day').hidden = false; $('psum').textContent = n ? `${c.name}, ${new Set(got.map(x => x.day)).size > 1 ? '이 일정에서' : '하루에'} ${n}마디` : '조용한 일정이에요';
    $('pdiff').innerHTML = easy ? `가장 말이 많은 곳은 ${esc(josa(hard.p.name, '이에요', '예요'))}. <a href="${root}place/${easy.p.id}/?with=${w}">${esc(easy.p.name)}</a>${josa(easy.p.name, '으로', '로').slice(easy.p.name.length)} 바꾸면 ${hard.w.length}마디가 ${easy.n}마디가 돼요.` : hard?.w.length ? `가장 말이 많은 곳은 ${esc(josa(hard.p.name, '이에요', '예요'))}. 눌러서 쉬는 곳을 정해 두면 줄어요.` : '';
    let day = 0; $('trip').innerHTML = got.map((x, i) => { const head = x.day !== day && got.at(-1).day > 1 ? `<h3>${day = x.day}일차</h3>` : '', cnt = x.w.length ? `<b class="n">${x.w.length}마디</b>` : '', qs = [...new Set(x.w)].map(k => `"${esc(say(k, w))}"`).join(' ');
      if (x.t === 'walk') return `<li>${head}<a class="say" href="${root}place/${x.p.id}/?with=${w}">${esc(x.p.name)}</a>${cnt}<p>${qs || '조용할 것 같은 길이에요.'}</p><p>갔다 오면 ${won(x.p.meters)}m, 오르막 ${x.p.up}m예요. <a href="${esc(x.p.link)}">AI가 ${x.p.answers}번 추천한 곳</a></p>${x.climb || x.p.up < 25 ? '' : '<p class="do">일정에는 오르막 얘기가 없어요.</p>'}</li>`;
      if (x.t === 'none') return `<li>${head}<span class="say">${esc(x.n)}</span><p>아직 길을 재지 않은 곳이라 예보하지 않았어요. 아래 되묻는 말에 넣어 뒀어요.</p></li>`;
      return `<li>${head}<span class="say">${esc(x.n)}</span>${cnt}<p>${qs || (x.price ? '밥상 앞은 조용할 것 같아요.' : '값을 넣으면 예보할 수 있어요.')}</p>${x.cheap && !x.price ? '<p class="do">일정에 싸다고만 적혀 있고 얼마인지는 없어요.</p>' : ''}${x.m.tired >= 4 ? `<p>앞에서 이미 ${x.m.tired}마디가 나온 뒤예요. 10분만 기다려도 한마디 더 나와요.</p>` : ''}${x.e ? `<p><a href="${esc(x.e.l)}">AI가 ${x.e.c}번 추천한 집</a></p>` : ''}<label class="won">1인 가격 (원)<input type="number" min="0" step="1000" inputmode="numeric" data-i="${i}" value="${x.price || ''}" placeholder="일정에 값이 없어요"></label></li>`; }).join('');
    const k = askBack(items, mate(w)), m = k.up.length + k.won.length + k.none.length; $('lack').hidden = false; $('lsum').textContent = m ? `이 일정에 빠진 것이 ${m}가지예요` : '계단과 밥값이 다 적힌 일정이에요';
    $('lwhy').textContent = [k.up.length + k.none.length && `길 안내가 없는 곳 ${k.up.length + k.none.length}군데`, k.won.length && `값이 없는 식사 ${k.won.length}번`].filter(Boolean).join(', ') + (m ? '이에요. 아래 말을 AI에게 그대로 보내 보세요.' : ''); $('ask').textContent = k.text; $('ask').hidden = $('askcopy').hidden = !m;
    if (focus) jump();
  };
  const read = async () => { const v = $('plan').value.trim(); $('pnote').textContent = ''; if (!v) { $('pnote').textContent = '먼저 AI가 준 일정이나 식당 목록을 붙여 넣어 주세요.'; $('plan').focus(); return; } if (!await load()) return; items = readList(v, data); list = isList(v, items.length); if (!list) items = readPlan(v, data); if (!items.length) { $('day').hidden = $('lack').hidden = true; $('pnote').textContent = '아는 장소나 식사를 찾지 못했어요. 장소 이름과 "점심", "저녁" 같은 말이 들어 있는지 봐 주세요.'; return; } $('pnote').textContent = ''; draw(true); };
  $('read').addEventListener('click', read); $('sample').addEventListener('click', () => { $('plan').value = SAMPLE; read(); });
  if ($('real')) $('real').addEventListener('click', async () => { if (!await load()) return; if (!data.sample) { $('pnote').textContent = '이번 주에는 보여 드릴 답이 없어요.'; return; } $('plan').value = data.sample.text; await read(); $('pnote').innerHTML = `${esc(data.sample.ai)} 답변이에요. <a href="${esc(data.sample.link)}">GenRank.com에서 질문 보기</a>`; });
  $('who').addEventListener('change', () => { store.set('trip', { ...store.get('trip'), who: who() }); if (items.length) draw(); }); $('date').addEventListener('change', () => { if (items.length) draw(); });
  $('trip').addEventListener('change', e => { const i = e.target.dataset.i; if (i === undefined) return; items[i].price = Math.max(0, Number(e.target.value) || 0); draw(); $('trip').querySelector(`[data-i="${i}"]`).focus(); });
  $('askcopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('ask').textContent); $('ok').textContent = '복사했어요. 답을 준 AI에게 붙여 넣으세요.'; } catch { $('ok').textContent = '복사가 막혀 있어요. 위 글을 길게 눌러 복사하세요.'; } });
  $('psend').addEventListener('click', () => { if (list) { store.set('cand', { w: who(), c: items.slice(0, 16).map(x => [x.n.slice(0, 30), x.price || 0]) }); location.href = root + 'vote/'; return; } const w = [...new Set(got.flatMap(x => x.w))].slice(0, 8); share('여행 서약서', '여행 가기 전에 지장 찍어 줘.', link('sign/', { v: 2, c: who(), f: [], n: '우리 여행', d: $('date').value, w: w.length ? w : ['far'], r: [], a: '', k: '' }), $('ok')); });
}

// 가족 투표. 후보를 고르는 화면과 표를 던지는 화면이 한 쪽에 있고, 주소 뒤에 투표가 붙어 있으면 표부터 보여 준다.
if ($('ballot')) {
  const T = JSON.parse($('towns').textContent), MAX = 8, uid = () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => (x % 36).toString(36)).join(''); let rows = [], P = null, me = null, own = null, pick = null;
  const num = v => Math.min(999999, Math.max(0, Math.round(Number(v)) || 0)), on = () => rows.filter(x => x.on && x.n.trim());
  const count = () => { const n = on().length; $('vcount').textContent = n < 2 ? '두 곳부터 투표할 수 있어요.' : n > MAX ? `${n}곳을 골랐어요. ${MAX}곳까지만 보낼 수 있어요.` : `${n}곳으로 투표해요. "집에서 먹기"는 늘 같이 들어가요.`; $('vmake').disabled = n < 2 || n > MAX; };
  const edit = () => { $('vrows').innerHTML = rows.map((x, i) => `<li><label class="tick"><input type="checkbox" data-on="${i}"${x.on ? ' checked' : ''}><span>${esc(x.n)}${x.c ? `<small>AI가 ${x.c}번 추천</small>` : ''}</span></label><input type="number" min="0" step="1000" inputmode="numeric" data-won="${i}" value="${x.p || ''}" placeholder="1인 값" aria-label="${esc(x.n)} 1인 가격 (원)"></li>`).join(''); count(); };
  const add = (n, p, o = {}) => { n = n.replace(/\s+/g, ' ').trim().slice(0, 30); if (!n) return false; const had = rows.find(x => x.n === n); if (had) had.on = true; else rows.push({ n, p: num(p), on: on().length < MAX, ...o }); return true; };
  const save = () => store.set('vote:' + P.i, { b: P.b, me: own }), url = () => link('vote/', { i: P.i, c: P.c, w: P.w, b: P.b }), mine = () => P.b[me];
  const draw = () => {
    const t = tally(P), v = mine(), home = t.top.length === 1 && t.top[0].k === -1;
    $('vhead').textContent = !t.all ? '어디서 먹을까요?' : t.top.length > 1 ? `${t.top.map(x => x.n).join(', ')}${josa(t.top.at(-1).n, '이', '가').slice(t.top.at(-1).n.length)} ${t.max}표로 같아요` : home ? `지금은 집밥이 ${t.max}표로 이기고 있어요` : `지금은 ${josa(t.top[0].n, '이', '가')} ${t.max}표로 앞서요`;
    $('vsub').textContent = t.all ? `${t.all}명이 골랐어요. 단톡방에 올라온 다른 식구의 링크도 누르면 표가 합쳐져요.` : '하나를 고르고 단톡방에 알리면 돼요. 가입은 없어요.';
    $('vopts').innerHTML = t.rows.map(x => `<button type="button" data-k="${x.k}" aria-pressed="${pick === x.k}"><span>${x.k < 0 ? '"이 돈이면 집에서 먹지"' : esc(x.n)}<small>${x.k < 0 ? '집에서 먹기에 한 표' : x.v ? `1인 ${won(x.v)}원` : '값은 아직 몰라요'}${x.who.length ? `, ${x.who.map(esc).join(', ')}` : ''}</small></span>${x.who.length ? `<b>${x.who.length}표</b>` : ''}</button>`).join('');
    $('vsend').textContent = v ? '바꿔서 다시 알리기' : '고르고 단톡방에 알리기'; $('vjust').textContent = t.all ? '지금까지 모인 표 보내기' : '안 고르고 링크만 보내기';
    const w = t.top.length === 1 && !home ? t.top[0] : null; $('vwin').hidden = !t.top.length; if (w) { $('vgo').hidden = false; $('vgo').href = link('day/', { v: 2, c: P.w, n: w.n, at: 'meal', m: { n: w.n, p: w.v }, f: [], w: [], r: [], a: '', k: '', t: P.i }); } else $('vgo').hidden = true;
    $('vwint').textContent = w ? `${josa(w.n, '으로', '로')} 정했다면 전화로 값과 자리를 한 번 확인하세요. 먹고 나면 식사 평가를 남길 수 있어요.` : home ? '집밥이 이겼어요. 장은 누가 볼지 정해 보세요.' : '표가 같아요. 아직 안 고른 식구에게 링크를 보내세요.';
  };
  const open = d => { P = d; const had = store.get('vote:' + d.i) || {}, old = readPoll({ i: d.i, c: d.c, b: had.b }); P.b = mergeVotes(old?.b, d.b); me = own = typeof had.me === 'string' && /^[a-z0-9]{8}$/.test(had.me) ? had.me : uid(); pick = mine() ? mine()[1] : null; $('vname').value = mine()?.[0] || ''; $('make').hidden = true; $('ballot').hidden = false; $('vok').textContent = ''; save(); draw(); };
  const start = () => { const raw = location.hash.slice(1); let d = null; if (raw) try { d = readPoll(unpack(raw)); } catch { /* 아래에서 알려 준다 */ } if (d) return open(d); P = null; $('ballot').hidden = true; $('make').hidden = false; $('vbad').hidden = !raw; };
  const c = store.get('cand'); if (Array.isArray(c?.c)) { const list = c.c.filter(x => Array.isArray(x) && typeof x[0] === 'string'), first = new Set([...list.filter(x => x[1]), ...list.filter(x => !x[1])].slice(0, 5)); list.forEach(x => rows.push({ n: x[0].slice(0, 30), p: num(x[1]), on: first.has(x) })); if (isWho(c.w)) $('vwho').value = c.w; if (rows.length) $('vfrom').hidden = false; } edit(); start(); addEventListener('hashchange', start);
  $('vtown').addEventListener('change', () => { const t = T[$('vtown').value]; if (!t) return; rows = rows.filter(x => !x.c); $('vq').hidden = false; $('vql').href = t.l; t.c.forEach(([n, k]) => add(n, 0, { c: k })); edit(); });
  $('vadd').addEventListener('submit', e => { e.preventDefault(); if (add($('vn').value, $('vp').value)) { $('vn').value = $('vp').value = ''; edit(); } $('vn').focus(); });
  $('vrows').addEventListener('change', e => { const { on: o, won: w } = e.target.dataset; if (o !== undefined) { rows[o].on = e.target.checked; count(); } else if (w !== undefined) rows[w].p = num(e.target.value); });
  $('vmake').addEventListener('click', () => { const d = readPoll({ i: uid(), c: on().map(x => [x.n, x.p]), w: $('vwho').value, b: {} }); if (!d) return; history.pushState(null, '', '#' + pack(d)); open(d); $('vhead').focus({ preventScroll: true }); $('ballot').scrollIntoView(); });
  $('vopts').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pick = Number(b.dataset.k); $('vopts').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('vok').textContent = ''; });
  const tell = text => share('가족 투표', text, url(), $('vok'));
  $('vsend').addEventListener('click', () => { if (pick === null) { $('vok').textContent = '먼저 한 곳을 골라 주세요.'; return; } const n = $('vname').value.trim().slice(0, 12) || '이름 없는 식구'; P.b[me] = [n, pick, (mine()?.[2] || 0) + 1]; save(); history.replaceState(null, '', url()); const t = tally(P), text = `${n}: ${pick < 0 ? '"이 돈이면 집에서 먹지" (집밥에 한 표)' : `${P.c[pick][0]}에 한 표`}\n지금 ${t.all}명이 골랐어요. 눌러서 고르세요.`; if (me !== own) { me = own; pick = mine() ? mine()[1] : null; $('vname').value = mine()?.[0] || ''; } draw(); tell(text); });
  $('vjust').addEventListener('click', () => { const t = tally(P); tell(t.all ? `지금까지 ${t.all}명이 골랐어요.\n${t.rows.filter(x => x.who.length).map(x => `${x.n} ${x.who.length}표`).join('\n')}\n눌러서 고르세요.` : `${/부모님/.test(WHO[P.w].name) ? '부모님과' : josa(WHO[P.w].name, '과', '와')} 어디서 먹을까요? ${P.c.length}곳 가운데 하나 골라 주세요.`); });
  $('vother').addEventListener('click', () => { me = uid(); pick = null; $('vname').value = ''; save(); draw(); $('vok').textContent = '다른 식구가 이어서 고를 수 있어요. 이름을 적고 하나를 고르세요.'; $('vname').focus(); });
  $('vnew').addEventListener('click', () => { history.pushState(null, '', location.pathname); start(); });
}

// 안 될 때 화면을 직접 겪어 보는 자리. 다른 화면과 같은 loadInto를 쓰고, 받는 함수만 바꿔 넣는다.
if ($('trybox')) {
  const ok = d => new Response(JSON.stringify(d)), get = { empty: async () => ok([]), slow: (u, o) => new Promise((yes, no) => { const t = setTimeout(() => fetch(u, o).then(yes, no), 5000); o.signal.addEventListener('abort', () => { clearTimeout(t); no(new Error('abort')); }); }), error: async () => new Response('', { status: 503 }), ok: (u, o) => fetch(u, o) };
  const run = async k => { const box = $('trybox'), d = await loadInto(root + 'places.json', { box, get: (u, o) => get[k](u, o), isEmpty: x => !x.length, retry: () => run('ok') }); if (d) box.innerHTML = `<p>${d.length}곳의 자료를 받았어요.</p>`; };
  $('tries').addEventListener('click', e => { const k = e.target.closest('button')?.dataset.try; if (k) run(k); });
}
