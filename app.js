/* 내 가계부 — 화면 코드. 데이터는 본인 구글 시트(Apps Script)에 있고, 이 파일에는 데이터가 없어요. */
{
const VERSION = 7;
const GUIDE_URL = window.GUIDE_URL || '';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(Number(n) || 0).toLocaleString('ko-KR');
const won = n => fmt(n) + '원';
const money = (n, cls = '') => `<span class="money num ${cls}">${fmt(n)}<small>원</small></span>`;
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseD = s => { const m = String(s || '').match(/(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/); return m ? new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : new Date(); };
const today = () => ymd(new Date());
const WD = ['일', '월', '화', '수', '목', '금', '토'];
const store = {
  get(k, d) { try { const v = localStorage.getItem('gb:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('gb:' + k, JSON.stringify(v)); } catch (e) { /* 저장 못 해도 화면은 동작 */ } },
};

const IC = {
  home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/>',
  chart: '<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>',
  wallet: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3"/><rect x="4" y="8" width="16" height="12" rx="2.5"/><path d="M15.5 14h2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
  left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>', repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9.5v5M18 9.5v5"/>',
  pie: '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  bank: '<path d="M3 10h18L12 4zM5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>', card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
  cash: '<rect x="3" y="7" width="18" height="10" rx="2"/><circle cx="12" cy="12" r="2"/>', trend: '<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',
  loan: '<path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
};
const icon = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;

const BRANDS = [
  { re: /토스|toss/i, bg: '#0064FF', fg: '#fff', lbl: 'T' },
  { re: /카카오페이|kakaopay/i, bg: '#FEE500', fg: '#191919', lbl: 'pay', sz: 10 },
  { re: /카카오|프렌즈|저금통|입출금통장|세이프박스/i, bg: '#FEE500', fg: '#191919', lbl: 'B' },
  { re: /KB|국민|나라사랑/i, bg: '#575049', fg: '#FFBC00', lbl: 'KB', sz: 12 },
  { re: /신한|ANNIVERSE|쏠|SOL/i, bg: '#0046FF', fg: '#fff', lbl: 'S' },
  { re: /디지로카|롯데|LOCA/i, bg: '#E60012', fg: '#fff', lbl: 'L' },
  { re: /삼성화재/i, bg: '#0B4EA2', fg: '#fff', lbl: '삼성', sz: 10 },
  { re: /삼성|monimo|모니모/i, bg: '#1428A0', fg: '#fff', lbl: 'S' },
  { re: /현대/i, bg: '#111111', fg: '#fff', lbl: 'H', bd: 'rgba(255,255,255,.22)' },
  { re: /네이버|naver/i, bg: '#03C75A', fg: '#fff', lbl: 'N' },
  { re: /우리/i, bg: '#0067AC', fg: '#fff', lbl: 'W' },
  { re: /하나/i, bg: '#008485', fg: '#fff', lbl: 'H' },
  { re: /농협|NH|매직트리/i, bg: '#00A84D', fg: '#fff', lbl: 'NH', sz: 12 },
  { re: /IBK|기업/i, bg: '#005BAC', fg: '#fff', lbl: 'IBK', sz: 10 },
  { re: /케이뱅크|K\s*bank/i, bg: '#1B1C3A', fg: '#fff', lbl: 'K', bd: 'rgba(255,255,255,.16)' },
  { re: /하이패스/i, bg: '#2563EB', fg: '#fff', lbl: 'Hi', sz: 12 },
  { re: /예가람|빅머니/i, bg: '#E4007F', fg: '#fff', lbl: '예' },
  { re: /스마트저축|자동차/i, bg: '#F8FAFC', fg: '#E60012', lbl: 'smart', sz: 9 },
];
function brandBadge(name, fallbackIc = 'card', size = 38) {
  const s = String(name || '');
  const b = BRANDS.find(x => x.re.test(s));
  if (!b) return `<span class="asset-ic" style="width:${size}px;height:${size}px;border-radius:50%">${icon(fallbackIc)}</span>`;
  return `<span style="width:${size}px;height:${size}px;border-radius:50%;background:${b.bg};color:${b.fg};display:grid;place-items:center;font-weight:800;font-size:${b.sz || 15}px;letter-spacing:-.04em;flex:none;${b.bd ? 'border:1px solid ' + b.bd : ''}">${esc(b.lbl)}</span>`;
}
const isCardPay = pay => /카드|ANNIVERSE|London|LOCA|Toss One|하이패스/i.test(String(pay || '')) && !/통장|은행|머니/i.test(String(pay || ''));

const CAT_SVG = {
  '식비': '<path d="M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3v18M17 3c2 2 2 6 0 8"/>',
  '카페·간식': '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9z"/><path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2M8 5.5c0-1 .8-1.5.8-2.5M12 5.5c0-1 .8-1.5.8-2.5"/>',
  '편의점·마트': '<circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/><path d="M3 4h2.5l2 11h10.5l2-8H6.2"/>',
  '교통·차량': '<path d="M5 13l1.5-4.5A2 2 0 0 1 8.4 7h7.2a2 2 0 0 1 1.9 1.5L19 13"/><rect x="3.5" y="13" width="17" height="5" rx="2"/><path d="M6.5 18v2M17.5 18v2M7 15.5h.01M17 15.5h.01"/>',
  '쇼핑': '<path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  '통신·구독': '<rect x="6.5" y="3" width="11" height="18" rx="2.5"/><path d="M11 17.5h2"/>',
  '의료·건강': '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/><path d="M12 9v4M10 11h4"/>',
  '문화·여가': '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M10 9.5l5 2.5-5 2.5v-5z"/>',
  '생활·주거': '<path d="M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8z"/><path d="M9.5 20.5v-6h5v6"/>',
  '술·유흥': '<path d="M8 3h8l-1 6a3.5 3.5 0 0 1-6 0L8 3zM12 12.5V20M8.5 20h7"/>',
  '데이트비': '<path d="M12 20s-7.5-4.8-7.5-10.2A4.3 4.3 0 0 1 12 6.8a4.3 4.3 0 0 1 7.5 3c0 5.4-7.5 10.2-7.5 10.2z"/>',
  '보험': '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9.5 12l1.8 1.8 3.5-3.8"/>',
  '뷰티·미용': '<path d="M12 3l1.8 4.8L18.5 9.5l-4.7 1.7L12 16l-1.8-4.8L5.5 9.5l4.7-1.7L12 3z"/><path d="M18.5 16l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z"/>',
  '경조·선물': '<rect x="3.5" y="9" width="17" height="11" rx="2"/><path d="M3.5 13h17M12 9v11M12 9H8.5a2 2 0 1 1 0-4c2.2 0 3.5 4 3.5 4zm0 0h3.5a2 2 0 1 0 0-4C13.3 5 12 9 12 9z"/>',
  '여행·숙박': '<path d="M3.5 11.5l17-7-5.5 16-3.5-6.5-8-2.5z"/><path d="M11.5 14l9-9.5"/>',
  '출장': '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2M3.5 12.5h17"/>',
  '금융': '<path d="M3.5 9.5L12 4l8.5 5.5M5.5 10v8M10 10v8M14 10v8M18.5 10v8M3.5 20h17"/>',
  '이체': '<path d="M7 7h12l-3-3M17 17H5l3 3"/>',
  '수입': '<path d="M4 16l5.5-5.5 4 4L20 8M15 8h5v5"/>',
  '기타': '<circle cx="6.5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="17.5" cy="12" r="1.5"/>',
};
function catIcon(c, colored = true) {
  const s = String(c || '');
  let p = CAT_SVG[s];
  if (!p) {
    if (/마트|편의점|장보/.test(s)) p = CAT_SVG['편의점·마트'];
    else if (/식|밥|배달|음식/.test(s)) p = CAT_SVG['식비'];
    else if (/카페|커피|간식|디저트/.test(s)) p = CAT_SVG['카페·간식'];
    else if (/차|교통|주유|택시/.test(s)) p = CAT_SVG['교통·차량'];
    else if (/쇼핑|패션|옷/.test(s)) p = CAT_SVG['쇼핑'];
    else if (/데이트|연애|커플/.test(s)) p = CAT_SVG['데이트비'];
    else if (/보험|금융|은행|대출/.test(s)) p = CAT_SVG['금융'];
    else if (/여행|숙박|호텔/.test(s)) p = CAT_SVG['여행·숙박'];
    else p = '<path d="M4 7a2 2 0 0 1 2-2h5.2a2 2 0 0 1 1.4.6l6.8 6.8a2 2 0 0 1 0 2.8l-4.2 4.2a2 2 0 0 1-2.8 0L5.6 12.6A2 2 0 0 1 5 11.2V7z"/><circle cx="9" cy="9" r="1"/>';
  }
  return `<svg class="cat-ic" viewBox="0 0 24 24" aria-hidden="true" style="${colored ? 'color:' + catColor(c) : ''}">${p}</svg>`;
}
const CAT_COLOR = { '식비': '#ff7a59', '카페·간식': '#d9915b', '편의점·마트': '#22c55e', '교통·차량': '#3182f6', '쇼핑': '#a855f7', '통신·구독': '#06b6d4',
  '의료·건강': '#f43f5e', '문화·여가': '#f59e0b', '생활·주거': '#94a3b8', '술·유흥': '#ec4899', '데이트비': '#fb7185', '보험': '#6366f1',
  '뷰티·미용': '#e879f9', '경조·선물': '#eab308', '여행·숙박': '#14b8a6', '출장': '#0ea5e9', '금융': '#84cc16', '이체': '#64748b', '수입': '#3b82f6', '기타': '#8b95a1' };
const catColor = c => CAT_COLOR[c] || ['#6f7cff', '#3fb5a3', '#e07b39', '#c25bd6', '#58a55c'][[...String(c)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 5];
const DEFAULT_CATS = ['식비', '카페·간식', '편의점·마트', '교통·차량', '쇼핑', '통신·구독', '의료·건강', '문화·여가', '생활·주거', '술·유흥', '이체', '수입', '기타'];
const DEFAULT_SETTINGS = { startDay: 1, salary: { amount: 0, day: 25 }, budget: 0, catBudgets: {}, customCats: [], assets: [], recurring: [], notify: { each: true, budget: true, nightly: true }, onboardingHidden: false, cashGoal: null };

// 양력 공휴일 + 2026·2027 음력 공휴일
const HOL = { '01-01': '신정', '03-01': '삼일절', '05-05': '어린이날', '06-06': '현충일', '08-15': '광복절', '10-03': '개천절', '10-09': '한글날', '12-25': '성탄절',
  '2026-02-16': '설날', '2026-02-17': '설날', '2026-02-18': '설날', '2026-05-24': '부처님오신날', '2026-09-24': '추석', '2026-09-25': '추석', '2026-09-26': '추석',
  '2027-02-06': '설날', '2027-02-07': '설날', '2027-02-08': '설날', '2027-05-13': '부처님오신날', '2027-09-14': '추석', '2027-09-15': '추석', '2027-09-16': '추석' };
const holiday = d => HOL[d] || HOL[d.slice(5)] || '';

// ── 상태 ──
let cfg = store.get('cfg', { server: '', key: '', demo: false });
const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const isDemo = () => !cfg.server || !cfg.key || cfg.demo;
let S = { rows: [], pending: [], rules: {}, settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)), cats: DEFAULT_CATS, vapid: '', devices: 0 };
const now0 = new Date();
let ui = { tab: (location.hash.slice(1) || 'home'), pOff: 0, calY: now0.getFullYear(), calM: now0.getMonth(), calMode: 'month', sel: today(), showPlan: true, sOff: 0, sAll: false, range: 6,
  hide: store.get('hide', false), loading: false, err: '', lastLoad: 0, q: '' };
if (!['home', 'cal', 'stats', 'assets', 'settings'].includes(ui.tab)) ui.tab = 'home';
let theme = store.get('theme', 'dark');

function applyTheme() {
  const t = theme === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : theme;
  document.documentElement.dataset.theme = t;
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'light' ? '#f3f4f6' : '#0d1322';
}
applyTheme();

// ── 예시 데이터 (연결 전 미리보기) ──
function demoData() {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const shops = [['스타벅스 역삼점', '카페·간식', 4500, 'KB국민카드'], ['메가MGC커피', '카페·간식', 2000, '토스'], ['GS25 선릉점', '편의점·마트', 6800, '현대카드'],
    ['김밥천국', '식비', 8500, 'KB국민카드'], ['배달의민족', '식비', 23000, '현대카드'], ['교촌치킨', '식비', 26000, '카카오뱅크'], ['카카오T 택시', '교통·차량', 12400, 'KB국민카드'],
    ['티머니 교통', '교통·차량', 1500, '신한카드'], ['쿠팡', '쇼핑', 32900, '현대카드'], ['올리브영', '쇼핑', 18700, '토스'], ['이마트', '편의점·마트', 64300, '신한카드'],
    ['CGV 강남', '문화·여가', 15000, 'KB국민카드'], ['연세내과의원', '의료·건강', 7600, '카카오뱅크'], ['호프집 맥주창고', '술·유흥', 42000, '현대카드']];
  const rows = []; const t = new Date();
  for (let back = 5; back >= 0; back--) {
    const y = t.getFullYear(), m = t.getMonth() - back;
    const last = back === 0 ? t.getDate() : new Date(y, m + 1, 0).getDate();
    const past = d => back > 0 || d <= t.getDate();
    if (past(25)) rows.push({ id: 'd' + back + 'sal', date: ymd(new Date(y, m, 25)) + 'T09:00', kind: '수입', amount: 3200000, currency: 'KRW', merchant: '월급', category: '수입', payment: '카카오뱅크', auto: true });
    if (past(5)) rows.push({ id: 'd' + back + 'net', date: ymd(new Date(y, m, 5)) + 'T07:00', kind: '지출', amount: 17000, currency: 'KRW', merchant: '넷플릭스', category: '통신·구독', payment: '현대카드', auto: true });
    if (past(10)) rows.push({ id: 'd' + back + 'rent', date: ymd(new Date(y, m, 10)) + 'T10:00', kind: '이체', amount: 550000, currency: 'KRW', merchant: '집주인', category: '이체', payment: '카카오뱅크', auto: true });
    for (let d = 1; d <= last; d++) {
      const n = Math.floor(rnd() * 3.2);
      for (let k = 0; k < n; k++) {
        const s = shops[Math.floor(rnd() * shops.length)];
        const amt = Math.round(s[2] * (0.7 + rnd() * 0.7) / 100) * 100;
        rows.push({ id: `d${back}-${d}-${k}`, date: `${ymd(new Date(y, m, d))}T${pad(8 + Math.floor(rnd() * 14))}:${pad(Math.floor(rnd() * 60))}`, kind: '지출', amount: amt, currency: 'KRW', merchant: s[0], category: s[1], payment: s[3], installment: '일시불', auto: true,
          raw: `${s[3]} 승인\n홍*동님\n${fmt(amt)}원 일시불\n${s[0]}` });
      }
    }
  }
  const nowKey = ymd(t) + 'T' + pad(t.getHours()) + ':' + pad(t.getMinutes());
  for (let i = rows.length - 1; i >= 0; i--) if (/^d\d-/.test(rows[i].id) && rows[i].date > nowKey) rows.splice(i, 1);
  rows.push({ id: 'dcx', date: today() + 'T08:10', kind: '취소', amount: 4500, currency: 'KRW', merchant: '스타벅스 역삼점', category: '카페·간식', payment: 'KB국민카드', auto: true, status: '확인필요', raw: 'KB국민카드 승인취소\n스타벅스 역삼점 4,500원 취소' });
  rows.push({ id: 'dunk', date: today() + 'T07:40', kind: '지출', amount: 9900, currency: 'KRW', merchant: '(가게 모름)', category: '기타', payment: '하나카드', auto: true, status: '확인필요', raw: '하나카드 승인 9,900원 일시불' });
  rows.push({ id: 'dusd', date: today() + 'T03:12', kind: '지출', amount: 20, currency: 'USD', merchant: 'OPENAI', category: '통신·구독', payment: '현대카드', auto: true });
  return { rows, rules: {}, cats: DEFAULT_CATS, vapid: '', devices: 0,
    settings: Object.assign(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)), {
      salary: { amount: 3200000, day: 25 }, budget: 1500000, catBudgets: { '식비': 400000, '카페·간식': 80000 },
      assets: [{ id: 'a1', name: '카카오뱅크 통장', type: '통장', balance: 4200000, link: '카카오뱅크', since: ymd(new Date(t.getFullYear(), t.getMonth() - 6, 1)) },
        { id: 'a2', name: '현대카드', type: '카드', balance: 0, link: '현대카드', since: ymd(new Date(t.getFullYear(), t.getMonth(), 1)) },
        { id: 'a3', name: '적금', type: '투자', balance: 6000000, link: '', since: '' }],
      recurring: [{ id: 'r1', name: '월세', amount: 550000, day: 10, kind: '이체', category: '이체' }, { id: 'r2', name: '넷플릭스', amount: 17000, day: 5, kind: '지출', category: '통신·구독' },
        { id: 'r3', name: '휴대폰 요금', amount: 59000, day: 27, kind: '지출', category: '통신·구독' }],
    }) };
}

// ── 서버 통신 ──
async function api(action, body) {
  if (isDemo()) return demoApi(action, body || {});
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 25000);
  try {
    let r;
    if (['load', 'ping', 'inbox'].includes(action)) {
      r = await fetch(`${cfg.server}?action=${action}&key=${encodeURIComponent(cfg.key)}&_=${Date.now()}`, { signal: ctl.signal });
    } else {
      r = await fetch(cfg.server, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ key: cfg.key, action }, body || {})) });
    }
    const j = await r.json();
    if (!j.ok) throw new Error(j.error === 'key' ? '비밀 키가 맞지 않아요' : (j.error || '서버 오류'));
    return j;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('서버가 답하지 않아요');
    if (e instanceof TypeError) throw new Error('서버에 연결하지 못했어요. 주소를 확인해 주세요');
    throw e;
  } finally { clearTimeout(tm); }
}
function demoApi(action, b) {
  const D = store.get('demo', null) || demoData();
  const save = () => store.set('demo', D);
  if (action === 'load' || action === 'ping') return Object.assign({ ok: true, version: VERSION }, D);
  if (action === 'save') {
    const t = Object.assign({}, b.tx); if (!t.id) t.id = 'm' + Date.now().toString(36);
    const i = D.rows.findIndex(r => r.id === t.id); if (i >= 0) D.rows[i] = Object.assign(D.rows[i], t); else D.rows.push(Object.assign({ auto: false }, t));
    if (b.learn && t.merchant) D.rules[t.merchant] = t.category; save(); return { ok: true, id: t.id };
  }
  if (action === 'delete') { if (b.undo && b.row) D.rows.push(b.row); else D.rows = D.rows.filter(r => r.id !== b.id); save(); return { ok: true }; }
  if (action === 'settings') { D.settings = Object.assign(D.settings, b.settings); save(); return { ok: true }; }
  if (action === 'setRule') { D.rules[b.keyword] = b.category; save(); return { ok: true, rules: D.rules }; }
  if (action === 'delRule') { delete D.rules[b.keyword]; save(); return { ok: true, rules: D.rules }; }
  if (action === 'reapplyRules') { return { ok: true, updated: 0 }; }
  if (action === 'testpush' || action === 'subscribe') throw new Error('미리보기에서는 알림을 보낼 수 없어요');
  return { ok: true };
}
async function load(quiet) {
  if (!quiet) { ui.loading = true; render(); }
  try {
    const j = await api('load');
    const allRows = (j.rows || []).filter(r => r.status !== '확인필요');
    S = { rows: allRows, pending: (j.rows || []).filter(r => r.status === '확인필요'), rules: j.rules || {}, settings: Object.assign(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)), j.settings || {}), cats: j.cats || DEFAULT_CATS, vapid: j.vapid || '', devices: j.devices || 0 };
    S.settings.notify = Object.assign({}, DEFAULT_SETTINGS.notify, S.settings.notify || {});
    if (!isDemo()) store.set('cache', S);
    ui.err = ''; ui.lastLoad = Date.now();
  } catch (e) { ui.err = e.message; }
  ui.loading = false; render();
}

