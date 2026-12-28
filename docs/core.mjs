// 화면과 빌드가 함께 쓰는 예보 규칙과 그림. 여기만 고치면 양쪽이 같이 바뀐다.
export const won = n => Number(n).toLocaleString('ko-KR');
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xAC00 && c <= 0xD7A3 ? ((c - 0xAC00) % 28 ? a : b) : b); };
export const LEGS = [['0.7', '나보다 잘 걸으심'], ['1', '보통이심'], ['1.5', '무릎이 안 좋으심']];
export const PRAISE = '뭘 이런 데를 다 데려오고 그러냐';
export const WORDS = {
  far: { q: '아직 멀었냐', meme: true, why: '걷는 거리와 오르막이 쌓이면 나오는 말이에요. 쉬지 않고 걸은 부담이 평지 700m를 넘는 자리마다 한 번씩 예보해요.', tip: '이 말이 나올 자리 조금 앞에 쉴 곳을 정해 두세요.' },
  sit: { q: '난 여기 앉아 있을게, 너희끼리 갔다 와', meme: false, why: '계단 앞이나, 쉬지 않고 아파트 8층 높이쯤 올라간 자리에서 나오는 말이에요.', tip: '계단 앞에서 먼저 앉았다 가자고 하세요.' },
  cold: { q: '추운데 집에 있을걸', meme: false, why: '그 달 평균 기온이 5℃ 아래면 출발하자마자 나오는 말이에요.', tip: '핫팩을 부모님 주머니에 먼저 넣어 드리세요.' },
  hot: { q: '더워 죽겠다', meme: false, why: '그 달 평균 기온이 25℃를 넘으면 출발하자마자 나오는 말이에요.', tip: '낮 12시부터 3시까지는 실내로 잡으세요.' },
  wc: { q: '화장실 어디냐', meme: false, why: '걷는 길 80m 안에 지도에 표시된 화장실이 없으면 나오는 말이에요.', tip: '출발하는 곳에서 미리 들렀다 가세요.' },
  only: { q: '겨우 이거 보러 왔냐', meme: true, why: 'AI 6곳 가운데 2곳 이하만 추천한 곳에 도착했을 때 나오는 말이에요.', tip: '가기 전날 사진 한 장과 얽힌 이야기를 보내 두세요.' },
};
const N = 200;
export const heightAt = (p, u) => { const a = p.profile, t = Math.min(1, Math.max(0, u)) * (a.length - 1), i = Math.min(a.length - 2, Math.floor(t)); return a[i] + (a[i + 1] - a[i]) * (t - i); };
// rests: 쉬는 자리(0~1). 쉬면 쌓인 부담의 70%와 오른 높이를 지운다.
export function walk(p, { month, legs = 1, rests = [] }) {
  const f = Number(legs), t = p.temp[month], out = [], R = [...rests].sort((a, b) => a - b), dm = p.meters / N;
  if (t < 5) out.push({ u: 0, w: 'cold' }); else if (t > 25) out.push({ u: 0, w: 'hot' });
  let load = 0, up = 0, sat = false, ri = 0;
  for (let i = 0; i < N; i++) {
    const u = i / N;
    while (ri < R.length && R[ri] <= u) { load *= .3; up = 0; sat = false; ri++; }
    const run = p.stairs.find(s => s[0] >= u && s[0] < u + 1 / N && (s[1] - s[0]) * p.meters >= 30);
    if (run && !sat && (load + (run[1] - run[0]) * p.meters * f) >= 420) { out.push({ u, w: 'sit' }); sat = true; }
    const du = Math.max(0, heightAt(p, u + 1 / N) - heightAt(p, u));
    load += (dm + 8 * du) * f; up += du * f;
    if (up >= 25 && !sat) { out.push({ u, w: 'sit' }); sat = true; }
    if (load >= 700) { out.push({ u, w: 'far' }); load = 0; }
  }
  if (!p.toilets) out.push({ u: .5, w: 'wc' });
  if (p.models <= 2) out.push({ u: 1, w: 'only' });
  return out.sort((a, b) => a.u - b.u);
}
// 걷다가 나오는 말이 가장 적어지는 쉴 곳. 같은 결과면 덜 쉬는 쪽을 고른다.
export function suggest(p, o, max = 3) {
  const cost = r => walk(p, { ...o, rests: r }).filter(e => e.w === 'far' || e.w === 'sit').length;
  let best = { r: [], n: cost([]) };
  const go = (r, from, k) => { if (!k) { const n = cost(r); if (n < best.n) best = { r, n }; return; } for (let i = from; i < 20; i++) go([...r, i / 20], i + 2, k - 1); };
  for (let k = 1; k <= max && best.n; k++) go([], 1, k);
  return best.r;
}
export const minutes = (p, legs) => Math.round((p.meters / 50 + p.up / 10) * (legs > 1 ? 1.3 : legs < 1 ? .8 : 1));
export const place = (p, u) => u <= 0 ? '출발하자마자' : u >= .995 ? '도착해서' : `${won(Math.round(u * p.meters / 10) * 10)}m 지점`;
export const stairAt = (p, u) => p.stairs.some(s => (s[1] - s[0]) * p.meters >= 30 && Math.abs(s[0] - u) < .012);

