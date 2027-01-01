// 화면과 빌드가 함께 쓰는 예보 규칙과 그림. 여기만 고치면 양쪽이 같이 바뀐다.
export const won = n => Number(n).toLocaleString('ko-KR');
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); const k = c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : 0; return w + (k && !(a === '으로' && k === 8) ? a : b); };
// 같이 가는 사람. legs: 걸음 부담 배수, hold: 참는 정도, q: 같은 자리에서 그 사람이 하는 말, real: 그 말의 속뜻.
// 걸음과 참는 정도는 저희가 정한 값이고, 여행 날 벌점판을 채점하면 tune으로 고쳐진다.
export const WHO = {
  plain: { name: '솔직형 부모님', group: '부모님', legs: 1, hold: 1, line: '힘들면 힘들다고 바로 말씀하세요.', habit: '말이 나온 그 자리가 정말 힘든 자리예요. 예보한 자리보다 조금 앞에서만 쉬어도 조용해져요.', q: {}, real: {}, praise: '뭘 이런 데를 다 데려오고 그러냐', by: '엄마, 아빠', to: '큰애' },
  fine: { name: '괜찮다형 부모님', group: '부모님', legs: 1, hold: 1.3, line: '힘들어도 괜찮다고 하세요.', habit: '참다가 말씀하셔서 첫마디가 늦게 나와요. 말이 나왔을 때는 이미 지치신 뒤니까 예보한 자리보다 일찍 쉬세요.', q: { far: '난 괜찮다, 신경 쓰지 마라', sit: '난 됐다, 너희나 얼른 보고 와라', cold: '이 정도는 하나도 안 춥다', hot: '더운 게 뭐 어떠냐, 괜찮다', wc: '화장실은 참을 만하다', only: '너희가 좋으면 됐다', cost: '난 배 안 고프다, 너희나 먹어라', water: '여기는 물맛이 좋네', taste: '맛있다, 너희 많이 먹어라', salty: '간이 딱 좋네', wait: '난 안 먹어도 된다', hungry: '아무 데나 괜찮다', seat: '난 바닥이 편하다' }, real: { far: '아까부터 앉고 싶었다', sit: '계단은 못 올라가겠다', cold: '춥다', hot: '덥다', wc: '지금 가고 싶다', only: '난 별로다', cost: '비싸서 못 시키겠다', water: '음식은 별로다', taste: '한 숟갈 먹고 내려놨다', salty: '짜다', wait: '배고프다', hungry: '배고프다, 빨리 정해라', seat: '일어날 때 무릎이 아프다' }, praise: '난 너희 좋은 거 봤으니 됐다', by: '엄마, 아빠', to: '큰애' },
  fast: { name: '직진형 부모님', group: '부모님', legs: .7, hold: 1, line: '앞장서서 걷고 쉬는 걸 싫어하세요.', habit: '걷는 건 문제없지만 두 번째로 쉬자고 하면 한 소리 하세요. 쉬는 곳은 한 군데만 정하세요.', q: { far: '왜 이렇게 굼뜨냐', sit: '난 먼저 올라가 있을게, 천천히 와라', cold: '추우니까 빨리 걸어라', hot: '더우니까 후딱 보고 가자', wc: '화장실은 집에서 갔다 왔어야지', only: '다 봤다, 가자', cost: '제일 싼 걸로 통일해라', wait: '옆집은 비었네, 거기로 가자' }, real: { far: '따라오는 사람이 지친 자리', sit: '여기서 일행이 갈라지는 자리' }, praise: '벌써 다 봤냐, 다음은 어디냐', by: '아빠', to: '큰애' },
  knee: { name: '무릎 조심형 부모님', group: '부모님', legs: 1.5, hold: 1, line: '계단과 내리막을 먼저 걱정하세요.', habit: '올라갈 때보다 내려올 때가 문제예요. 내려오는 계단 앞에서는 손을 먼저 내미세요.', q: { far: '무릎이 아까부터 시큰거린다', sit: '계단이 또 있냐', seat: '의자 있는 집은 없냐' }, real: {}, praise: '무릎은 아파도 오길 잘했다', by: '엄마, 아빠', to: '큰애' },
  kid: { name: '다섯 살 아이', group: '다른 일행', legs: 1.6, hold: 1, line: '지치면 그 자리에 주저앉아요.', habit: '한 번 안으면 끝까지 안고 가야 해요. "안아 줘"가 예보된 자리 앞에서 간식을 꺼내세요.', q: { far: '얼마나 더 가야 돼?', sit: '안아 줘', cold: '손 시려', hot: '아이스크림 사 줘', wc: '나 쉬 마려워', only: '여기 재미없어', down: '무서워, 안아 줘', taste: '나 이거 안 먹어', salty: '매워, 물 줘', wait: '배고파, 언제 들어가?', hungry: '나 지금 당장 배고파' }, skip: ['cost', 'water', 'seat'], real: {}, praise: '내일 또 오면 안 돼?', by: '우리 집 막내', to: '엄마, 아빠' },
  love: { name: '여자친구·남자친구', group: '다른 일행', legs: .9, hold: 1, line: '표정은 웃고 있지만 발은 아파요.', habit: '"거의 다 왔어"는 한 번만 쓸 수 있어요. 남은 거리를 정확히 말하고, 앉을 곳을 먼저 찾아 두세요.', q: { far: '거의 다 왔다며?', sit: '나 오늘 새 신발인데', cold: '우리 카페부터 가면 안 돼?', hot: '나 지금 땀난 거 보여?', wc: '화장실은 알아보고 온 거지?', only: '여기 누가 추천한 거야?', cost: '이 돈이면 호텔 뷔페를 갔지', water: '분위기 값이 더 비싸네', wait: '예약 안 했어?', hungry: '나 배고프면 예민해지는 거 알지?' }, purse: 2.5, skip: ['taste', 'salty', 'seat'], real: { far: '벌써 두 번 속았다', sit: '계단 있다고 왜 말 안 했어' }, praise: '여기 다음에 또 오자', by: '내 애인', to: '나' },
  wheel: { name: '휠체어 타는 일행', group: '다른 일행', wheels: true, legs: 1, hold: 1, line: '여기서는 같이 가는 내가 금지어를 조심해요.', habit: '이 일행의 금지어는 옆에서 미는 사람이 하는 말이에요. 도와주겠다는 말보다 먼저 계단 없는 길을 알아 두세요.', q: { far: '금방이야, 내가 밀어 줄게', sit: '몇 칸 안 되니까 들어 줄게', cold: '조금만 참아', hot: '조금만 참아', wc: '화장실은 가서 찾아보자', wait: '밖에서 잠깐만 기다려', seat: '바닥 자리뿐이래, 내가 안아 줄게' }, skip: ['cost', 'water', 'taste', 'salty', 'hungry'], real: {}, praise: '오늘 길 좋았다', by: '나', to: '같이 가는 사람' },
};
export const isWho = k => Object.hasOwn(WHO, k);
export const say = (w, who = 'plain') => WHO[who]?.q[w] || WORDS[w].q;
// 질문 세 개의 답은 차례로 plain, fine, fast, knee 가운데 하나를 가리킨다.
export const QUIZ = [
  ['한참 걷다가 "힘드세요?" 하고 물으면', [['fine', '하나도 안 힘들다고 하신다'], ['fast', '대답이 없다. 벌써 저 앞에 계신다'], ['plain', '그걸 이제 묻냐고 하신다'], ['knee', '앞에 계단이 있냐고 되물으신다']]],
  ['식당에서 뭐 드실지 물으면', [['fast', '벌써 주문하고 수저까지 놓으셨다'], ['plain', '비싸다고 한마디 하고 고르신다'], ['knee', '의자에 앉는 집으로 가자고 하신다'], ['fine', '아무거나 괜찮다고 하신다']]],
  ['다 같이 사진 찍자고 하면', [['plain', '이런 걸 뭐 하러 찍냐고 하신다'], ['knee', '앉아서 찍자고 하신다'], ['fine', '너희나 찍으라고 하신다'], ['fast', '빨리 찍고 가자고 하신다']]],
];
export const typeOf = a => { const n = {}; a.forEach(k => n[k] = (n[k] || 0) + 1); return a.reduce((b, k) => n[k] > n[b] ? k : b, a[0]); };
export const WORDS = {
  far: { q: '아직 멀었냐', meme: true, why: '걷는 거리와 오르막이 쌓이면 나오는 말이에요. 쉬지 않고 걸은 부담이 평지 700m를 넘는 자리마다 한 번씩 예보해요.', tip: '이 말이 나올 자리 조금 앞에 쉴 곳을 정해 두세요.' },
  sit: { q: '난 여기 앉아 있을게, 너희끼리 갔다 와', meme: false, why: '계단 앞이나, 쉬지 않고 25m 높이를 올라간 자리에서 나오는 말이에요.', tip: '계단이나 오르막 앞에서 먼저 앉았다 가자고 하세요.' },
  cold: { q: '추운데 집에 있을걸', meme: false, why: '그 달 평균 기온이 5℃ 아래면 출발하자마자 나오는 말이에요.', tip: '핫팩을 같이 가는 사람 주머니에 먼저 넣어 주세요.' },
  hot: { q: '더워 죽겠다', meme: false, why: '그 달 평균 기온이 25℃를 넘으면 출발하자마자 나오는 말이에요.', tip: '낮 12시부터 3시까지는 실내로 잡으세요.' },
  wc: { q: '화장실 어디냐', meme: false, why: '걷는 길 80m 안에 지도에 표시된 화장실이 없으면 나오는 말이에요.', tip: '출발하는 곳에서 미리 들렀다 가세요.' },
  down: { q: '내려가는 게 더 무섭다', meme: false, only: 'knee', why: '무릎이 안 좋은 부모님이 30m 넘는 내리막 계단 앞에 섰을 때 나오는 말이에요.', tip: '한 칸 아래에 먼저 서서 손을 내미세요.' },
  again: { q: '뭘 또 쉬냐', meme: false, only: 'fast', why: '직진형 부모님에게 쉬자는 말을 두 번 하면 나오는 말이에요.', tip: '쉬는 곳은 한 군데만 정하고, 두 번째는 사진 찍자고 하세요.' },
  cost: { q: '이 돈이면 집에서 먹지', meme: true, meal: true, why: '1인 가격이 15,000원을 넘으면 나오는 말이에요.', tip: '부모님이 값을 보시기 전에 먼저 계산해 두세요.' },
  water: { q: '물이 제일 맛있다', meme: true, meal: true, why: '1인 가격이 30,000원을 넘으면 맛까지 따지면서 나오는 말이에요.', tip: '드시고 싶은 걸 먼저 여쭙고, 비싼 메뉴는 하나만 시켜 나눠 드세요.' },
  taste: { q: '이거 무슨 맛으로 먹냐', meme: true, meal: true, why: '파스타나 외국 음식을 골랐을 때 나오는 말이에요.', tip: '밥이나 국물이 있는 메뉴가 하나라도 있는지 보세요.' },
  salty: { q: '음식이 짜다', meme: true, meal: true, why: '찌개, 해장국, 탕처럼 국물이 있는 음식을 골랐을 때 나오는 말이에요.', tip: '주문할 때 덜 짜게 해 달라고 부탁하세요.' },
  wait: { q: '밥 한 끼 먹자고 줄을 서냐', meme: false, meal: true, why: '20분 넘게 기다리면 나오는 말이에요.', tip: '예약이 되는지 전화해 보고, 안 되면 11시 반 전에 가세요.' },
  hungry: { q: '아무 데나 들어가자니까', meme: false, meal: true, why: '이미 많이 걸은 뒤에 10분 넘게 기다리면 나오는 말이에요.', tip: '많이 걷는 날에는 식당을 먼저 정해 두세요.' },
  seat: { q: '앉았다 일어나질 못하겠다', meme: false, meal: true, why: '바닥에 앉는 자리일 때 나오는 말이에요.', tip: '예약할 때 의자 자리로 부탁하세요.' },
  only: { q: '겨우 이거 보러 왔냐', meme: true, why: 'AI 6곳 가운데 2곳 이하만 추천한 곳에 도착했을 때 나오는 말이에요.', tip: '가기 전날 사진 한 장과 얽힌 이야기를 보내 두세요.' },
};
const N = 300;
export const heightAt = (p, u) => { const a = p.profile, t = Math.min(1, Math.max(0, u)) * (a.length - 1), i = Math.min(a.length - 2, Math.floor(t)); return a[i] + (a[i + 1] - a[i]) * (t - i); };
const climb = a => { let up = 0, ref = a[0]; for (const v of a.slice(1)) { if (v - ref > 2) { up += v - ref; ref = v; } else if (ref - v > 2) ref = v; } return Math.round(up); };
// 편도 자료를 왕복으로 편다. 0은 출발, 0.5는 도착, 1은 돌아온 자리.
export const round = p => { const back = [...p.profile].reverse(); return { ...p, oneway: p.meters, oneUp: p.up, meters: p.meters * 2, up: p.up + climb(back), steps: p.steps * 2, profile: [...p.profile, ...back.slice(1)], stairs: [...p.stairs.map(s => s.map(v => v / 2)), ...p.stairs.map(([a, b]) => [1 - b / 2, 1 - a / 2]).reverse()] }; };
// rests: 쉬는 자리(0~1). 쉬면 쌓인 부담의 70%와 오른 높이를 지운다. 도착지에서는 구경하며 한 번 쉰다고 본다.
export function walk(p, { month, who = 'plain', rests = [], tune = 1 }) {
  const c = WHO[who], f = c.legs * tune, h = c.hold, t = p.temp[month], out = [], dm = p.meters / N;
  if (t < 5) out.push({ u: 0, w: 'cold' }); else if (t > 25) out.push({ u: 0, w: 'hot' });
  if (!p.toilets) out.push({ u: .25, w: 'wc' });
  if (c.wheels) return wheels(p, out);
  const R = [...rests.map(u => ({ u })), { u: .5, goal: true }].sort((a, b) => a.u - b.u);
  let load = 0, up = 0, sat = false, ri = 0, sits = 0;
  for (let i = 0; i < N; i++) {
    const u = i / N;
    while (ri < R.length && R[ri].u <= u) { load *= .3; up = 0; sat = false; if (!R[ri].goal && who === 'fast' && ++sits > 1) out.push({ u, w: 'again' }); ri++; }
    const run = p.stairs.find(s => s[0] >= u && s[0] < u + 1 / N && (s[1] - s[0]) * p.meters >= 30), falls = run && heightAt(p, run[1]) < heightAt(p, run[0]) - 2;
    if (falls && (who === 'knee' || who === 'kid')) out.push({ u, w: 'down' });
    if (run && !falls && !sat && (load + (run[1] - run[0]) * p.meters * f) >= 420 * h) { out.push({ u, w: 'sit' }); sat = true; }
    const du = Math.max(0, heightAt(p, u + 1 / N) - heightAt(p, u));
    load += (dm + 8 * du) * f; up += du * f;
    if (up >= 25 * h && !sat) { out.push({ u, w: 'sit' }); sat = true; }
    if (load >= 700 * h) { out.push({ u, w: 'far' }); load = 0; }
  }
  if (p.models <= 2) out.push({ u: .5, w: 'only' });
  return out.sort((a, b) => a.u - b.u);
}
// 휠체어: 지도에 표시된 계단마다, 그리고 1/12보다 가파른 오르막이 50m 넘게 이어지는 자리마다.
function wheels(p, out) {
  let last = -1;
  for (const [a, b] of p.stairs) { if ((b - a) * p.meters >= 3 && a - last > .02) out.push({ u: a, w: 'sit' }); last = b; }
  const a = p.profile, n = a.length - 1, d = p.meters / n; let from = -1;
  for (let i = 0; i <= n; i++) {
    if (i < n && (a[i + 1] - a[i]) / d > 1 / 12) { if (from < 0) from = i; continue; }
    if (from >= 0 && (i - from) * d >= 50 && !p.stairs.some(s => s[0] < i / n && s[1] > from / n)) out.push({ u: from / n, w: 'far' });
    from = -1;
  }
  return out.sort((x, y) => x.u - y.u);
}
// 걷다가 나오는 말이 가장 적어지는 쉴 곳. 같은 결과면 덜 쉬는 쪽을 고른다.
const TIRED = ['far', 'sit', 'again'];
export function suggest(p, o, max = 3) {
  if (WHO[o.who || 'plain'].wheels) return [];
  const cost = r => walk(p, { ...o, rests: r }).filter(e => TIRED.includes(e.w)).length;
  let best = { r: [], n: cost([]) };
  const go = (r, from, k) => { if (!k) { const n = cost(r); if (n < best.n) best = { r, n }; return; } for (let i = from; i < 24; i++) if (i !== 12) go([...r, i / 24], i + 2, k - 1); };
  for (let k = 1; k <= max && best.n; k++) go([], 2, k);
  return best.r;
}
// 같은 사람, 같은 달에 말이 더 적게 나오는 곳. 가까운 지역을 먼저 권하고, 없으면 전국에서 고른다.
export function quieter(p, all, o, max = 3) {
  const n = x => walk(x, { ...o, rests: [] }).length, now = n(p);
  const l = all.filter(x => x.id !== p.id).map(x => ({ p: x, n: n(x) })).filter(x => x.n < now).sort((a, b) => a.n - b.n || b.p.answers - a.p.answers), near = l.filter(x => x.p.region === p.region);
  return { now, near: near.length > 0, list: (near.length ? near : l).slice(0, max) };
}
// 식사 예보. price는 1인 가격, kind는 음식, wait는 기다리는 분, floor는 바닥 자리, tired는 앞서 걸은 길에서 나온 말의 수.
// 미리 해 둘 수 있는 일: paid 먼저 계산하기, booked 예약하기, chair 의자 자리 부탁하기.
export const KINDS = [['rice', '밥, 한정식'], ['soup', '국밥, 찌개, 탕'], ['meat', '고기구이'], ['sea', '회, 해물'], ['noodle', '국수, 냉면'], ['west', '파스타, 외국 음식']];
export const HELPS = [['paid', '먼저 계산해 두기'], ['booked', '예약해 두기'], ['chair', '의자 자리 부탁하기']];
export const PRICE = 15000;
// 같은 돈이면 집에서 무엇을 몇 번 먹나. 장바구니 값(data/prices.json)으로 한 사람 몫을 셈하고, 낼 수 있는 것 중 가장 좋은 상을 고른다.
export function atHome(price, n, v) {
  const rice = ['쌀', 100, 'g', v.rice / 200], egg = v.eggs / 30, all = [['한우 등심', ['한우 등심', 200, 'g', v.beef * 2]], ['삼겹살', ['삼겹살', 200, 'g', v.pork * 2]], ['계란밥', ['계란', 2, '개', egg * 2]]].map(([name, main]) => ({ name, parts: [main, rice], one: Math.round(main[3] + rice[3]) }));
  const d = all.find(x => x.one <= price); if (!d) return null;
  const rows = d.parts.map(([t, k, u, w]) => [`${t} ${won(k * n)}${u}`, Math.round(w) * n]), sum = rows.reduce((a, x) => a + x[1], 0);
  return { name: d.name, times: Math.floor(price / d.one), rows, sum, out: price * n, left: price * n - sum };
}
// 서울 식당 평균값 사이에서 이 값이 어디쯤인지
export const between = (price, list) => ({ over: list.filter(x => x[1] <= price).at(-1), under: list.find(x => x[1] > price) });
export const GOOD = ['여기는 또 오자', '양도 많고 좋네', '반찬이 잘 나온다'];
export function meal({ price = 0, kind = 'rice', wait = 0, floor = false, tired = 0, paid, booked, chair }, who = 'plain', purse = 1) {
  const c = WHO[who], line = lineOf(who, purse), w = booked ? 0 : wait, out = [];
  if (w >= (who === 'fast' ? 10 : 20 * c.hold)) out.push('wait');
  if (tired >= 4 && w >= 10) out.push('hungry');
  if (floor && !chair) out.push('seat');
  if (price >= line && !paid) out.push('cost');
  if (price >= line * 2) out.push('water');
  if (kind === 'west') out.push('taste');
  if (kind === 'soup') out.push('salty');
  return out.filter(x => !(c.skip || []).includes(x));
}
export const mealWhy = (w, m, who = 'plain', purse = 1) => ({
  cost: `1인 ${won(m.price)}원이에요. ${WHO[who].name}은 ${won(Math.round(PRICE * (WHO[who].purse || 1) * WHO[who].hold * purse / 100) * 100)}원부터 이 말을 하신다고 봤어요.`,
  water: `1인 ${won(m.price)}원이면 기준의 두 배가 넘어요. 이때부터는 계산을 먼저 해도 맛을 따지세요.`,
  taste: '밥과 국이 없는 음식이에요.', salty: '국물이 있는 음식이에요.', wait: `${m.wait}분을 기다려야 해요.`,
  hungry: `앞서 걸은 길에서 이미 ${m.tired}마디가 나온 뒤예요.`, seat: '바닥에 앉았다가 일어나야 하는 자리예요.' })[w].replace('이 말을 하신다고', WHO[who].group === '부모님' ? '이 말을 하신다고' : '이 말을 한다고').replace('따지세요', WHO[who].group === '부모님' ? '따지세요' : '따져요');
