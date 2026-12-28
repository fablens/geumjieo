import { walk, suggest, scene, plan, reason, place, stairAt, minutes, won, WORDS, PRAISE, LEGS, josa, esc, pack, unpack } from './core.mjs';
const $ = i => document.getElementById(i), root = document.documentElement.dataset.root;
const store = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장이 막힌 브라우저에서도 화면은 그대로 쓴다 */ } } };
const copy = async (text, note) => { try { await navigator.clipboard.writeText(text); note.textContent = '복사했어요. 가족 단톡방에 붙여 넣으세요.'; } catch { note.textContent = '복사가 막혀 있어요. 아래 글을 길게 눌러 복사하세요.'; const p = document.createElement('p'); p.className = 'raw'; p.textContent = text; note.after(p); } };
const share = async (title, text, url, note) => { if (navigator.share) { try { await navigator.share({ title, text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } copy(`${text}\n${url}`, note); };
const link = (path, data) => new URL(root + path, location.href).href.replace(/index\.html$/, '') + '#' + pack(data);

if ($('pic')) {
  let P = JSON.parse($('data').textContent); const ALL = $('all') && JSON.parse($('all').textContent), s = { u: 0, rests: [], said: -1 };
  let ev = [], timer = 0;
  const month = () => { const d = $('date').value; return d ? Number(d.slice(5, 7)) - 1 : 1; };
  const opt = () => ({ month: month(), legs: Number($('legs').value), rests: s.rests });
  const draw = () => { const e = $('pic'), W = e.clientWidth || 390, H = e.clientHeight || 300; e.setAttribute('viewBox', `0 0 ${W} ${H}`); e.innerHTML = scene(P, { W, H, u: s.u, rests: s.rests, events: ev, said: s.said }); };
  const speak = () => {
    let i = -1; ev.forEach((e, k) => { if (e.u <= s.u + 1e-6) i = k; });
    if (i > s.said && s.u > 0) navigator.vibrate?.(60);
    s.said = i;
    const e = ev[i], left = Math.max(0, Math.round((1 - s.u) * P.meters / 10) * 10);
    if (s.u === 0 && !e) { $('big').textContent = '"어디 한번 가 보자"'; $('why').textContent = `${P.start}에서 ${P.goal}까지 ${won(P.meters)}m예요. 아래 단추를 꾹 누르면 걸어요.`; }
    else if (s.u >= 1 && (!e || e.u < 1)) { $('big').textContent = `"${PRAISE}"`; $('why').textContent = '도착했어요. 이 말은 칭찬이에요.'; }
    else if (e && s.u - e.u < .16) { $('big').textContent = `"${WORDS[e.w].q}"`; $('why').textContent = `${place(P, e.u)}이에요. ${stairAt(P, e.u) ? '여기서 계단이 시작돼요. ' : ''}${left ? `아직 ${won(left)}m 남았어요.` : ''}`.replace('도착해서이에요', '도착했어요').replace('출발하자마자이에요', '출발하자마자예요'); }
    else { $('big').textContent = '"…"'; $('why').textContent = `조용히 걷고 계세요. ${won(left)}m 남았어요.`; }
    $('walk').value = Math.round(s.u * 100); $('walk').setAttribute('aria-valuetext', `${won(P.meters - left)}m 걸음`);
  };
  const list = () => {
    const o = opt(), pl = plan(P, o), base = walk(P, { ...o, rests: [] }).length, now = ev.length;
    $('sum').textContent = now ? `이 길에서 금지어 ${now}마디가 예보됐어요` : '이 길은 조용할 것 같아요';
    $('diff').textContent = s.rests.length ? (now < base ? `쉬는 곳을 정해서 ${base}마디가 ${now}마디로 줄었어요. 쉬는 곳은 ${s.rests.map(u => place(P, u)).join(', ')}이에요.` : `쉬는 곳을 정했지만 아직 ${now}마디예요. 자리를 옮겨 보세요.`) : (ev.some(e => e.w === 'far' || e.w === 'sit') ? '쉬는 곳을 정하면 줄일 수 있어요.' : '');
    $('list').innerHTML = pl.map(x => `<li><a class="say"${ALL ? '' : ` href="${root}word/${x.w}/"`}>"${esc(WORDS[x.w].q)}"</a>${x.n > 1 ? `<b class="n">${x.n}번</b>` : ''}<p>${esc(reason(P, x.w, x.at, o.month))}</p><p class="do">${esc(WORDS[x.w].tip)}</p></li>`).join('') || `<li><span class="say">"${PRAISE}"</span><p>걱정되는 말이 없어요.</p></li>`;
    $('rest').textContent = s.rests.length ? '쉬는 곳 지우기' : '쉬는 곳 정해 주기';
    $('time').textContent = `쉬지 않고 걸으면 ${minutes(P, o.legs)}분쯤 걸려요.`;
  };
  const calc = () => { ev = walk(P, opt()); s.said = -1; speak(); list(); draw(); };
  const step = n => { s.u = Math.min(1, Math.max(0, s.u + n)); speak(); draw(); if (s.u >= 1) stop(); };
  const stop = () => { clearInterval(timer); timer = 0; $('go').textContent = s.u >= 1 ? '처음부터 다시 걷기' : '꾹 눌러 함께 걷기'; };
  const start = () => { if (timer) return; if (s.u >= 1) { s.u = 0; s.said = -1; } $('go').textContent = '걷는 중이에요'; step(.008); timer = setInterval(() => step(.008), 45); };
  const go = $('go');
  go.addEventListener('pointerdown', e => { go.setPointerCapture?.(e.pointerId); start(); });
  ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(t => go.addEventListener(t, stop));
  go.addEventListener('contextmenu', e => e.preventDefault());
  go.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } });
  go.addEventListener('keyup', stop);
  $('walk').addEventListener('input', e => { s.u = e.target.value / 100; s.said = -1; speak(); draw(); });
  $('pic').addEventListener('click', e => { const r = $('pic').getBoundingClientRect(), u = (e.clientX - r.left - 22) / (r.width - 44); if (u < .03 || u > .97) return; const i = s.rests.findIndex(x => Math.abs(x - u) < .05); if (i >= 0) s.rests.splice(i, 1); else if (s.rests.length < 3) s.rests.push(u); else { $('diff').textContent = '쉬는 곳은 세 곳까지 정할 수 있어요. 정한 곳을 누르면 지워져요.'; return; } s.rests.sort((a, b) => a - b); calc(); });
  $('rest').addEventListener('click', () => { if (s.rests.length) s.rests = []; else { s.rests = suggest(P, { month: month(), legs: Number($('legs').value) }); if (!s.rests.length) { calc(); $('diff').textContent = '이 길은 쉬는 곳을 정해도 예보가 달라지지 않아요.'; return; } } calc(); });
  $('place').addEventListener('change', e => { keep(); if (ALL) { P = ALL.find(x => x.id === e.target.value); Object.assign(s, { u: 0, rests: [] }); calc(); return; } location.href = `${root}place/${e.target.value}/`; });
  const keep = () => store.set('trip', { date: $('date').value, legs: $('legs').value });
  ['date', 'legs'].forEach(i => $(i).addEventListener('change', () => { keep(); calc(); }));
  const words = () => { const w = [...new Set(ev.map(e => e.w))]; return w.length ? w : ['far']; };
  const data = () => ({ v: 1, p: P.id, n: P.name, d: $('date').value, w: words(), r: s.rests.map(u => Math.round(u * P.meters / 10) * 10), a: $('who').value.trim().slice(0, 20), k: $('kid').value.trim().slice(0, 20) });
  $('send').addEventListener('click', () => { const d = data(); share('여행 서약서', `${d.a || '부모님'}, ${josa(P.name, '을', '를')} 가기 전에 지장 한 번만 찍어 주세요.`, link('sign/', d), $('ok')); });
  $('ics').addEventListener('click', () => {
    const d = $('date').value; if (!d) { $('ok').textContent = '가는 날을 먼저 골라 주세요.'; return; }
    const day = d.replace(/-/g, ''), nx = new Date(d + 'T00:00:00Z'); nx.setUTCDate(nx.getUTCDate() + 1);
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//geumjieo//KO', 'BEGIN:VEVENT', `UID:${P.id}-${day}@geumjieo`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${nx.toISOString().slice(0, 10).replace(/-/g, '')}`, `SUMMARY:부모님과 ${P.name}`, `DESCRIPTION:쉬는 곳 ${s.rests.map(u => place(P, u)).join(' / ') || '아직 안 정함'}\\n여행 당일 벌점판 ${link('day/', data())}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:내일 부모님과 여행이에요. 금지어 예보를 다시 보세요.', 'TRIGGER:-PT4H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = `${P.name}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    $('ok').textContent = '달력 파일을 받았어요. 열면 가기 전날 저녁 8시에 알려 줘요.';
  });
  const t = store.get('trip'); if (t) { if (/^\d{4}-\d\d-\d\d$/.test(t.date || '')) $('date').value = t.date; if (LEGS.some(l => l[0] === t.legs)) $('legs').value = t.legs; }
  $('place').value = P.id; calc(); new ResizeObserver(draw).observe($('pic'));
}