// ── 계산 ──
const sign = r => r.kind === '지출' ? 1 : r.kind === '취소' ? -1 : 0;
function periodRange(off) {
  const sd = S.settings.startDay || 1, t = new Date();
  let y = t.getFullYear(), m = t.getMonth(); if (t.getDate() < sd) m--;
  m += off;
  const s = new Date(y, m, sd), e = new Date(y, m + 1, sd), last = new Date(y, m + 1, sd - 1);
  const label = sd === 1 ? `${s.getMonth() + 1}/1~${last.getMonth() + 1}/${last.getDate()}` : `${s.getMonth() + 1}/${s.getDate()}~${last.getMonth() + 1}/${last.getDate()}`;
  const name = sd === 1 ? `${s.getFullYear()}년 ${s.getMonth() + 1}월` : `${s.getMonth() + 1}월 ${sd}일 기간`;
  return { s: ymd(s), e: ymd(e), label, name, days: Math.round((e - s) / 864e5), start: s, end: e };
}
const inRange = (r, s, e) => { const d = String(r.date).slice(0, 10); return d >= s && d < e; };
function sums(s, e) {
  const o = { inc: 0, out: 0, xfer: 0, cats: {}, pays: {}, shops: {}, foreign: [], n: 0 };
  for (const r of S.rows) {
    if (!inRange(r, s, e)) continue;
    if ((r.currency || 'KRW') !== 'KRW') { o.foreign.push(r); continue; }
    const a = Number(r.amount) || 0;
    if (r.kind === '수입') o.inc += a;
    else if (r.kind === '이체') o.xfer += a;
    else { const v = sign(r) * a; o.out += v; o.n++; o.cats[r.category || '기타'] = (o.cats[r.category || '기타'] || 0) + v; o.pays[r.payment || '기타'] = (o.pays[r.payment || '기타'] || 0) + v; o.shops[r.merchant] = (o.shops[r.merchant] || 0) + v; }
  }
  return o;
}
// ── 고정비(정기) 자동 매칭과 생활비·고정비 분리 ──
// 이름(또는 '가게 이름에 들어가는 단어')의 핵심 단어가 가게·메모에 있는 지출만 한 항목에 한 건씩 연결한다.
// 금액이 같으면 우선하고, 단어가 맞지 않으면 추측해서 붙이지 않는다.
const REC_GENERIC = ['보험', '서비스', '휴대폰', '요금', '구독', '정기', '매달', '매월', '결제', '자동', '이체', '납부', '비용', '월'];
function recKeywords(r) {
  const norm = s => String(s == null ? '' : s).toLowerCase().replace(/[\s().,\/\\\-_·+]/g, '');
  const toks = String(r.match || r.name || '').split(/[\s().,\/\\\-_·+]+/).map(norm).filter(t => t.length >= 2);
  const core = toks.filter(t => !REC_GENERIC.includes(t));
  if (core.length) return core;
  const joined = toks.join('');
  return joined.length >= 2 && joined.length <= 12 && !REC_GENERIC.includes(joined) ? [joined] : [];
}
function matchRecurring(items, rows) {
  const norm = s => String(s == null ? '' : s).toLowerCase().replace(/[\s().,\/\\\-_·+]/g, '');
  const cands = rows.filter(r => r.kind === '지출' && (r.currency || 'KRW') === 'KRW')
    .map(r => ({ r, amt: Number(r.amount) || 0, hay: norm((r.merchant || '') + ' ' + (r.memo || '')) }));
  const pairs = [];
  items.forEach((it, i) => {
    const kws = recKeywords(it), amt = Number(it.amount) || 0;
    if (!kws.length) return;
    cands.forEach((c, j) => {
      const hit = kws.filter(k => c.hay.includes(k)).length;
      if (!hit) return;
      const diff = amt > 0 ? Math.abs(c.amt - amt) / amt : 1;
      pairs.push({ i, j, score: hit * 1000 + (amt > 0 && c.amt === amt ? 5000 : 0) - Math.min(999, Math.round(diff * 100)) });
    });
  });
  pairs.sort((a, b) => b.score - a.score || a.i - b.i || a.j - b.j);
  const usedItem = new Set(), usedRow = new Set(), out = new Map();
  for (const p of pairs) {
    if (usedItem.has(p.i) || usedRow.has(p.j)) continue;
    usedItem.add(p.i); usedRow.add(p.j); out.set(p.i, cands[p.j]);
  }
  return out;
}
function budgetSplit(rows, st, s, e, totalOut) {
  const inP = r => { const d = String(r.date || '').slice(0, 10); return d >= s && d < e; };
  const items = (st.recurring || []).filter(r => (r.kind || '지출') === '지출');
  const fixedTotal = items.reduce((a, r) => a + (Number(r.amount) || 0), 0);
  const matched = matchRecurring(items, (rows || []).filter(inP));
  const paidIdx = new Set(matched.keys());
  let fixedPaid = 0; matched.forEach(c => { fixedPaid += c.amt; });
  const fixedRemainCount = items.length - paidIdx.size;
  const fixedRemainAmt = items.reduce((a, r, i) => a + (paidIdx.has(i) ? 0 : (Number(r.amount) || 0)), 0);
  const budget = Math.max(0, Number(st.budget) || 0);
  const varBudget = Math.max(0, budget - fixedTotal);
  const varSpent = Math.max(0, (Number(totalOut) || 0) - fixedPaid);
  const matchedList = [...matched.entries()].sort((a, b) => a[0] - b[0]).map(([i, c]) => ({ name: items[i].name, amount: Number(items[i].amount) || 0, merchant: c.r.merchant, paid: c.amt, date: String(c.r.date || '').slice(0, 10) }));
  return { budget, fixedTotal, fixedPaid, fixedCount: items.length, fixedPaidCount: paidIdx.size, fixedRemainAmt, fixedRemainCount, varBudget, varSpent, matchedList };
}
const sortRows = rows => rows.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
// 기준일 비교: 'YYYY-MM-DD'면 날짜만, 'YYYY-MM-DDTHH:MM'면 시·분까지 비교 (공백은 T로 통일)
function assetSinceExcluded(sinceRaw, dateRaw) {
  const since = String(sinceRaw || '').trim().replace(' ', 'T');
  if (!since) return false;
  const d = String(dateRaw || '').replace(' ', 'T');
  return since.indexOf('T') >= 0 ? d.slice(0, since.length) < since : d.slice(0, 10) < since;
}
function assetValue(a) {
  let v = Number(a.balance) || 0;
  if (a.link) for (const r of S.rows) {
    if ((r.currency || 'KRW') !== 'KRW' || r.payment !== a.link || assetSinceExcluded(a.since, r.date)) continue;
    const x = Number(r.amount) || 0;
    if (a.type === '카드') v += r.kind === '지출' ? x : r.kind === '취소' ? -x : 0;
    else if (a.type !== '대출') v += r.kind === '수입' || r.kind === '취소' ? x : -x;
  }
  return v;
}
const isDebt = a => a.type === '카드' || a.type === '대출';
const isCashAsset = a => a.type === '통장' || a.type === '현금';
const cashAssets = () => (S.settings.assets || []).filter(isCashAsset);
const cashTotal = () => cashAssets().reduce((s, a) => s + assetValue(a), 0);
const netWorth = () => (S.settings.assets || []).reduce((s, a) => s + (isDebt(a) ? -1 : 1) * assetValue(a), 0);
// 기준일까지 남은 날 (Asia/Seoul 오늘 기준)
function ddayText(due) {
  const m = String(due || '').match(/(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return '';
  const k = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).match(/(\d{4})-(\d{2})-(\d{2})/);
  const n = Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - Date.UTC(+k[1], +k[2] - 1, +k[3])) / 864e5);
  return n > 0 ? `D-${n}` : n === 0 ? 'D-Day' : `D+${-n}`;
}
// 홈 현재 현금 카드 아래 목표/부족액 한 줄 (settings.cashGoal)
function cashGoalLine(cashNow) {
  const g = S.settings.cashGoal || {};
  const amount = Number(g.amount) || 0;
  if (!(amount > 0)) return '';
  const diff = amount - cashNow, dd = ddayText(g.due), lbl = String(g.label || '').trim() || '목표 금액';
  const pre = dd ? dd + ' · ' : '';
  if (diff > 0) return `<p class="cash-goal money num">${esc(pre + lbl + '까지')} <b>${fmt(diff)}원 부족</b></p>`;
  return `<p class="cash-goal ok money num">${esc(pre + lbl + ' 준비 완료!')}</p>`;
}

// ── 화면 그리기 ──
const TABS = [['home', '홈', 'home'], ['cal', '달력', 'cal'], ['stats', '통계', 'chart'], ['assets', '자산', 'wallet'], ['settings', '설정', 'gear']];
function render() {
  document.body.classList.toggle('hide-amt', !!ui.hide);
  const app = $('#app');
  const focused = document.activeElement && app.contains(document.activeElement) && document.activeElement.id;
  app.innerHTML = (V[ui.tab] || V.home)();
  if (focused) { const f = document.getElementById(focused); if (f) f.focus(); }
  $('#tabs').hidden = false;
  $('#tabs .in2').innerHTML = TABS.map(([id, n, ic]) => `<button data-act="tab" data-v="${id}" ${ui.tab === id ? 'aria-current="page"' : ''}>${icon(ic)}${n}</button>`).join('');
  $('#fab').hidden = true;
}
const banner = () => (isDemo() ? `<div class="banner">예시 데이터예요. 설정에서 내 시트를 연결하세요.</div>` : '') +
  (ui.err ? `<div class="banner">${esc(ui.err)} <button data-act="reload" style="color:var(--accent);font-weight:700;margin-left:6px">다시 시도</button></div>` : '');

