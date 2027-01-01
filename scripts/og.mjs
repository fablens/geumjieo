// 주소마다 다른 공유 그림(1200x630)을 크롬으로 찍어 og/ 에 둔다.
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import { execFile } from 'node:child_process'; import { promisify } from 'node:util'; import { tmpdir } from 'node:os';
import { scene, table2, walk, esc } from '../src/core.mjs';
const run = promisify(execFile), chrome = process.env.CHROME || 'google-chrome', only = process.argv.slice(2), list = JSON.parse(await readFile('data/og.json', 'utf8')).filter(o => !only.length || only.includes(o.id)); // npm run og -- vote 처럼 몇 장만 다시 찍을 수 있다
await mkdir('og', { recursive: true }); await mkdir('docs/og', { recursive: true });
const one = async o => {
  const f = `${tmpdir()}/og-${o.id}.html`, ev = walk(o.p, { month: 1, who: o.w || 'plain' });
  await writeFile(f, `<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Do+Hyeon&family=Gowun+Dodum&display=block"><style>*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#c2185b;overflow:hidden;font-family:"Do Hyeon","Noto Sans CJK KR",sans-serif;position:relative}svg{position:absolute;bottom:0;left:0;font-family:"Gowun Dodum"}.b{position:absolute;left:60px;top:48px;background:#fff;color:#2b1019;border-radius:40px;padding:26px 44px 30px;max-width:1080px;font-size:${o.big.length > 14 ? 62 : 104}px;line-height:1.12;word-break:keep-all}p{margin:8px 0 0;font-size:36px;color:#8e0f42}</style>${o.dish ? `<svg width="640" height="325" viewBox="0 42 390 198" style="left:300px;overflow:visible">${table2(o.dish, o.say === 'water' ? ['cost', 'water'] : [o.say || 'cost'])}</svg>` : `<svg width="1200" height="400" viewBox="0 0 750 250">${scene(o.p, { W: 750, H: 250, u: .3, events: ev, who: o.w || 'plain' })}</svg>`}<div class="b">"${esc(o.big)}"<p>${esc(o.sub)}</p></div>`);
  await run(chrome, ['--headless=new', '--no-sandbox', '--hide-scrollbars', '--window-size=1200,630', '--virtual-time-budget=6000', `--user-data-dir=${tmpdir()}/og-profile-${o.id}`, ...(process.env.HTTPS_PROXY ? [`--proxy-server=${process.env.HTTPS_PROXY}`] : []), `--screenshot=${process.cwd()}/og/${o.id}.png`, 'file://' + f], { timeout: 60000 });
};
for (let i = 0; i < list.length; i += 4) await Promise.all(list.slice(i, i + 4).map(one));
await cp('og', 'docs/og', { recursive: true }); console.log('공유 그림', list.length);