// 새 측정 주 소식. 느리거나 받지 못하면 그대로 알린다.
if ($('news')) {
  const box = $('news'), load = async () => {
    box.textContent = '이번 주 소식을 확인하고 있어요.';
    const slow = setTimeout(() => { box.textContent = '평소보다 느려요. 예보는 그대로 쓸 수 있어요.'; }, 3000), ab = new AbortController(), cut = setTimeout(() => ab.abort(), 12000);
    try {
      const r = await fetch(root + 'latest.json', { cache: 'no-cache', signal: ab.signal }); if (!r.ok) throw new Error(r.status);
      const d = await r.json(), seen = store.get('week'); store.set('week', d.week);
      const li = (a, t) => a.length ? `<p><b>${t}</b> ${a.map(x => x.id ? `<a href="${root}place/${esc(x.id)}/">${esc(x.name)}</a>` : esc(x.name)).join(', ')}</p>` : '';
      box.innerHTML = `<p>${seen && seen !== d.week ? '지난번에 보신 뒤로 새 측정이 들어왔어요. ' : ''}${esc(d.week)} 주 AI 답변 기준이에요.</p>` + (li(d.in, '새로 추천된 곳') + li(d.out, '이번 주에 빠진 곳') || '<p>지난주와 추천한 곳이 같아요.</p>');
    } catch { box.innerHTML = '<p>이번 주 소식을 받지 못했어요. 예보는 저장해 둔 자료로 그대로 쓸 수 있어요.</p>'; const b = document.createElement('button'); b.type = 'button'; b.textContent = '다시 불러오기'; b.onclick = load; box.append(b); }
    finally { clearTimeout(slow); clearTimeout(cut); }
  }; load();
}