function txRow(r) {
  const neg = r.kind === '지출' || r.kind === '이체';
  const amt = (r.currency || 'KRW') === 'KRW' ? `${r.kind === '수입' || r.kind === '취소' ? '+' : '-'}${fmt(r.amount)}원` : `${esc(r.currency)} ${Number(r.amount).toLocaleString('ko-KR', { maximumFractionDigits: 2 })}`;
  const t = String(r.date).slice(11, 16);
  const tag = r.kind === '취소' ? '<span class="tag">취소</span>' : r.kind === '이체' ? '<span class="tag">이체</span>' : r.merchant === '(가게 모름)' ? '<span class="tag warn">확인 필요</span>' : (r.currency || 'KRW') !== 'KRW' ? '<span class="tag">해외</span>' : '';
  return `<button class="tx" data-act="edit" data-id="${esc(r.id)}"><span class="dot" style="background:color-mix(in srgb,${catColor(r.category)} 16%,var(--bg2));color:${catColor(r.category)}">${catIcon(r.category, false)}</span>
    <span class="m"><b>${esc(r.merchant)}${tag}</b><span class="small muted">${esc(t)} · ${esc(r.category)}${r.payment ? ' · ' + esc(r.payment) : ''}${r.installment && r.installment !== '일시불' ? ' · ' + esc(r.installment) : ''}</span></span>
    <span class="a money num ${r.kind === '수입' || r.kind === '취소' ? 'in' : ''}">${amt}</span></button>`;
}
// ── 확인 대기 (서버에서 상태가 '확인필요'로 온 애매한 알림) ──
function pendRow(r) {
  const dt = parseD(r.date), t = String(r.date).slice(11, 16);
  const amt = (r.currency || 'KRW') === 'KRW' ? `${r.kind === '수입' || r.kind === '취소' ? '+' : '-'}${fmt(r.amount)}원` : `${esc(r.currency)} ${Number(r.amount).toLocaleString('ko-KR', { maximumFractionDigits: 2 })}`;
  const rawLine = String(r.raw || '').replace(/\s+/g, ' ').trim().slice(0, 70);
  const label = r.kind === '취소' ? '취소 반영' : r.kind === '수입' ? '수입 반영' : '지출 반영';
  const meta = [r.kind, r.category, r.payment].filter(Boolean).map(esc).join(' · ');
  return `<div class="pend-item">
    <button class="tx" data-act="edit" data-id="${esc(r.id)}"><span class="dot" style="background:color-mix(in srgb,${catColor(r.category)} 16%,var(--bg2));color:${catColor(r.category)}">${catIcon(r.category, false)}</span>
      <span class="m"><b>${esc(r.merchant || '(가게 모름)')}<span class="tag warn">확인 필요</span></b><span class="small muted">${dt.getMonth() + 1}/${dt.getDate()} ${esc(t)} · ${meta}</span>${rawLine ? `<span class="raw-line">${esc(rawLine)}</span>` : ''}</span>
      <span class="a money num ${r.kind === '수입' || r.kind === '취소' ? 'in' : ''}">${amt}</span></button>
    <div class="pend-btns"><button class="btn pri" data-act="pendOk" data-id="${esc(r.id)}">${label}</button><button class="btn" data-act="pendXfer" data-id="${esc(r.id)}">이체</button><button class="btn danger" data-act="pendDel" data-id="${esc(r.id)}">삭제</button></div>
  </div>`;
}
function pendingCard() {
  const list = sortRows(S.pending || []);
  if (!list.length) return '';
  const shown = ui.pendAll ? list : list.slice(0, 2);
  return `<div class="card sec pend" id="pending-card">
    <div class="row between"><div class="row" style="gap:8px"><h2>확인 대기</h2><span class="badge near num">${list.length}건</span></div><span class="small muted">예산 제외</span></div>
    ${shown.map(pendRow).join('')}
    ${list.length > 2 ? `<button type="button" class="btn" style="margin-top:6px;background:none" data-act="pendAll">${ui.pendAll ? '접기' : `${list.length - 2}건 더 보기`}</button>` : ''}</div>`;
}
async function pendAct(id, mode) {
  const r = (S.pending || []).find(x => x.id === id); if (!r) return;
  const idx = S.pending.indexOf(r);
  if (mode === 'del') {
    S.pending = S.pending.filter(x => x.id !== id); render();
    try { await api('delete', { id }); cacheNow(); toast('삭제했어요'); }
    catch (e) { S.pending.splice(idx, 0, r); render(); toast('삭제하지 못했어요: ' + e.message); }
    return;
  }
  const v = mode === 'xfer' ? { kind: '이체', category: '이체', status: '' } : { status: '' };
  const tx = Object.assign({}, r, v, { id: r.id });
  S.pending = S.pending.filter(x => x.id !== id); S.rows.push(Object.assign({}, r, v)); render();
  try { await api('save', { tx }); cacheNow(); toast(mode === 'xfer' ? '이체로 확정했어요' : (r.kind === '취소' ? '취소로 반영했어요' : r.kind === '수입' ? '수입으로 반영했어요' : '지출로 반영했어요')); }
  catch (e) { S.rows = S.rows.filter(x => x.id !== id); S.pending.splice(idx, 0, r); render(); toast('저장하지 못했어요: ' + e.message); }
}
function grouped(rows, limit) {
  const list = sortRows(rows).slice(0, limit || 9999);
  if (!list.length) return `<div class="empty">아직 기록이 없어요</div>`;
  let out = '', cur = '';
  for (const r of list) {
    const d = String(r.date).slice(0, 10);
    if (d !== cur) {
      cur = d; const dt = parseD(d);
      const daySum = list.filter(x => String(x.date).slice(0, 10) === d && (x.currency || 'KRW') === 'KRW').reduce((s, x) => s + sign(x) * x.amount, 0);
      out += `<div class="day-h"><span>${dt.getMonth() + 1}월 ${dt.getDate()}일 ${WD[dt.getDay()]}요일${d === today() ? ' · 오늘' : ''}</span><span class="money num">${daySum ? '-' + fmt(daySum) + '원' : ''}</span></div>`;
    }
    out += txRow(r);
  }
  return out;
}

// 긴 금액은 글자를 줄여 한 줄에 들어가게
const longCls = n => { const l = fmt(n).length; return l >= 13 ? ' xlong' : l >= 10 ? ' long' : ''; };

