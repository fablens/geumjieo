// GenRank.com 답변과 순위를 측정 주별로 받아 data/genrank/<주>/ 에 저장한다. 이미 받은 주는 다시 부르지 않는다.
import { mkdir, writeFile, access } from 'node:fs/promises';
const KEY = process.env.GENRANK_API_KEY;
if (!KEY) { console.error('GENRANK_API_KEY 환경 변수가 필요합니다.'); process.exit(1); }
const BASE = 'https://www.genrank.com/api/v2';
export const QUESTIONS = ['travel-attractions-best-general', 'attractions-families-ko', 'travel-attractions-best-general-2', 'travel-attractions-best-general-3', 'travel-attractions-best-general-4', 'travel-unesco-best-general', 'travel-best-general'];
// 여행지 근처 식당. 지역 질문이 있는 곳만 있다(경주와 담양은 없음).
export const DINING = ['seoul-jongno', 'seoul-yongsan', 'seoul-gangseo', 'gg-suwon', 'busan', 'busan-haeundae', 'jeonju', 'yeosu', 'suncheon', 'gangneung', 'chuncheon', 'jeju'].map(r => `places-dining--${r}`).concat('dining-best-family-gathering');
const CATEGORY = 'places-travel-attractions';
const WEEKS = Number(process.env.WEEKS || 4);
const wait = ms => new Promise(r => setTimeout(r, ms));
async function get(path) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(BASE + path, { headers: { Authorization: `Bearer ${KEY}` } });
    if (r.ok) { await wait(6500); return r.json(); }
    if (r.status === 429 || r.status === 503) { await wait(1000 * Number(r.headers.get('retry-after') || 30)); continue; }
    if (r.status === 404) return null;
    throw new Error(`${path} ${r.status} ${(await r.text()).slice(0, 200)}`);
  }
  throw new Error(`${path}: 여러 번 시도했지만 받지 못했습니다.`);
}
const has = p => access(p).then(() => true, () => false);
const save = (p, d) => writeFile(p, JSON.stringify(d));
const latest = await get(`/categories/${CATEGORY}/rankings?language=ko&limit=100`);
const last = new Date(latest.week_start + 'T00:00:00Z');
const weeks = [...Array(WEEKS)].map((_, i) => new Date(last - i * 7 * 864e5).toISOString().slice(0, 10));
for (const week of weeks) {
  const dir = `data/genrank/${week}`; await mkdir(dir, { recursive: true });
  if (!await has(`${dir}/rankings.json`)) {
    const d = week === latest.week_start ? latest : await get(`/categories/${CATEGORY}/rankings?language=ko&limit=100&week=${week}`);
    if (d) await save(`${dir}/rankings.json`, d.rankings.map(({ id, slug, name, rank, previous_rank }) => ({ id, slug, name, rank, previous_rank })));
  }
  for (const q of [...QUESTIONS, ...DINING]) {
    const f = `${dir}/${q}.json`; if (await has(f)) continue;
    const d = await get(`/questions/${q}/results?language=ko&week=${week}`);
    if (!d) continue;
    await save(f, { slug: q, text: d.question.text, week: d.week_start, responses: d.responses.map(r => ({ model: r.model_id, text: r.response_text, entities: r.entities.map(e => ({ id: e.id, slug: e.slug, name: e.name })) })) });
    console.log('저장', f);
  }
}
