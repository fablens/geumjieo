// data/ 의 GenRank 답변과 길 자료로 docs/ 에 정적 페이지를 만든다. 화면 내용은 모두 첫 HTML에 들어간다.
import { readFile, writeFile, mkdir, readdir, cp, rm, access } from 'node:fs/promises';
import { walk, round, scene, plan, reason, tipOf, place as at, esc, won, josa, WORDS, WHO, say, suggest } from '../src/core.mjs';
const SITE = (process.env.SITE_URL || 'https://fablens.github.io/geumjieo/').replace(/\/?$/, '/');
const GR = 'https://www.genrank.com/ko-kr/', CAT = GR + 'c/places-travel-attractions', NAME = '부모님 금지어 예보';
const json = async f => JSON.parse(await readFile(f, 'utf8'));
const P = (await json('data/places.json')).map(round);
const weeks = (await readdir('data/genrank')).filter(w => /^\d{4}-\d\d-\d\d$/.test(w)).sort().reverse().slice(0, 4);
if (!weeks.length) throw new Error('data/genrank 에 받은 주가 없습니다. 먼저 npm run fetch 를 실행하세요.');
const [week] = weeks, first = weeks.at(-1), W = `${first} 주부터 ${week} 주까지`;
const A = [], Q = new Map();
for (const w of weeks) for (const f of await readdir('data/genrank/' + w)) {
  if (f === 'rankings.json') continue;
  const d = await json(`data/genrank/${w}/${f}`); Q.set(d.slug, d.text);
  for (const r of d.responses) if (r.text) A.push({ ...r, week: w, q: d.slug });
}
const rank = await json(`data/genrank/${week}/rankings.json`);
// 오르막이나 계단을 알려 준 답변 찾기. '계단식 골목', '바람의 언덕' 같은 이름은 안내가 아니라서 뺀다.
const CLIMB = /계단(?!식)|오르막|가파르|가파른|경사(?!롭)|무릎/;
const warn = A.flatMap(a => a.text.split('\n').filter(l => CLIMB.test(l)).map(l => ({ ...a, line: l.replace(/[*#_`]|^\s*[-\d.]+\s*/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').trim() })));
const warned = new Set(warn.map(a => a.week + a.q + a.model)).size;
for (const p of P) {
  const has = a => a.entities.some(e => p.entities.includes(e.name)), hit = A.filter(has);
  p.answers = hit.length; p.models = new Set(hit.map(a => a.model)).size;
  p.warn = warn.filter(a => p.entities.some(n => a.line.includes(n.replace(/^부산 |^담양 /, '')))).length;
  p.slug = hit.flatMap(a => a.entities).find(e => p.entities.includes(e.name))?.slug || rank.find(r => p.entities.includes(r.name))?.slug || p.entities[0].replace(/ /g, '-').toLowerCase();
  p.rank = rank.find(r => p.entities.includes(r.name))?.rank;
}
const L = P.filter(p => p.answers).sort((a, b) => b.answers - a.answers || a.name.localeCompare(b.name, 'ko'));
const seen = L.reduce((n, p) => n + p.answers, 0);
const mapped = new Map(P.flatMap(p => p.entities.map(n => [n, p])));
const names = w => { const m = new Map(); for (const a of A.filter(a => a.week === w && a.q !== 'travel-best-general')) for (const e of a.entities) m.set(e.name, (m.get(e.name) || 0) + 1); return m; };
const now = names(week), old = weeks[1] ? names(weeks[1]) : now;
const diff = (a, b) => [...a].filter(([n, c]) => c >= 2 && !b.has(n)).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([n]) => ({ name: n, id: mapped.get(n)?.id }));
const latest = { week, in: diff(now, old), out: diff(old, now) };
const def = { month: 1, who: 'plain', rests: [] }, G = [...new Set(Object.values(WHO).map(w => w.group))];
const src = `<footer class="band src"><p><b>출처: <a href="${CAT}">GenRank.com</a></b> (측정 주 ${W}). 길과 계단, 화장실은 Overture Maps와 © OpenStreetMap 기여자, 높이는 Mapzen Terrain Tiles, 기온은 NOAA GHCN-Daily예요.</p><p>거리와 오르막은 정해 둔 출발점에서 도착점까지 같은 길로 갔다 온다고 보고 계산한 어림값이에요. 지도에 없는 계단이나 화장실이 있을 수 있어요. 예보 기준과 유형은 저희가 정한 규칙이고 실제로 조사한 결과가 아니에요. 여행 날 벌점판에서 채점하면 우리 가족에 맞게 고쳐져요.</p><p>날짜와 이름, 벌점, 녹음한 목소리는 저희에게 오지 않아요. 목소리는 이 기기에만, 나머지는 이 기기와 보내는 주소에만 담겨요.</p></footer>`;
const nav = r => `<nav aria-label="둘러보기"><a href="${r}">금지어 예보</a><a href="${r}with/">유형 찾기</a><a href="${r}word/">금지어 모음</a><a href="${r}day/">벌점판</a></nav>`;
const page = ({ path, title, desc, body, og = 'home', index = true }) => {
  const r = '../'.repeat(path.split('/').length - 1) || './', url = SITE + path;
  return [path, `<!DOCTYPE html>
<html lang="ko" data-root="${r}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${NAME}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}og/${og}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r}icon.svg"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Do+Hyeon&family=Gowun+Dodum&display=swap"><link rel="stylesheet" href="${r}style.css"></head><body>
${body(r)}${src}<script type="module" src="${r}app.js"></script></body></html>`, index];
};
const ent = p => `<a href="${GR}e/${encodeURIComponent(p.slug)}">GenRank.com의 ${esc(p.name)}</a>`;
const others = r => L.map(x => { const n = walk(x, def).length; return `<li><a href="${r}place/${x.id}/">${esc(x.name)}</a><span>${n ? `금지어 ${n}마디` : '조용한 길'}, <a href="${GR}e/${encodeURIComponent(x.slug)}" aria-label="GenRank.com에서 ${esc(x.name)} 보기">AI 추천 ${x.answers}번</a></span></li>`; });
const forecast = (p, home) => r => {
  const ev = walk(p, def), pl = plan(p, def), d = { id: p.id, name: p.name, start: p.start, goal: p.goal, meters: p.meters, up: p.up, steps: p.steps, stairs: p.stairs, toilets: p.toilets, profile: p.profile, station: p.station, temp: p.temp, models: p.models };
  const qs = [...new Set(A.filter(a => a.entities.some(e => p.entities.includes(e.name))).map(a => a.q))];
  return `<header class="band top">${nav(r)}<h1${home ? ' id="head"' : ''}>${home ? '부모님이 어디서 "아직 멀었냐" 하실지 알려 드려요' : `${esc(p.name)}, 부모님 금지어 예보`}</h1><p>AI가 추천한 ${esc(p.name)} 길을 단추를 꾹 눌러 함께 걸어 보세요.</p>
<div class="bubble" aria-live="polite"><span class="say" id="big">"${esc(ev[0] ? WORDS[ev[0].w].q : WHO.plain.praise)}"</span><span id="why">${esc(ev[0] ? at(p, ev[0].u) : '걱정되는 말이 없어요')}</span></div>
<svg id="pic" viewBox="0 0 390 300" role="img" aria-label="${esc(p.start)}에서 ${esc(p.goal)}까지 갔다 오는 ${won(p.meters)}m 길. 누른 자리에 쉬는 곳이 생겨요.">${scene(p, { events: ev })}</svg></header>
<section class="band move"><div class="row"><button type="button" id="go">꾹 눌러 함께 걷기</button><button type="button" id="rest">쉬는 곳 정해 주기</button></div><label for="walk">걸은 만큼 밀어 보기<input type="range" id="walk" min="0" max="100" value="0"></label><p>길을 직접 누르면 그 자리에 쉬는 곳이 생겨요. <span id="time"></span></p><div class="ctl"><label for="place">가는 곳<select id="place">${L.map(x => `<option value="${x.id}"${x === p ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label><label for="date">가는 날<input type="date" id="date" value="2027-02-07"></label><label for="who">같이 가는 사람<select id="who">${G.map(g => `<optgroup label="${g}">${Object.entries(WHO).filter(([, w]) => w.group === g).map(([k, w]) => `<option value="${k}">${w.name}</option>`).join('')}</optgroup>`).join('')}</select></label></div></section>
<main><section class="band"><h2 id="sum">${WHO.plain.name}, 금지어 ${ev.length}마디 예보</h2><p id="habit">${WHO.plain.habit}</p><p id="diff" aria-live="polite"></p><p id="tune" hidden><span></span> <button type="button" class="line">처음 기준으로 되돌리기</button></p><ul class="words" id="list">${pl.map(x => `<li><a class="say" href="${r}word/${x.w}/">"${esc(WORDS[x.w].q)}"</a>${x.n > 1 ? `<b class="n">${x.n}번</b>` : ''}<p>${esc(reason(p, x.w, x.at, 1))}</p><p class="do">${esc(WORDS[x.w].tip)}</p></li>`).join('')}</ul></section>
<section class="band oath"><h2>같은 길도 누구와 가느냐에 따라 달라요</h2><p>눌러서 바꿔 보세요. 2월에 ${esc(p.name)}, 쉬지 않고 다녀올 때예요.</p><ul class="people" id="people">${Object.entries(WHO).map(([k, w]) => { const e = walk(p, { ...def, who: k }); return `<li><button type="button" data-who="${k}"><span>${w.name}<small>"${esc(say(e.find(x => x.u > 0)?.w || 'far', k))}"</small></span><b>${e.length ? e.length + '마디' : '조용함'}</b></button></li>`; }).join('')}</ul></section>
<section class="band quiz"><h2>우리 부모님은 어떤 유형일까요</h2><div id="quiz" aria-live="polite"><p>평소 하시는 대로 세 번만 고르면 돼요.</p></div></section>
<section class="band"><h2>진짜 목소리로 들어 보세요</h2><p>직접 한마디 해 달라고 부탁해서 담아 두면, 걷다가 예보된 자리에서 그 목소리가 나와요. 멀리 계시면 카톡으로 받은 음성을 넣어도 돼요. 소리는 이 기기에만 저장돼요.</p><ul class="voice" id="voice"><li><p>목소리를 담으려면 자바스크립트가 필요해요.</p></li></ul><p class="ok" id="vnote" role="status"></p></section>
<section class="band oath"><h2>떠나기 전에 지장을 받아 두세요</h2><p>예보된 말과 쉬는 곳이 서약서에 들어가요. 받은 사람은 링크를 열고 지장만 꾹 찍으면 돼요.</p><div class="ctl"><label for="by">서약하는 분<input type="text" id="by" value="엄마, 아빠" maxlength="20"></label><label for="kid">받는 사람<input type="text" id="kid" value="큰애" maxlength="20"></label></div><div class="row"><button type="button" id="send">서약서 보내기</button><button type="button" class="line" id="ics">전날 알림 달력에 담기</button></div><p class="ok" id="ok" role="status"></p></section>
<section class="band ai"><h2>${home ? fact : p.warn ? `AI가 ${esc(p.name)}의 오르막을 말한 줄은 ${p.warn}개예요` : `AI는 ${josa(esc(p.name), '을', '를')} ${p.answers}번 추천하고 오르막은 말하지 않았어요`}</h2><p>${home ? factBody : `여행지를 묻는 질문 ${Q.size}개의 AI 답변 ${A.length}개 중 ${p.answers}개가 이곳을 추천했어요. 가는 길의 오르막은 ${p.oneUp}m${p.steps >= 60 ? `, 계단은 ${won(p.steps / 2)}m` : ''}예요.`} 측정 주는 ${W}예요.</p><p>${ent(p)}${home ? '' : ` / ${qs.map(q => `<a href="${r}q/${q}/">${esc(Q.get(q))}</a>`).join(' / ')}`}</p></section>
<section class="band"><h2>AI가 추천한 다른 길도 걸어 보세요</h2><p>추천 횟수를 누르면 GenRank.com의 그 장소 원문으로 가요. 측정 주는 ${W}예요.</p><ul class="places">${others(r).slice(0, 6).join('')}</ul><details><summary>나머지 ${L.length - 6}곳 보기</summary><ul class="places">${others(r).slice(6).join('')}</ul></details></section>
<section class="band oath"><h2>이번 주에 바뀐 추천</h2><div id="news"><p>${week} 주 AI 답변 기준이에요.</p></div><p><a href="${CAT}">GenRank.com 관광 명소 순위</a> / ${[...Q].map(([s, t]) => `<a href="${r}q/${s}/">${esc(t)}</a>`).join(' / ')}</p></section></main>
<script type="application/json" id="data">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`;
};
const steep = L.filter(p => p.steps >= 60 || p.oneUp >= 25), sn = steep.reduce((n, p) => n + p.answers, 0), sw = steep.reduce((n, p) => n + p.warn, 0);
const fact = `AI는 오르막이 있는 길을 ${sn}번 추천하면서 ${sw ? `${sw}번만` : '한 번도'} 오르막을 ${sw ? '알려 줬어요' : '알려 주지 않았어요'}`;
const factBody = `가는 길에 계단이 30m 이상이거나 오르막이 25m 이상인 ${steep.length}곳을 추천한 횟수예요. 질문 ${Q.size}개의 AI 답변 ${A.length}개를 모두 읽어 셌고, 같은 답변이 두 곳을 추천하면 두 번으로 셌어요.`;
const HOME = L.find(p => p.id === 'seongsan') || L[0], pages = [];
pages.push(page({ path: '', title: `${NAME} | 어디서 "아직 멀었냐" 하실까`, desc: 'AI가 추천한 여행지의 길을 부모님과 미리 걸어 보고, 금지어가 나올 자리에 쉬는 곳을 정하세요. 괜찮다형, 직진형, 무릎 조심형 부모님과 아이, 연인까지 같이 가는 사람에 따라 예보가 달라져요.', body: forecast(HOME, true) }));
for (const p of L) { const n = walk(p, def).length; pages.push(page({ path: `place/${p.id}/`, og: p.id, title: `${p.name} 부모님과 가면 금지어 ${n}마디 | ${NAME}`, desc: `${p.start}에서 ${p.goal}까지 갔다 오면 ${won(p.meters)}m, 오르막 ${p.up}m. 부모님이 어디서 무슨 말을 하실지, 어디서 쉬면 되는지 미리 걸어 보세요.`, body: forecast(p, false) })); }
const rows = (w, r, d = { ...def, who: WORDS[w].only && w !== 'only' ? WORDS[w].only : 'plain' }) => L.map(p => ({ p, us: walk(p, d).filter(e => e.w === w).map(e => e.u) })).filter(x => x.us.length).sort((a, b) => b.us.length - a.us.length || b.p.up - a.p.up).map(({ p, us }) => `<li><a class="say" href="${r}place/${p.id}/">${esc(p.name)}</a>${us.length > 1 ? `<b class="n">${us.length}번</b>` : ''}<p>${esc(reason(p, w, us, 1, d.who))}</p><p>${ent(p)}</p></li>`).join('');
for (const w in WORDS) pages.push(page({ path: `word/${w}/`, og: 'w-' + w, title: `"${WORDS[w].q}" 나오는 여행지 | ${NAME}`, desc: `${WORDS[w].why} 이 말이 예보된 여행지와 막는 법을 모았어요.`, body: r => `<header class="band top" style="padding-bottom:40px">${nav(r)}<h1>"${WORDS[w].q}"</h1><p>${WORDS[w].why}</p></header><main class="band"><h2>이 말이 예보된 곳</h2><p>2월에 ${WHO[WORDS[w].only || 'plain'].name}과 갔을 때예요. ${WORDS[w].tip}</p><ul class="words">${rows(w, r) || `<li><p>${w === 'again' ? '쉬는 곳을 두 군데 이상 정했을 때만 나와요. 여행지에서 직접 정해 보세요.' : '2월에는 이 말이 예보된 곳이 없어요. 여행지에서 날짜를 바꾸면 달라질 수 있어요.'}</p></li>`}</ul></main><section class="band oath"><h2>같은 자리에서 다른 사람은</h2><ul class="words">${Object.entries(WHO).filter(([, c]) => c.q[w]).map(([k, c]) => `<li><a class="say" href="${r}with/${k}/">"${esc(c.q[w])}"</a><p>${c.name}</p></li>`).join('') || '<li><p>이 말은 한 유형에서만 나와요.</p></li>'}</ul></section>` }));
pages.push(page({ path: 'word/', title: `부모님 여행 금지어 모음 | ${NAME}`, desc: '부모님 여행 십계명으로 도는 말과 저희가 보탠 말이 어떤 길에서 나오는지 모았어요.', body: r => `<header class="band top" style="padding-bottom:40px">${nav(r)}<h1>부모님 여행 금지어 모음</h1><p>여행 십계명으로 도는 말에 저희가 몇 마디 보탰어요.</p></header><main class="band"><ul class="words">${Object.entries(WORDS).map(([k, w]) => `<li><a class="say" href="${r}word/${k}/">"${w.q}"</a><p>${w.why}</p><p>${w.meme ? '십계명으로 도는 말' : '저희가 보탠 말'}</p></li>`).join('')}</ul></main>` }));
const kinds = r => `<ul class="words">${Object.entries(WHO).map(([k, c]) => `<li><a class="say" href="${r}with/${k}/">${c.name}</a><p>${c.line}</p><p>입버릇은 "${esc(say('far', k))}"</p></li>`).join('')}</ul>`;
pages.push(page({ path: 'with/', og: 'type', title: `우리 부모님 여행 유형 찾기 | ${NAME}`, desc: '질문 세 개로 솔직형, 괜찮다형, 직진형, 무릎 조심형 가운데 우리 부모님이 어느 쪽인지 찾아보세요.', body: r => `<header class="band top" style="padding-bottom:36px">${nav(r)}<h1>우리 부모님은 여행 가면 어떤 유형일까요</h1></header><main><section class="band quiz"><div id="quiz" aria-live="polite"><p>평소 하시는 대로 세 번만 고르면 돼요.</p></div></section><section class="band"><h2>같이 가는 사람 일곱</h2>${kinds(r)}</section></main>` }));
for (const [k, c] of Object.entries(WHO)) {
  const d = { ...def, month: 3, who: k }, l = L.map(p => ({ p, n: walk(p, d).length })).sort((a, b) => a.n - b.n), row = r => ({ p, n }) => `<li><a class="say" href="${r}place/${p.id}/?with=${k}">${esc(p.name)}</a><b class="n">${n ? n + '마디' : '조용함'}</b><p>갔다 오면 ${won(p.meters)}m, 오르막 ${p.up}m예요.</p></li>`;
  pages.push(page({ path: `with/${k}/`, og: 'c-' + k, title: `${josa(c.name, '과', '와')} 가는 여행, 조심할 말 | ${NAME}`, desc: `${c.line} ${c.habit}`, body: r => `<header class="band top" style="padding-bottom:40px">${nav(r)}<h1>${josa(c.name, '과', '와')} 가는 여행</h1><p>${c.line}</p></header><main><section class="band"><h2>${c.wheels ? '내가 하면 안 되는 말' : '이런 말이 나와요'}</h2><p>${c.habit}</p><ul class="words">${Object.keys(WORDS).filter(w => (c.wheels ? c.q[w] : !WORDS[w].only || WORDS[w].only === k || c.q[w])).map(w => `<li><span class="say">"${esc(say(w, k))}"</span>${c.real[w] ? `<p>속뜻은 "${esc(c.real[w])}"예요.</p>` : ''}<p class="do">${esc(tipOf(w, k))}</p></li>`).join('')}</ul><p style="margin-top:18px"><a class="btn" href="${r}?with=${k}">이 사람과 걸어 보기</a></p></section>
<section class="band oath"><h2>4월에 말이 가장 적은 곳</h2>${c.wheels ? '<p>들어갈 수 있는지를 판정한 순서가 아니에요. 지도에 표시된 계단과 가파른 길만 셌고, 빠진 계단과 턱이 있을 수 있어요. 시설 정보는 <a href="https://access.visitkorea.or.kr/">한국관광공사 열린관광</a>에서 확인하세요.</p>' : ''}<ul class="words">${l.slice(0, 5).map(row(r)).join('')}</ul></section><section class="band"><h2>말이 가장 많은 곳</h2><ul class="words">${l.slice(-3).reverse().map(row(r)).join('')}</ul></section></main>` }));
}
for (const [s, t] of Q) {
  const c = L.map(p => ({ p, n: A.filter(a => a.q === s && a.entities.some(e => p.entities.includes(e.name))).length })).filter(x => x.n).sort((a, b) => b.n - a.n), n = A.filter(a => a.q === s).length;
  pages.push(page({ path: `q/${s}/`, og: 'home', title: `"${t}" AI가 추천한 길 | ${NAME}`, desc: `AI 답변 ${n}개가 추천한 곳 가운데 길을 재 둔 ${c.length}곳의 금지어 예보예요.`, body: r => `<header class="band top" style="padding-bottom:40px">${nav(r)}<h1>"${esc(t)}"</h1><p>이 질문에 AI 6곳이 내놓은 답변 ${n}개를 읽었어요. 측정 주는 ${W}예요.</p></header><main class="band"><h2>길을 재 둔 ${c.length}곳</h2><p><a href="${GR}q/${s}">GenRank.com에서 이 질문 보기</a></p><ul class="words">${c.map(({ p, n }) => { const e = walk(p, def); return `<li><a class="say" href="${r}place/${p.id}/">${esc(p.name)}</a><b class="n">추천 ${n}번</b><p>${e.length ? `금지어 ${e.length}마디가 예보돼요. 첫마디는 "${esc(WORDS[e[0].w].q)}"예요.` : '조용할 것 같은 길이에요.'}</p><p>${ent(p)}</p></li>`; }).join('')}</ul></main>` }));
}
pages.push(page({ path: 'sign/', og: 'sign', title: `여행 서약서에 지장 찍기 | ${NAME}`, desc: '같이 가는 사람이 보낸 여행 서약서예요. 읽고 지장을 꾹 찍어 돌려보내세요.', body: r => `<main class="band oath"><div class="sheet"><div id="signbox"><h1>여행 서약서</h1><p>나는 여행하는 동안 금지어를 하지 않겠습니다.</p></div><button type="button" id="pad">여기를 꾹 눌러 지장 찍기</button><p id="padnote" role="status">1초쯤 누르고 계세요.</p><div class="row" style="margin-top:14px"><button type="button" id="back" hidden>지장 찍어 돌려보내기</button><a class="btn line" id="today" href="${r}day/">여행 날 벌점판 열기</a></div><p class="ok" id="ok" role="status"></p></div></main>` }));
pages.push(page({ path: 'day/', og: 'day', title: `여행 날 벌점판 | ${NAME}`, desc: '여행 중에 금지어가 나올 때마다 눌러 세고, 저녁에 예보가 얼마나 맞았는지 채점하세요.', body: r => `<header class="band top" style="padding-bottom:36px">${nav(r)}<h1 id="dt">우리 여행 벌점판</h1><p>지금 있는 구간을 고르고, 금지어가 나오면 그 말을 누르세요. 껐다 켜도 이 기기에 남아 있어요.</p></header><main class="band"><div class="seg" id="leg" role="group" aria-label="지금 있는 구간"></div><h2 id="tot" aria-live="polite">아직 한 번도 안 나왔어요</h2><ul class="board" id="board">${Object.values(WORDS).slice(0, 4).map(w => `<li><button type="button"><span>"${w.q}"</span><b>0</b></button></li>`).join('')}</ul><div class="row" style="margin-top:18px"><label for="fee">한 번에 벌금 (원)<input type="number" id="fee" value="1000" min="0" step="500" inputmode="numeric" style="border-color:var(--line)"></label><button type="button" id="res">저녁 결산 복사하기</button></div><p class="ok" id="ok" role="status"></p><section class="mark" id="mark" aria-live="polite"><h2 id="hit">여행이 끝나면 채점하세요</h2><p id="miss"></p><button type="button" id="grade">여행 끝, 예보 채점하기</button></section></main>` }));
await rm('docs', { recursive: true, force: true }); await mkdir('docs/og', { recursive: true });
for (const [p, h] of pages) { await mkdir('docs/' + p, { recursive: true }); await writeFile(`docs/${p}index.html`, h); }
for (const f of ['app.js', 'core.mjs', 'style.css', 'icon.svg']) await cp('src/' + f, 'docs/' + f);
await cp('og', 'docs/og', { recursive: true }).catch(() => {});
await writeFile('docs/latest.json', JSON.stringify(latest)); await writeFile('docs/.nojekyll', '');
await writeFile('docs/404.html', `<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>없는 길이에요</title><link rel="stylesheet" href="${SITE}style.css"><main class="band"><h1>없는 길이에요</h1><p>주소가 바뀌었거나 AI 추천에서 빠진 곳이에요. <a href="${SITE}">금지어 예보로 가기</a></p></main></html>`);
await writeFile('docs/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
await writeFile('docs/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(([p]) => `<url><loc>${SITE}${p}</loc></url>`).join('')}</urlset>`);
// 공유 그림 재료. scripts/og.mjs 가 PNG로 바꾼다.
await writeFile('data/og.json', JSON.stringify([...L.map(p => ({ id: p.id, big: WORDS[walk(p, def)[0]?.w]?.q || WHO.plain.praise, sub: `${p.name}, 금지어 ${walk(p, def).length}마디 예보`, p })), { id: 'home', big: '아직 멀었냐', sub: NAME, p: HOME }, ...Object.entries(WORDS).map(([k, w]) => ({ id: 'w-' + k, big: w.q, sub: '이 말이 나오는 여행지', p: HOME })), { id: 'sign', big: '지장 찍고 가자', sub: '여행 서약서', p: HOME }, { id: 'day', big: '방금 하셨죠?', sub: '여행 날 벌점판', p: HOME }, { id: 'type', big: '하나도 안 힘들다', sub: '우리 부모님은 어떤 유형일까', p: HOME, w: 'fine' }, ...Object.entries(WHO).map(([k, c]) => ({ id: 'c-' + k, big: say('far', k), sub: josa(c.name, '과', '와') + ' 가는 여행', p: HOME, w: k }))]));
if (process.argv.includes('--preview')) {
  const core = (await readFile('src/core.mjs', 'utf8')).replace(/^export /gm, ''), app = (await readFile('src/app.js', 'utf8')).replace(/^import .*$/m, '');
  const all = L.map(p => ({ id: p.id, name: p.name, start: p.start, goal: p.goal, meters: p.meters, up: p.up, steps: p.steps, stairs: p.stairs, toilets: p.toilets, profile: p.profile, station: p.station, temp: p.temp, models: p.models }));
  let h = pages[0][1].replace(/<section class="band"><h2>AI가 추천한 다른 길도[\s\S]*?<\/main>/, '</main>').replace(/<nav[\s\S]*?<\/nav>/, '').replace(/<a class="say"([^>]*)>/g, '<a class="say">').replace(/<link rel="(icon|canonical)"[^>]*>|<meta (property|name)="(og|twitter):[^>]*>/g, '').replace('<link rel="stylesheet" href="./style.css">', () => `<style>${''}</style>`);
  h = h.replace(/id="(send|ics)"/g, 'id="$1" disabled style="opacity:.5"').replace('<p class="ok" id="ok" role="status"></p>', '<p class="ok" id="ok" role="status">미리보기라서 서약서와 달력 단추는 공개 주소에 올린 뒤부터 눌러져요.</p>');
  h = h.replace('<style></style>', '<style>' + await readFile('src/style.css', 'utf8') + '</style>').replace(/<script type="module".*?<\/script>/, () => `<script type="application/json" id="all">${JSON.stringify(all)}</script><script type="module">${core}\n${app}</script>`);
  h = h.replace(/<title>.*?<\/title>/, '<title>부모님 금지어 예보</title><meta name="claude:search" content="부모님과 갈 여행지의 길을 화면에서 미리 걸어 보며 어디서 무슨 말을 하실지 보는 한국어 페이지. 쉬는 곳을 정해 예보를 줄인다. 진달래색 화면에 두 사람이 오르막을 걷는 그림이 있다.">');
  await mkdir('preview', { recursive: true }); await writeFile('preview/index.html', h);
}
console.log({ pages: pages.length, weeks, answers: A.length, warned, fact, latest });
if (process.argv.includes('-v')) { warn.forEach(a => console.log(a.week, a.model, a.line.slice(0, 160))); L.forEach(p => { const e = walk(p, def), s = suggest(p, def); console.log(p.id, p.answers, p.models, p.warn, p.slug, e.map(x => x.w + '@' + x.u.toFixed(2)).join(' '), '=>', s.map(x => x.toFixed(2)).join(','), walk(p, { ...def, rests: s }).length); }); console.log('AI 추천 없음', P.filter(p => !p.answers).map(p => p.id)); }