// ── 달력 칸: 작은 금액, 주 합계 열 ──
const cFmt = n => n >= 1e8 ? (Math.round(n / 1e7) / 10).toLocaleString('ko-KR') + '억' : n >= 1e6 ? fmt(n / 1e4) + '만' : n >= 1e4 ? (Math.round(n / 1e3) / 10) + '만' : fmt(n);
function dayTotals(s, e) {
  const by = {};
  for (const r of S.rows) { const d = String(r.date).slice(0, 10); if (d < s || d >= e || (r.currency || 'KRW') !== 'KRW') continue; const o = by[d] || (by[d] = { out: 0, inc: 0 }); if (r.kind === '수입') o.inc += Number(r.amount) || 0; else if (r.kind !== '이체') o.out += sign(r) * (Number(r.amount) || 0); }
  return by;
}
const plansOn = (d, showPlan) => showPlan && d >= today() ? (S.settings.recurring || []).filter(x => { const dt = parseD(d), dim = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate(); return Number(x.day) === dt.getDate() || (Number(x.day) > dim && dt.getDate() === dim); }) : [];
// s~e(끝 제외) 기간을 일요일부터 한 주씩 그린다. blank: 기간 밖 칸을 비울지
function calGrid(s, e, o = {}) {
  const by = dayTotals(s, e), t = today(), start = parseD(s), last = new Date(parseD(e).getTime() - 864e5);
  const g0 = new Date(start.getFullYear(), start.getMonth(), start.getDate() - start.getDay());
  const crossMonth = start.getDate() !== 1;
  let html = WD.map(w => `<div class="wd">${w}</div>`).join('') + '<div class="wd wt-h">주</div>', wk = 0;
  for (let i = 0; ; i++) {
    const dt = new Date(g0.getFullYear(), g0.getMonth(), g0.getDate() + i), d = ymd(dt);
    if (i % 7 === 0 && dt > last) break;
    const inP = d >= s && d < e;
    if (!inP) { html += '<div class="d blank"></div>'; }
    else {
      const v = by[d], hn = holiday(d), pl = plansOn(d, o.plan);
      if (v) wk += v.out;
      const cls = ['d', dt.getDay() === 0 ? 'sun' : '', dt.getDay() === 6 ? 'sat' : '', d === t ? 'today' : '', d === o.sel ? 'sel' : '', hn ? 'hol' : '', d > t ? 'fut' : ''].join(' ');
      const num = crossMonth && dt.getDate() === 1 ? `${dt.getMonth() + 1}/1` : dt.getDate();
      html += `<button class="${cls}" data-act="day" data-v="${d}" aria-label="${dt.getMonth() + 1}월 ${dt.getDate()}일${v && v.out ? ' 지출 ' + fmt(v.out) + '원' : ''}"><span class="n">${num}</span>${o.full && hn ? `<span class="hn">${esc(hn)}</span>` : ''}${v && v.inc ? `<span class="p money num">+${cFmt(v.inc)}</span>` : ''}${v && v.out > 0 ? `<span class="o money num">${cFmt(v.out)}</span>` : ''}${pl.length ? (o.full ? `<span class="plan">예정 ${pl.length}</span>` : '<span class="plan-dot" aria-hidden="true"></span>') : ''}</button>`;
    }
    if (i % 7 === 6) { html += `<div class="wt money num">${wk > 0 ? cFmt(wk) : ''}</div>`; wk = 0; }
  }
  return `<div class="cal wk">${html}</div>`;
}
// 오늘까지 쓴 돈(미래 날짜 제외)
const outUntil = (s, e) => { let v = 0; for (const r of S.rows) { if (!inRange(r, s, e) || (r.currency || 'KRW') !== 'KRW' || r.kind === '수입' || r.kind === '이체') continue; v += sign(r) * (Number(r.amount) || 0); } return v; };
// 지난 기간과 비교: 현재 기간이면 같은 날짜까지, 지난 기간이면 전체
function compareLast(p, off) {
  const q = periodRange(off - 1);
  if (!S.rows.some(r => inRange(r, q.s, q.e) && r.kind !== '수입' && r.kind !== '이체')) return null;
  let cur, prev;
  if (off === 0) {
    const n = Math.floor((new Date() - p.start) / 864e5) + 1;
    const cut = ymd(new Date(Math.min(q.end.getTime(), new Date(q.start.getFullYear(), q.start.getMonth(), q.start.getDate() + n).getTime())));
    cur = outUntil(p.s, ymd(new Date(Date.now() + 864e5))); prev = outUntil(q.s, cut);
  } else { cur = outUntil(p.s, p.e); prev = outUntil(q.s, q.e); }
  return { diff: cur - prev, q, now: off === 0 };
}
function cmpLine(c) {
  if (!c) return '';
  const a = Math.abs(c.diff), when = c.now ? '지난달 이맘때' : '지난달';
  if (a < 1000) return `<span class="cmp">${when}와 비슷해요</span>`;
  return c.diff < 0 ? `<span class="cmp good money num">${when}보다 ${won(a)} 덜 ${c.now ? '쓰는 중' : '썼어요'}</span>` : `<span class="cmp bad money num">${when}보다 ${won(a)} 더 ${c.now ? '쓰는 중' : '썼어요'}</span>`;
}
// 누적 지출 흐름: 이번 기간(실선), 지난 기간(점선), 예산(빨간 점선)
function paceChart(p, off, budget) {
  const q = periodRange(off - 1), N = p.days;
  const cum = (s, days, upto) => { const by = dayTotals(s, ymd(new Date(parseD(s).getTime() + (days + 1) * 864e5))); const a = []; let v = 0; for (let i = 0; i < Math.min(days, upto); i++) { const d = ymd(new Date(parseD(s).getFullYear(), parseD(s).getMonth(), parseD(s).getDate() + i)); v += Math.max(0, (by[d] || {}).out || 0); a.push(v); } return a; };
  const elapsed = off === 0 ? Math.min(N, Math.floor((new Date() - p.start) / 864e5) + 1) : N;
  const cur = cum(p.s, N, elapsed);
  const hasPrev = S.rows.some(r => inRange(r, q.s, q.e) && r.kind !== '수입' && r.kind !== '이체');
  const prev = hasPrev ? cum(q.s, q.days, q.days) : [];
  const mx = Math.max(budget || 0, cur[cur.length - 1] || 0, prev[prev.length - 1] || 0) * 1.08;
  if (!(mx > 0) || !cur.length) return '';
  const W = 320, H = 64, X = i => (N <= 1 ? 0 : i / (N - 1)) * W, Y = v => H - 3 - v / mx * (H - 8);
  const path = a => a.map((v, i) => (i ? 'L' : 'M') + X(Math.min(i, N - 1)).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ');
  const lastX = X(cur.length - 1), lastY = Y(cur[cur.length - 1]);
  const area = path(cur) + ` L${lastX.toFixed(1)},${H} L0,${H} Z`;
  return `<div class="pace-box" role="img" aria-label="누적 지출 흐름${hasPrev ? ', 지난달과 비교' : ''}">
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      ${budget > 0 ? `<line x1="0" x2="${W}" y1="${Y(budget).toFixed(1)}" y2="${Y(budget).toFixed(1)}" class="pc-bud" vector-effect="non-scaling-stroke"/>` : ''}
      ${prev.length ? `<path d="${path(prev)}" class="pc-prev" vector-effect="non-scaling-stroke"/>` : ''}
      <path d="${area}" class="pc-area"/><path d="${path(cur)}" class="pc-cur" vector-effect="non-scaling-stroke"/>
    </svg><i class="pc-dot" style="left:${(lastX / W * 100).toFixed(1)}%;top:${(lastY / H * 100).toFixed(1)}%"></i></div>
    <div class="pc-leg small muted"><span><i class="l-cur"></i>${off === 0 ? '이번 달' : '이 기간'}</span>${prev.length ? '<span><i class="l-prev"></i>지난달</span>' : ''}${budget > 0 ? '<span><i class="l-bud"></i>예산</span>' : ''}</div>`;
}
function dayCard(sel, allow) {
  const rows = sortRows(S.rows.filter(r => String(r.date).slice(0, 10) === sel)), pl = plansOn(sel, ui.showPlan), dt = parseD(sel);
  const v = rows.filter(r => (r.currency || 'KRW') === 'KRW' && r.kind !== '수입' && r.kind !== '이체').reduce((a, r) => a + sign(r) * r.amount, 0);
  return `<div class="card sec day-card"><div class="row between"><h2>${dt.getMonth() + 1}월 ${dt.getDate()}일 ${WD[dt.getDay()]}요일${sel === today() ? ' <span class="muted" style="font-weight:600">· 오늘</span>' : ''}</h2><span class="money num muted">${v > 0 ? '-' + won(v) : ''}</span></div>
    ${allow || ''}
    ${pl.map(x => `<div class="tx" style="opacity:.65"><span class="dot" style="background:transparent;border:1.5px dashed var(--mute);color:var(--sub)">${icon('repeat')}</span><span class="m"><b>${esc(x.name)} <span class="tag">예정</span></b><span class="small muted">매달 ${esc(x.day)}일</span></span><span class="a money num">-${fmt(x.amount)}원</span></div>`).join('')}
    <div class="list" style="margin-top:2px">${rows.length ? rows.map(txRow).join('') : pl.length ? '' : '<div class="empty" style="padding:18px 0 8px">기록이 없어요</div>'}</div></div>`;
}

const V = {};
V.home = () => {
  const p = periodRange(ui.pOff), sm = sums(p.s, p.e), st = S.settings;
  const prows = S.rows.filter(r => inRange(r, p.s, p.e));
  const tasks = [
    ['salary', '월급 등록하기', '월급날과 금액을 넣으면 예산을 바로 정할 수 있어요', 'money', (st.salary || {}).amount > 0],
    ['budget', '예산 정하기', '월급에 맞춘 세 가지 중에 고르거나 직접 정해요', 'pie', st.budget > 0],
    ['connect', '자동 기록 연결하기', '단축어를 만들면 결제 알림이 저절로 기록돼요', 'bolt', S.rows.some(r => r.auto) && !isDemo()],
  ];
  const doneN = tasks.filter(t => t[4]).length;
  const firstOpen = tasks.findIndex(t => !t[4]);
  const unknown = prows.filter(r => r.merchant === '(가게 모름)');
  const todayOut = prows.filter(r => String(r.date).slice(0, 10) === today() && (r.currency || 'KRW') === 'KRW').reduce((a, r) => a + sign(r) * (Number(r.amount) || 0), 0);
  const cardOut = Object.entries(sm.pays).filter(([n]) => isCardPay(n)).reduce((s, [, v]) => s + v, 0);
  const cashOut = Math.max(0, sm.out - cardOut);
  const cashList = cashAssets(), cashNow = cashTotal();
  const nextTask = firstOpen >= 0 ? tasks[firstOpen] : null;
  let budget = '';
  if (st.budget > 0 && ui.pOff === 0) {
    const bs = budgetSplit(S.rows, st, p.s, p.e, sm.out);
    const used = sm.out / st.budget, pct = Math.round(used * 100);
    const daysLeft = Math.max(1, Math.ceil((p.end - new Date()) / 864e5));
    const stCls = used >= 1 ? 'over' : used >= .8 ? 'near' : '';
    const vUsed = bs.varBudget > 0 ? bs.varSpent / bs.varBudget : (bs.varSpent > 0 ? 1 : 0);
    const vCls = vUsed >= 1 ? 'over' : vUsed >= .8 ? 'near' : '';
    const vLeft = bs.varBudget - bs.varSpent;
    const elapsed = Math.max(0, Math.min(1, (new Date() - p.start) / (p.end - p.start)));
    const fUsed = bs.fixedTotal > 0 ? bs.fixedPaid / bs.fixedTotal : 0;
    budget = `<div class="card sec"><div class="row between"><div class="row" style="gap:8px"><h2>이번 달 예산</h2><span class="badge ${stCls}">${pct}% 사용</span></div><button class="small muted text-btn money num" data-act="budget" aria-label="예산 바꾸기">${won(st.budget)} ›</button></div>
      <div class="gauge">
        <div class="row between g-top"><span class="g-lbl">생활비</span><span class="money num g-val"><b>${won(bs.varSpent)}</b><span class="muted"> / ${won(bs.varBudget)}</span></span></div>
        <div class="bar ${vCls}" role="img" aria-label="생활비 게이지 ${Math.round(vUsed * 100)}%, 오늘 페이스 ${Math.round(elapsed * 100)}%" style="height:12px"><i style="width:${Math.min(100, vUsed * 100).toFixed(1)}%"></i><span class="pace" style="left:${(elapsed * 100).toFixed(1)}%"></span></div>
        <div class="row between small g-meta"><span class="muted money num">${vLeft >= 0 ? `남은 ${won(vLeft)}` : `<b style="color:var(--red)">${won(-vLeft)} 초과</b>`}</span><span class="money num" style="font-weight:600;color:${vLeft > 0 ? 'var(--accent)' : 'var(--red)'}">${vLeft > 0 ? `하루 ${won(vLeft / daysLeft)} 가능` : `${daysLeft}일 남음`}</span></div>
      </div>${bs.fixedCount ? `
      <div class="gauge">
        <div class="row between g-top"><span class="g-lbl">고정비</span><span class="money num g-val"><b>${won(bs.fixedPaid)}</b><span class="muted"> / ${won(bs.fixedTotal)}</span></span></div>
        <div class="bar fixed" role="img" aria-label="고정비 게이지 ${Math.round(fUsed * 100)}%, ${bs.fixedPaidCount}/${bs.fixedCount}건 납부" style="height:12px"><i style="width:${Math.min(100, fUsed * 100).toFixed(1)}%"></i></div>
        <div class="row between small g-meta"><span class="muted money num">${bs.fixedPaidCount}/${bs.fixedCount}건 납부</span><span class="money num muted">${bs.fixedRemainCount ? `남은 ${bs.fixedRemainCount}건 ${won(bs.fixedRemainAmt)}` : '모두 납부했어요'}</span></div>
      </div>` : ''}
    </div>`;
  }
  const cmp = compareLast(p, ui.pOff);
  const selH = ui.sel >= p.s && ui.sel < p.e ? ui.sel : (today() >= p.s && today() < p.e ? today() : ymd(new Date(p.end.getTime() - 864e5)));
  let topBudget = '', allow = '';
  if (st.budget > 0 && ui.pOff === 0) {
    const bs = budgetSplit(S.rows, st, p.s, p.e, sm.out), left = st.budget - sm.out;
    const daysLeft = Math.max(1, Math.ceil((p.end - new Date()) / 864e5)), vLeft = bs.varBudget - bs.varSpent;
    topBudget = `<button class="top-bud money num" data-act="budget" aria-label="예산 바꾸기">${left >= 0 ? `남은 예산 <b>${won(left)}</b>` : `예산 <b class="bad">${won(-left)} 초과</b>`}${vLeft > 0 ? ` · 하루 <b class="acc">${won(vLeft / daysLeft)}</b>` : ''}</button>`;
    if (vLeft > 0 && selH === today()) allow = `<div class="allow"><span>오늘 쓸 수 있는 돈</span><b class="money num">${won(vLeft / daysLeft)}</b></div>`;
  }
  const nowStr = ymd(new Date()) + 'T' + pad(new Date().getHours()) + ':' + pad(new Date().getMinutes());
  const pastRows = prows.filter(r => String(r.date).slice(0, 16) <= nowStr), futureN = prows.length - pastRows.length;
  return `${banner()}
  <div class="top"><div class="pill"><button data-act="pOff" data-v="-1" aria-label="이전 기간">${icon('left')}</button><span class="lbl">${esc(p.name)}</span><button data-act="pOff" data-v="1" aria-label="다음 기간" ${ui.pOff >= 0 ? 'disabled style="opacity:.3"' : ''}>${icon('right')}</button></div>
  <div class="row" style="gap:8px"><button class="icon-btn pri" data-act="addTx" aria-label="내역 추가">${icon('plus')}</button><button class="icon-btn" data-act="hide" aria-label="${ui.hide ? '금액 보이기' : '금액 가리기'}">${icon(ui.hide ? 'eyeoff' : 'eye')}</button><button class="icon-btn" data-act="reload" aria-label="새로 고침">${icon('refresh', ui.loading ? 'spin' : '')}</button></div></div>
  <div class="card flow" style="margin-top:6px">
    <div class="row between"><span class="small muted">현재 현금</span>${ui.pOff === 0 && todayOut > 0 ? `<span class="badge money num">오늘 ${won(todayOut)}</span>` : ''}</div>
    <button class="cash-link" data-act="tab" data-v="assets" aria-label="자산 탭에서 통장·현금 보기"><span class="big money num${longCls(cashNow)}">${fmt(cashNow)}<small>원</small></span>${icon('right')}</button>
    ${cashList.length ? '' : '<p class="small muted" style="margin:2px 0 0">자산 탭에서 통장을 추가하세요</p>'}
    ${cashGoalLine(cashNow)}
    <div class="small muted" style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line)">${ui.pOff === 0 ? '이번 달 지출' : '지출'}</div>
    ${cmpLine(cmp)}
    ${topBudget}
    ${paceChart(p, ui.pOff, ui.pOff === 0 ? st.budget : 0)}
    <div class="hero-tiles">
      <button class="hero-tile" data-act="tab" data-v="stats"><span class="small muted">수입</span><b class="money num in${longCls(sm.inc)}">${won(sm.inc)}</b></button>
      <button class="hero-tile" data-act="tab" data-v="stats"><span class="small muted">지출</span><b class="money num${longCls(sm.out)}">${won(sm.out)}</b></button>
    </div>
    ${sm.out > 0 || sm.xfer || sm.foreign.length ? `<div class="flow-meta small muted money num">${sm.out > 0 ? `<span>카드 <b>${won(cardOut)}</b> · 통장·현금 <b>${won(cashOut)}</b></span>` : ''}${sm.xfer ? `<span>이체 ${won(sm.xfer)} 제외</span>` : ''}${sm.foreign.length ? `<span>해외 ${sm.foreign.length}건 확인 필요</span>` : ''}</div>` : ''}
  </div>
  <div class="card sec cal-card">${calGrid(p.s, p.e, { sel: selH, plan: ui.showPlan })}</div>
  ${dayCard(selH, allow)}
  ${pendingCard()}
  ${budget}
  ${!st.onboardingHidden && nextTask ? `<div class="card sec row between" style="padding:12px 14px;gap:10px"><button class="row" style="flex:1;text-align:left;gap:10px" data-act="${nextTask[0]}"><span class="badge">${doneN}/3</span><span style="font-size:14px;font-weight:700">${nextTask[1]} ›</span></button><button class="icon-btn" style="border:0;background:none;width:40px;height:40px" data-act="hideOnb" aria-label="처음 할 일 닫기">${icon('x')}</button></div>` : ''}
  ${unknown.length ? `<button class="task sec" data-act="edit" data-id="${esc(unknown[0].id)}"><span class="ic" style="color:var(--warn)">${icon('search')}</span><span style="flex:1"><b>가게 이름 없는 내역 ${unknown.length}건</b></span>${icon('right')}</button>` : ''}
  <div class="card sec"><div class="row between" style="margin-bottom:6px"><h2>최근 내역</h2><button class="small text-btn" style="color:var(--accent);font-weight:600" data-act="tab" data-v="cal">전체 보기 ›</button></div>
  <div class="list" style="margin-top:0">${grouped(pastRows, 6)}</div>
  ${futureN ? `<button class="small muted" style="margin-top:10px;min-height:36px" data-act="tab" data-v="cal">앞 날짜 ${futureN}건 ›</button>` : ''}</div>`;
};

function calResultsHtml() {
  const y = ui.calY, m = ui.calM, dim = new Date(y, m + 1, 0).getDate(), t = today();
  const plans = d => ui.showPlan && d >= t ? (S.settings.recurring || []).filter(x => Number(x.day) === parseD(d).getDate() || (Number(x.day) > dim && parseD(d).getDate() === dim)) : [];
  let listRows, listTitle, planRows = [];
  if (ui.calMode === 'month') {
    listRows = S.rows.filter(r => String(r.date).slice(0, 10) === ui.sel);
    const sd = parseD(ui.sel); listTitle = `${sd.getMonth() + 1}월 ${sd.getDate()}일 ${WD[sd.getDay()]}요일${ui.sel === t ? ' · 오늘' : ''}`;
    planRows = plans(ui.sel);
  } else {
    const sd = parseD(ui.sel); const wsDate = new Date(sd.getFullYear(), sd.getMonth(), sd.getDate() - sd.getDay());
    const ws = ymd(wsDate), we = ymd(new Date(wsDate.getTime() + 7 * 864e5));
    listRows = S.rows.filter(r => inRange(r, ws, we)); listTitle = '이번 주 내역';
  }
  const q = ui.q.trim();
  if (q) {
    const ql = q.toLowerCase();
    listRows = S.rows.filter(r => [r.merchant, r.category, r.payment, r.memo].join(' ').toLowerCase().includes(ql));
    listTitle = `"${q}" 찾은 내역`;
    planRows = [];
  }
  const singleDay = ui.calMode === 'month' && !q;
  const emptyMsg = q ? '일치하는 내역이 없어요.' : '이날은 기록이 없어요.';
  const listHtml = listRows.length ? (singleDay ? sortRows(listRows).map(txRow).join('') : grouped(listRows)) : planRows.length ? '' : `<div class="empty">${emptyMsg}</div>`;
  return `<div class="sec row between"><h2>${esc(listTitle)}</h2><span class="money num muted">${(() => { const v = listRows.filter(r => (r.currency || 'KRW') === 'KRW').reduce((a, r) => a + sign(r) * r.amount, 0); return v > 0 ? '-' + fmt(v) + '원' : ''; })()}</span></div>
  ${planRows.map(p => `<div class="tx" style="opacity:.65"><span class="dot" style="background:transparent;border:1.5px dashed var(--mute);color:var(--sub)">${icon('repeat')}</span><span class="m"><b>${esc(p.name)} <span class="tag">예정</span></b><span class="small muted">매달 ${esc(p.day)}일 · ${esc(p.category || p.kind)}</span></span><span class="a money num">-${fmt(p.amount)}원</span></div>`).join('')}
  <div class="list">${listHtml}</div>`;
}
V.cal = () => {
  const y = ui.calY, m = ui.calM;
  const s = ymd(new Date(y, m, 1)), e = ymd(new Date(y, m + 1, 1));
  const sm = sums(s, e);
  const first = new Date(y, m, 1), startW = first.getDay(), dim = new Date(y, m + 1, 0).getDate();
  const byDay = {};
  for (const r of S.rows) { const d = String(r.date).slice(0, 10); if (d < s || d >= e || (r.currency || 'KRW') !== 'KRW') continue; const o = byDay[d] || (byDay[d] = { out: 0, inc: 0 }); if (r.kind === '수입') o.inc += r.amount; else o.out += sign(r) * r.amount; }
  let gs = s, ge = e;
  if (ui.calMode !== 'month') { const sd = parseD(ui.sel); const ws = new Date(sd.getFullYear(), sd.getMonth(), sd.getDate() - sd.getDay()); gs = ymd(ws); ge = ymd(new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + 7)); }
  return `${banner()}
  <div class="top" style="gap:8px"><div class="pill" style="flex:1;justify-content:space-between"><button data-act="calM" data-v="-1" aria-label="이전 달">${icon('left')}</button><span class="lbl">${y}년 ${m + 1}월</span><button data-act="calM" data-v="1" aria-label="다음 달">${icon('right')}</button></div>
   <button class="icon-btn pri" data-act="addTx" aria-label="내역 추가">${icon('plus')}</button><button class="icon-btn" data-act="today" aria-label="오늘로">${icon('cal')}</button></div>
  <div class="split" style="border-top:0;margin-top:6px"><div style="padding:12px 0"><span class="muted small">수입</span><b class="money num in" style="display:block;font-size:20px">${won(sm.inc)}</b></div>
   <div style="padding:12px 0 12px 16px;border-left:1px solid var(--line)"><span class="muted small">지출</span><b class="money num" style="display:block;font-size:20px">${won(sm.out)}</b></div></div>
  <div class="row between" style="margin-top:14px;flex-wrap:wrap"><div class="seg"><button data-act="calMode" data-v="month" aria-pressed="${ui.calMode === 'month'}">월</button><button data-act="calMode" data-v="week" aria-pressed="${ui.calMode === 'week'}">주</button></div>
   <span class="row small muted">예정 표시 <button class="switch" role="switch" aria-checked="${ui.showPlan}" data-act="showPlan" aria-label="예정 표시"></button></span></div>
  <div class="card sec cal-card">${calGrid(gs, ge, { sel: ui.sel, plan: ui.showPlan, full: true })}</div>
  <div style="position:relative;margin-top:14px"><span style="position:absolute;left:14px;top:50%;transform:translateY(-50%);display:flex;color:var(--sub);pointer-events:none">${icon('search')}</span><input class="inp" id="q" type="search" placeholder="가게, 분류, 메모로 찾기" value="${esc(ui.q)}" style="padding-left:46px"></div>
  <div id="cal-results">${calResultsHtml()}</div>`;
};