export const lineOf = (who, purse = 1) => Math.round(PRICE * (WHO[who].purse || 1) * WHO[who].hold * purse / 100) * 100;
// 밥상 그림. 값이 오르면 접시와 영수증이 늘고, 나온 말의 수에 따라 표정이 바뀐다.
export function table2(price, words, who = 'plain') {
  const c = WHO[who], two = c.group === '부모님', mood = Math.min(2, words.length), water = words.includes('water'), n = Math.min(7, 2 + Math.floor(price / 8000)), len = Math.min(92, 34 + price / 900);
  const face = (x, y, col, hair, k) => `<g transform="translate(${x} ${y})"><path d="M-46 96Q-48 34 0 32Q48 34 46 96Z" fill="${col}"/>${hair === 'perm' ? '<path d="M-37 2a17 17 0 0 1 5-27a19 19 0 0 1 32-12a19 19 0 0 1 32 12a17 17 0 0 1 5 27Z" fill="#2b1019"/>' : ''}<circle r="32" fill="#ffd9bd"/>${hair === 'perm' ? '<path d="M-31-7Q-22-27 0-24Q22-27 31-7Q32-34 0-36Q-32-34-31-7Z" fill="#2b1019"/>' : hair === 'cap' ? '<path d="M-33-9H40L30-15Q24-38 0-38T-31-15Z" fill="#fff"/>' : '<path d="M-32-2Q-36-38 0-38Q36-38 32-4Q8-10-6-24Q-14-8-32-2Z" fill="#2b1019"/>'}<g stroke="#2b1019" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="${mood ? `M-19-${3 + mood}L-7 ${mood * 2 - 3}M19-${3 + mood}L7 ${mood * 2 - 3}` : 'M-19-6Q-13-10-7-6M7-6Q13-10 19-6'}"/><path d="${mood === 0 || who === 'fine' ? 'M-11 13Q0 24 11 13' : mood === 1 ? 'M-9 17H9' : 'M-11 21Q0 10 11 21'}"/></g><circle cx="-12" cy="4" r="2.8" fill="#2b1019"/><circle cx="12" cy="4" r="2.8" fill="#2b1019"/>${water && k ? '<path d="M44 78L62 34" stroke="#ffd9bd" stroke-width="13" stroke-linecap="round"/><path d="M52-2H78L74 34H56Z" fill="#fff" opacity=".55"/><path d="M53.500 10H76.500L74 34H56Z" fill="#59c3e8"/>' : ''}</g>`;
  const dish = i => { const x = 195 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 44 + (n % 2 ? 0 : 22), f = ['#fff', '#59c3e8', '#c2185b', '#ffd83d'][i % 4]; return `<ellipse cx="${x}" cy="181" rx="19" ry="7" fill="#fff"/><path d="M${x - 13} 179Q${x} 162 ${x + 13} 179Z" fill="${f === '#fff' ? '#8e0f42' : f}"/>`; };
  return `${two ? face(120, 100, '#ffd83d', 'perm', 1) + face(262, 98, '#59c3e8', 'cap', 0) : face(195, who === 'kid' ? 112 : 98, who === 'kid' ? '#ffd83d' : '#59c3e8', 'bob', 1)}
<path d="M-900 184H1290V240H-900Z" fill="#8e0f42"/><path d="M-900 184H1290V192H-900Z" fill="#fff" opacity=".9"/>${Array.from({ length: n }, (_, i) => dish(i)).join('')}
<g transform="translate(340 150)"><path d="M-30 0H30V${len}l-6-5-6 5-6-5-6 5-6-5-6 5-6-5-6 5-6-5-6 5Z" fill="#fff"/><g stroke="#2b1019" stroke-width="2" opacity=".45">${Array.from({ length: Math.floor((len - 26) / 9) }, (_, i) => `<path d="M-22 ${28 + i * 9}H${i % 2 ? 6 : 14}"/>`).join('')}</g><text y="19" text-anchor="middle" font-size="14" fill="#2b1019">${price ? won(price) : '?'}</text></g>`;
}
export const verdict = (good, bad) => !good && !bad ? '' : !bad ? '다시 모시고 갈 집' : good >= bad ? '한 번은 더 가 볼 집' : '집밥이 이긴 집';
export const minutes = (p, who) => { const l = WHO[who].legs; return Math.round((p.meters / 50 + p.up / 10) * (l > 1 ? 1.3 : l < 1 ? .8 : 1)); };
export const leg = u => u > 1.5 ? 'meal' : u < .47 ? 'go' : u <= .53 ? 'there' : 'back';
export const LEG = { go: '가는 길', there: '도착해서', back: '돌아오는 길', meal: '밥상 앞' };
export const place = (p, u) => { const m = v => `${won(Math.round(v * p.meters / 10) * 10)}m 지점`; return u <= 0 ? '출발하자마자' : u >= .995 ? '다 돌아와서' : Math.abs(u - .5) < .012 ? '도착해서' : u < .5 ? `가는 길 ${m(u)}` : `돌아오는 길 ${m(u - .5)}`; };
export const stairAt = (p, u) => p.stairs.some(s => (s[1] - s[0]) * p.meters >= 3 && Math.abs(s[0] - u) < .008);