export function scene(p, { W = 390, H = 300, u = 0, rests = [], events = [], said = -1 } = {}) {
  const a = p.profile, lo = Math.min(...a), rg = Math.max(130, Math.max(...a) - lo), px = 22;
  const X = t => px + t * (W - 2 * px), Y = t => H - 62 - (heightAt(p, t) - lo) / rg * (H - 160), n1 = v => v.toFixed(1);
  const line = (s, e) => { let d = ''; for (let i = 0; i <= 60; i++) { const t = s + (e - s) * i / 60; d += (i ? 'L' : 'M') + n1(X(t)) + ' ' + n1(Y(t)); } return d; };
  const all = line(0, 1), step = p.stairs.filter(s => (s[1] - s[0]) * p.meters >= 30);
  const man = (t, c, sit) => `<g transform="translate(${n1(X(t))} ${n1(Y(t))})">${sit ? '<path d="M-16 0V-12H16V0M-16-12H16" stroke="#fff" stroke-width="5" fill="none"/>' : '<path d="M-8 0L-4-22H5L10 0" fill="none" stroke="#2b1019" stroke-width="6" stroke-linecap="round"/>'}<g transform="translate(0 ${sit ? 8 : 0})"><path d="M-12-20Q-13-50 0-51Q13-50 13-20Z" fill="${c}"/><path d="M2-51Q13-49 13-20H5Z" fill="#000" opacity=".16"/><circle cy="-61" r="10" fill="#ffd9bd"/><path d="M-15-64H15L10-67Q6-76 0-76T-10-67Z" fill="#fff"/></g>${sit ? '' : '<path d="M10-42L21-27L23 0" fill="none" stroke="#2b1019" stroke-width="3" stroke-linecap="round"/>'}</g>`;
  const near = rests.some(r => Math.abs(r - u) < .012), gap = 40 / (W - 2 * px), m = Math.min(1, Math.max(gap, u));
  return `<path d="M0 ${H * .6}Q${W * .18} ${H * .3} ${W * .36} ${H * .5}T${W * .7} ${H * .38}T${W} ${H * .48}V${H}H0Z" fill="#d94a80"/>
<path d="M0 ${n1(Y(0))}L${all.slice(1)}L${W} ${n1(Y(1))}V${H}H0Z" fill="#8e0f42"/><path d="${all}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
${step.map(s => `<path d="${line(s[0], s[1])}" fill="none" stroke="#ffd83d" stroke-width="9" stroke-dasharray="7 4"/>`).join('')}
${rests.map(r => `<g transform="translate(${n1(X(r))} ${n1(Y(r))})"><path d="M-13 14V4H13V14M-15 4H15" stroke="#59c3e8" stroke-width="4" fill="none"/><text y="30" text-anchor="middle" fill="#bfe9f8" font-size="13">쉼</text></g>`).join('')}
${events.map((e, i) => `<circle cx="${n1(X(e.u))}" cy="${n1(Y(e.u))}" r="${i <= said ? 7 : 9}" fill="${i <= said ? '#8e0f42' : '#ffd83d'}" stroke="#2b1019" stroke-width="2.5"/>`).join('')}
${man(m - gap, '#ffd83d', near)}${man(m, '#59c3e8', near)}
<g fill="#fff" font-size="15"><text x="16" y="${H - 14}">${esc(p.start)}</text><text x="${W - 16}" y="${H - 14}" text-anchor="end">${esc(p.goal)}</text></g>`;
}
export function plan(p, o) {
  const ev = walk(p, o), ids = [...new Set(ev.map(e => e.w))];
  return ids.length ? ids.map(w => ({ w, n: ev.filter(e => e.w === w).length, at: ev.filter(e => e.w === w).map(e => e.u) })) : [];
}
export function reason(p, w, us, month) {
  const at = us.map(u => place(p, u)).join(', ');
  if (w === 'far') return `${at}에서 예보돼요. ${p.start}에서 ${p.goal}까지 편도 ${won(p.meters)}m, 오르막은 모두 ${p.up}m예요.`;
  if (w === 'sit') return `${at}에서 예보돼요. ${us.some(u => stairAt(p, u)) ? `여기서 계단이 시작돼요. 이 길에 지도에 표시된 계단은 ${won(p.steps)}m예요.` : `여기까지 쉬지 않고 올라온 자리예요. 오르막 합계는 아파트 ${Math.max(1, Math.round(p.up / 3))}층 높이예요.`}`;
  if (w === 'cold' || w === 'hot') return `${month + 1}월 평균 기온이 ${p.temp[month]}℃예요. ${p.station} 관측소의 최근 10년 값이에요.`;
  if (w === 'wc') return '걷는 길 80m 안에 지도에 표시된 화장실이 없어요. 지도에 빠졌을 수 있으니 전화로 확인하세요.';
  return `도착해서 예보돼요. AI 6곳 가운데 ${p.models}곳만 추천한 곳이에요.`;
}
export const pack = o => { const b = new TextEncoder().encode(JSON.stringify(o)); let s = ''; b.forEach(c => s += String.fromCharCode(c)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export const unpack = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