function donut(entries, total) {
  const R = 64, Cc = 2 * Math.PI * R; let off = 0;
  const top = entries[0];
  const segs = entries.map(([c, v], idx) => {
    const len = total ? v / total * Cc : 0;
    const sw = idx === 0 ? 28 : 24;
    const s = `<circle r="${R}" cx="92" cy="92" fill="none" stroke="${catColor(c)}" stroke-width="${sw}" stroke-dasharray="${Math.max(0, len - 1.5).toFixed(2)} ${(Cc - Math.max(0, len - 1.5)).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 92 92)"/>`;
    off += len; return s;
  }).join('');
  const tip = top && total ? `<div class="donut-tip"><small>${esc(top[0])}</small><b style="color:${catColor(top[0])}">${Math.round(top[1] / total * 100)}%</b></div>` : '';
  return `<div class="donut-box"><svg width="184" height="184" viewBox="0 0 184 184" role="img" aria-label="카테고리별 지출 비율"><circle r="${R}" cx="92" cy="92" fill="none" stroke="var(--bg2)" stroke-width="24"/>${segs}</svg>${tip}</div>`;
}
V.stats = () => {
  const p = periodRange(ui.sOff), sm = sums(p.s, p.e), prev = periodRange(ui.sOff - 1), st = S.settings;
  let prevEnd = prev.e, cmpLabel = '지난 기간보다';
  if (ui.sOff === 0) {
    const elapsed = Math.max(1, Math.min(prev.days, Math.floor((new Date() - p.start) / 864e5) + 1));
    prevEnd = ymd(new Date(prev.start.getFullYear(), prev.start.getMonth(), prev.start.getDate() + elapsed));
    cmpLabel = '지난달 같은 날까지보다';
  }
  const pm = sums(prev.s, prevEnd);
  const cats = Object.entries(sm.cats).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const diff = sm.out - pm.out;
  const six = [-5, -4, -3, -2, -1, 0].map(k => { const q = periodRange(ui.sOff + k); return { q, v: sums(q.s, q.e).out }; });
  const mx = Math.max(1, ...six.map(x => x.v));
  const shops = Object.entries(sm.shops).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const pays = Object.entries(sm.pays).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const assets = st.assets || [];
  const totalAsset = assets.filter(a => !isDebt(a)).reduce((s, a) => s + assetValue(a), 0);
  const totalDebt = assets.filter(a => isDebt(a)).reduce((s, a) => s + assetValue(a), 0);
  const net = totalAsset - totalDebt;
  const cardSpend = pays.filter(([n]) => isCardPay(n)).reduce((s, [, v]) => s + v, 0);
  const shortWon = n => n >= 1e4 && n % 1e4 === 0 ? (n / 1e4) + '만' : won(n);
  return `${banner()}
  <div class="top"><div class="pill" style="flex:1;justify-content:space-between"><button data-act="sOff" data-v="-1" aria-label="이전 기간">${icon('left')}</button><span class="lbl">${esc(p.name)}</span><button data-act="sOff" data-v="1" aria-label="다음 기간" ${ui.sOff >= 0 ? 'disabled style="opacity:.3"' : ''}>${icon('right')}</button></div></div>
  <div class="muted" style="margin-top:12px">${esc(p.label)} 지출</div><div class="big money num${longCls(sm.out)}">${fmt(sm.out)}<small>원</small></div>
  <p class="muted" style="margin:6px 0 0">${pm.out ? (diff > 0 ? `${cmpLabel} <b class="money" style="color:var(--red)">${won(diff)}</b> 더 썼어요` : diff < 0 ? `${cmpLabel} <b class="money" style="color:var(--good)">${won(-diff)}</b> 덜 썼어요` : `${cmpLabel} 같아요`) : `${ui.sOff === 0 ? '지난달 같은 기간' : '지난 기간'} 기록이 없어요`}</p>
  <div class="card sec">
    <div class="row between"><h2>순자산 · 카드값</h2><button class="small" style="color:var(--accent);font-weight:600" data-act="tab" data-v="assets">자산 보기 ›</button></div>
    <div style="margin-top:10px"><span class="small muted">현재 순자산</span><div class="money num" style="font-size:26px;font-weight:800;letter-spacing:-.03em;color:${net < 0 ? 'var(--red)' : 'var(--ink)'}">${won(net)}</div></div>
    <div class="hero-tiles" style="margin-top:14px">
      <div class="hero-tile"><span class="small muted">이번 기간 카드값</span><b class="money num">${won(cardSpend)}</b></div>
      <div class="hero-tile"><span class="small muted">총 자산 / 부채</span><b class="money num" style="font-size:14px"><span class="in">${won(totalAsset)}</span><br><span style="color:var(--red)">-${won(totalDebt)}</span></b></div>
    </div>
  </div>
  <div class="card sec"><h2>카테고리별 지출</h2>${cats.length ? `<div class="donut-wrap">${donut(cats, sm.out)}<div class="legend">${(ui.sAll ? cats : cats.slice(0, 5)).map(([c, v]) =>
    `<button type="button" class="lr" data-act="statCat" data-v="${esc(c)}"><span class="row" style="gap:10px"><span style="width:30px;height:30px;border-radius:10px;background:color-mix(in srgb,${catColor(c)} 16%,var(--bg2));color:${catColor(c)};display:grid;place-items:center;flex:none">${catIcon(c, false)}</span><span>${esc(c)} <span class="muted small">${Math.round(v / sm.out * 100)}%</span></span></span><b class="money num">${won(v)} <span class="muted">›</span></b></button>`
  ).join('')}</div>${cats.length > 5 ? `<button type="button" class="btn" style="margin-top:12px;background:none" data-act="statAll">${ui.sAll ? '접기' : '전체 보기'}</button>` : ''}</div>` : '<div class="empty">지출이 없어요</div>'}</div>
  <div class="card sec"><h2>기간별 지출</h2><div class="bars6">${six.map((x, i) => `<div class="b ${i === 5 ? 'cur' : ''}"><span class="money num" style="font-size:11px">${x.v >= 1e4 ? Math.round(x.v / 1e4) + '만' : fmt(x.v)}</span><i style="height:${Math.max(3, x.v / mx * 110)}px"></i>${x.q.start.getMonth() + 1}월</div>`).join('')}</div></div>
  ${shops.length ? `<div class="card sec"><h2>많이 쓴 곳</h2>${shops.map(([n, v], i) => `<button type="button" class="kv" style="width:100%;text-align:left" data-act="statShop" data-v="${esc(n)}"><span>${i + 1}. ${esc(n)}</span><b class="money num">${won(v)} ›</b></button>`).join('')}</div>` : ''}
  ${pays.length ? `<div class="card sec"><h2>결제수단별</h2>${pays.map(([n, v]) => `<button type="button" class="kv" style="width:100%;text-align:left" data-act="statPay" data-v="${esc(n)}"><span class="row" style="gap:10px">${brandBadge(n, 'card', 32)}<span>${esc(n)}</span></span><b class="money num">${won(v)} ›</b></button>`).join('')}</div>` : ''}`;
};

function lineChart(pts) {
  const W = 600, H = 150, vals = pts.map(p => p.v), mn = Math.min(...vals), mx = Math.max(...vals), span = mx - mn || Math.abs(mx) || 1;
  const X = i => pts.length < 2 ? W / 2 : 8 + i / (pts.length - 1) * (W - 16), Y = v => 12 + (1 - (v - mn) / span) * (H - 24);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ');
  const step = Math.ceil(pts.length / 6);
  return `<svg class="line-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="자산 변화"><path d="${d} L${X(pts.length - 1)},${H} L${X(0)},${H} Z" fill="var(--accent)" opacity=".12"/><path d="${d}" fill="none" stroke="var(--accent)" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>
  <div style="display:flex;justify-content:space-between" class="small muted">${pts.filter((p, i) => i % step === 0 || i === pts.length - 1).map((p, i, a) => `<span style="${i === a.length - 1 ? 'color:var(--accent);font-weight:700' : ''}">${esc(p.l)}</span>`).join('')}</div>`;
}
const ASSET_IC = { '통장': 'bank', '현금': 'cash', '투자': 'trend', '카드': 'card', '대출': 'loan' };
V.assets = () => {
  const st = S.settings, assets = st.assets || [], net = netWorth(), t = new Date();
  let months = ui.range;
  if (months === 0) { const firstRow = S.rows.reduce((a, r) => (!a || r.date < a ? r.date : a), ''); const f = firstRow ? parseD(firstRow) : t; months = Math.max(2, (t.getFullYear() - f.getFullYear()) * 12 + t.getMonth() - f.getMonth() + 1); }
  const flowAfter = cut => S.rows.reduce((s, r) => { if ((r.currency || 'KRW') !== 'KRW' || String(r.date).slice(0, 10) < cut) return s; const a = Number(r.amount) || 0; return s + (r.kind === '수입' ? a : r.kind === '지출' ? -a : r.kind === '취소' ? a : 0); }, 0);
  const pts = [];
  for (let k = months - 1; k >= 0; k--) { const cut = ymd(new Date(t.getFullYear(), t.getMonth() - k + 1, 1)); pts.push({ l: `${new Date(t.getFullYear(), t.getMonth() - k, 1).getMonth() + 1}월`, v: k === 0 ? net : net - flowAfter(cut) }); }
  const rec = st.recurring || [], recSum = rec.reduce((s, r) => s + (r.kind === '수입' ? 0 : Number(r.amount) || 0), 0);
  const assetRow = a => {
    let sub = `${esc(a.type)}${a.link ? ' · ' + esc(a.link) + ' 연결' : ''}`;
    if (a.type === '대출' && (a.rate || a.endDate)) {
      const parts = [];
      if (a.rate) parts.push(`연 ${a.rate}%`);
      if (a.endDate) {
        const ms = parseD(a.endDate) - new Date();
        const mo = Math.max(0, Math.round(ms / (30.44 * 864e5)));
        parts.push(mo > 0 ? `${mo}개월 남음` : '만기 도래');
      }
      sub = parts.join(' · ');
    }
    return `<button class="tx" data-act="${a.type === '대출' ? 'loan' : 'asset'}" data-id="${esc(a.id)}">${brandBadge(a.name + ' ' + (a.link || ''), ASSET_IC[a.type] || 'wallet', 38)}<span class="m"><b>${esc(a.name)}</b><span class="small muted">${sub}</span></span><span class="a money num">${won(assetValue(a))}</span></button>`;
  };
  const groups = [
    ['계좌 · 현금', assets.filter(isCashAsset), false],
    ['투자', assets.filter(a => a.type === '투자'), false],
    ['카드', assets.filter(a => a.type === '카드'), true],
    ['대출', assets.filter(a => a.type === '대출'), true],
  ].filter(([, list]) => list.length > 0);
  const groupHtml = groups.map(([title, list, debt]) => {
    const sum = list.reduce((s, a) => s + assetValue(a), 0);
    return `<div class="card sec"><div class="row between" style="margin-bottom:8px"><h2>${title}</h2><b class="money num" style="font-size:17px;color:${debt ? 'var(--red)' : 'var(--ink)'}">${won(sum)}</b></div>${list.map(assetRow).join('')}</div>`;
  }).join('');
  return `${banner()}
  <div class="top" style="justify-content:flex-end;gap:8px"><button class="icon-btn" data-act="asset" aria-label="자산 추가">${icon('plus')}</button><button class="icon-btn" data-act="hide" aria-label="${ui.hide ? '금액 보이기' : '금액 가리기'}">${icon(ui.hide ? 'eyeoff' : 'eye')}</button></div>
  <div class="card" style="margin-top:4px"><div class="small muted">순자산</div><div class="big money num${longCls(net)}" style="color:${net < 0 ? 'var(--red)' : 'var(--ink)'}">${fmt(net)}<small>원</small></div></div>
  <div class="card sec"><div class="row between" style="flex-wrap:wrap;gap:10px"><h2>자산 변화</h2><div class="seg">${[[6, '6개월'], [12, '1년'], [0, '전체']].map(([v, l]) => `<button data-act="range" data-v="${v}" aria-pressed="${ui.range === v}">${l}</button>`).join('')}</div></div>
  ${assets.length && pts.length > 1 ? (() => { const ch = pts[pts.length - 1].v - pts[0].v; return `<p class="small muted money num" style="margin:10px 0 0">${esc(pts[0].l)}보다 <b style="color:${ch >= 0 ? 'var(--good)' : 'var(--red)'}">${ch >= 0 ? '+' : '-'}${won(Math.abs(ch))}</b></p>`; })() : ''}
  <div class="money" style="margin-top:8px">${assets.length ? lineChart(pts) : '<div class="empty">자산을 추가하면 보여요</div>'}</div></div>
  ${groupHtml}
  <button class="task sec" data-act="asset" style="border-style:dashed;background:none"><span class="ic">${icon('plus')}</span><span style="flex:1"><b>자산 추가</b></span></button>
  <div class="card sec"><div class="row between"><div class="row"><span class="asset-ic">${icon('repeat')}</span><div><h2>반복 이체·고정 지출</h2><div class="small muted">${rec.length}건 · 매달 <span class="money">${won(recSum)}</span></div></div></div><button class="icon-btn" data-act="recur" aria-label="고정 지출 추가">${icon('plus')}</button></div>
   ${rec.slice().sort((a, b) => a.day - b.day).map(r => `<button class="kv" style="width:100%;text-align:left" data-act="recur" data-id="${esc(r.id)}"><span>${esc(r.name)} <span class="small muted">매달 ${esc(r.day)}일</span></span><b class="money num">${won(r.amount)}</b></button>`).join('') || '<p class="small muted" style="margin:12px 0 0">월세·구독료를 넣으면 달력에 예정으로 보여요</p>'}</div>`;
};