export function scene(p, { W = 390, H = 300, u = 0, rests = [], events = [], said = -1, who = 'plain' } = {}) {
  const a = p.profile, lo = Math.min(...a), rg = Math.max(130, Math.max(...a) - lo), px = 22;
  const X = t => px + t * (W - 2 * px), Y = t => H - 62 - (heightAt(p, t) - lo) / rg * (H - 160), n1 = v => v.toFixed(1);
  const line = (s, e) => { let d = ''; for (let i = 0; i <= 60; i++) { const t = s + (e - s) * i / 60; d += (i ? 'L' : 'M') + n1(X(t)) + ' ' + n1(Y(t)); } return d; };
  const all = line(0, 1), step = p.stairs.filter(s => (s[1] - s[0]) * p.meters >= 30);
  const at0 = t => `translate(${n1(X(t))} ${n1(Y(t))})`, kind = WHO[who];
  const man = (t, c, sit, k = 1, hat = true) => `<g transform="${at0(t)} scale(${k})">${sit ? '<path d="M-16 0V-12H16V0M-16-12H16" stroke="#fff" stroke-width="5" fill="none"/>' : '<path d="M-8 0L-4-22H5L10 0" fill="none" stroke="#2b1019" stroke-width="6" stroke-linecap="round"/>'}<g transform="translate(0 ${sit ? 8 : 0})"><path d="M-12-20Q-13-50 0-51Q13-50 13-20Z" fill="${c}"/><path d="M2-51Q13-49 13-20H5Z" fill="#000" opacity=".16"/><circle cy="-61" r="10" fill="#ffd9bd"/><path d="${hat ? 'M-15-64H15L10-67Q6-76 0-76T-10-67Z' : 'M-11-59Q-13-73 0-73Q12-73 11-63Q3-64-1-69Q-5-62-11-59Z'}" fill="${hat ? '#fff' : '#2b1019'}"/></g>${sit || !hat ? '' : '<path d="M10-42L21-27L23 0" fill="none" stroke="#2b1019" stroke-width="3" stroke-linecap="round"/>'}</g>`;
  const chair = t => `<g transform="${at0(t)}"><path d="M-10-17H9L15-3H22" fill="none" stroke="#2b1019" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-12-17Q-13-47-1-48Q11-47 11-17Z" fill="#59c3e8"/><circle cx="0" cy="-58" r="10" fill="#ffd9bd"/><path d="M-11-56Q-13-70 0-70Q12-70 11-60Q3-61-1-66Q-5-59-11-56Z" fill="#2b1019"/><path d="M-22-37H-14V-13H11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="-5" cy="-13" r="12" fill="none" stroke="#fff" stroke-width="4"/><circle cx="17" cy="-4" r="4" fill="#fff"/></g>`;
  const near = rests.some(r => Math.abs(r - u) < .012), gap = 40 / (W - 2 * px), m = Math.min(1, Math.max(gap, u));
  return `<path d="M0 ${H * .6}Q${W * .18} ${H * .3} ${W * .36} ${H * .5}T${W * .7} ${H * .38}T${W} ${H * .48}V${H}H0Z" fill="#d94a80"/>
<path d="M0 ${n1(Y(0))}L${all.slice(1)}L${W} ${n1(Y(1))}V${H}H0Z" fill="#8e0f42"/><path d="${all}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
${step.map(s => `<path d="${line(s[0], s[1])}" fill="none" stroke="#ffd83d" stroke-width="9" stroke-dasharray="7 4"/>`).join('')}
${rests.map(r => `<g transform="translate(${n1(X(r))} ${n1(Y(r))})"><path d="M-13 14V4H13V14M-15 4H15" stroke="#59c3e8" stroke-width="4" fill="none"/><text y="30" text-anchor="middle" fill="#bfe9f8" font-size="13">쉼</text></g>`).join('')}
${events.map((e, i) => `<circle cx="${n1(X(e.u))}" cy="${n1(Y(e.u))}" r="${i <= said ? 7 : 9}" fill="${i <= said ? '#8e0f42' : '#ffd83d'}" stroke="#2b1019" stroke-width="2.5"/>`).join('')}
${man(m - gap, '#ffd83d', near && !kind.wheels, 1, kind.group === '부모님')}${kind.wheels ? chair(m) : man(m, '#59c3e8', near, who === 'kid' ? .66 : 1, kind.group === '부모님')}
<g fill="#fff" font-size="15"><text x="16" y="${H - 14}">${esc(p.start)}</text><text x="${W / 2}" y="${H - 14}" text-anchor="middle">${esc(p.goal)}</text><text x="${W - 16}" y="${H - 14}" text-anchor="end">돌아옴</text></g>`;
}
export function plan(p, o) {
  const ev = walk(p, o), ids = [...new Set(ev.map(e => e.w))];
  return ids.length ? ids.map(w => ({ w, n: ev.filter(e => e.w === w).length, at: ev.filter(e => e.w === w).map(e => e.u) })) : [];
}
export function reason(p, w, us, month, who = 'plain') {
  const at = us.map(u => place(p, u)).join(', '), wheels = WHO[who].wheels;
  if (w === 'far') return wheels ? `${at}부터 12m에 1m 넘게 높아지는 길이 50m 이상 이어져요. 높이 자료로 계산한 어림값이에요.` : `${at}에서 예보돼요. ${p.start}에서 ${p.goal}까지 다녀오면 ${won(p.meters)}m, 오르막은 모두 ${p.up}m예요.`;
  if (w === 'sit') return wheels ? `${at}에 계단이 표시돼 있어요. 계단 없는 길이 따로 있는지는 이 자료로 알 수 없어요.` : `${at}에서 예보돼요. ${us.some(u => stairAt(p, u)) ? `여기서 계단이 시작돼요. 다녀오는 길에 지도에 표시된 계단은 ${won(p.steps)}m예요.` : `여기까지 쉬지 않고 올라온 자리예요. 다녀오는 길의 오르막은 모두 ${p.up}m예요.`}`;
  if (w === 'down') return `${at}에서 예보돼요. 여기서 내려가는 계단이 시작돼요.`;
  if (w === 'again') return `${at}에서 예보돼요. 두 번째로 쉬는 자리부터 나오는 말이에요.`;
  if (w === 'cold' || w === 'hot') return `${month + 1}월 평균 기온이 ${p.temp[month]}℃예요. ${p.station} 관측소의 최근 10년 값이에요.`;
  if (w === 'wc') return '걷는 길 80m 안에 지도에 표시된 화장실이 없어요. 지도에 빠졌을 수 있으니 전화로 확인하세요.';
  return `도착해서 예보돼요. AI 6곳 가운데 ${p.models}곳만 추천한 곳이에요.`;
}
export const tipOf = (w, who) => WHO[who].wheels && WORDS[w].meal ? '입구에 턱이 있는지, 의자를 뺄 수 있는 식탁이 있는지 전화로 먼저 물어보세요.' : WHO[who].wheels && (w === 'sit' || w === 'far') ? '가기 전에 전화해서 계단 없는 길과 경사로 위치를 물어보세요.' : WHO[who].wheels && w === 'wc' ? '휠체어로 들어갈 수 있는 화장실이 어디인지 전화로 먼저 확인하세요.' : WORDS[w].tip;
// 여행 날 기록(log)과 예보(f)를 말과 구간으로 맞춰 본다. next는 다음 예보에 쓸 부담 배수.
export function score(f, log, before = 1) {
  const left = log.map(x => x.w + x.s), hit = [], miss = [];
  for (const [w, u] of f) { const i = left.indexOf(w + leg(u / 100)); if (i >= 0) { left.splice(i, 1); hit.push(w); } else miss.push(w); }
  const n = a => a.filter(w => w === 'far' || w === 'sit').length, said = n(log.map(x => x.w)), told = n(f.map(x => x[0]));
  return { hit, miss, extra: left.length, next: Math.min(1.8, Math.max(.6, Math.round(before * Math.sqrt((said + 1) / (told + 1)) * 100) / 100)) };
}
export const pack = o => { const b = new TextEncoder().encode(JSON.stringify(o)); let s = ''; b.forEach(c => s += String.fromCharCode(c)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const unpack = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));