const fromHash = () => { try { const d = unpack(location.hash.slice(1)); if (!d || typeof d.n !== 'string' || !Array.isArray(d.w)) return null; d.w = d.w.filter(w => Object.hasOwn(WORDS, w)); d.r = (Array.isArray(d.r) ? d.r : []).map(Number).filter(Number.isFinite); return d; } catch { return null; } };
const dateKo = d => /^\d{4}-\d\d-\d\d$/.test(d || '') ? new Date(d + 'T00:00:00').toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' }) : '';
const print = '<svg viewBox="0 0 100 120" aria-hidden="true"><g fill="none" stroke="#c2185b" stroke-width="4" stroke-linecap="round"><path d="M50 12C24 12 14 34 14 60S24 108 50 108 86 86 86 60 76 12 50 12Z"/><path d="M50 24C32 24 25 42 25 61S33 97 50 97 75 80 75 61 68 24 50 24Z"/><path d="M36 84C32 62 36 37 50 37S68 60 63 85"/><path d="M46 86C43 68 44 50 50 50S57 70 54 87"/><path d="M50 62V76"/></g></svg>';
if ($('signbox')) {
  const d = fromHash() || { n: '성산일출봉', w: ['sit', 'far', 'cold'], r: [], a: '', k: '', d: '', demo: true }, box = $('signbox');
  const show = () => { box.innerHTML = `${d.demo ? '<p class="note">받은 서약서가 없어서 예시를 보여 드려요.</p>' : ''}<h1>${esc(d.n)} 여행 서약서</h1><p>${esc(dateKo(d.d))}</p><p class="lead">나는 여행하는 동안 이 말을 하지 않겠습니다.</p><ol>${d.w.map(w => `<li>${esc(WORDS[w].q)}</li>`).join('')}</ol>${d.r.length ? `<p class="lead">대신 ${d.r.map(m => won(m) + 'm 지점').join(', ')}에서 꼭 쉬어 갑니다.</p>` : ''}<p>서약하는 분 ${esc(d.a || '부모님')}<br>받는 사람 ${esc(d.k || '자녀')}</p>`; };
  show();
  const pad = $('pad'), done = () => { d.s = 1; pad.innerHTML = print; pad.disabled = true; pad.setAttribute('aria-label', '지장을 찍었어요'); $('back').hidden = false; $('padnote').textContent = '지장을 찍었어요. 이제 돌려보내세요.'; navigator.vibrate?.(80); };
  let h; const down = () => { if (d.s) return; pad.classList.add('on'); h = setTimeout(done, 700); }, up = () => { pad.classList.remove('on'); clearTimeout(h); };
  if (d.s) { done(); $('padnote').textContent = `${d.a || '부모님'} 지장이 찍힌 서약서예요. 여행 날 벌점판을 여세요.`; $('back').hidden = true; }
  pad.addEventListener('pointerdown', down); ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => pad.addEventListener(t, up)); pad.addEventListener('contextmenu', e => e.preventDefault());
  pad.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); if (!d.s) done(); } });
  $('back').addEventListener('click', () => share('지장 찍은 서약서', `지장 찍었다. ${d.n} 가자.`, link('sign/', d), $('ok')));
  $('today').href = link('day/', d);
}
if ($('board')) {
  const d = fromHash() || { n: '우리 여행', w: Object.keys(WORDS), r: [], a: '', k: '' }, key = 'day:' + (d.p || '') + (d.d || ''), c = store.get(key) || {}, all = [...new Set([...d.w, 'far', 'sit', 'cold', 'only'])];
  $('dt').textContent = `${d.n} 벌점판`;
  const total = () => Object.values(c).reduce((a, b) => a + b, 0), fee = () => Math.max(0, Number($('fee').value) || 0);
  const show = () => { $('board').innerHTML = all.map(w => `<li><button type="button" data-w="${w}"><span>"${esc(WORDS[w].q)}"</span><b>${c[w] || 0}</b></button><button type="button" class="minus" data-m="${w}" aria-label="${esc(WORDS[w].q)} 하나 빼기">빼기</button></li>`).join(''); $('tot').textContent = total() ? `지금까지 ${total()}번, 모인 벌금은 ${won(total() * fee())}원이에요` : '아직 한 번도 안 하셨어요'; };
  $('board').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const w = b.dataset.w, m = b.dataset.m; if (w) { c[w] = (c[w] || 0) + 1; navigator.vibrate?.(40); } else if (c[m]) c[m]--; store.set(key, c); show(); $('board').querySelector(w ? `[data-w=${w}]` : `[data-m=${m}]`).focus(); });
  $('fee').addEventListener('input', show); show();
  $('res').addEventListener('click', () => { const top = Object.entries(c).filter(x => x[1]).sort((a, b) => b[1] - a[1])[0]; copy(`${d.n} 결산\n${total() ? `${d.a || '부모님'} 금지어 ${total()}번, 벌금 ${won(total() * fee())}원\n가장 많이 하신 말 "${WORDS[top[0]].q}" ${top[1]}번\n벌금은 저녁값에 보탭니다.` : `${d.a || '부모님'} 금지어 0번. 서약을 지키셨습니다.`}\n${new URL(root, location.href).href}`, $('ok')); });
}