const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
V.settings = () => {
  const st = S.settings, n = st.notify;
  const pushOn = store.get('pushOn', false);
  const demo = isDemo();
  const sw = (k, label, sub) => `<div class="kv"><span>${label}${sub ? `<br><span class="small muted">${sub}</span>` : ''}</span><button class="switch" role="switch" aria-checked="${demo ? 'false' : !!n[k]}" ${demo ? 'disabled' : ''} data-act="notif" data-v="${k}" aria-label="${label}"></button></div>`;
  let pushState;
  if (isDemo()) pushState = '시트를 연결하면 켤 수 있어요';
  else if (!('serviceWorker' in navigator) || !('PushManager' in window)) pushState = isIOS() && !standalone() ? 'Safari 공유 → 홈 화면에 추가 후, 그 아이콘으로 열어 주세요' : '이 브라우저는 알림을 지원하지 않아요';
  else if (isIOS() && !standalone()) pushState = 'Safari 공유 → 홈 화면에 추가 후, 그 아이콘으로 열어 주세요';
  else pushState = pushOn ? `켜짐 · 기기 ${S.devices}대` : '꺼짐';
  return `${banner()}<div class="top"><h2 style="font-size:24px">설정</h2></div>
  <div class="card"><h2>내 구글 시트 연결</h2>
   <p class="small muted" style="margin:6px 0 0">${isDemo() ? '예시 데이터 보는 중' : ui.err ? '연결 안 됨' : `연결됨 · ${S.rows.length}건`}</p>
   <label class="field"><span>웹 앱 주소</span><input class="inp" id="srv" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(cfg.server)}"></label>
   <div class="field"><label for="skey"><span>비밀 키 (시트 B2 칸)</span></label><div class="row" style="gap:8px"><input class="inp${ui.showKey ? '' : ' masked'}" id="skey" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(cfg.key)}"><button type="button" class="icon-btn" style="flex:none;width:48px;height:48px;border-radius:14px" data-act="showKey" aria-label="${ui.showKey ? '비밀 키 가리기' : '비밀 키 보기'}">${icon(ui.showKey ? 'eyeoff' : 'eye')}</button></div></div>
   <div class="btns"><button class="btn" data-act="demo" ${demo ? 'disabled' : ''}>${demo ? '예시 보기 중' : '예시 보기'}</button><button class="btn pri" data-act="connect2">저장하고 연결</button></div>
   ${GUIDE_URL ? `<p class="small" style="margin:12px 0 0"><a href="${esc(GUIDE_URL)}" style="color:var(--accent)">설정 방법 보기</a></p>` : ''}</div>
  <div class="card sec"><h2>알림</h2><p class="small muted" style="margin:6px 0 4px">${esc(pushState)}</p>
   ${!isDemo() ? `<div class="btns" style="grid-template-columns:1fr 1fr;margin-top:10px"><button class="btn" data-act="testpush">시험 알림 보내기</button><button class="btn pri" data-act="push">${pushOn ? '알림 다시 연결' : '이 기기에서 알림 켜기'}</button></div>` : ''}
   ${sw('each', '결제할 때마다', '')}${sw('budget', '예산 80%·100% 경고', '')}${sw('nightly', '밤 9시 하루 요약', '')}</div>
  <div class="card sec"><h2>기간과 예산</h2>
   <div class="kv"><span>한 달 시작일</span><select class="inp" id="startDay" style="width:96px">${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}" ${st.startDay === i + 1 ? 'selected' : ''}>${i + 1}일</option>`).join('')}</select></div>
   <button class="kv" style="width:100%;text-align:left" data-act="salary"><span>월급</span><b class="money num">${(st.salary || {}).amount ? `${won(st.salary.amount)} · ${st.salary.day}일` : '등록 안 함'}</b></button>
   <button class="kv" style="width:100%;text-align:left" data-act="budget"><span>예산</span><b class="money num">${st.budget ? won(st.budget) : '정하지 않음'}</b></button></div>
  <div class="card sec"><h2>분류와 자동 규칙</h2>
   <button class="kv" style="width:100%;text-align:left" data-act="cats"><span>내 분류 추가·관리</span><b>${(st.customCats || []).length ? `${st.customCats.length}개 추가됨` : '기본 분류 사용 중'}</b></button>
   <button class="kv" style="width:100%;text-align:left" data-act="rules"><span>키워드 자동 분류 규칙</span><b>${Object.keys(S.rules || {}).length}개</b></button></div>
  <div class="card sec"><h2>화면</h2><div class="kv"><span>테마</span><div class="seg">${[['dark', '어둡게'], ['light', '밝게'], ['auto', '자동']].map(([v, l]) => `<button data-act="theme" data-v="${v}" aria-pressed="${theme === v}">${l}</button>`).join('')}</div></div></div>
  <div class="card sec"><h2>데이터</h2><p class="small muted" style="margin:6px 0 10px">원본은 구글 시트 "내역" 탭이에요.</p>
   <div class="btns" style="grid-template-columns:1fr 1fr"><button class="btn" data-act="copyCsv">엑셀용 복사</button><button class="btn" data-act="copyJson">백업 복사</button></div></div>
  <p class="small muted" style="text-align:center;margin:22px 0">차곡차곡 · 버전 ${VERSION}</p>`;
};

// ── 아래에서 올라오는 창 ──
function sheet(html, mount) {
  const L = $('#layer');
  L.innerHTML = `<div class="sheet-bg" data-act="closeBg"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
  document.body.style.overflow = 'hidden';
  if (mount) mount(L.querySelector('.sheet'));
  const first = L.querySelector('input,select,textarea'); if (first && !('ontouchstart' in window)) first.focus();
}
function closeSheet() { $('#layer').innerHTML = ''; document.body.style.overflow = ''; }
const numVal = el => Number(String(el.value).replace(/[^\d.]/g, '')) || 0;
function moneyInput(el) {
  el.addEventListener('input', () => { const raw = el.value.replace(/[^\d]/g, ''); el.value = raw ? Number(raw).toLocaleString('ko-KR') : ''; });
}

function openTx(id, preset) {
  const cur = id ? (S.rows.find(r => r.id === id) || (S.pending || []).find(r => r.id === id)) : null;
  const t = Object.assign({ kind: '지출', amount: '', currency: 'KRW', merchant: '', category: '식비', payment: '', date: (preset && preset.date) || (ui.tab === 'cal' && ui.sel !== today() ? ui.sel + 'T12:00' : ymd(new Date()) + 'T' + pad(new Date().getHours()) + ':' + pad(new Date().getMinutes())), memo: '', installment: '' }, cur || {}, preset || {});
  const cats = Array.from(new Set([...(S.cats || DEFAULT_CATS), ...S.rows.map(r => r.category).filter(Boolean)]));
  const pays = Array.from(new Set(S.rows.map(r => r.payment).filter(Boolean)));
  const foreign = (t.currency || 'KRW') !== 'KRW';
  sheet(`<div class="row between"><h2>${cur ? '내역 고치기' : '내역 추가'}</h2><button class="icon-btn" data-act="close" aria-label="닫기" style="border:0;background:none">${icon('x')}</button></div>
    <div class="seg" style="margin-top:14px">${['지출', '수입', '이체', '취소'].map(k => `<button type="button" data-k="${k}" aria-pressed="${t.kind === k}">${k}</button>`).join('')}</div>
    <div class="row" style="margin-top:12px">${foreign ? `<select class="inp" id="f-cur" style="width:96px">${['KRW', 'USD', 'EUR', 'JPY', 'CNY', 'GBP'].map(c => `<option ${c === t.currency ? 'selected' : ''}>${c}</option>`).join('')}</select>` : ''}
     <input class="amt num" id="f-amt" inputmode="${foreign ? 'decimal' : 'numeric'}" placeholder="0" value="${t.amount ? (foreign ? esc(t.amount) : fmt(t.amount)) : ''}" aria-label="금액"><span style="font-size:26px;font-weight:700">${foreign ? '' : '원'}</span></div>
    <label class="field"><span>가게·내용</span><input class="inp" id="f-mer" value="${esc(t.merchant === '(가게 모름)' ? '' : t.merchant)}" placeholder="예: 스타벅스" list="dl-mer"></label>
    <datalist id="dl-mer">${Array.from(new Set(S.rows.map(r => r.merchant))).slice(0, 200).map(m => `<option value="${esc(m)}">`).join('')}</datalist>
    <div class="field"><span>분류</span><div class="chips" id="f-cats">${cats.map(c => `<button type="button" class="chip" data-c="${esc(c)}" aria-pressed="${c === t.category}">${catIcon(c)} ${esc(c)}</button>`).join('')}</div></div>
    ${cur && cur.auto ? `<label class="row small" style="margin-top:12px"><input type="checkbox" id="f-learn" style="width:20px;height:20px"> 이 가게는 앞으로도 이 분류로 기록</label>` : ''}
    <label class="field"><span>날짜·시간</span><input class="inp" id="f-date" type="datetime-local" value="${esc(String(t.date).slice(0, 16))}"></label>
    <label class="field"><span>결제수단</span><input class="inp" id="f-pay" value="${esc(t.payment)}" list="dl-pay" placeholder="예: 현대카드"></label>
    <datalist id="dl-pay">${pays.map(p => `<option value="${esc(p)}">`).join('')}</datalist>
    <label class="field"><span>메모</span><input class="inp" id="f-memo" value="${esc(t.memo)}"></label>
    ${cur && cur.raw ? `<details style="margin-top:12px"><summary>받은 알림 원문</summary><pre class="raw">${esc(cur.raw)}</pre></details>` : ''}
    ${!foreign ? `<button type="button" class="small muted" id="f-fx" style="margin-top:10px">해외 결제(외화)로 바꾸기</button>` : ''}
    <div class="btns">${cur ? `<button class="btn danger" data-act="del" data-id="${esc(cur.id)}">삭제</button>` : `<button class="btn" data-act="close">취소</button>`}<button class="btn pri" id="f-save">저장</button></div>`, el => {
    let kind = t.kind, cat = t.category, cur2 = t.currency || 'KRW';
    const amt = el.querySelector('#f-amt'); if (!foreign) moneyInput(amt);
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k; el.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (kind === '수입') pick('수입'); if (kind === '이체') pick('이체'); });
    const pick = c => { cat = c; el.querySelectorAll('[data-c]').forEach(x => x.setAttribute('aria-pressed', x.dataset.c === c)); };
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => pick(b.dataset.c));
    const mer = el.querySelector('#f-mer');
    mer.addEventListener('change', () => { const r = S.rules[mer.value] || (S.rows.find(x => x.merchant === mer.value) || {}).category; if (r && !cur) pick(r); });
    const fx = el.querySelector('#f-fx'); if (fx) fx.onclick = () => { closeSheet(); openTx(id, Object.assign({}, collect(), { currency: 'USD' })); };
    const collect = () => ({ kind, category: cat, amount: foreign ? Number(amt.value) || 0 : numVal(amt), currency: el.querySelector('#f-cur') ? el.querySelector('#f-cur').value : cur2,
      merchant: mer.value.trim() || '(가게 모름)', date: el.querySelector('#f-date').value || t.date, payment: el.querySelector('#f-pay').value.trim(), memo: el.querySelector('#f-memo').value.trim() });
    el.querySelector('#f-save').onclick = async () => {
      const v = collect();
      if (!v.amount) { amt.focus(); toast('금액을 넣어 주세요'); return; }
      const learn = !!(el.querySelector('#f-learn') || {}).checked;
      const wasPending = !!(cur && cur.status === '확인필요');
      const tx = Object.assign({}, cur || {}, v, { id: cur ? cur.id : '' }, wasPending ? { status: '' } : {});
      const tmpId = cur ? cur.id : 'tmp' + Date.now();
      const old = cur ? Object.assign({}, cur) : null;
      if (cur) { Object.assign(cur, wasPending ? { status: '' } : {}); if (wasPending) { S.pending = (S.pending || []).filter(x => x.id !== cur.id); S.rows.push(cur); } else Object.assign(cur, v); } else S.rows.push(Object.assign({ auto: false }, tx, { id: tmpId }));
      if (learn) S.rules[v.merchant] = v.category;
      closeSheet(); render(); toast(cur ? (wasPending ? '확인해서 반영했어요' : '고쳤어요') : '추가했어요');
      try { const j = await api('save', { tx, learn }); const r = S.rows.find(x => x.id === tmpId); if (r && j.id) r.id = j.id; cacheNow(); }
      catch (e) { if (old) { Object.assign(cur, old); if (wasPending) { S.rows = S.rows.filter(x => x.id !== cur.id); S.pending = (S.pending || []).concat([cur]); } } else S.rows = S.rows.filter(x => x.id !== tmpId); render(); toast('저장하지 못했어요: ' + e.message); }
    };
  });
}
async function delTx(id) {
  const fromPending = (S.pending || []).find(x => x.id === id);
  const r = fromPending || S.rows.find(x => x.id === id); if (!r) return;
  if (fromPending) S.pending = S.pending.filter(x => x.id !== id); else S.rows = S.rows.filter(x => x.id !== id);
  closeSheet(); render();
  try {
    await api('delete', { id });
    cacheNow();
    toast('삭제했어요', '되돌리기', async () => { if (fromPending) S.pending.push(r); else S.rows.push(r); render(); try { await api('delete', { id, undo: true, row: r }); cacheNow(); } catch (e) { toast('되돌리지 못했어요'); load(true); } });
  } catch (e) { if (fromPending) S.pending.push(r); else S.rows.push(r); render(); toast('삭제하지 못했어요: ' + e.message); }
}
function cacheNow() { if (!isDemo()) store.set('cache', S); }