// AI 답변 읽기. 빌드가 GenRank.com 답변을 셀 때와 브라우저가 붙여 넣은 일정을 읽을 때 같은 규칙을 쓴다.
// 값 없이 싸다고만 하는 말
export const CHEAP = /가성비|저렴|합리적인? ?(?:가격|값)|착한 ?(?:가격|값)|부담 ?없는 ?(?:가격|값)/;
export const CLIMB = /계단(?!식)|오르막|가파르|가파른|경사(?!롭)|무릎/;
const WON = /(\d+)만\s?(?:(\d+)천)?\s?원|(\d{1,3}(?:,\d{3})+|\d{4,6})\s?원|(\d+)천\s?원/g; export const bare = s => s.replace(/\s|[*_`]/g, ''), root = s => bare(s.replace(/\([^)]*\)/g, '')).replace(/(본점|직영점|점)$/, '');
export const wons = t => [...t.matchAll(WON)].map(m => m[1] ? m[1] * 1e4 + (m[2] || 0) * 1e3 : m[3] ? +m[3].replace(/,/g, '') : m[4] * 1e3);
const KIND = [['west', /파스타|피자|버거|이탈|스시|초밥|라멘|돈가스|돈까스|오마카세|비스트로|키친|샤오|쌤쌤쌤|만게츠|쿠촐로|쇼니노|베이커리|카페|빵|훠궈|마라|우육면/], ['noodle', /국수|칼국수|냉면|밀면|막국수|옹심이/], ['soup', /국밥|해장국|설농탕|설렁탕|곰탕|탕|순두부|찌개|복국|콩나물|동화가든|현대옥|삼백집|왱이집|순댓국|순대/], ['sea', /횟집|회센터|활어|해물|게장|전복|생선|우럭|문어|낙지|물회|조개|장어|포차|포장마차|해녀|고등어|선장/], ['meat', /갈비|고기|돼지|숯불|불고기|정육|곱창|양대창|족발|닭|구이|돈사돈|금돈가|몽탄|남영돈|소금구이|한우|가보정/]];
export const kindOf = n => KIND.find(([, r]) => r.test(n))?.[0] || 'rice';
const MEAL = /아침(?!고요)|점심|저녁|식사|맛집|식당/, DAY = /(\d+)\s*일\s*차|day\s*(\d+)|(첫|둘|셋|넷)째\s*날/i, NTH = { 첫: 1, 둘: 2, 셋: 3, 넷: 4 };
// 일정 글을 차례대로 읽어 길을 재 둔 곳, 식사, 길을 모르는 곳으로 나눈다. 긴 이름부터 찾아 '해운대암소갈비집'을 해운대로 읽지 않는다.
// 끼니로 시작하는 줄, 문장으로 끝나는 줄. "식당을 더 좁혀 드릴게요" 같은 안내 문장을 식사로 세지 않으려고 본다.
const TIME = /^[^가-힣]*(?:\d+일차)?[^가-힣]*(?:오전|오후)?(?:아침|점심|저녁)/, SAID = /[요다죠까](?:[.!?…)\]"”]|$)/;
const NOTE = /^(?:강점|특징|위치|주소|메뉴|대표|가격|값|영업|운영|추천|주차|참고|팁|예산|분위기|전화|평점|장점|단점|이유|휴무|예약|웨이팅|한 ?줄|포인트|주의|선택|요약|지역|시간|방문|기타|결론|맛|검색|출처|꿀팁|후기|리뷰|인원|동행)/, GROUP = /맛집|음식|요리|종류|식당가|먹거리|별로|코스|간식|디저트|분이라면|싶다면|원하면|때$|경우|다면|주변|근처|쪽에서|일대|구역|지역|동네|거리$|골목|환경|시설|동선|선호|명물|한 끼|그 외|류$|^.{1,3}동$|^(?:구분|[한중일양]식|한정식|특색.*|.*\d가|닭구이|(?:돼지|콩나물|소머리)?국밥|(?:전주|현지식 )?비빔밥|고기국수|흑돼지|닭갈비|버거|갈치조림|순두부|막국수|칼국수|냉면|밀면|물회|해산물|서대회)$/;
// 식당 목록으로 적힌 답을 읽는다. 아는 식당이 아니어도 목록 줄의 굵은 글씨나 쌍점 앞을 이름으로 보고, 값은 다음 식당이 나오기 전까지 찾는다.
export function readList(text, { eats }) {
  const known = eats.slice().sort((a, b) => b.r.length - a.r.length), out = [], put = (n, e, t) => { const key = root(n); let x = out.find(o => o.key === key || e && o.e === e); if (!x) out.push(x = { t: 'meal', key, day: 1, n: n.trim(), e, kind: kindOf(n), price: 0, cheap: false }); x.price ||= each(t); x.cheap ||= CHEAP.test(t); return x; };
  let now = null, free = false;
  for (const raw of text.slice(0, 12000).split('\n')) {
    const flat = raw.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/https?:\S+/g, ''), l = bare(flat); if (!l) continue;
    const item = flat.match(/^\s*(?:#+\s*)?(?:[-*•·]|\d+[.)]|[①-⑳])\s+(.+)/), head = item && /^\s*#/.test(flat), cell = flat.match(/^\s*\|\s*([^|]+?)\s*\|/)?.[1], rest = (item?.[1] || (cell && !/^[-:]+$|식당|이름|상호|가게/.test(cell.trim()) ? cell + ': ' : '')).trim(), bold = rest?.match(/^[^가-힣A-Za-z0-9]*\*\*(.+?)\*\*/)?.[1];
    const named = (bold || rest?.split(/\s*(?::|：|\s[-–—]\s|\||\()/)[0] || '').replace(/\*|`|[“”"']/g, '').split(/\s*(?::|：|\s[-–—]\s)/)[0].replace(/\([^)]*\)?/g, '').replace(/^[^가-힣A-Za-z0-9]+/, '').trim();
    const e = known.find(x => l.includes(x.r)), ok = named.length >= 2 && named.length <= 22 && !NOTE.test(named) && !GROUP.test(named) && !SAID.test(named) && !/[,·/]|\d원/.test(named) && (bold || /[:：(]|\s[-–—]\s/.test(rest || ''));
    if (e && (!rest || !ok || bare(named).includes(e.r) || e.r.includes(root(named)))) { now = put(e.n, e, l); free = false; }
    else if (rest && ok && !head) { now = put(named, undefined, l); free = true; }
    else if (/^\s*#/.test(flat)) now = null;
    else if (now && !SAID.test(l.slice(0, 1))) { now.price ||= each(l); now.cheap ||= CHEAP.test(l); }
  }
  return out;
}
export const isList = (text, n) => n >= 3 && !DAY.test(text) && text.split('\n').filter(x => TIME.test(bare(x).replace(/^#+/, ''))).length < 2;
export function readPlan(text, { places, eats, others }) {
  const names = [...places.flatMap(p => p.as.map(n => ({ n, p }))), ...eats.map(e => ({ n: e.r, e })), ...others.map(n => ({ n, o: n }))].sort((a, b) => b.n.length - a.n.length), out = [], seen = new Set(); let day = 1;
  for (const raw of text.slice(0, 12000).split('\n')) {
    const h = raw.match(DAY); if (h) day = Number(h[1] || h[2]) || NTH[h[3]] || day;
    let l = bare(raw.replace(/\]\([^)]*\)/g, ']')); if (!l) continue; const line = l, got = [];
    for (const x of names) { const i = l.indexOf(x.n); if (i < 0) continue; got.push({ i, x }); l = l.slice(0, i) + '\u0001'.repeat(x.n.length) + l.slice(i + x.n.length); }
    got.sort((a, b) => a.i - b.i); const ate = got.some(g => g.x.e);
    got.forEach(({ i, x }, k) => {
      const key = x.p?.id || x.n, part = line.slice(i, got[k + 1]?.i), near = line.slice(k ? got[k - 1].i + got[k - 1].x.n.length : 0, i) + part, had = out.find(o => o.key === key);
      if (x.p) { if (had) had.climb ||= CLIMB.test(line); else out.push({ t: 'walk', key, day, p: x.p, climb: CLIMB.test(line) }); }
      else if (x.e) { if (had) { had.price ||= each(part); had.cheap ||= CHEAP.test(near); } else out.push({ t: 'meal', key, day, n: x.e.n, e: x.e, kind: kindOf(x.e.n), price: each(part), cheap: CHEAP.test(near) }); }
      else if (!had) out.push({ t: 'none', key, day, n: x.o });
    });
    if (!ate && MEAL.test(line) && !/^#/.test(line) && (TIME.test(line) || !SAID.test(line))) { const n = raw.replace(/\([^)]*\)|[*#_`|]|^\s*[-\d.]+\s*/g, ' ').replace(/\s+/g, ' ').trim().replace(/\s*:\s*/, ' ').slice(0, 32), key = 'm' + day + n; if (n && !seen.has(key)) { seen.add(key); out.push({ t: 'meal', key, day, n, kind: kindOf(line), price: each(line), cheap: CHEAP.test(line) }); } }
  }
  return out;
}
const each = t => { const w = wons(t)[0] || 0, m = t.match(/([2-9])인(?!분에)/); return m && w ? Math.round(w / m[1]) : w; };
// 일정 하루치 예보. 같은 날 앞에서 나온 말의 수가 다음 식사의 피로가 된다.
export function dayPlan(items, { month, who, tune = 1, purse = 1 }) {
  let day = 0, tired = 0;
  return items.map(x => {
    if (x.day !== day) { day = x.day; tired = 0; }
    if (x.t === 'walk') { const ev = walk(x.p, { month, who, rests: [], tune }); tired += ev.length; return { ...x, w: ev.map(e => e.w) }; }
    if (x.t === 'meal') { const m = { price: x.price, kind: x.kind, wait: x.wait || 0, tired }; return { ...x, m, w: meal(m, who, purse) }; }
    return { ...x, w: [] };
  });
}
// 식당 목록에서 빠진 값을 되묻는 말. 돌아온 답을 다시 붙여 넣으면 readList가 읽을 수 있는 모양으로 달라고 한다.
export const askList = (items, line, with1 = '부모님과') => [`${with1} 갈 식당을 고르고 있어. 아래 식당의 1인 가격을 알려 줘. 모르는 건 모른다고 써 줘.`, ...items.filter(x => !x.price).map(x => `- ${x.n}`), '', `한 줄에 한 곳씩 "- 식당 이름: 대표 메뉴 1인 가격, 값을 확인한 날, 출처" 모양으로 써 줘. 1인 ${won(line)}원보다 싼 곳이 있으면 맨 위에 적어 줘. 예약이 되는지, 의자 자리가 있는지도 아는 만큼 적어 줘.`].join('\n');
export function askBack(items, with1 = '부모님과') {
  const up = items.filter(x => x.t === 'walk' && !x.climb).map(x => x.p.name), none = items.filter(x => x.t === 'none').map(x => x.n), won0 = items.filter(x => x.t === 'meal' && !x.price).map(x => x.n);
  return { up, none, won: won0, text: [`이 일정을 ${with1} 가려고 해. 아래를 채워서 다시 알려 줘. 모르는 건 모른다고 써 줘.`, up.length + none.length && `- ${[...up, ...none].join(', ')}: 걷는 거리, 계단과 오르막, 중간에 앉을 곳과 화장실`, won0.length && `- ${won0.join(', ')}: 1인 가격, 예약이 되는지, 의자 자리가 있는지`, '- 많이 걷는 곳 바로 다음에는 기다리지 않고 앉을 수 있는 식사를 넣어 줘.'].filter(Boolean).join('\n') };
}

// 가족 투표. 서버가 없어서 후보와 표가 모두 링크 안에 있다. 링크 여러 개를 연 기기에서 표를 합치고, 같은 사람의 표는 나중에 고친 것(r이 큰 것)만 남긴다.
// 투표 { i: 투표 이름표, c: [[식당, 1인 값]], w: 같이 가는 사람, b: { 사람 이름표: [이름, 고른 번호, 고친 횟수] } }. 고른 번호 -1은 집밥.
const ID = /^[a-z0-9]{4,12}$/;
export function readPoll(d) {
  if (!d || typeof d !== 'object' || !ID.test(d.i) || !Array.isArray(d.c)) return null;
  const c = d.c.filter(x => Array.isArray(x) && typeof x[0] === 'string' && x[0].trim()).slice(0, 8).map(([n, p]) => [n.trim().slice(0, 30), Math.min(999999, Math.max(0, Math.round(Number(p)) || 0))]); if (c.length !== d.c.length || c.length < 2) return null;
  const b = {}; for (const [k, v] of Object.entries(d.b && typeof d.b === 'object' ? d.b : {}).slice(0, 20)) if (ID.test(k) && Array.isArray(v) && typeof v[0] === 'string' && Number.isInteger(v[1]) && v[1] >= -1 && v[1] < c.length) b[k] = [v[0].trim().slice(0, 12) || '이름 없는 식구', v[1], Math.min(999, Math.max(1, Math.round(Number(v[2])) || 1))];
  return { i: d.i, c, w: isWho(d.w) ? d.w : 'plain', b };
}
export function mergeVotes(a = {}, b = {}) { const out = { ...a }; for (const [k, v] of Object.entries(b)) if (!Object.hasOwn(out, k) || v[2] > out[k][2] || (v[2] === out[k][2] && JSON.stringify(v) > JSON.stringify(out[k]))) out[k] = v; return out; }
export function tally(p) {
  const rows = [...p.c.map(([n, v], k) => ({ k, n, v })), { k: -1, n: '집에서 먹기', v: 0 }].map(x => ({ ...x, who: Object.values(p.b).filter(v => v[1] === x.k).map(v => v[0]) })), max = Math.max(...rows.map(x => x.who.length)), top = max ? rows.filter(x => x.who.length === max) : [];
  return { rows, max, top, all: Object.keys(p.b).length };
}
