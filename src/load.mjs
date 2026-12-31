// 자료를 받는 모든 자리가 쓰는 상태 안내. 느림, 빈 결과, 오류를 화면 글로 알리고 다시 시도하게 한다.
// 확인하는 곳: 배포 주소의 /check/ (단추를 누르면 이 함수가 그 상황을 그대로 겪는다)
export const SLOW_MS = 3000, STOP_MS = 12000;
export const MESSAGE = {
  loading: '자료를 받고 있어요.',
  slow: '평소보다 느려요. 화면에 이미 나온 예보는 그대로 쓸 수 있어요.',
  empty: '받은 자료에 보여 드릴 곳이 없어요. 날짜나 사람을 바꿔 보세요.',
  error: '자료를 받지 못했어요. 예보는 저장해 둔 자료로 그대로 쓸 수 있어요.',
  offline: '인터넷이 끊겨 있어요. 연결한 뒤 다시 불러와 주세요.',
};
/**
 * 자료를 받아 box에 상태를 보여 준다. 받으면 자료를, 못 받으면 null을 돌려준다.
 * @param {string} url 받을 주소
 * @param {{ box: HTMLElement, retry: () => void, isEmpty?: (d: any) => boolean, empty?: string, get?: typeof fetch, slowMs?: number, stopMs?: number }} o
 */
export async function loadInto(url, { box, retry, isEmpty = () => false, empty = MESSAGE.empty, get = fetch, slowMs = SLOW_MS, stopMs = STOP_MS }) {
  const stop = new AbortController();
  show(box, 'loading', MESSAGE.loading);
  const slow = setTimeout(() => show(box, 'slow', MESSAGE.slow), slowMs), cut = setTimeout(() => stop.abort(), stopMs);
  try {
    const res = await get(url, { signal: stop.signal, cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (isEmpty(data)) { show(box, 'empty', empty); return null; }
    show(box, 'done', '');
    return data;
  } catch {
    show(box, 'error', globalThis.navigator?.onLine === false ? MESSAGE.offline : MESSAGE.error, retry);
    return null;
  } finally { clearTimeout(slow); clearTimeout(cut); }
}
function show(box, state, text, retry) {
  box.dataset.state = state;
  box.setAttribute('role', state === 'error' ? 'alert' : 'status');
  box.textContent = '';
  if (!text) return;
  const p = document.createElement('p'); p.textContent = text; box.append(p);
  if (retry) { const b = document.createElement('button'); b.type = 'button'; b.dataset.retry = ''; b.textContent = '다시 불러오기'; b.addEventListener('click', e => { e.stopPropagation(); retry(); }); box.append(b); }
}