async function saveSettings(patch, msg) {
  const old = JSON.parse(JSON.stringify(S.settings));
  Object.assign(S.settings, patch); render();
  try { await api('settings', { settings: patch }); cacheNow(); if (msg) toast(msg); }
  catch (e) { S.settings = old; render(); toast('저장하지 못했어요: ' + e.message); }
}
function openSalary() {
  const s = S.settings.salary || { amount: 0, day: 25 };
  sheet(`<div class="row between"><h2>월급 등록</h2><button class="icon-btn" data-act="close" aria-label="닫기" style="border:0;background:none">${icon('x')}</button></div>
   <label class="field"><span>한 달 월급(실수령)</span><input class="inp num" id="s-amt" inputmode="numeric" value="${s.amount ? fmt(s.amount) : ''}" placeholder="예: 3,000,000"></label>
   <label class="field"><span>월급날</span><select class="inp" id="s-day">${Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}" ${s.day === i + 1 ? 'selected' : ''}>${i + 1}일</option>`).join('')}</select></label>
   <label class="row small" style="margin-top:14px"><input type="checkbox" id="s-start" ${S.settings.startDay === Math.min(28, s.day) ? 'checked' : ''} style="width:20px;height:20px"> 월급날부터 한 달로 계산하기 <span class="muted">(29~31일은 28일 기준)</span></label>
   <div class="btns"><button class="btn" data-act="close">취소</button><button class="btn pri" id="s-save">저장</button></div>`, el => {
    moneyInput(el.querySelector('#s-amt'));
    el.querySelector('#s-save').onclick = () => {
      const amount = numVal(el.querySelector('#s-amt')), day = Number(el.querySelector('#s-day').value);
      if (!amount) { el.querySelector('#s-amt').focus(); toast('월급 금액을 넣어 주세요'); return; }
      const patch = { salary: { amount, day } }; if (el.querySelector('#s-start').checked) patch.startDay = Math.min(28, day);
      closeSheet(); saveSettings(patch, '월급을 등록했어요');
      if (amount && !S.settings.budget) setTimeout(openBudget, 350);
    };
  });
}
function openBudget() {
  const sal = (S.settings.salary || {}).amount || 0, st = S.settings;
  const presets = sal ? [['알뜰하게', .5], ['보통', .6], ['여유 있게', .7]].map(([n, r]) => [n, Math.round(sal * r / 10000) * 10000]) : [];
  const cats = (S.cats || DEFAULT_CATS).filter(c => !['수입', '이체'].includes(c));
  sheet(`<div class="row between"><h2>예산 정하기</h2><button class="icon-btn" data-act="close" aria-label="닫기" style="border:0;background:none">${icon('x')}</button></div>
   ${presets.length ? `<p class="small muted" style="margin:8px 0">월급 기준 추천</p><div class="chips">${presets.map(([n, v]) => `<button type="button" class="chip" data-p="${v}">${n} · ${fmt(v)}원</button>`).join('')}</div>` : ''}
   <label class="field"><span>한 달 전체 예산</span><input class="inp num" id="b-amt" inputmode="numeric" value="${st.budget ? fmt(st.budget) : ''}" placeholder="예: 1,500,000"></label>
   <details style="margin-top:12px"><summary>분류별 예산 (선택)</summary>${cats.map(c => `<label class="kv"><span>${esc(c)}</span><input class="inp num" data-cb="${esc(c)}" inputmode="numeric" style="width:150px;text-align:right" value="${st.catBudgets && st.catBudgets[c] ? fmt(st.catBudgets[c]) : ''}" placeholder="없음"></label>`).join('')}</details>
   <div class="btns"><button class="btn" data-act="close">취소</button><button class="btn pri" id="b-save">저장</button></div>`, el => {
    const a = el.querySelector('#b-amt'); moneyInput(a); el.querySelectorAll('[data-cb]').forEach(moneyInput);
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { a.value = Number(b.dataset.p).toLocaleString('ko-KR'); el.querySelectorAll('[data-p]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    el.querySelector('#b-save').onclick = () => {
      const catBudgets = {}; el.querySelectorAll('[data-cb]').forEach(i => { const v = numVal(i); if (v) catBudgets[i.dataset.cb] = v; });
      closeSheet(); saveSettings({ budget: numVal(a), catBudgets }, '예산을 저장했어요');
    };
  });
}
function openLoan(id) {
  const a = (S.settings.assets || []).find(x => x.id === id);
  if (!a) return openAsset(id);
  const bal = assetValue(a), prin = Number(a.principal) || 0, rate = Number(a.rate) || 0;
  const now = new Date();
  let remTxt = '';
  if (a.endDate) {
    const mo = Math.max(0, Math.round((parseD(a.endDate) - now) / (30.44 * 864e5)));
    remTxt = mo > 0 ? `${mo}개월 남음` : '만기 도래';
  }
  const estInt = rate ? Math.round(bal * (rate / 100) / 12) : 0;
  const payDay = Math.min(28, Math.max(1, Number(a.payDay) || 10));
  let nextD = new Date(now.getFullYear(), now.getMonth(), payDay);
  if (nextD <= new Date(now.getFullYear(), now.getMonth(), now.getDate())) nextD = new Date(now.getFullYear(), now.getMonth() + 1, payDay);
  const dLeft = Math.max(0, Math.ceil((nextD - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5));
  const nextLbl = `${String(nextD.getFullYear()).slice(2)}년 ${nextD.getMonth() + 1}월 ${nextD.getDate()}일`;
  const paidPct = prin > 0 && prin >= bal ? Math.round(((prin - bal) / prin) * 100) : 0;
  const kw = String(a.name || '').split(/\s+/)[0].replace(/\(.*$/, '');
  const hist = sortRows(S.rows.filter(r => {
    const txt = `${r.merchant || ''} ${r.memo || ''} ${r.category || ''}`;
    return (kw && kw.length >= 2 && txt.includes(kw)) || (/대출|이자/.test(txt) && r.kind !== '수입');
  })).slice(0, 8);
  sheet(`<div class="row between"><div class="row" style="gap:10px">${brandBadge(a.name, 'loan', 34)}<span class="small muted">남은 대출금 | <b style="color:var(--ink)">${esc(a.name)}</b></span></div>
    <div class="row" style="gap:6px"><button class="small" style="color:var(--accent);font-weight:700;padding:6px 10px" data-act="asset" data-id="${esc(a.id)}">수정</button><button class="icon-btn" data-act="close" aria-label="닫기" style="border:0;background:none;width:36px;height:36px">${icon('x')}</button></div></div>
   <div class="big money num" style="font-size:34px;margin-top:12px">${fmt(bal)}<small>원</small></div>
   <div class="loan-pills">
     ${rate ? `<span class="loan-pill">연 ${esc(rate)}%</span>` : ''}
     ${remTxt ? `<span class="loan-pill">${esc(remTxt)}</span>` : ''}
     ${estInt ? `<span class="loan-pill money">월 이자 약 ${won(estInt)}</span>` : ''}
   </div>
   ${prin > bal ? `<div style="margin-top:14px"><div class="bar" style="height:8px"><i style="width:${paidPct}%"></i></div><div class="row between small muted" style="margin-top:6px"><span class="money">원금 ${won(prin)}</span><span>${paidPct}% 상환</span></div></div>` : ''}
   <div class="tl">
     <div class="tl-item">
       <span class="tl-dot next"></span>
       <div class="row" style="gap:8px"><b style="font-size:15px">${esc(nextLbl)}</b><span class="loan-pill" style="padding:2px 8px">D-${dLeft}</span></div>
       <div class="tl-box row between"><span>상환 예정</span>${estInt ? `<span class="small muted money">예상 이자 약 ${won(estInt)}</span>` : '<span class="small muted">매달 ' + payDay + '일</span>'}</div>
     </div>
     ${hist.length ? hist.map(r => {
       const dt = parseD(r.date);
       return `<div class="tl-item"><span class="tl-dot"></span>
         <div class="small muted">${dt.getMonth() + 1}월 ${dt.getDate()}일</div>
         <button type="button" class="row between" style="width:100%;margin-top:6px;text-align:left" data-act="edit" data-id="${esc(r.id)}">
           <span><b style="display:block;font-size:15px">${esc(r.merchant || '대출 상환')}</b><span class="small muted">${esc(r.category)}${r.memo ? ' · ' + esc(r.memo) : ''}</span></span>
           <span style="text-align:right"><b class="money num" style="font-size:16px">-${won(r.amount)}</b></span>
         </button></div>`;
     }).join('') : `<div class="tl-item"><span class="tl-dot"></span><div class="small muted">상환 내역이 아직 없어요</div></div>`}
   </div>`);
}
function openAsset(id) {
  const list = S.settings.assets || [], a = Object.assign({ id: '', name: '', type: '통장', balance: 0, link: '', since: today(), rate: '', principal: 0, endDate: '', payDay: 10 }, list.find(x => x.id === id) || {});
  const pays = Array.from(new Set(S.rows.map(r => r.payment).filter(Boolean)));
  const sinceVal = v => { const s = String(v || '').trim().replace(' ', 'T'); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s + 'T00:00' : s.slice(0, 16); };
  sheet(`<div class="row between"><h2>${id ? '자산 고치기' : '자산 추가'}</h2><button class="icon-btn" data-act="close" aria-label="닫기" style="border:0;background:none">${icon('x')}</button></div>
   <div class="field"><span>종류</span><div class="chips">${['통장', '현금', '투자', '카드', '대출'].map(t => `<button type="button" class="chip" data-t="${t}" aria-pressed="${t === a.type}">${t}</button>`).join('')}</div></div>
   <label class="field"><span>이름</span><input class="inp" id="a-name" value="${esc(a.name)}" placeholder="예: 카카오뱅크 통장"></label>
   <label class="field"><span id="a-bl">${isDebt(a) ? '남은 금액' : '잔액'} (오늘 기준)</span><input class="inp num" id="a-bal" inputmode="numeric" value="${a.balance ? fmt(a.balance) : ''}" placeholder="0"></label>
   <div id="a-loan-box" style="${a.type === '대출' ? '' : 'display:none'}">
     <div class="hero-tiles" style="margin-top:12px">
       <label class="field" style="margin-top:0"><span>연 금리 (%)</span><input class="inp num" id="a-rate" inputmode="decimal" value="${esc(a.rate || '')}" placeholder="예: 6.51"></label>
       <label class="field" style="margin-top:0"><span>매달 상환일</span><input class="inp num" id="a-pday" inputmode="numeric" value="${esc(a.payDay || 10)}" placeholder="10"></label>
     </div>
     <label class="field"><span>대출 원금 (선택)</span><input class="inp num" id="a-prin" inputmode="numeric" value="${a.principal ? fmt(a.principal) : ''}" placeholder="예: 10,000,000"></label>
     <label class="field"><span>만기일 (선택)</span><input class="inp" id="a-end" type="date" value="${esc(a.endDate || '')}"></label>
   </div>
   <label class="field"><span>연결할 결제수단 (선택)</span><select class="inp" id="a-link"><option value="">연결 안 함</option>${pays.map(p => `<option ${p === a.link ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></label>
   <label class="field"><span>기준일 (선택 · 이후 기록만 반영)</span><input class="inp" id="a-since" type="datetime-local" value="${esc(sinceVal(a.since))}"></label>
   <div class="btns">${id ? `<button class="btn danger" id="a-del">삭제</button>` : `<button class="btn" data-act="close">취소</button>`}<button class="btn pri" id="a-save">저장</button></div>`, el => {
    let type = a.type; moneyInput(el.querySelector('#a-bal')); moneyInput(el.querySelector('#a-prin'));
    el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
      type = b.dataset.t;
      el.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b));
      el.querySelector('#a-bl').textContent = (type === '카드' || type === '대출' ? '남은 금액' : '잔액') + ' (오늘 기준)';
      el.querySelector('#a-loan-box').style.display = type === '대출' ? '' : 'none';
    });
    el.querySelector('#a-save').onclick = () => {
      const rawSince = el.querySelector('#a-since').value, origSince = String(a.since || '').trim().replace(' ', 'T');
      const sinceOut = !rawSince ? '' : (/^\d{4}-\d{2}-\d{2}$/.test(origSince) && rawSince === origSince + 'T00:00' ? origSince : rawSince);
      const n = { id: a.id || 'a' + Date.now().toString(36), name: el.querySelector('#a-name').value.trim() || type, type, balance: numVal(el.querySelector('#a-bal')), link: el.querySelector('#a-link').value, since: sinceOut,
        rate: type === '대출' ? Number(el.querySelector('#a-rate').value) || 0 : 0,
        principal: type === '대출' ? numVal(el.querySelector('#a-prin')) : 0,
        endDate: type === '대출' ? el.querySelector('#a-end').value : '',
        payDay: type === '대출' ? Math.min(28, Math.max(1, Number(el.querySelector('#a-pday').value) || 10)) : 10 };
      const next = list.filter(x => x.id !== n.id).concat([n]); closeSheet(); saveSettings({ assets: next }, '저장했어요');
    };
    const d = el.querySelector('#a-del'); if (d) d.onclick = () => { closeSheet(); saveSettings({ assets: list.filter(x => x.id !== id) }, '삭제했어요'); };
  });
}
function openRecurring(id) {
  const list = S.settings.recurring || [], r = Object.assign({ id: '', name: '', amount: 0, day: 1, kind: '지출', category: '생활·주거' }, list.find(x => x.id === id) || {});
  sheet(`<div class="row between"><h2>${id ? '고정 지출 고치기' : '반복 이체·고정 지출'}</h2><button class="icon-btn" data-act="close" aria-label="닫기" style="border:0;background:none">${icon('x')}</button></div>
   <label class="field"><span>이름</span><input class="inp" id="r-name" value="${esc(r.name)}" placeholder="예: 월세, 넷플릭스"></label>
   <label class="field"><span>가게 이름에 들어가는 단어 (선택)</span><input class="inp" id="r-match" value="${esc(r.match || '')}" placeholder="이름이 다를 때 (예: 이은주)"></label>
   <label class="field"><span>금액</span><input class="inp num" id="r-amt" inputmode="numeric" value="${r.amount ? fmt(r.amount) : ''}"></label>
   <label class="field"><span>매달 며칠</span><select class="inp" id="r-day">${Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}" ${Number(r.day) === i + 1 ? 'selected' : ''}>${i + 1}일</option>`).join('')}</select></label>
   <label class="field"><span>분류</span><select class="inp" id="r-cat">${(S.cats || DEFAULT_CATS).map(c => `<option ${c === r.category ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
   <div class="btns">${id ? `<button class="btn danger" id="r-del">삭제</button>` : `<button class="btn" data-act="close">취소</button>`}<button class="btn pri" id="r-save">저장</button></div>`, el => {
    moneyInput(el.querySelector('#r-amt'));
    el.querySelector('#r-save').onclick = () => {
      const cat = el.querySelector('#r-cat').value;
      const n = { id: r.id || 'r' + Date.now().toString(36), name: el.querySelector('#r-name').value.trim() || '고정 지출', match: el.querySelector('#r-match').value.trim(), amount: numVal(el.querySelector('#r-amt')), day: Number(el.querySelector('#r-day').value), kind: cat === '이체' ? '이체' : cat === '수입' ? '수입' : '지출', category: cat };
      closeSheet(); saveSettings({ recurring: list.filter(x => x.id !== n.id).concat([n]) }, '저장했어요');
    };
    const d = el.querySelector('#r-del'); if (d) d.onclick = () => { closeSheet(); saveSettings({ recurring: list.filter(x => x.id !== id) }, '삭제했어요'); };
  });
}
function openCats() {
  const custom = (S.settings.customCats || []).slice();
  sheet(`<div class="row between"><h2>내 분류 관리</h2><button class="icon-btn" data-act="close" aria-label="닫기" style="border:0;background:none">${icon('x')}</button></div>
   <div class="row" style="margin-top:12px"><input class="inp" id="c-new" placeholder="새 분류 이름 (예: 데이트)" style="flex:1"><button class="btn pri" id="c-add" style="width:auto;flex:none">추가</button></div>
   <div class="field"><span>추가한 분류 (${custom.length}개)</span><div class="chips" id="c-list">${custom.length ? custom.map(c => `<button type="button" class="chip" data-delc="${esc(c)}">${catIcon(c)} ${esc(c)} ×</button>`).join('') : '<span class="small muted">아직 추가한 분류가 없어요.</span>'}</div></div>
   <div class="field"><span>기본 분류</span><div class="chips">${DEFAULT_CATS.map(c => `<span class="chip" style="opacity:.7">${catIcon(c)} ${esc(c)}</span>`).join('')}</div></div>`, el => {
    const saveCats = async next => {
      S.cats = Array.from(new Set([...DEFAULT_CATS.slice(0, -3), ...next, '이체', '수입', '기타']));
      await saveSettings({ customCats: next }, '분류를 저장했어요');
      openCats();
    };
    el.querySelector('#c-add').onclick = () => {
      const inp = el.querySelector('#c-new');
      const v = inp.value.trim().slice(0, 20);
      if (!v) return;
      if (DEFAULT_CATS.includes(v) || custom.includes(v)) { toast('이미 있는 분류예요'); return; }
      inp.value = '';
      saveCats(custom.concat([v]));
    };
    el.querySelectorAll('[data-delc]').forEach(b => b.onclick = () => saveCats(custom.filter(x => x !== b.dataset.delc)));
  });
}
function openRules() {
  const rules = S.rules || {};
  const entries = Object.entries(rules);
  const cats = Array.from(new Set([...(S.cats || DEFAULT_CATS), ...(S.settings.customCats || [])])).filter(c => !['수입', '이체'].includes(c));
  sheet(`<div class="row between"><h2>키워드 자동 분류 규칙</h2><button class="icon-btn" data-act="close" aria-label="닫기" style="border:0;background:none">${icon('x')}</button></div>
   <p class="small muted" style="margin:8px 0 0">가게 이름에 이 단어가 있으면 이 분류로 기록해요</p>
   <label class="field"><span>포함될 단어(키워드)</span><input class="inp" id="rl-kw" placeholder="예: 올리브영, 쿠팡, 스타벅스"></label>
   <label class="field"><span>자동 지정할 분류</span><select class="inp" id="rl-cat">${cats.map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
   <div class="btns" style="grid-template-columns:1fr 1fr;margin-top:12px"><button class="btn" id="rl-apply">기존 내역 일괄 적용</button><button class="btn pri" id="rl-add">규칙 추가</button></div>
   <div class="field"><span>등록된 규칙 (${entries.length}개)</span>
    ${entries.length ? entries.map(([k, v]) => `<div class="kv"><span><b>${esc(k)}</b> <span class="small muted">→ ${esc(v)}</span></span><button class="small" style="color:var(--red);font-weight:700" data-delr="${esc(k)}">삭제</button></div>`).join('') : '<p class="small muted">등록된 규칙이 아직 없어요.</p>'}
   </div>`, el => {
    el.querySelector('#rl-add').onclick = async () => {
      const keyword = el.querySelector('#rl-kw').value.trim(), category = el.querySelector('#rl-cat').value;
      if (!keyword) { toast('단어를 입력해 주세요'); return; }
      try {
        const j = await api('setRule', { keyword, category });
        S.rules = j.rules || Object.assign({}, S.rules, { [keyword]: category });
        cacheNow(); render(); toast('규칙을 추가했어요'); openRules();
      } catch (e) { toast('저장 실패: ' + e.message); }
    };
    el.querySelectorAll('[data-delr]').forEach(b => b.onclick = async () => {
      const keyword = b.dataset.delr;
      try {
        const j = await api('delRule', { keyword });
        S.rules = j.rules || S.rules; delete S.rules[keyword];
        cacheNow(); render(); toast('규칙을 삭제했어요'); openRules();
      } catch (e) { toast('삭제 실패: ' + e.message); }
    });
    el.querySelector('#rl-apply').onclick = async () => {
      try {
        const j = await api('reapplyRules', { onlyEtc: false });
        toast(`${j.updated || 0}건의 분류를 업데이트했어요`);
        closeSheet(); load(true);
      } catch (e) { toast('적용 실패: ' + e.message); }
    };
  });
}
function openStatList(kind, val) {
  const p = periodRange(ui.sOff);
  const rows = S.rows.filter(r => {
    if (!inRange(r, p.s, p.e) || (r.currency || 'KRW') !== 'KRW') return false;
    if (r.kind === '수입' || r.kind === '이체') return false;
    if (kind === 'cat') return (r.category || '기타') === val;
    if (kind === 'shop') return (r.merchant || '') === val;
    if (kind === 'pay') return (r.payment || '기타') === val;
    return false;
  });
  const total = rows.reduce((s, r) => s + sign(r) * (Number(r.amount) || 0), 0);
  sheet(`<div class="row between"><div><h2>${esc(val)}</h2><div class="small muted">${esc(p.label)} · ${rows.length}건 · <span class="money num">${won(total)}</span></div></div><button class="icon-btn" data-act="close" aria-label="닫기" style="border:0;background:none">${icon('x')}</button></div>
   <div class="list" style="margin-top:8px">${grouped(rows)}</div>`);
}
function openConnectHelp() {
  sheet(`<div class="row between"><h2>자동 기록 연결하기</h2><button class="icon-btn" data-act="close" aria-label="닫기" style="border:0;background:none">${icon('x')}</button></div>
   <ol style="padding-left:20px;line-height:1.7">
    <li>구글 시트에 서버 코드를 넣고 배포</li>
    <li>설정 탭에 주소와 비밀 키 입력</li>
    <li>단축어 자동화: 카드·은행 앱 알림 → "URL 콘텐츠 가져오기"</li></ol>
   ${GUIDE_URL ? `<p><a href="${esc(GUIDE_URL)}" style="color:var(--accent);font-weight:700">자세한 설정 방법</a></p>` : ''}
   <button class="btn pri" data-act="goSettings" style="margin-top:8px">설정으로 가기</button>`);
}

// ── 알림 켜기 ──
const b64uToU8 = s => { const p = '='.repeat((4 - s.length % 4) % 4); const b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
function idb(mode, fn) {
  return new Promise((res, rej) => {
    const o = indexedDB.open('gagyebu', 1);
    o.onupgradeneeded = () => o.result.createObjectStore('kv');
    o.onsuccess = () => { const tx = o.result.transaction('kv', mode); const r = fn(tx.objectStore('kv')); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); };
    o.onerror = () => rej(o.error);
  });
}
async function syncSwCfg(since) {
  try { const old = (await idb('readonly', s => s.get('cfg'))) || {}; await idb('readwrite', s => s.put({ server: cfg.server, key: cfg.key, since: since || old.since || Date.now() }, 'cfg')); } catch (e) { /* 알림 없이도 동작 */ }
}
async function enablePush() {
  if (isIOS() && !standalone()) { toast('홈 화면에 추가한 아이콘으로 열어야 알림을 켤 수 있어요'); return; }
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) { toast('이 브라우저는 웹 알림을 지원하지 않아요'); return; }
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { toast('알림이 허용되지 않았어요. 아이폰 설정 → 알림에서 켤 수 있어요'); return; }
    if (!S.vapid) await load(true);
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (sub) { try { await sub.unsubscribe(); } catch (e) { /* 새로 받기 */ } }
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToU8(S.vapid) });
    await syncSwCfg(Date.now());
    const j = await api('subscribe', { sub: sub.toJSON(), device: (isIOS() ? 'iPhone' : navigator.platform || '기기') + ' ' + new Date().toLocaleDateString('ko-KR'), origin: location.origin });
    S.devices = j.devices || S.devices + 1; store.set('pushOn', true); render(); toast('알림을 켰어요');
  } catch (e) { toast('알림을 켜지 못했어요: ' + e.message); }
}

// ── 알림창 ──
let toastT;
function toast(msg, label, fn) {
  clearTimeout(toastT);
  let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = `<span>${esc(msg)}</span>${label ? `<button>${esc(label)}</button>` : ''}`;
  if (label) el.querySelector('button').onclick = () => { el.remove(); fn(); };
  toastT = setTimeout(() => el.remove(), label ? 6000 : 3000);
}
async function copy(text, msg) { try { await navigator.clipboard.writeText(text); toast(msg); } catch (e) { toast('복사하지 못했어요'); } }

// ── 버튼 처리 ──
const A = {
  pendAll: () => { ui.pendAll = !ui.pendAll; render(); },
  showKey: t => { ui.showKey = !ui.showKey; const k = $('#skey'); if (k) k.classList.toggle('masked', !ui.showKey); t.setAttribute('aria-label', ui.showKey ? '비밀 키 가리기' : '비밀 키 보기'); t.innerHTML = icon(ui.showKey ? 'eyeoff' : 'eye'); },
  tab: t => { ui.tab = t.dataset.v; try { history.replaceState(null, '', '#' + ui.tab); } catch (e) { /* 미리보기 창 */ } render(); scrollTo(0, 0); },
  reload: () => load(),
  pOff: t => { ui.pOff = Math.min(0, ui.pOff + Number(t.dataset.v)); render(); },
  sOff: t => { ui.sOff = Math.min(0, ui.sOff + Number(t.dataset.v)); ui.sAll = false; render(); },
  statAll: () => { ui.sAll = !ui.sAll; render(); },
  calM: t => { const d = new Date(ui.calY, ui.calM + Number(t.dataset.v), 1); ui.calY = d.getFullYear(); ui.calM = d.getMonth(); ui.sel = ymd(d.getMonth() === new Date().getMonth() && d.getFullYear() === new Date().getFullYear() ? new Date() : d); render(); },
  today: () => { const d = new Date(); ui.calY = d.getFullYear(); ui.calM = d.getMonth(); ui.sel = today(); render(); },
  calMode: t => { ui.calMode = t.dataset.v; render(); },
  showPlan: () => { ui.showPlan = !ui.showPlan; render(); },
  day: t => { ui.sel = t.dataset.v; const d = parseD(ui.sel); ui.calY = d.getFullYear(); ui.calM = d.getMonth(); ui.q = ''; render(); },
  addTx: () => openTx(null), edit: t => openTx(t.dataset.id),
  del: t => delTx(t.dataset.id),
  pendOk: t => pendAct(t.dataset.id, 'ok'), pendXfer: t => pendAct(t.dataset.id, 'xfer'), pendDel: t => pendAct(t.dataset.id, 'del'),
  close: () => closeSheet(),
  closeBg: (t, e) => { if (e.target === t) closeSheet(); },
  salary: () => openSalary(), budget: () => openBudget(), cats: () => openCats(), rules: () => openRules(),
  statCat: t => openStatList('cat', t.dataset.v), statShop: t => openStatList('shop', t.dataset.v), statPay: t => openStatList('pay', t.dataset.v),
  connect: () => openConnectHelp(),
  goSettings: () => { closeSheet(); A.tab({ dataset: { v: 'settings' } }); },
  hideOnb: () => saveSettings({ onboardingHidden: true }),
  asset: t => openAsset(t.dataset.id), loan: t => openLoan(t.dataset.id), recur: t => openRecurring(t.dataset.id),
  range: t => { ui.range = Number(t.dataset.v); render(); },
  hide: () => { ui.hide = !ui.hide; store.set('hide', ui.hide); render(); },
  theme: t => { theme = t.dataset.v; store.set('theme', theme); applyTheme(); render(); },
  notif: t => { if (isDemo()) { toast('먼저 구글 시트를 연결해 주세요'); return; } const k = t.dataset.v; saveSettings({ notify: Object.assign({}, S.settings.notify, { [k]: !S.settings.notify[k] }) }); },
  push: () => enablePush(),
  testpush: async () => { try { const j = await api('testpush'); toast(j.sent ? '시험 알림을 보냈어요' : '알림 받을 기기가 아직 없어요. 먼저 알림을 켜 주세요'); } catch (e) { toast(e.message); } },
  demo: () => { cfg.demo = true; store.set('cfg', cfg); load(); },
  connect2: async () => {
    const server = $('#srv').value.trim(), key = $('#skey').value.trim();
    if (!/^https:\/\/script\.google(usercontent)?\.com\/.+/.test(server)) { toast('https://script.google.com/… 로 시작하는 주소를 넣어 주세요'); return; }
    if (!key) { toast('비밀 키를 넣어 주세요'); return; }
    cfg = { server: server.replace(/\?.*$/, ''), key, demo: false }; store.set('cfg', cfg); syncSwCfg();
    await load(); if (!ui.err) toast('연결했어요');
  },
  copyCsv: () => { const h = ['날짜', '구분', '금액', '통화', '가게', '분류', '결제수단', '할부', '메모']; const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    copy([h.join(','), ...sortRows(S.rows).map(r => [String(r.date).replace('T', ' '), r.kind, r.amount, r.currency, r.merchant, r.category, r.payment, r.installment, r.memo].map(q).join(','))].join('\n'), '복사했어요'); },
  copyJson: () => copy(JSON.stringify({ rows: S.rows, settings: S.settings, rules: S.rules }), '백업을 복사했어요'),
};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t || t.disabled) return;
  const f = A[t.dataset.act]; if (f) f(t, e);
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') {
    ui.q = e.target.value;
    const box = $('#cal-results');
    if (box) box.innerHTML = calResultsHtml();
  }
});
document.addEventListener('change', e => { if (e.target.id === 'startDay') saveSettings({ startDay: Number(e.target.value) }, '한 달 시작일을 바꿨어요'); });
$('#fab').onclick = () => openTx(null);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#layer').innerHTML) closeSheet(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - ui.lastLoad > 30000) load(true); });
matchMedia('(prefers-color-scheme: light)').addEventListener('change', applyTheme);
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (TABS.some(t => t[0] === h) && h !== ui.tab) { ui.tab = h; render(); } });

// ── 시작 ──
if (!isDemo()) { const c = store.get('cache', null); if (c && c.rows) { S = c; S.pending = S.pending || []; ui.lastLoad = 0; } }
render();
load(!isDemo() && S.rows.length > 0);
if ('serviceWorker' in navigator && location.protocol === 'https:' && !inFrame) {
  navigator.serviceWorker.register('sw.js').then(() => syncSwCfg()).catch(() => { /* 오프라인 기능 없이 동작 */ });
}
}
