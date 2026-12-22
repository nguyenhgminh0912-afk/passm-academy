'use strict';
/* ================= 1. HẰNG SỐ ================= */
const CONFIG = {
  brand: 'PassM', suffix: 'Academy', mps: 70, borderline: 50, targetSec: 90, minScreen: 900,
  levels: { cfa1: { name: 'CFA Level I', plan: 'pro_cfa_l1' }, aa: { name: 'ACCA AA (F8)', plan: 'pro_acca' } },
  plans: {
    pro_cfa_l1: { name: 'Pro CFA Level I', price: { 3: 699000, 6: 1190000, 12: 1890000 } },
    pro_acca: { name: 'Pro ACCA', price: { 3: 499000, 6: 849000, 12: 1390000 } },
    all_access: { name: 'All-Access', price: { 3: 899000, 6: 1490000, 12: 2390000 } }
  },
  coupons: { PASSM20: 20 },
  mocks: {
    full: { level: 'cfa1', free: false, sessions: [[90, 135], [90, 135]], breakMin: 30 },
    half: { level: 'cfa1', free: false, sessions: [[30, 45]] },
    mini: { level: 'cfa1', free: true, sessions: [[20, 30]] },
    aa: { level: 'aa', free: false, sessions: [[15, 54]] }
  }
};
const KEY = { db: 'pm2_db', user: 'pm2_user', theme: 'pm2_theme', lang: 'pm2_lang', exam: 'pm2_exam_', prac: 'pm2_practice' };

/* ================= 2. TIỆN ÍCH ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast(L('Không lưu được: bộ nhớ trình duyệt đã đầy hoặc bị chặn.', 'Could not save: browser storage is full or blocked.')); return false; } }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
let lang = LS.get(KEY.lang) || 'vi';
const L = (vi, en) => (lang === 'vi' ? vi : en);
const LO = o => (o ? (typeof o === 'string' ? o : o[lang] || o.vi || o.en || '') : '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = n => `<i data-lucide="${n}" aria-hidden="true"></i>`;
const icons = () => window.lucide && lucide.createIcons();
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const vnd = n => n.toLocaleString('vi-VN') + 'đ';
const pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
const when = t => new Date(t).toLocaleString(L('vi-VN', 'en-GB'), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const day = t => new Date(t).toLocaleDateString(L('vi-VN', 'en-GB'));
const hms = s => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), p = n => String(n).padStart(2, '0'); return (h ? h + ':' : '') + p(m) + ':' + p(s % 60); };
const dur = s => { s = Math.round(s); return s < 60 ? s + L(' giây', 's') : Math.floor(s / 60) + L(' phút ', 'm ') + (s % 60 ? s % 60 + L(' giây', 's') : ''); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const addMonths = (t, n) => { const d = new Date(t); d.setMonth(d.getMonth() + n); return d.getTime(); };
function math(x, block) { try { return katex.renderToString(x, { displayMode: !!block, throwOnError: false }); } catch (e) { return `<code>${esc(x)}</code>`; } }
// $...$ là công thức trong dòng, $$...$$ là công thức riêng dòng
function tex(s) { return String(s ?? '').replace(/\\\$/g, '\uE000').split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/).map((p, i) => (i % 2 ? (p.startsWith('$$') ? math(p.slice(2, -2), true) : math(p.slice(1, -1))) : esc(p).replace(/\n/g, '<br>'))).join('').replace(/\uE000/g, '$'); }
function toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('show'); try { e.hidePopover(); } catch (x) {} try { e.showPopover(); } catch (x) {} clearTimeout(toast.t); toast.t = setTimeout(() => { e.classList.remove('show'); try { e.hidePopover(); } catch (x) {} }, 3600); }
async function hash(pw, salt) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pw));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function modal(html, width = 480) { const d = $('#dlg'); d.style.maxWidth = width + 'px'; d.innerHTML = html; if (!d.open) d.showModal(); d.scrollTop = 0; icons(); }
const closeModal = () => { const d = $('#dlg'); if (d.open) d.close(); };
const mhead = t => `<div class="row btw" style="margin-bottom:16px"><h2 id="dlg-t">${t}</h2><button class="btn ic" data-a="close" aria-label="${L('Đóng', 'Close')}">${ico('x')}</button></div>`;
let onYes = null;
function ask(title, body, yes, cb, danger, no) { onYes = cb; modal(`${mhead(title)}<p class="mut">${body}</p><div class="row wrapx mt3" style="justify-content:flex-end"><button class="btn" data-a="close">${no || L('Quay lại', 'Go back')}</button><button class="btn ${danger ? 'dan' : 'pri'}" data-a="yes">${yes}</button></div>`, 450); }

/* ================= 3. DỮ LIỆU & QUYỀN ================= */
let DATA = null, db = null, me = null, bank = [], byId = new Map();
async function initDB() {
  db = LS.get(KEY.db);
  if (!db) {
    db = { users: [], attempts: [], orders: [], bookmarks: {}, custom: {}, deleted: [] };
    for (const [id, name, email, pw, role, plan] of [['u-free', 'Minh Anh', 'free@passm.test', 'demo1234', 'student', 'free'], ['u-pro', 'Quốc Bảo', 'pro@passm.test', 'demo1234', 'student', 'all_access'], ['u-admin', 'Quản trị viên', 'admin@passm.test', 'admin1234', 'admin', 'free']])
      db.users.push({ id, name, email, salt: id, hash: await hash(pw, id), role, plan, planUntil: plan === 'free' ? null : addMonths(Date.now(), 12) });
    save();
  }
  for (const k of ['exams', 'docs', 'cards']) db[k] ||= [];
  for (const k of ['pageNotes', 'known', 'lastPage']) db[k] ||= {};
  me = db.users.find(u => u.id === LS.get(KEY.user)) || null;
  buildBank();
}
const save = () => LS.set(KEY.db, db);
function buildBank() {
  const base = [...DATA.questions, ...window.GENERATED_QUESTIONS].filter(q => !db.custom[q.id]);
  const gone = new Set(db.deleted);
  bank = [...Object.values(db.custom), ...base].filter(q => !gone.has(q.id) && (!q.owner || q.shared || q.owner === ownerId()));
  for (const q of bank) q.required_plan = q.is_free ? 'free' : CONFIG.levels[q.level].plan;
  byId = new Map([...DATA.questions, ...window.GENERATED_QUESTIONS, ...Object.values(db.custom)].map(q => [q.id, q]));
}
const isAdmin = () => me?.role === 'admin';
const planActive = u => u && u.plan !== 'free' && u.planUntil > Date.now();
const covers = (u, plan) => plan === 'free' || u?.role === 'admin' || (planActive(u) && (u.plan === 'all_access' || u.plan === plan));
const canUse = q => covers(me, q.required_plan);
const isPro = level => covers(me, CONFIG.levels[level].plan);
const topics = level => DATA.topics[level];
const topicOf = (level, id) => topics(level).find(t => t.id === id) || { id, name: id, weight: [0, 0], notes: { vi: [], en: [] }, formulas: [] };
const ownerId = () => me?.id || 'guest';
const myAttempts = level => db.attempts.filter(a => a.userId === ownerId() && (!level || a.level === level)).sort((a, b) => b.finishedAt - a.finishedAt);
const marks = () => db.bookmarks[ownerId()] || [];
const planName = u => u.role === 'admin' ? 'Admin' : planActive(u) ? CONFIG.plans[u.plan].name : 'Free';

function byTopic(items) {
  const m = {};
  for (const i of items) { const t = m[i.topic] ||= { n: 0, ok: 0, sec: 0 }; t.n++; t.ok += i.ok ? 1 : 0; t.sec += i.sec || 0; }
  return Object.entries(m).map(([id, v]) => ({ id, ...v, score: pct(v.ok, v.n), avg: v.sec / v.n }));
}
const band = s => s >= CONFIG.mps ? ['ok', 'Strong'] : s >= CONFIG.borderline ? ['warn', 'Borderline'] : ['bad', 'Needs Focus'];
function weakest(stats) { const s = stats.filter(t => t.n >= 3); return (s.length ? s : stats).slice().sort((a, b) => a.score - b.score || b.n - a.n)[0]; }

/* ================= 4. KHUNG TRANG ================= */
const ui = { nav: false, level: 'cfa1', pf: { topic: 'all', diff: 'all', status: 'all', n: 10, mode: 'tutor' }, months: 6, rf: 'all', ri: 0, aq: '', al: 'all', an: 40, pay: null, tour: 0, msrc: 'all', newsOff: false, st: null, lib: 'all', card: 0, back: false };
let P = LS.get(KEY.prac); // phiên luyện tập đang làm
const parts = () => location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
function go(path) { ui.nav = false; const h = '#/' + path; if (location.hash === h) { render(); scrollTo(0, 0); } else location.hash = h; }
let afterLogin = null;
function needLogin(next) { if (me) return next(); afterLogin = next; auth('login'); }

const logo = `<span class="logo">Pass<i>M</i><span>${CONFIG.suffix}</span></span>`;
function shell(body, page) {
  const nav = [['mocks', L('Thi thử', 'Mock exams')], ['practice', L('Luyện tập', 'Practice')], ['library', L('Sách và Note', 'Library')], ['cards', 'Flashcard'], ['learn', L('Lộ trình', 'Curriculum')], ['dashboard', L('Kết quả', 'Results')], ['pricing', L('Bảng giá', 'Pricing')]];
  if (isAdmin()) nav.push(['admin', L('Quản trị', 'Admin')]);
  return `<header class="top"><div class="wrap"><a href="#/" aria-label="PassM Academy">${logo}</a>
    <nav class="nav ${ui.nav ? 'open' : ''}">${nav.map(([id, n]) => `<button data-a="go" data-v="${id}" class="${page === id ? 'on' : ''}" ${page === id ? 'aria-current="page"' : ''}>${n}</button>`).join('')}</nav>
    <div class="row" style="gap:8px"><select class="fld hs" style="width:auto;min-height:42px;font-size:.88rem" data-c="lvl" aria-label="${L('Chương trình', 'Programme')}">${opt(Object.entries(CONFIG.levels).map(([k, l]) => [k, l.name]), ui.level)}</select><button class="btn ic sm" data-a="lang" aria-label="${L('Switch to English', 'Chuyển sang tiếng Việt')}">${lang === 'vi' ? 'EN' : 'VI'}</button>
      <button class="btn ic hs" data-a="theme" aria-label="${L('Đổi giao diện sáng hoặc tối', 'Toggle dark mode')}">${ico('sun-moon')}</button>
      ${me ? `<button class="btn s" data-a="account">${esc(me.name.split(' ').pop())} <span class="tag ${planActive(me) || isAdmin() ? 'ok' : ''}">${isAdmin() ? 'Admin' : planActive(me) ? 'Pro' : 'Free'}</span></button>` : `<button class="btn pri s" data-a="login">${L('Đăng nhập', 'Sign in')}</button>`}
      <button class="btn ic menu" data-a="nav" aria-label="Menu" aria-expanded="${ui.nav}">${ico(ui.nav ? 'x' : 'menu')}</button></div></div></header>${page !== "import" && page !== "guide" && !ui.newsOff ? `<div class="news noprint"><div class="wrap"><span class="tag blue">${L("Mới", "New")}</span><span class="grow"><b>${L("Tải đề PDF, Excel lên và thi ngay.", "Upload a PDF or Excel paper and sit it.")}</b> <span class="hs">${L("Kèm tủ sách PDF và note.", "Plus a PDF library.")}</span></span><button class="btn s" data-a="go" data-v="guide">${L("Hướng dẫn", "Guide")}</button><button class="btn ic" style="border:0;background:none" data-a="newsOff" aria-label="${L("Đóng thông báo", "Dismiss")}">${ico("x")}</button></div></div>` : ""}${body}`;
}
const foot = () => `<footer class="foot"><div class="wrap grid g2"><div><span class="logo" style="color:#fff">Pass<i>M</i><span style="color:#94A3B8">${CONFIG.suffix}</span></span><p class="mt1">${L('Bản demo. Dữ liệu chỉ lưu trong trình duyệt của bạn, và không có khoản thanh toán nào được thực hiện.', 'Demo version. Data stays in your browser and no payment is ever taken.')}</p></div>
  <p>${L('PassM Academy hoạt động độc lập, không liên kết với CFA Institute, ACCA hay Prometric. CFA® và Chartered Financial Analyst® là nhãn hiệu của CFA Institute.', 'PassM Academy is independent and is not affiliated with CFA Institute, ACCA or Prometric. CFA® and Chartered Financial Analyst® are trademarks of CFA Institute.')}</p></div></footer>`;

function render() {
  if (!DATA) return;
  const [page = '', a, b] = parts(), act = document.activeElement?.dataset, key = act?.a ? `[data-a="${act.a}"]${act.v !== undefined ? `[data-v="${CSS.escape(act.v)}"]` : ''}` : '';
  document.documentElement.lang = lang;
  document.documentElement.classList.toggle('exam-on', page === 'exam');
  if (page === 'exam') return X.open();
  const pages = { '': landing, pricing, learn, practice, mocks, dashboard, review, admin, formulas, library, read, cards, import: importPage, guide };
  const fn = pages[page] || landing;
  $('#app').innerHTML = shell(fn === landing ? landing() : `<main class="wrap">${fn(a, b)}</main>`, page === 'review' ? 'dashboard' : page === 'formulas' ? 'learn' : page === 'read' ? 'library' : page === 'import' || page === 'guide' ? 'mocks' : page) + foot();
  icons();
  if (key) $(key)?.focus({ preventScroll: true });
  if (page === 'read') Reader.mount(a);
}

/* ================= 5. TRANG CHỦ & BẢNG GIÁ ================= */
const TOUR = () => [
  ['Mock', 'mocks', L('Phòng thi mô phỏng', 'Exam simulator'), L('Thi theo giờ chuẩn hoặc tự chọn thời gian. Xem đáp án sau khi nộp, hoặc ngay sau từng câu.', 'Use the standard time or set your own. See answers after submission or after each question.'), `<div class="row btw b"><span>Section 1</span><span class="num">02:14:32</span></div><div class="pbar mt1"><b style="width:38%"></b></div>${['4.16', '12.93', '13.76'].map((x, i) => `<div class="opt ${i === 1 ? 'sel' : ''}"><span class="k">${letter(i)}</span>${x}</div>`).join('')}`],
  [L('Nhập đề', 'Import'), 'import', L('Đề PDF, Excel thành phòng thi', 'PDF or Excel becomes a mock'), L('Tải file lên, kiểm tra từng câu, rồi bấm vào thi. Không phải gõ lại.', 'Upload a file, check each question and start. No retyping.'), `<div class="row b">${ico('file-spreadsheet')}<span>de-thi-thu.xlsx</span></div>${['Câu 1: đủ đáp án', 'Câu 2: đủ đáp án'].map(x => `<p class="row mt2">${ico('check')}${x}</p>`).join('')}<p class="row mt2">${ico('triangle-alert')}Câu 3: chọn đáp án đúng</p>`],
  [L('Sách và Note', 'Books and notes'), 'library', L('Tủ PDF đọc ngay trên web', 'PDF shelf, readable on site'), L('Tải giáo trình và note lên, đọc tiếp đúng trang đang dở và ghi chú theo trang.', 'Upload textbooks and notes, resume on the same page and annotate by page.'), `<div class="grid g2"><div class="cover sgk"><span>SGK</span><b>Fixed Income</b></div><div class="cover"><span>NOTE</span><b>Key Notes</b></div></div>`],
  ['Flashcard', 'cards', L('Nhớ công thức', 'Remember formulas'), L('Lật thẻ theo Topic, đánh dấu thẻ đã nhớ và tự thêm thẻ của bạn.', 'Flip cards by Topic, mark what you know and add your own.'), `<div style="text-align:center;padding:26px 0"><p class="mut">Modified duration</p>${math('D_{mod}=\\frac{D_{mac}}{1+y/m}', true)}</div>`],
  [L('Kết quả', 'Results'), 'dashboard', L('Biết phải ôn gì', 'Know what to revise'), L('Điểm và tốc độ theo Topic, kèm nút luyện ngay phần yếu nhất.', 'Score and pace by Topic, with a one-click drill for the weakest.'), [['Ethics', 82, 'ok'], ['Equity', 61, 'warn'], ['Fixed Income', 43, 'bad']].map(([n, v, c]) => `<div style="margin-bottom:16px"><div class="row btw sm"><span>${n}</span><b>${v}%</b></div><div class="trk"><b class="c-${c}" style="width:${v}%"></b></div></div>`).join('') + `<p class="mut sm">${L('Số liệu minh họa.', 'Sample figures.')}</p>`]
];
function landing() {
  const T = TOUR(), t = T[ui.tour], wl = ui.level;
  const faq = [
    [L('Nhập đề PDF có chính xác không?', 'How accurate is PDF import?'), L('PDF có chữ chọn được thì đọc tốt nếu câu hỏi đánh số và phương án có A, B, C. Bảng và công thức dễ bị mất định dạng, nên hệ thống giữ trang PDF gốc để bạn mở kèm. PDF scan chưa đọc được.', 'PDFs with selectable text work well when questions are numbered and options are lettered. Tables and formulas may lose layout, so the original page can be opened alongside. Scanned PDFs are not supported yet.')],
    [L('File tải lên được lưu ở đâu?', 'Where are my files stored?'), L('Trong bản demo, file chỉ nằm trong trình duyệt bạn đang dùng. Máy khác không thấy, và xóa dữ liệu trình duyệt sẽ mất file.', 'In this demo, files stay in the browser you are using. Other devices cannot see them, and clearing browser data removes them.')],
    [L('Thoát giữa chừng có mất bài không?', 'Do I lose my work if I leave?'), L('Không. Đáp án lưu sau mỗi lần chọn, đồng hồ tạm dừng khi bạn đóng trang.', 'No. Each answer is saved at once and the clock pauses when you close the page.')],
    [L('Có phải trả tiền không?', 'Do I have to pay?'), L('Chưa. Bản demo không thu tiền, giá chỉ để minh họa.', 'Not yet. The demo takes no payment and prices are illustrative.')]
  ];
  return `<div class="strip"><div class="wrap"><span>LEVEL I <b>180 ${L('CÂU', 'QUESTIONS')}</b></span><span>${L('HAI PHIÊN', 'TWO SESSIONS')} <b>135 ${L('PHÚT', 'MIN')}</b></span><span>${L('MỤC TIÊU', 'TARGET')} <b>90s / ${L('CÂU', 'QUESTION')}</b></span><span>${L('MPS ƯỚC TÍNH', 'ESTIMATED MPS')} <b>~70%</b></span><span>${L('NHẬP ĐỀ', 'IMPORT')} <b>PDF, EXCEL, CSV</b></span></div></div>
  <section class="hero"><div class="wrap"><div><h1>${L('Đề của bạn, <u>phòng thi</u> của chúng tôi', 'Your questions, our <u>exam room</u>')}</h1>
    <p>${L('Tải đề PDF hoặc Excel lên và làm bài trong phòng thi CFA mô phỏng, có đồng hồ, tô vàng, cắm cờ. Nộp xong là biết Topic nào còn yếu.', 'Upload a PDF or Excel paper and sit it in a simulated CFA exam room with a timer, highlighter and flags. Submit to see which Topics need work.')}</p>
    <div class="row wrapx mt3"><button class="btn pri" data-a="guest">${L('Làm thử 10 câu', 'Try 10 questions')}</button><button class="btn" data-a="go" data-v="import">${ico('upload')}${L('Tải đề lên', 'Upload a paper')}</button></div>
    <div class="lv">${[['learn', 'cfa1', 'CFA Level I', L('180 câu, 10 Topics', '180 questions, 10 Topics')], ['learn', 'aa', 'ACCA AA (F8)', L('Section A, có tình huống', 'Section A with a case')], ['go', 'mocks', L('Đề của bạn', 'Your papers'), 'PDF, Excel, CSV']].map(([a, v, n, d]) => `<button data-a="${a}" data-v="${v}"><b>${n}</b><span>${d}</span></button>`).join('')}</div></div>
    <div class="shot" aria-hidden="true"><div class="bar" style="background:#141B3E"><span>Section 1</span><b>01:38:12</b><span>${L('Câu', 'Question')} 24 / 90</span></div><div class="tl" style="background:#3346C8;color:#fff"><b>Full Mock</b><span>Highlight</span><span>Strikethrough</span><span>Flag</span></div>
      <div class="bd"><p style="line-height:1.6;background:#EEF0FA;padding:12px">A bond has a <span style="background:#FFEB3B">modified duration of 7.5</span> and convexity of 80. If its yield rises by <span style="background:#FFEB3B">50 basis points</span>, the percentage price change is closest to:</p>
      ${[['−3.85%', 'text-decoration:line-through;color:#777'], ['−3.75%', ''], ['−3.65%', 'background:#DDE2FB;border-color:#3346C8']].map(([x, c], i) => `<div class="op" style="align-items:center"><b>${letter(i)}</b><span style="flex:1;border:1.5px solid #4B5474;padding:9px 12px;${c}">${x}</span></div>`).join('')}</div></div></div></section>
  <section class="sec" style="background:var(--card)"><div class="wrap"><h2 class="big">${L('Từ file có sẵn đến phòng thi', 'From your file to the exam room')}</h2><ol class="grid g3 mt3">${[[L('Tải file lên', 'Upload the file'), L('Kéo thả đề PDF, Excel hoặc CSV. Đáp án có thể nằm cùng file hoặc file riêng.', 'Drop a PDF, Excel or CSV. Answers can be in the same file or a separate one.')], [L('Kiểm tra câu hỏi', 'Check the questions'), L('Câu thiếu đáp án được đánh dấu. Bấm vào phương án đúng để bổ sung.', 'Questions without an answer are marked. Click the correct option to fix them.')], [L('Vào phòng thi', 'Enter the exam room'), L('Đặt tên, chọn số phiên và thời gian. Đề được lưu để làm lại.', 'Name it, choose sessions and time. The paper is saved for later.')]].map(([a, b], i) => `<li style="border-top:3px solid var(--gold);padding-top:14px"><h3>${i + 1}. ${a}</h3><p class="mut mt1">${b}</p></li>`).join('')}</ol><div class="row wrapx mt3"><button class="btn pri" data-a="go" data-v="import">${L('Tải đề lên', 'Upload a paper')}</button><button class="btn" data-a="go" data-v="guide">${L('Xem hướng dẫn chuẩn bị file', 'See the file guide')}</button></div></div></section>
  <section class="sec"><div class="wrap"><h2 class="big">${L('Mọi thứ cho một mùa ôn thi', 'Everything for exam season')}</h2><div class="card tour mt3"><div class="tl">${T.map((x, i) => `<button class="${i === ui.tour ? 'on' : ''}" data-a="tour" data-v="${i}" aria-pressed="${i === ui.tour}">${x[0]}</button>`).join('')}</div><div class="pv" aria-hidden="true">${t[4]}</div><div><h3 style="font-size:1.15rem">${t[2]}</h3><p class="mut mt1">${t[3]}</p><button class="btn pri mt2" data-a="go" data-v="${t[1]}">${L('Mở', 'Open')} ${t[0]}</button></div></div></div></section>
  <section class="sec" style="background:var(--card)"><div class="wrap"><div class="row wrapx btw"><h2 class="big">${L('Tỷ trọng từng môn', 'Topic weights')}</h2>${levelTabs()}</div><div class="scroll mt3"><table><thead><tr><th>${L('Môn', 'Topic')}</th><th class="r">${L('Tỷ trọng', 'Weight')}</th>${wl === 'cfa1' ? `<th class="r">${L('Số câu ước tính', 'Estimated questions')}</th>` : ''}</tr></thead><tbody>${topics(wl).filter(x => x.weight[1]).map(x => `<tr><td>${x.name}</td><td class="r num">${x.weight[0]}–${x.weight[1]}%</td>${wl === 'cfa1' ? `<td class="r num">${Math.round(x.weight[0] * 1.8)}–${Math.round(x.weight[1] * 1.8)}</td>` : ''}</tr>`).join('')}</tbody></table></div></div></section>
  <section class="sec"><div class="wrap"><div class="row wrapx btw"><h2 class="big">${L('Bảng giá', 'Pricing')}</h2>${monthPick()}</div>${priceCards()}</div></section>
  <section class="sec" style="background:var(--card)"><div class="wrap" style="max-width:820px"><h2 class="big" style="margin-bottom:22px">${L('Câu hỏi thường gặp', 'Common questions')}</h2>${faq.map(([q, a]) => `<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`;
}
const monthPick = () => `<div class="row" role="group" aria-label="${L('Thời hạn', 'Duration')}" style="gap:6px">${[3, 6, 12].map(m => `<button class="btn s ${ui.months === m ? 'on' : ''}" data-a="months" data-v="${m}" aria-pressed="${ui.months === m}">${m} ${L('tháng', 'months')}</button>`).join('')}</div>`;
function priceCards() {
  const m = ui.months, cards = [
    ['free', 'Free', 0, [L('Practice với các câu miễn phí', 'Practice with free questions'), L('Một Mini-Mock 20 câu', 'One 20-question Mini-Mock'), L('Giải thích cho đáp án đúng', 'Rationale for the correct answer'), L('Lịch sử và biểu đồ Topic', 'History and Topic chart')]],
    ['pro_cfa_l1', CONFIG.plans.pro_cfa_l1.name, CONFIG.plans.pro_cfa_l1.price[m], [L('Toàn bộ câu hỏi CFA Level I', 'All CFA Level I questions'), L('Full Mock 180 câu và Half-Mock', '180-question Full Mock and Half-Mock'), L('Giải thích từng phương án và bẫy đề thi', 'Rationale for every option and exam traps'), 'Formula Sheet, LOS analytics']],
    ['pro_acca', CONFIG.plans.pro_acca.name, CONFIG.plans.pro_acca.price[m], [L('Toàn bộ câu hỏi AA (F8)', 'All AA (F8) questions'), L('Đề Section A có tình huống', 'Section A mock with a case'), L('Giải thích từng phương án', 'Rationale for every option'), 'Syllabus analytics']],
    ['all_access', 'All-Access', CONFIG.plans.all_access.price[m], [L('Mọi quyền lợi của hai gói Pro', 'Everything in both Pro plans'), L('Cả CFA và ACCA trong một tài khoản', 'CFA and ACCA in one account')]]];
  return `<div class="grid g4 mt3" style="grid-template-columns:repeat(auto-fit,minmax(235px,1fr))">${cards.map(([id, n, p, f]) => `<div class="card" style="display:flex;flex-direction:column;${id === 'all_access' ? 'border-color:var(--blue);box-shadow:0 0 0 1px var(--blue)' : ''}"><h3>${n}</h3><p class="b num" style="font-size:1.75rem;letter-spacing:-.03em;margin-top:10px">${vnd(p)}</p><p class="mut sm">${p ? L(`cho ${m} tháng, khoảng ${vnd(Math.round(p / m / 1000) * 1000)} mỗi tháng`, `for ${m} months, about ${vnd(Math.round(p / m / 1000) * 1000)} a month`) : L('không giới hạn thời gian', 'no time limit')}</p><ul class="mt2 sm" style="margin-bottom:20px">${f.map(x => `<li class="row" style="align-items:flex-start;gap:8px;padding:5px 0"><span style="color:var(--okink);display:flex;padding-top:3px">${ico('check')}</span>${x}</li>`).join('')}</ul><button class="btn full ${id === 'all_access' ? 'pri' : ''}" style="margin-top:auto" data-a="buy" data-v="${id}">${id === 'free' ? L('Học miễn phí', 'Start free') : L('Chọn gói', 'Choose plan')}</button></div>`).join('')}</div>`;
}
function pricing() { return `<div class="row wrapx btw"><div><h1>${L('Bảng giá', 'Pricing')}</h1><p class="mut mt1">${L('Giá minh họa cho bản demo. Thanh toán một lần, không tự gia hạn.', 'Illustrative demo prices. One-off payment, no auto-renewal.')}</p></div>${monthPick()}</div>${priceCards()}`; }

function upgrade(plan, why) {
  if (isAdmin()) return toast(L('Tài khoản quản trị đã xem được mọi nội dung.', 'Admins already have full access.'));
  needLogin(() => { ui.pay = { plan, method: 'VietQR', code: '', off: 0, why }; drawPay(); });
}
function drawPay() {
  const p = ui.pay, base = CONFIG.plans[p.plan].price[ui.months], total = Math.round(base * (100 - p.off) / 100);
  p.total = total;
  modal(`${mhead(L('Nâng cấp tài khoản', 'Upgrade your account'))}${p.why ? `<p class="mut" style="margin-bottom:14px">${p.why}</p>` : ''}
    <div class="stack"><div><label class="lab" for="p-plan">${L('Gói', 'Plan')}</label><select id="p-plan" class="fld" data-c="payPlan">${Object.entries(CONFIG.plans).map(([id, x]) => `<option value="${id}" ${id === p.plan ? 'selected' : ''}>${x.name}</option>`).join('')}</select></div>
    ${monthPick()}
    <ul class="sm mut">${[L('Mở toàn bộ câu hỏi và đề thi thử của gói', 'Unlock every question and mock in the plan'), L('Giải thích từng phương án, bẫy đề thi và công thức', 'Rationales for every option, exam traps and formulas'), L('Phân tích điểm yếu đến từng LOS', 'Weakness analysis down to LOS level')].map(x => `<li style="padding:3px 0">✓ ${x}</li>`).join('')}</ul>
    <form data-s="coupon" class="row"><input class="fld" name="code" value="${esc(p.code)}" placeholder="${L('Mã giảm giá', 'Discount code')}" aria-label="${L('Mã giảm giá', 'Discount code')}"><button class="btn">${L('Áp dụng', 'Apply')}</button></form>
    <div class="row" style="gap:6px" role="group" aria-label="${L('Cách thanh toán', 'Payment method')}">${['VietQR', 'MoMo', 'Stripe'].map(m => `<button class="btn s grow ${p.method === m ? 'on' : ''}" data-a="payM" data-v="${m}" aria-pressed="${p.method === m}">${m}</button>`).join('')}</div>
    <div class="row btw" style="border-top:1px solid var(--line);padding-top:14px"><span>${L('Tổng', 'Total')}${p.off ? ` <span class="tag ok">−${p.off}%</span>` : ''}</span><b class="num" style="font-size:1.35rem">${vnd(total)}</b></div>
    <p class="note warn sm">${L('Đây là bản demo: chưa nối cổng thanh toán. Bấm nút dưới đây sẽ mở gói ngay và bạn không mất tiền.', 'This is a demo with no payment gateway. The button below unlocks the plan at no cost.')}</p>
    <button class="btn pri full" data-a="activate">${L('Kích hoạt gói demo', 'Activate demo plan')}</button></div>`, 500);
}

/* ================= 6. ĐĂNG NHẬP ================= */
function auth(mode) {
  const r = mode === 'register';
  modal(`${mhead(r ? L('Tạo tài khoản', 'Create account') : L('Đăng nhập', 'Sign in'))}<form data-s="${mode}" class="stack" novalidate>
    ${r ? `<div><label class="lab" for="a-n">${L('Họ và tên', 'Full name')}</label><input id="a-n" class="fld" name="name" autocomplete="name"></div>` : ''}
    <div><label class="lab" for="a-e">Email</label><input id="a-e" class="fld" name="email" type="email" autocomplete="email"></div>
    <div><label class="lab" for="a-p">${L('Mật khẩu', 'Password')}</label><input id="a-p" class="fld" name="pw" type="password" autocomplete="${r ? 'new-password' : 'current-password'}">${r ? `<p class="mut sm mt1">${L('Ít nhất 8 ký tự. Đây là bản demo, đừng dùng mật khẩu thật của bạn.', 'At least 8 characters. This is a demo, so do not reuse a real password.')}</p>` : ''}</div>
    <p class="err" role="alert"></p><button class="btn pri full">${r ? L('Tạo tài khoản', 'Create account') : L('Đăng nhập', 'Sign in')}</button></form>
    <p class="mut sm mt2" style="text-align:center">${r ? L('Đã có tài khoản?', 'Have an account?') : L('Chưa có tài khoản?', 'New here?')} <button class="link" data-a="auth" data-v="${r ? 'login' : 'register'}">${r ? L('Đăng nhập', 'Sign in') : L('Đăng ký miễn phí', 'Register free')}</button></p>`, 420);
}
function signIn(u) {
  me = u; LS.set(KEY.user, u.id); buildBank(); closeModal(); toast(L(`Chào ${u.name}!`, `Welcome, ${u.name}!`));
  const n = afterLogin; afterLogin = null; if (n) n(); else go('dashboard');
}

/* ================= 7. LỘ TRÌNH ================= */
const levelTabs = () => `<div class="row" style="gap:6px" role="group" aria-label="${L('Chương trình', 'Programme')}">${Object.entries(CONFIG.levels).map(([id, l]) => `<button class="btn s ${ui.level === id ? 'on' : ''}" data-a="level" data-v="${id}" aria-pressed="${ui.level === id}">${l.name}</button>`).join('')}</div>`;
function learn(level, topic) {
  if (CONFIG.levels[level]) { ui.level = level; if (topic) return topicPage(level, topic); }
  const lv = ui.level, st = Object.fromEntries(byTopic(myAttempts(lv).flatMap(a => a.items)).map(s => [s.id, s]));
  const soon = lv === 'cfa1' ? [['Level II', 'Item sets (vignettes)'], ['Level III', 'Item sets, constructed response']] : [['Applied Knowledge', 'BT, MA, FA'], ['Applied Skills', 'LW, PM, TX, FR, FM'], ['Strategic Professional', 'SBL, SBR, AFM, APM, ATX, AAA']];
  return `<div class="row wrapx btw"><div><h1>${L('Lộ trình', 'Curriculum')}</h1><p class="mut mt1">${L('Đọc Key Notes, xem công thức, rồi luyện câu hỏi của Topic đó.', 'Read the Key Notes, review formulas, then drill that Topic.')}</p></div>${levelTabs()}</div>
  <div class="card list mt3">${topics(lv).filter(t => t.weight[1]).map(t => { const n = bank.filter(q => q.level === lv && q.topic === t.id).length, s = st[t.id]; return `<button class="row full" style="padding:15px 20px" data-a="go" data-v="learn/${lv}/${t.id}"><span class="grow"><b>${t.name}</b><span class="mut sm" style="display:block">${L('Trọng số', 'Weight')} ${t.weight[0]}–${t.weight[1]}%, ${n} ${L('câu hỏi', 'questions')}</span></span>${s ? `<span class="tag ${band(s.score)[0]}">${s.score}%</span>` : `<span class="mut sm hs">${L('Chưa làm', 'Not started')}</span>`}${ico('chevron-right')}</button>`; }).join('')}</div>
  <div class="row wrapx mt2"><button class="btn" data-a="go" data-v="formulas/${lv}">${ico('sigma')}Formula Sheet</button></div>
  <h2 class="mt4">${L('Sắp mở', 'Coming next')}</h2><div class="card list mt2">${soon.map(([a, b]) => `<div class="row wrapx btw" style="padding:14px 20px"><b>${a}</b><span class="mut">${b}</span></div>`).join('')}</div>`;
}
const formulaRows = t => t.formulas.length ? t.formulas.map(([n, f]) => `<div style="padding:12px 0;border-top:1px solid var(--line)"><p class="sm mut">${n}</p>${math(f, true)}</div>`).join('') : `<p class="mut">${L('Topic này không có công thức.', 'This Topic has no formulas.')}</p>`;
const lockBox = (level, text) => `<div class="note"><p class="b row" style="gap:8px">${ico('lock')}${text}</p><button class="btn pri s mt2" data-a="up" data-v="${CONFIG.levels[level].plan}">${L('Xem gói Pro', 'See Pro plans')}</button></div>`;
function topicPage(level, id) {
  const t = topicOf(level, id), qs = bank.filter(q => q.level === level && q.topic === id), open = qs.filter(canUse).length;
  return `<button class="link" data-a="go" data-v="learn/${level}">← ${CONFIG.levels[level].name}</button><h1 class="mt1">${t.name}</h1><p class="mut mt1">${L('Trọng số đề thi', 'Exam weight')} ${t.weight[0]}–${t.weight[1]}%</p>
  <div class="grid split mt3"><div class="card"><h2>Key Notes</h2><ul class="mt2">${t.notes[lang].map(n => `<li style="padding:10px 0;border-top:1px solid var(--line)">${tex(n)}</li>`).join('')}</ul></div>
  <div class="card"><h2>${L('Luyện câu hỏi', 'Practice questions')}</h2><p class="mut mt1">${L(`Bạn mở được ${open}/${qs.length} câu.`, `You can access ${open} of ${qs.length} questions.`)}</p><button class="btn pri full mt2" data-a="drill" data-v="${level}/${id}">${L('Luyện Topic này', 'Practise this Topic')}</button></div></div>
  <div class="card mt2"><div class="row wrapx btw"><h2>${L('Tài liệu PDF', 'PDF materials')}</h2><button class="btn s" data-a="upDoc" data-v="${level}/${id}">${ico('upload')}${L('Tải note lên', 'Upload note')}</button></div>${topicDocs(level, id)}</div><div class="card mt2"><h2 style="margin-bottom:12px">${L('Công thức', 'Formulas')}</h2>${t.free || isPro(level) || !t.formulas.length ? formulaRows(t) : lockBox(level, L('Công thức của Topic này thuộc gói Pro.', 'Formulas for this Topic are part of Pro.'))}</div>`;
}
function formulas(level = 'cfa1') {
  if (!CONFIG.levels[level]) level = 'cfa1';
  const pro = isPro(level);
  return `<div class="row wrapx btw"><div><h1>Formula Sheet</h1><p class="mut mt1">${CONFIG.levels[level].name}</p></div>${pro ? `<button class="btn noprint" data-a="print">${ico('printer')}${L('In hoặc lưu PDF', 'Print or save PDF')}</button>` : ''}</div>
  ${topics(level).filter(t => t.formulas.length && (pro || t.free)).map(t => `<div class="card mt2"><h2 style="margin-bottom:10px">${t.name}</h2>${formulaRows(t)}</div>`).join('')}${pro ? '' : `<div class="mt2">${lockBox(level, L('Mở gói Pro để xem công thức của mọi Topic và lưu PDF.', 'Upgrade to Pro for every Topic and PDF export.'))}</div>`}`;
}

/* ================= 8. CÂU HỎI DÙNG CHUNG ================= */
const letter = i => String.fromCharCode(65 + i);
function explain(q, chosen) {
  const full = isPro(q.level) || !!q.exam;
  const rows = q.options.map((o, i) => ({ i, w: o.why ? LO(o.why) : '' })).filter(o => o.w && (full || o.i === q.answer));
  return `<div class="note mt2"><h3>${L('Giải thích', 'Rationale')}</h3>${!q.explanation && !q.options.some(o => o.why) ? `<p class="mt1">${L('File gốc không có lời giải cho câu này.', 'The source file has no rationale for this question.')}</p>` : ''}${q.explanation ? `<p class="mt1">${tex(LO(q.explanation))}</p>` : ''}${rows.map(o => `<p class="mt1"><b>${letter(o.i)}.</b> ${tex(o.w)}</p>`).join('')}
    ${full && q.formula ? `<div class="mt1">${math(q.formula, true)}</div>` : ''}${full && q.trap ? `<p class="mt1"><b>${L('Bẫy đề thi.', 'Exam trap.')}</b> ${tex(LO(q.trap).replace(/^(Bẫy|Trap): /, ''))}</p>` : ''}
    ${full || q.exam ? '' : `<p class="sm mt2">${L('Gói Pro giải thích từng phương án, kèm công thức và bẫy đề thi.', 'Pro explains every option, with formulas and exam traps.')} <button class="link" data-a="up" data-v="${CONFIG.levels[q.level].plan}">${L('Xem gói Pro', 'See Pro')}</button></p>`}</div>`;
}
const optsHTML = (q, chosen, reveal, act) => q.options.map((o, i) => { const c = reveal ? (i === q.answer ? 'ok' : i === chosen ? 'no' : '') : i === chosen ? 'sel' : ''; const m = reveal && i === q.answer ? `<span class="tag ok">${L('Đúng', 'Correct')}</span>` : reveal && i === chosen ? `<span class="tag bad">${L('Bạn chọn', 'Your answer')}</span>` : ''; const body = `<span class="k">${letter(i)}</span><span class="grow">${tex(o.text)}</span>${m}`; return reveal ? `<div class="opt ${c}">${body}</div>` : `<button class="opt ${c}" data-a="${act}" data-v="${i}" aria-pressed="${i === chosen}">${body}</button>`; }).join('');
const qMeta = q => `<div class="row wrapx" style="gap:8px"><span class="mut sm">${topicOf(q.level, q.topic).name}, ${esc(q.los || '')}</span><span class="tag">${{ easy: 'Easy', medium: 'Medium', hard: 'Hard' }[q.difficulty]}</span>${q.generated ? `<span class="tag" title="${L('Câu tính toán sinh từ mẫu với số liệu khác nhau', 'Calculation template with varied inputs')}">${L('Biến thể số liệu', 'Number variant')}</span>` : ''}</div>`;
const bmBtn = id => { const on = marks().includes(id); return `<button class="btn s" data-a="bm" data-v="${esc(id)}" aria-pressed="${on}">${ico(on ? 'bookmark-check' : 'bookmark')}${on ? L('Đã lưu', 'Saved') : L('Bookmark', 'Bookmark')}</button>`; };
const vig = q => q.vignette ? `<div class="vig"><b>${L('Tình huống', 'Case')}</b><p class="mt1">${tex(q.vignette)}</p></div>` : '';

/* ================= 9. LUYỆN TẬP ================= */
function pool() {
  const f = ui.pf, last = {};
  for (const a of myAttempts(ui.level).slice().reverse()) for (const i of a.items) if (i.c !== null) last[i.id] = i.ok;
  const bm = new Set(marks());
  return bank.filter(q => q.level === ui.level && (f.topic === 'all' || q.topic === f.topic) && (f.diff === 'all' || q.difficulty === f.diff) && (f.status === 'all' || (f.status === 'new' && !(q.id in last)) || (f.status === 'wrong' && last[q.id] === false) || (f.status === 'bm' && bm.has(q.id))));
}
function startPractice(list, mode, title) {
  if (!list.length) return toast(L('Không có câu hỏi phù hợp.', 'No matching questions.'));
  P = { owner: ownerId(), level: list[0].level, mode, title, idx: 0, startedAt: Date.now(), items: list.map(q => ({ id: q.id, topic: q.topic, los: q.los, c: null, sec: 0 })) };
  LS.set(KEY.prac, P); go('practice/run');
}
function practice(sub) {
  if (P && P.owner !== ownerId()) P = null;
  if (sub === 'run' && P) return runPractice();
  if (!me) return `<h1>${L('Làm thử 10 câu', 'Try 10 questions')}</h1><div class="card mt3" style="max-width:640px"><p>${L('Mini-quiz gồm 10 câu CFA Level I miễn phí. Bạn xem đúng sai và giải thích ngay sau mỗi câu.', 'A mini-quiz of 10 free CFA Level I questions. See the result and rationale after each one.')}</p><div class="row wrapx mt2"><button class="btn pri" data-a="guest">${L('Bắt đầu', 'Start')}</button><button class="btn" data-a="login">${L('Đăng nhập để luyện đầy đủ', 'Sign in for full practice')}</button></div></div>`;
  const f = ui.pf, all = pool(), open = all.filter(canUse), n = Math.min(f.n, open.length);
  const sel = (id, label, o) => `<div><label class="lab" for="f-${id}">${label}</label><select id="f-${id}" class="fld" data-c="pf" data-v="${id}">${o.map(([v, t]) => `<option value="${v}" ${String(f[id]) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`;
  return `<div class="row wrapx btw"><h1>${L('Luyện tập', 'Practice')}</h1>${levelTabs()}</div>
  ${P ? `<div class="note mt2 row wrapx btw"><span>${L('Bạn có phiên luyện tập đang dở', 'You have an unfinished session')}: <b>${esc(P.title)}</b>, ${L('câu', 'question')} ${P.idx + 1}/${P.items.length}</span><button class="btn s" data-a="go" data-v="practice/run">${L('Làm tiếp', 'Resume')}</button></div>` : ''}
  <div class="grid split mt3"><div class="card"><div class="grid g2">${sel('topic', 'Topic', [['all', L('Tất cả', 'All')], ...topics(ui.level).map(t => [t.id, t.name])])}${sel('diff', L('Độ khó', 'Difficulty'), [['all', L('Tất cả', 'All')], ['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']])}${sel('status', L('Trạng thái', 'Status'), [['all', L('Tất cả', 'All')], ['new', L('Chưa làm', 'Unseen')], ['wrong', L('Làm sai lần gần nhất', 'Last answer wrong')], ['bm', L('Đã bookmark', 'Bookmarked')]])}${sel('n', L('Số câu', 'Questions'), [5, 10, 15, 20, 30].map(x => [x, x]))}</div>
    <fieldset class="mt2"><legend class="lab">${L('Chế độ', 'Mode')}</legend><div class="grid g2">${[['tutor', 'Tutor Mode', L('Xem đúng sai và giải thích sau mỗi câu.', 'See the result and rationale after each question.')], ['quiz', 'Timed Quiz', L('Tính giờ 90 giây mỗi câu, chấm điểm khi nộp.', '90 seconds per question, scored on submission.')]].map(([v, t, d]) => `<button class="opt ${f.mode === v ? 'sel' : ''}" style="margin:0" data-a="mode" data-v="${v}" aria-pressed="${f.mode === v}"><span><b>${t}</b><span class="mut sm" style="display:block">${d}</span></span></button>`).join('')}</div></fieldset></div>
  <div class="card"><p class="mut">${L('Câu khớp bộ lọc', 'Matching questions')}</p><p class="b num" style="font-size:2rem">${open.length}</p>${all.length > open.length ? `<p class="mut sm">${L(`Còn ${all.length - open.length} câu nữa trong gói Pro.`, `${all.length - open.length} more in Pro.`)} <button class="link" data-a="up" data-v="${CONFIG.levels[ui.level].plan}">${L('Mở khóa', 'Unlock')}</button></p>` : ''}<button class="btn pri full mt2" data-a="startP" ${n ? '' : 'disabled'}>${n ? L(`Bắt đầu ${n} câu`, `Start ${n} questions`) : L('Không có câu phù hợp', 'No matching questions')}</button></div></div>`;
}
function runPractice() {
  const it = P.items[P.idx], q = byId.get(it.id), tutor = P.mode === 'tutor', done = P.items.filter(i => i.c !== null).length, shown = tutor && it.c !== null, last = P.idx === P.items.length - 1;
  return `<div style="max-width:820px;margin:0 auto"><div class="row wrapx btw"><div><h2>${esc(P.title)}</h2><p class="mut sm">${tutor ? 'Tutor Mode' : 'Timed Quiz'}, ${L('câu', 'question')} ${P.idx + 1}/${P.items.length}</p></div><div class="row"><span class="b num" id="pclk" style="font-size:1.15rem">${pClock()}</span><button class="btn s" data-a="quitP">${L('Thoát', 'Exit')}</button></div></div>
  <div class="pbar mt2"><b style="width:${pct(done, P.items.length)}%"></b></div>
  <div class="card mt2"><div class="row wrapx btw" style="margin-bottom:12px">${qMeta(q)}${bmBtn(q.id)}</div>${vig(q)}<p class="stem">${tex(q.stem)}</p>${optsHTML(q, it.c, shown, 'pAns')}
  <div aria-live="polite">${shown ? `<p class="b mt2" style="font-size:1.1rem;color:var(--${it.c === q.answer ? 'ok' : 'bad'}ink)">${it.c === q.answer ? L('Chính xác!', 'Correct!') : L(`Chưa đúng. Đáp án là ${letter(q.answer)}.`, `Not quite. The answer is ${letter(q.answer)}.`)}</p>${explain(q, it.c)}` : ''}</div>
  <div class="row wrapx btw mt3"><button class="btn" data-a="pMove" data-v="-1" ${P.idx ? '' : 'disabled'}>← ${L('Câu trước', 'Previous')}</button>${last ? `<button class="btn pri" data-a="pEnd">${L('Nộp và xem kết quả', 'Finish and see results')}</button>` : `<button class="btn ${it.c !== null ? 'pri' : ''}" data-a="pMove" data-v="1">${L('Câu sau', 'Next')} →</button>`}</div></div></div>`;
}
const pLeft = () => P.items.length * CONFIG.targetSec - P.items.reduce((s, i) => s + i.sec, 0);
const pClock = () => P.mode === 'quiz' ? hms(pLeft()) : hms(P.items.reduce((s, i) => s + i.sec, 0));
function record(mode, title, level, items, seconds, startedAt) {
  for (const i of items) i.ok = i.c !== null && i.c === byId.get(i.id).answer;
  const correct = items.filter(i => i.ok).length;
  const a = { id: uid('a'), userId: ownerId(), mode, title, level, startedAt, finishedAt: Date.now(), seconds: Math.round(seconds), items: items.map(i => ({ ...i, sec: Math.round(i.sec) })), correct, total: items.length, score: pct(correct, items.length) };
  db.attempts.push(a); save(); ui.rf = 'all'; ui.ri = 0;
  return a;
}
function endPractice() {
  const items = P.mode === 'tutor' ? P.items.filter(i => i.c !== null) : P.items;
  if (!items.length) { P = null; LS.del(KEY.prac); return go('practice'); }
  const a = record('practice', P.title, P.level, items, items.reduce((s, i) => s + i.sec, 0), P.startedAt);
  P = null; LS.del(KEY.prac); go('review/' + a.id);
}

/* ================= 10. DANH SÁCH ĐỀ ================= */
const mockInfo = k => ({ full: ['Full Mock', L('Hai phiên, nghỉ 30 phút giữa giờ', 'Two sessions, 30-minute break')], half: ['Half-Mock', L('Một phiên ngắn', 'One short session')], mini: ['Mini-Mock', L('Bài thử nhanh', 'Quick test')], aa: ['AA Section A', L('Có một tình huống', 'Includes a case')] }[k]);
const canSee = o => o.shared || o.owner === ownerId();
// Gộp đề có sẵn và đề tải lên về cùng một dạng
function mockDef(k) {
  const m = CONFIG.mocks[k];
  if (m) return { k, level: m.level, free: m.free, title: mockInfo(k)[0], sub: mockInfo(k)[1], ses: m.sessions, breakMin: m.breakMin || 0 };
  const e = db.exams.find(x => x.id === k && canSee(x));
  return e && { k, e, level: e.level, free: e.free, title: e.name, sub: e.src, ses: e.sessions.map(s => [s.ids.length, s.min]), breakMin: e.breakMin };
}
const mockOpen = m => m.free || isPro(m.level) || (m.e && m.e.owner === ownerId());
const allMocks = () => [...Object.keys(CONFIG.mocks), ...db.exams.filter(canSee).map(e => e.id)].map(mockDef);
function examRow(m) {
  const n = m.ses.reduce((s, x) => s + x[0], 0), min = m.ses.reduce((s, x) => s + x[1], 0), ok = mockOpen(m), last = myAttempts().find(a => a.examKey === m.k);
  return `<div class="exam"><div><h3 style="font-size:1.08rem;overflow-wrap:anywhere">${esc(m.title)}</h3><p class="mut sm" style="overflow-wrap:anywhere">${esc(m.sub)}</p></div><span class="num"><b>${n}</b> ${L('câu', 'Q')}</span><span class="num"><b>${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}</b> ${L('giờ', 'h')}</span>
    <div class="ses">${m.ses.map((s, i) => { const it = last?.items.filter(x => x.s === i + 1) || []; return `<div><b>${L('Phiên', 'Session')} ${i + 1}</b><br>${it.length ? `<span class="tag ${band(pct(it.filter(x => x.ok).length, it.length))[0]}">${pct(it.filter(x => x.ok).length, it.length)}%</span>` : `<span class="mut">${s[0]} ${L('câu', 'Q')}, ${s[1]} ${L('phút', 'min')}</span>`}</div>`; }).join('')}</div>
    <span class="r"><span class="mut sm">${L('Tổng', 'Total')}</span><br><b class="num">${last ? last.score + '%' : '–'}</b></span>
    <span class="row" style="gap:6px"><button class="btn s ${ok ? 'pri' : ''}" data-a="mock" data-v="${m.k}">${ok ? L('Vào thi', 'Start') : ico('lock') + L('Mở khóa', 'Unlock')}</button>${m.e && m.e.owner === ownerId() ? `<button class="btn ic dan" data-a="exDel" data-v="${m.k}" aria-label="${L('Xóa đề', 'Delete paper')} ${esc(m.title)}">${ico('trash-2')}</button>` : ''}</span></div>`;
}
function mocks() {
  const saved = X.saved(), l = allMocks().filter(m => m.level === ui.level), a = l.filter(m => !m.e), b = l.filter(m => m.e), src = ui.msrc;
  const block = (t, list, empty) => `<h2 class="mt3">${t}</h2><div class="card list mt1">${list.map(examRow).join('') || empty}</div>`;
  return `<div class="row wrapx btw"><div><h1>${L('Thi thử', 'Mock exams')}</h1><p class="mut mt1">${L('Mỗi đề gồm một hoặc hai phiên. Nộp xong, bạn xem lại được từng câu.', 'Each paper has one or two sessions. Review every question after submission.')}</p></div><button class="btn pri" data-a="go" data-v="import">${ico('upload')}${L('Tải đề PDF, Excel', 'Upload PDF or Excel')}</button></div>
  ${saved ? `<div class="note warn mt2 row wrapx btw"><span><b>${esc(saved.title)}</b> ${L('đang làm dở', 'is unfinished')}</span><span class="row"><button class="btn s dan" data-a="xDrop">${L('Bỏ bài', 'Discard')}</button><button class="btn s pri" data-a="go" data-v="exam">${L('Tiếp tục', 'Resume')}</button></span></div>` : ''}
  <div class="row wrapx mt3" style="gap:10px 24px">${levelTabs()}<div class="row wrapx" style="gap:6px" role="group" aria-label="${L('Nguồn đề', 'Source')}">${[['all', L('Tất cả', 'All')], ['sys', L('Đề PassM', 'PassM papers')], ['up', L('Đề tải lên', 'Uploaded papers')]].map(([v, t]) => `<button class="btn s ${src === v ? 'on' : ''}" data-a="msrc" data-v="${v}" aria-pressed="${src === v}">${t}</button>`).join('')}</div></div>
  ${src !== 'up' ? block(L('Đề PassM', 'PassM papers'), a, '') : ''}${src !== 'sys' ? block(L('Đề tải lên', 'Uploaded papers'), b, `<div style="padding:26px 20px"><p class="mut">${L('Chưa có đề nào. Tải một file PDF hoặc Excel để tạo đề đầu tiên.', 'No papers yet. Upload a PDF or Excel file to create one.')}</p></div>`) : ''}
  <p class="mut sm mt2" style="max-width:70ch">${L('Đề PassM trộn từ ngân hàng demo còn nhỏ: Full Mock có nhiều câu tính toán cùng dạng với số liệu khác nhau, và ít câu Ethics hơn đề thật.', 'PassM papers draw on a small demo bank: the Full Mock has many calculation variants and fewer Ethics questions than the real exam.')}</p>`;
}
function startDlg(k) {
  if (k) { const m = mockDef(k); if (!m) return; ui.st = { k, inst: false, min: m.ses[0][1] }; }
  const s = ui.st, m = mockDef(s.k), std = m.ses[0][1];
  modal(`${mhead(L('Bắt đầu làm bài', 'Start the exam'))}<p>${esc(m.title)}: ${m.ses.map((x, i) => (m.ses.length > 1 ? L('phiên', 'session') + ` ${i + 1} ` : '') + `${x[0]} ${L('câu', 'questions')}`).join(', ')}.</p>
  <fieldset class="mt2"><legend class="lab">${L('Xem đáp án', 'Show answers')}</legend><div class="grid g2">${[[0, L('Sau khi nộp bài', 'After submission'), L('Giống thi thật: nộp xong mới chấm.', 'Like the real exam: scored at the end.')], [1, L('Ngay sau mỗi câu', 'After each question'), L('Chọn xong là biết đúng sai và lời giải.', 'See the result and rationale at once.')]].map(([v, t, d]) => `<button type="button" class="opt ${+s.inst === v ? 'sel' : ''}" style="margin:0" data-a="stInst" data-v="${v}" aria-pressed="${+s.inst === v}"><span><b>${t}</b><span class="mut sm" style="display:block">${d}</span></span></button>`).join('')}</div></fieldset>
  <form data-s="start" class="mt2" novalidate><label class="lab" for="st-m">${L('Thời gian mỗi phiên (phút)', 'Minutes per session')}</label><div class="row wrapx"><input id="st-m" name="min" class="fld num" type="number" min="1" max="600" style="width:110px" value="${s.min || ''}" ${s.min ? '' : 'disabled'} data-i="stMin"><button type="button" class="btn s ${s.min === std ? 'on' : ''}" data-a="stMin" data-v="${std}">${L('Chuẩn', 'Standard')} (${std})</button><button type="button" class="btn s ${s.min ? '' : 'on'}" data-a="stMin" data-v="0">${L('Không giới hạn', 'Unlimited')}</button></div>
  ${innerWidth < CONFIG.minScreen ? `<p class="note warn mt2 sm">${L('Màn hình của bạn hơi nhỏ. Máy tính hoặc máy tính bảng sẽ giống phòng thi hơn.', 'Your screen is small. A computer or tablet is closer to the real setting.')}</p>` : ''}<p class="err mt1" role="alert"></p>
  <div class="row mt3" style="justify-content:flex-end"><button type="button" class="btn" data-a="close">${L('Quay lại', 'Go back')}</button><button class="btn pri">${L('Bắt đầu', 'Start')}</button></div></form>`, 560);
}
// Chọn câu theo trọng số Topic; Topic nào hết câu thì phần thiếu chia cho Topic khác
function buildPaper(level, n, freeOnly) {
  const by = {};
  for (const q of shuffle(bank.filter(q => q.level === level && !q.exam && q.topic !== 'other' && (freeOnly ? q.is_free : canUse(q))))) (by[q.topic] ||= []).push(q);
  const w = Object.fromEntries(topics(level).map(t => [t.id, (t.weight[0] + t.weight[1]) / 2])), got = {}, out = [];
  while (out.length < n) {
    const t = Object.keys(by).filter(k => by[k].length).sort((a, b) => (got[a] || 0) / w[a] - (got[b] || 0) / w[b])[0];
    if (!t) break;
    out.push(by[t].pop()); got[t] = (got[t] || 0) + 1;
  }
  const mixed = shuffle(out.filter(q => !q.group)), groups = {};
  for (const q of out.filter(q => q.group)) (groups[q.group] ||= []).push(q);
  return [...mixed, ...Object.values(groups).flatMap(g => g.sort((a, b) => a.id.localeCompare(b.id)))]; // câu cùng tình huống đứng cạnh nhau
}

/* ================= 11. PHÒNG THI ================= */
const X = {
  s: null, run: false, last: 0, cut: false, hl: false, drawer: false, pad: false, filter: 'all', padPos: null,
  key: () => KEY.exam + ownerId(),
  saved() { return LS.get(X.key()); },
  save() { if (X.s) LS.set(X.key(), X.s); },
  create(k, o = {}) {
    const m = mockDef(k), total = m.ses.reduce((s, x) => s + x[0], 0), own = m.e && m.e.sessions.map(s => s.ids.map(id => byId.get(id)).filter(Boolean)), qs = own ? own.flat() : buildPaper(m.level, total, m.free && !isPro(m.level));
    let at = 0;
    X.s = { k, level: m.level, title: m.title, phase: 'run', si: 0, idx: 0, startedAt: Date.now(), hide: false, note: '', breakMin: m.breakMin, inst: !!o.inst, unl: o.min === 0, fz: 0, src: m.e?.showSrc ? m.e.file : null,
      ses: m.ses.map(([n, min], i) => ({ min: o.min || min, it: qs.slice(at, at += own ? own[i].length : n).map(q => ({ id: q.id, topic: q.topic, los: q.los, c: null, f: false, x: [], h: [], sec: 0 })) })).filter(s => s.it.length) };
    X.s.left = X.s.unl ? 0 : X.s.ses[0].min * 60;
    X.run = true; X.cut = X.hl = X.drawer = X.pad = false; X.filter = 'all'; X.last = Date.now(); X.save(); go('exam');
  },
  items() { return X.s.ses[X.s.si].it; },
  open() {
    if (!X.s) {
      const s = X.saved();
      if (!me || !s) return go('mocks');
      X.s = s; X.run = false;
    }
    X.last = Date.now();
    X.shell();
    if (!X.run) {
      onYes = () => { X.run = true; X.last = Date.now(); };
      modal(`<h2 id="dlg-t">${L('Tiếp tục bài thi đang dở?', 'Resume your unfinished exam?')}</h2><p class="mut mt1">${esc(X.s.title)}. ${L('Đáp án, cờ và phần tô vàng đã được lưu. Đồng hồ:', 'Answers, flags and highlights are saved. Clock:')} <b class="num">${hms(X.s.left)}</b>.</p><div class="row wrapx mt3" style="justify-content:flex-end"><button class="btn" data-a="xLeave">${L('Để sau', 'Later')}</button><button class="btn pri" data-a="yes">${L('Tiếp tục', 'Resume')}</button></div>`, 450);
    }
  },
  shell() {
    const s = X.s, two = s.ses.length > 1, brk = s.phase === 'break';
    const top = `<div class="xt"><div class="row"><button class="xb" data-a="${brk ? 'xLeave' : 'xEnd'}" aria-label="${L('Thoát', 'Exit')}">✕</button><div style="line-height:1.35"><b id="xpos">${brk ? L('Nghỉ giữa giờ', 'Break') : ''}</b><div style="font-size:.82rem">${esc(me.name)}, ${CONFIG.levels[s.level].name}</div></div></div>
      <div class="clk" id="clk"><span><span>${s.unl && !brk ? L('Đã làm', 'Time spent') : L('Thời gian còn lại', 'Time remaining')}</span><b role="timer"></b></span><button data-a="xHide"></button></div>
      <div class="rt">${brk ? '' : `<div class="xprog"><div><b id="xprog"></b></div><span id="xpct"></span></div><button class="xb" data-a="xHelp">${ico('circle-help')}<span class="hs">${L('Hướng dẫn', 'Help')}</span></button><button class="xb end" data-a="xEnd">${two && s.si < 1 ? L('Kết thúc phiên', 'Finish section') : L('Nộp bài', 'Submit')}</button>`}</div></div>`;
    if (brk) {
      $('#app').innerHTML = `<div class="x">${top}<div class="xm"><div class="xc" style="text-align:center"><h1 style="font-size:1.6rem">${L('Phiên 1 đã nộp', 'Session 1 submitted')}</h1><p style="margin:14px 0 24px">${L(`Bạn có tối đa ${s.breakMin} phút nghỉ. Hết giờ nghỉ, phiên 2 tự bắt đầu.`, `You have up to ${s.breakMin} minutes. Session 2 starts automatically when the break ends.`)}</p><button class="xb go" data-a="xNext">${L('Bỏ qua nghỉ, vào phiên 2', 'Skip Break & Start Session 2')}</button></div></div></div>`;
    } else {
      $('#app').innerHTML = `<div class="x">${top}<div class="xstrip"><span>${esc(s.title)}${two ? `, ${L('phiên', 'session')} ${s.si + 1}` : ''}</span><span class="hs">${s.inst ? L('Đáp án: ngay sau mỗi câu', 'Answers: after each question') : L('Đáp án: sau khi nộp', 'Answers: after submission')}</span></div>
        <div class="xtools"><button class="xb" data-a="xHl">${ico('highlighter')}Highlight</button><button class="xb" data-a="xCut">${ico('strikethrough')}Strikethrough</button><button class="xb" data-a="xPad">${ico('notebook-pen')}Scratchpad</button><button class="xb" data-a="xSrc" hidden>${ico('file-text')}${L('Trang PDF gốc', 'Original page')}</button></div>
        <div class="xbody"><div class="xr" id="xr">${X.items().map((_, i) => `<button data-a="xGo" data-v="${i}">${i + 1}</button>`).join('')}</div><div class="xm" id="xm" style="min-width:0"></div><div id="xside"></div></div>
        <div class="xf"><span class="row" style="gap:6px"><button class="xb" data-a="xNav" aria-label="Navigator">${ico('layout-grid')}<span class="hs">Navigator</span></button><button class="xb" data-a="xFz" data-v="-1" aria-label="${L('Chữ nhỏ hơn', 'Smaller text')}">A−</button><button class="xb" data-a="xFz" data-v="1" aria-label="${L('Chữ lớn hơn', 'Larger text')}">A+</button></span><span class="row" style="gap:6px"><button class="xb" data-a="xFlag">${ico('flag')}<span class="hs"></span></button><button class="xb" data-a="xMove" data-v="-1">‹ Back</button><button class="xb go" data-a="xMove" data-v="1">Next ›</button></span></div></div>`;
      X.q(); X.side();
    }
    icons(); X.clock();
  },
  q() { // chỉ vẽ lại vùng câu hỏi nên chuyển câu không giật
    const s = X.s, it = X.items()[s.idx], q = byId.get(it.id), m = $('#xm'), done = s.inst && it.c !== null;
    const right = `<div><div class="stem">${tex(q.stem)}</div><div style="margin-top:14px">${q.options.map((o, i) => `<button class="xo ${done ? (i === q.answer ? 'ok' : i === it.c ? 'no' : '') : it.c === i ? 'sel' : ''} ${it.x.includes(i) ? 'cut' : ''}" data-a="xAns" data-v="${i}" aria-pressed="${it.c === i}"><span class="o">${letter(i)}</span><span class="t">${tex(o.text)}</span></button>`).join('')}</div>${done ? `<p class="b mt2" role="status">${it.c === q.answer ? L('Chính xác!', 'Correct!') : L(`Chưa đúng. Đáp án là ${letter(q.answer)}.`, `Not quite. The answer is ${letter(q.answer)}.`)}</p>${explain(q, it.c)}` : ''}</div>`;
    m.style.fontSize = 16 + (s.fz || 0) * 2 + 'px';
    m.innerHTML = `<div class="xq ${q.vignette ? 'two' : ''}" id="xq">${q.vignette ? `<div class="xv"><b>${L('Tình huống', 'Case')}</b><p>${tex(q.vignette)}</p></div>` : ''}${right}</div>`;
    X.paint(it.h);
    X.state();
  },
  state() {
    const s = X.s, l = X.items(), it = l[s.idx], n = l.filter(i => i.c !== null).length, b = $('[data-a=xSrc]');
    $('#xpos').textContent = `${L('Câu', 'Question')} ${s.idx + 1} / ${l.length}`;
    $('#xprog').style.width = pct(n, l.length) + '%'; $('#xpct').textContent = `${L('Đã làm', 'Done')} ${n}/${l.length}`;
    b.hidden = !(s.src && byId.get(it.id).page);
    const f = $('[data-a=xFlag]'); f.classList.toggle('on', it.f); f.setAttribute('aria-pressed', it.f); f.setAttribute('aria-label', L('Cắm cờ', 'Flag')); $('span', f).textContent = it.f ? L('Đã cắm cờ', 'Flagged') : L('Cắm cờ', 'Flag');
    for (const [a, v] of [['xCut', X.cut], ['xHl', X.hl], ['xPad', X.pad], ['xNav', X.drawer]]) { const b = $(`[data-a=${a}]`); b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); }
    $('[data-a=xMove][data-v="-1"]').disabled = s.idx === 0; $('.xf [data-a=xMove][data-v="1"]').disabled = s.idx === l.length - 1;
    $$('#xr button').forEach((b, i) => { const t = l[i], d = t.c !== null; b.className = (i === s.idx ? 'cur ' : '') + (d ? (s.inst ? (t.c === byId.get(t.id).answer ? 'ok ' : 'no ') : 'done ') : '') + (t.f ? 'fl' : ''); });
    const cur = $('#xr .cur'), r = $('#xr'); if (cur && (cur.offsetTop < r.scrollTop || cur.offsetTop > r.scrollTop + r.clientHeight - 40)) r.scrollTop = cur.offsetTop - r.clientHeight / 2;
  },
  side() {
    const s = X.s, l = X.items(), box = $('#xside');
    let h = '';
    if (X.drawer) {
      const f = X.filter, list = l.map((it, i) => [it, i]).filter(([it]) => f === 'all' || (f === 'un' ? it.c === null : it.f)), n = { all: l.length, un: l.filter(i => i.c === null).length, fl: l.filter(i => i.f).length };
      h += `<div class="xd" role="region" aria-label="Navigator"><div class="row btw"><b style="font-size:1.1rem">Question Navigator</b><button class="xb" data-a="xNav" aria-label="${L('Đóng', 'Close')}">✕</button></div><p style="margin:8px 0 12px">${L(`Đã làm ${n.all - n.un}/${n.all} câu`, `${n.all - n.un} of ${n.all} answered`)}</p><div class="row wrapx" style="gap:6px;margin-bottom:14px">${[['all', 'All'], ['un', 'Unanswered'], ['fl', 'Flagged']].map(([v, t]) => `<button class="xb ${f === v ? 'on' : ''}" data-a="xFil" data-v="${v}">${t} (${n[v]})</button>`).join('')}</div>
        <div class="qg">${list.map(([it, i]) => `<button class="${it.c !== null ? 'done' : ''} ${it.f ? 'fl' : ''} ${i === s.idx ? 'cur' : ''}" data-a="xGo" data-v="${i}" aria-label="${L('Câu', 'Question')} ${i + 1}, ${it.c !== null ? L('đã làm', 'answered') : L('chưa làm', 'unanswered')}${it.f ? L(', cắm cờ', ', flagged') : ''}">${i + 1}</button>`).join('') || `<p style="grid-column:1/-1">${L('Không có câu nào.', 'None.')}</p>`}</div>
        <p style="font-size:.86rem;margin-top:16px;color:#44505F">${L('Ô xanh đậm: đã làm. Ô trắng: chưa làm. Góc vàng: đang cắm cờ.', 'Dark: answered. White: unanswered. Yellow corner: flagged.')}</p></div>`;
    }
    if (X.pad) h += `<div class="xs" id="pad" style="${X.padPos ? `left:${X.padPos[0]}px;top:${X.padPos[1]}px;right:auto` : ''}"><header id="padh">Scratchpad<button class="xb" style="min-height:32px" data-a="xPad" aria-label="${L('Đóng', 'Close')}">✕</button></header><textarea data-i="xNote" aria-label="Scratchpad" placeholder="${L('Ghi nháp tại đây…', 'Rough working…')}">${esc(s.note)}</textarea><p style="padding:8px 13px 11px;font-size:.82rem;border-top:1px solid #E3D48E">${L('Kỳ thi CFA cho dùng máy tính TI BA II Plus và HP 12C (kể cả bản Professional và Platinum). Hãy luyện với máy thật.', 'The CFA exam permits the TI BA II Plus and HP 12C (including Professional and Platinum versions). Practise with the real device.')}</p></div>`;
    box.innerHTML = h;
  },
  // ----- Highlight: lưu theo vị trí ký tự, nên tải lại trang vẫn tô đúng chỗ -----
  nodes() { const w = document.createTreeWalker($('#xq'), NodeFilter.SHOW_TEXT), a = []; let p = 0, n; while ((n = w.nextNode())) { a.push([n, p]); p += n.data.length; } return a; },
  paint(ranges) {
    for (const [node, start] of X.nodes()) {
      if (node.parentElement.closest('.katex-mathml,.xo')) continue;
      const end = start + node.data.length, cuts = ranges.map((r, i) => [Math.max(r[0], start) - start, Math.min(r[1], end) - start, i]).filter(c => c[0] < c[1]).sort((a, b) => a[0] - b[0]);
      if (!cuts.length) continue;
      const f = document.createDocumentFragment(); let at = 0;
      for (const [a, b, i] of cuts) { f.append(node.data.slice(at, a)); const m = document.createElement('mark'); m.dataset.a = 'xUn'; m.dataset.v = i; m.textContent = node.data.slice(a, b); f.append(m); at = b; }
      f.append(node.data.slice(at)); node.replaceWith(f);
    }
  },
  addHl() {
    const sel = getSelection(), root = $('#xq');
    if (!root || !sel.rangeCount || sel.isCollapsed) return false;
    const r = sel.getRangeAt(0);
    if (!root.contains(r.startContainer) || !root.contains(r.endContainer)) return false;
    const pre = document.createRange(); pre.selectNodeContents(root); pre.setEnd(r.startContainer, r.startOffset);
    let a = pre.toString().length, b = a + r.toString().length;
    if (a === b) return false;
    const it = X.items()[X.s.idx], keep = [];
    for (const h of it.h) if (h[1] < a || h[0] > b) keep.push(h); else { a = Math.min(a, h[0]); b = Math.max(b, h[1]); }
    it.h = [...keep, [a, b]]; sel.removeAllRanges(); X.save(); X.q(); return true;
  },
  clock() {
    const c = $('#clk'), s = X.s; if (!c || !s) return;
    const low = s.phase === 'run' && !s.unl && s.left < 900;
    $('b', c).textContent = s.hide && !low ? '' : hms(s.left);
    c.classList.toggle('low', low); $('button', c).textContent = s.hide ? L('Hiện giờ', 'Show time') : L('Ẩn giờ', 'Hide time');
    $('button', c).style.display = low ? 'none' : '';
  },
  begin(si) { const s = X.s; s.phase = 'run'; s.si = si; s.idx = 0; s.left = s.unl ? 0 : s.ses[si].min * 60; X.last = Date.now(); X.drawer = false; X.filter = 'all'; X.save(); closeModal(); X.shell(); },
  endSession(auto) {
    const s = X.s; closeModal();
    if (s.si < s.ses.length - 1) { s.phase = 'break'; s.left = s.breakMin * 60; X.last = Date.now(); X.save(); X.shell(); if (auto) toast(L('Hết giờ. Phiên 1 đã được nộp.', 'Time is up. Session 1 was submitted.')); return; }
    const items = s.ses.flatMap((x, i) => x.it.map(t => ({ id: t.id, topic: t.topic, los: t.los, c: t.c, f: t.f, sec: t.sec, s: i + 1 })));
    const a = record('mock', s.title, s.level, items, items.reduce((n, i) => n + i.sec, 0), s.startedAt);
    a.examKey = s.k; save(); LS.del(X.key()); X.s = null; X.run = false; go('review/' + a.id);
    toast(auto ? L('Hết giờ. Bài thi đã được nộp tự động.', 'Time is up. Your exam was submitted.') : L('Đã nộp bài.', 'Exam submitted.'));
  },
  tick(dt) {
    const s = X.s; if (!s || !X.run || parts()[0] !== 'exam') return;
    if (s.unl && s.phase === 'run') { s.left += dt; X.items()[s.idx].sec += dt; return X.clock(); }
    const d = Math.min(dt, Math.max(0, s.left)); s.left -= dt;
    if (s.phase === 'run') X.items()[s.idx].sec += d;
    if (s.left <= 0) return s.phase === 'break' ? X.begin(1) : X.endSession(true);
    X.clock();
  },
  locked: () => X.s.inst && X.items()[X.s.idx].c !== null,
  toggle(i) { if (X.locked()) return; const it = X.items()[X.s.idx]; if (it.x.includes(i)) it.x = it.x.filter(v => v !== i); else { it.x.push(i); if (it.c === i) it.c = null; } X.save(); X.opts(); },
  answer(i) { if (X.locked()) return; const it = X.items()[X.s.idx]; if (i >= byId.get(it.id).options.length) return; it.c = i; it.x = it.x.filter(v => v !== i); X.save(); if (X.s.inst) { X.q(); if (X.drawer) X.side(); } else X.opts(); },
  opts() { const it = X.items()[X.s.idx]; $$('.xo').forEach((b, i) => { b.classList.toggle('sel', it.c === i); b.classList.toggle('cut', it.x.includes(i)); b.setAttribute('aria-pressed', it.c === i); }); X.state(); if (X.drawer) X.side(); },
  move(i) { const n = X.items().length; X.s.idx = Math.max(0, Math.min(n - 1, i)); X.save(); X.q(); if (X.drawer) X.side(); $('#xm').scrollTop = 0; },
  flag() { const it = X.items()[X.s.idx]; it.f = !it.f; X.save(); X.state(); if (X.drawer) X.side(); }
};
let lastTick = Date.now(), sinceSave = 0;
setInterval(() => {
  const now = Date.now(), dt = (now - lastTick) / 1000; lastTick = now;
  if (X.s && X.run) { const xdt = (now - X.last) / 1000; X.last = now; X.tick(xdt); if ((sinceSave += dt) > 5) { sinceSave = 0; X.save(); } }
  if (P && parts()[0] === 'practice' && parts()[1] === 'run') {
    const it = P.items[P.idx];
    if (!(P.mode === 'tutor' && it.c !== null)) it.sec += dt;
    const c = $('#pclk'); if (c) c.textContent = pClock();
    if (P.mode === 'quiz' && pLeft() <= 0) { closeModal(); endPractice(); toast(L('Hết giờ. Bài đã được nộp.', 'Time is up. Quiz submitted.')); }
  }
}, 500);
addEventListener('pagehide', () => { X.save(); if (P) LS.set(KEY.prac, P); });

/* ================= 12. KẾT QUẢ & PHÂN TÍCH ================= */
function topicChart(stats, level) {
  const o = topics(level).map(t => stats.find(s => s.id === t.id)).filter(Boolean);
  return `<div role="list">${o.map(s => { const [c, n] = band(s.score); return `<div class="tb" role="listitem"><span>${topicOf(level, s.id).name}</span><span class="trk" title="${s.ok}/${s.n}"><b class="c-${c}" style="width:${s.score}%"></b><i style="left:${CONFIG.mps}%"></i></span><b class="num r">${s.score}%</b><span class="tag ${c}">${n}</span></div>`; }).join('')}</div><p class="mut sm mt1">${L(`Vạch đứng là mốc MPS ước tính ${CONFIG.mps}%. Đây không phải con số chính thức.`, `The vertical line marks an estimated ${CONFIG.mps}% MPS, not an official figure.`)}</p>`;
}
function timeChart(stats, level) {
  const max = Math.max(CONFIG.targetSec * 1.4, ...stats.map(s => s.avg));
  return `${stats.slice().sort((a, b) => b.avg - a.avg).map(s => { const slow = s.avg > CONFIG.targetSec; return `<div class="tb"><span>${topicOf(level, s.id).name}</span><span class="trk"><b class="${slow ? 'c-warn' : 'c-blue'}" style="width:${s.avg / max * 100}%"></b><i style="left:${CONFIG.targetSec / max * 100}%"></i></span><b class="num r">${Math.round(s.avg)}s</b><span class="tag ${slow ? 'warn' : ''}">${slow ? L('Chậm', 'Slow') : L('Đúng nhịp', 'On pace')}</span></div>`; }).join('')}<p class="mut sm mt1">${L(`Vạch đứng là mục tiêu ${CONFIG.targetSec} giây mỗi câu.`, `The vertical line is the ${CONFIG.targetSec}-second target.`)}</p>`;
}
function drillSet(level, topic, n) { return shuffle(bank.filter(q => q.level === level && q.topic === topic && canUse(q))).slice(0, n); }
function nextAction(stats, level) {
  const w = weakest(stats); if (!w) return '';
  const n = drillSet(level, w.id, 15).length, name = topicOf(level, w.id).name;
  return `<div class="card" style="border-color:var(--blue)"><div class="row wrapx btw"><div class="grow" style="min-width:230px"><h2>${L('Nên làm tiếp', 'Next step')}</h2><p class="mut mt1">${name}: ${L(`đúng ${w.ok}/${w.n} câu, thấp nhất trong các Topic đã làm.`, `${w.ok} of ${w.n} correct, your lowest Topic so far.`)}</p></div><button class="btn pri" data-a="drill" data-v="${level}/${w.id}">${L(`Luyện ngay ${n} câu ${name}`, `Drill ${n} ${name} questions`)}</button></div></div>`;
}
const historyTable = list => `<div class="card scroll mt2"><table style="min-width:640px"><thead><tr><th>${L('Ngày', 'Date')}</th><th>${L('Bài', 'Attempt')}</th><th>${L('Chế độ', 'Mode')}</th><th class="r">${L('Điểm', 'Score')}</th><th class="r">${L('Thời gian', 'Time')}</th><th></th></tr></thead><tbody>${list.map(a => `<tr><td class="num">${when(a.finishedAt)}</td><td>${esc(a.title)}</td><td>${a.mode === 'mock' ? 'Mock' : 'Practice'}</td><td class="r num"><b>${a.score}%</b> (${a.correct}/${a.total})</td><td class="r num">${hms(a.seconds)}</td><td class="r"><button class="btn s" data-a="go" data-v="review/${a.id}">Review</button></td></tr>`).join('')}</tbody></table></div>`;
function dashboard() {
  if (!me) return `<h1>${L('Kết quả', 'Results')}</h1><div class="card mt3" style="max-width:640px"><p>${L('Đăng nhập để lưu điểm và xem phân tích theo từng Topic.', 'Sign in to save scores and see Topic analysis.')}</p><button class="btn pri mt2" data-a="login">${L('Đăng nhập', 'Sign in')}</button></div>`;
  const lv = ui.level, list = myAttempts(lv), items = list.flatMap(a => a.items), stats = byTopic(items), ok = items.filter(i => i.ok).length, sec = items.reduce((s, i) => s + i.sec, 0), mocksL = list.filter(a => a.mode === 'mock');
  const head = `<div class="row wrapx btw"><div><h1>${L('Kết quả học tập', 'Your results')}</h1><p class="mut mt1">${esc(me.name)}, ${planName(me)}${planActive(me) ? L(` đến ${day(me.planUntil)}`, ` until ${day(me.planUntil)}`) : ''}</p></div>${levelTabs()}</div>`;
  if (!list.length) return `${head}<div class="card mt3" style="text-align:center;padding:48px 20px"><h2>${L('Chưa có bài làm nào', 'No attempts yet')}</h2><p class="mut mt1">${L('Làm một Mini-Mock hoặc vài câu Practice, biểu đồ theo Topic sẽ hiện ở đây.', 'Take a Mini-Mock or a short practice and your Topic chart will appear here.')}</p><div class="row wrapx mt2" style="justify-content:center"><button class="btn pri" data-a="go" data-v="practice">${L('Luyện tập', 'Practice')}</button><button class="btn" data-a="go" data-v="mocks">${L('Thi thử', 'Mock exams')}</button></div></div>`;
  const los = {}; for (const i of items) { const t = los[i.los] ||= { n: 0, ok: 0 }; t.n++; t.ok += i.ok; }
  const weak = Object.entries(los).map(([k, v]) => [k, v, pct(v.ok, v.n)]).sort((a, b) => a[2] - b[2] || b[1].n - a[1].n).slice(0, 6);
  return `${head}<dl class="grid g4 kpi mt3">${[[L('Tỷ lệ đúng', 'Accuracy'), pct(ok, items.length) + '%'], [L('Số câu', 'Questions'), items.length], [L('Thời gian mỗi câu', 'Time per question'), Math.round(sec / items.length) + 's'], [L('Mock gần nhất', 'Latest mock'), mocksL[0] ? mocksL[0].score + '%' : '–']].map(([a, b]) => `<div class="card"><dt>${a}</dt><dd class="num">${b}</dd></div>`).join('')}</dl>
  <div class="mt2">${nextAction(stats, lv)}</div>
  <div class="card mt2"><h2 style="margin-bottom:14px">Topic Breakdown</h2>${topicChart(stats, lv)}</div>
  <div class="grid g2 mt2" style="align-items:start"><div class="card"><h2 style="margin-bottom:14px">${L('Tốc độ làm bài', 'Time management')}</h2>${timeChart(stats, lv)}</div>
  <div class="card"><h2 style="margin-bottom:10px">${L('Phân tích theo LOS', 'LOS analysis')}</h2>${isPro(lv) ? weak.map(([k, v, s]) => `<div class="row btw" style="padding:9px 0;border-top:1px solid var(--line)"><span>${esc(k)}</span><span class="tag ${band(s)[0]}">${s}% (${v.ok}/${v.n})</span></div>`).join('') : lockBox(lv, L('Gói Pro chỉ ra từng LOS bạn đang yếu.', 'Pro pinpoints the LOS you struggle with.'))}</div></div>
  <h2 class="mt4">${L('Lịch sử làm bài', 'Attempt history')}</h2>${historyTable(list)}`;
}
function review(id) {
  const a = db.attempts.find(x => x.id === id && x.userId === ownerId());
  if (!a) return `<h1>${L('Không tìm thấy bài làm', 'Attempt not found')}</h1><button class="btn mt2" data-a="go" data-v="dashboard">${L('Về Kết quả', 'Back to results')}</button>`;
  const stats = byTopic(a.items), sets = { all: [L('Tất cả', 'All'), () => true], bad: [L('Sai', 'Incorrect'), i => !i.ok && i.c !== null], un: [L('Bỏ trống', 'Unanswered'), i => i.c === null], fl: [L('Cắm cờ', 'Flagged'), i => i.f] };
  const idx = a.items.map((i, n) => n).filter(n => sets[ui.rf][1](a.items[n])), cur = idx.includes(ui.ri) ? ui.ri : idx[0], it = a.items[cur], q = it && byId.get(it.id), gap = a.score - CONFIG.mps;
  return `<h1>${esc(a.title)}</h1><p class="mut mt1">${CONFIG.levels[a.level].name}, ${when(a.finishedAt)}</p>
  <div class="card mt3 row wrapx" style="gap:22px 52px"><div><p class="mut sm">${L('Điểm', 'Score')}</p><p class="num b" style="font-size:3.2rem;line-height:1.1;letter-spacing:-.04em">${a.score}%</p></div><div class="grow" style="min-width:240px"><p class="b">${gap >= 0 ? L(`Cao hơn mốc MPS ước tính ${gap} điểm phần trăm`, `${gap} points above the estimated MPS`) : L(`Còn thiếu ${-gap} điểm phần trăm so với mốc MPS ước tính`, `${-gap} points below the estimated MPS`)}</p><p class="mut mt1">${L(`Đúng ${a.correct}/${a.total} câu, làm trong ${dur(a.seconds)}, trung bình ${Math.round(a.seconds / a.total)} giây mỗi câu.`, `${a.correct} of ${a.total} correct in ${dur(a.seconds)}, averaging ${Math.round(a.seconds / a.total)}s each.`)}</p></div></div>
  ${me ? `<div class="mt2">${nextAction(stats, a.level)}</div>` : `<div class="note mt2 row wrapx btw"><span>${L('Tạo tài khoản miễn phí để giữ kết quả này và mở thêm câu hỏi.', 'Create a free account to keep this result and unlock more questions.')}</span><button class="btn pri s" data-a="auth" data-v="register">${L('Đăng ký', 'Register')}</button></div>`}
  <div class="grid g2 mt2" style="align-items:start"><div class="card"><h2 style="margin-bottom:14px">Topic Breakdown</h2>${topicChart(stats, a.level)}</div><div class="card"><h2 style="margin-bottom:14px">${L('Tốc độ làm bài', 'Time management')}</h2>${timeChart(stats, a.level)}</div></div>
  <h2 class="mt4" id="rq">${L('Xem lại từng câu', 'Question review')}</h2><div class="row wrapx mt2" style="gap:6px">${Object.entries(sets).map(([k, [n, f]]) => `<button class="btn s ${ui.rf === k ? 'on' : ''}" data-a="rf" data-v="${k}" aria-pressed="${ui.rf === k}">${n} (${a.items.filter(f).length})</button>`).join('')}</div>
  <div class="card mt2"><div class="qg" style="max-height:200px;overflow:auto;padding:5px">${idx.map(n => `<button class="${a.items[n].ok ? 'ok' : a.items[n].c === null ? '' : 'no'} ${a.items[n].f ? 'fl' : ''} ${n === cur ? 'cur' : ''}" data-a="ri" data-v="${n}" aria-label="${L('Câu', 'Question')} ${n + 1}, ${a.items[n].ok ? L('đúng', 'correct') : a.items[n].c === null ? L('bỏ trống', 'unanswered') : L('sai', 'incorrect')}">${n + 1}</button>`).join('') || `<p style="grid-column:1/-1" class="mut">${L('Không có câu nào trong nhóm này.', 'No questions in this group.')}</p>`}</div></div>
  ${q ? `<div class="card mt2"><div class="row wrapx btw" style="margin-bottom:12px"><div><b>${L('Câu', 'Question')} ${cur + 1}</b> <span class="mut sm">${it.c === null ? L('bỏ trống', 'unanswered') : L('làm trong', 'took')} ${it.c === null ? '' : dur(it.sec)}</span>${qMeta(q)}</div>${bmBtn(q.id)}</div>${vig(q)}<p class="stem">${tex(q.stem)}</p>${srcBtn(q)}${optsHTML(q, it.c, true)}${explain(q, it.c)}
    <div class="row btw mt2"><button class="btn s" data-a="ri" data-v="${idx[idx.indexOf(cur) - 1]}" ${idx.indexOf(cur) > 0 ? '' : 'disabled'}>← ${L('Trước', 'Previous')}</button><button class="btn s" data-a="ri" data-v="${idx[idx.indexOf(cur) + 1]}" ${idx.indexOf(cur) < idx.length - 1 ? '' : 'disabled'}>${L('Tiếp', 'Next')} →</button></div></div>` : ''}`;
}

/* ================= 13. QUẢN TRỊ ================= */
function admin(sub = 'questions') {
  if (!isAdmin()) return `<h1>${L('Bạn không có quyền xem trang này', 'You do not have access to this page')}</h1>`;
  const tabs = [['questions', L('Câu hỏi', 'Questions')], ['users', L('Học viên', 'Users')], ['stats', L('Doanh thu và thống kê', 'Revenue and stats')]];
  if (!tabs.some(t => t[0] === sub)) sub = 'questions';
  return `<h1>${L('Quản trị', 'Admin')}</h1><div class="row wrapx mt2" style="gap:6px">${tabs.map(([k, n]) => `<button class="btn s ${sub === k ? 'on' : ''}" data-a="go" data-v="admin/${k}">${n}</button>`).join('')}</div><div class="mt3">${{ questions: aQuestions, users: aUsers, stats: aStats }[sub]()}</div>`;
}
function aQuestions() {
  return `<div class="row wrapx"><button class="btn pri" data-a="qEdit">${ico('plus')}${L('Thêm câu hỏi', 'Add question')}</button><button class="btn" data-a="imp">${ico('upload')}${L('Nhập JSON/CSV', 'Import JSON/CSV')}</button><button class="btn" data-a="exp">${ico('download')}${L('Xuất JSON', 'Export JSON')}</button></div>
  <div class="row wrapx mt2"><input class="fld grow" style="min-width:220px" type="search" data-i="aq" value="${esc(ui.aq)}" placeholder="${L('Tìm theo nội dung, LOS hoặc mã câu', 'Search text, LOS or ID')}" aria-label="${L('Tìm câu hỏi', 'Search questions')}"><select class="fld" style="width:auto" data-c="al" aria-label="${L('Chương trình', 'Programme')}"><option value="all">${L('Tất cả', 'All')}</option>${Object.entries(CONFIG.levels).map(([k, l]) => `<option value="${k}" ${ui.al === k ? 'selected' : ''}>${l.name}</option>`).join('')}</select></div><div id="aql" class="mt2">${aqList()}</div>`;
}
function aqList() {
  const k = ui.aq.trim().toLowerCase(), l = bank.filter(q => (ui.al === 'all' || q.level === ui.al) && (!k || (q.id + ' ' + q.stem + ' ' + q.los).toLowerCase().includes(k)));
  return `<p class="mut sm">${l.length} ${L('câu hỏi', 'questions')}</p><div class="card list mt1">${l.slice(0, ui.an).map(q => `<div class="row" style="padding:13px 18px;align-items:flex-start"><div class="grow"><p>${tex(q.stem)}</p><p class="mut sm">${esc(q.id)}, ${topicOf(q.level, q.topic).name}, ${esc(q.los || '')}</p></div><span class="tag ${q.is_free ? 'ok' : 'blue'}">${q.is_free ? 'FREE' : 'PRO'}</span><button class="btn ic" data-a="qEdit" data-v="${esc(q.id)}" aria-label="${L('Sửa', 'Edit')}">${ico('pencil')}</button><button class="btn ic dan" data-a="qDel" data-v="${esc(q.id)}" aria-label="${L('Xóa', 'Delete')}">${ico('trash-2')}</button></div>`).join('') || `<p style="padding:20px" class="mut">${L('Không có câu nào.', 'No questions.')}</p>`}</div>${l.length > ui.an ? `<button class="btn mt2" data-a="more">${L('Xem thêm', 'Show more')}</button>` : ''}`;
}
const opt = (list, cur) => list.map(([v, t]) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${t}</option>`).join('');
function qForm(id) {
  if (!isAdmin()) return;
  const q = byId.get(id) || { id: '', level: ui.level, topic: '', difficulty: 'medium', is_free: true, stem: '', options: [{}, {}, {}], answer: 0 }, ex = q.explanation || {}, area = (n, l, v, h = 84) => `<div><label class="lab" for="q-${n}">${l}</label><textarea class="fld" id="q-${n}" name="${n}" style="min-height:${h}px" data-i="prev">${esc(v || '')}</textarea></div>`;
  modal(`${mhead(q.id ? L('Sửa câu hỏi', 'Edit question') : L('Thêm câu hỏi', 'Add question'))}<form data-s="q" data-v="${esc(q.id)}" class="stack" novalidate>
    <div class="grid g2"><div><label class="lab" for="q-level">${L('Chương trình', 'Programme')}</label><select id="q-level" name="level" class="fld" data-c="qLevel">${opt(Object.entries(CONFIG.levels).map(([k, l]) => [k, l.name]), q.level)}</select></div><div><label class="lab" for="q-topic">Topic</label><select id="q-topic" name="topic" class="fld">${opt(topics(q.level).map(t => [t.id, t.name]), q.topic)}</select></div><div><label class="lab" for="q-diff">${L('Độ khó', 'Difficulty')}</label><select id="q-diff" name="difficulty" class="fld">${opt([['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']], q.difficulty)}</select></div><div><label class="lab" for="q-free">${L('Quyền xem', 'Access')}</label><select id="q-free" name="is_free" class="fld">${opt([['1', 'Free'], ['', 'Pro']], q.is_free ? '1' : '')}</select></div></div>
    <div><label class="lab" for="q-los">LOS</label><input class="fld" id="q-los" name="los" value="${esc(q.los || '')}"></div>${area('vignette', L('Tình huống (nếu có)', 'Vignette (optional)'), q.vignette, 60)}${area('stem', L('Câu hỏi, công thức đặt trong $...$', 'Question, with formulas in $...$'), q.stem)}
    <fieldset><legend class="lab">${L('Phương án, chọn nút tròn ở đáp án đúng', 'Options, mark the correct one')}</legend>${[0, 1, 2, 3].map(i => { const o = q.options[i] || {}; return `<div style="padding:8px 0"><div class="row"><input type="radio" name="answer" value="${i}" ${q.answer === i ? 'checked' : ''} aria-label="${letter(i)}" style="width:20px;height:20px"><b>${letter(i)}</b><input class="fld" name="o${i}" value="${esc(o.text || '')}" aria-label="${L('Phương án', 'Option')} ${letter(i)}"></div><div class="grid g2" style="margin:6px 0 0 44px;gap:6px"><input class="fld sm" name="v${i}" value="${esc(o.why?.vi || '')}" placeholder="${L('Vì sao (tiếng Việt)', 'Why (Vietnamese)')}"><input class="fld sm" name="e${i}" value="${esc(o.why?.en || '')}" placeholder="${L('Vì sao (tiếng Anh)', 'Why (English)')}"></div></div>`; }).join('')}</fieldset>
    ${area('ex_vi', L('Giải thích chung (tiếng Việt)', 'Overall rationale (Vietnamese)'), ex.vi, 60)}${area('ex_en', L('Giải thích chung (tiếng Anh)', 'Overall rationale (English)'), ex.en, 60)}<div><label class="lab" for="q-f">${L('Công thức LaTeX', 'LaTeX formula')}</label><input class="fld" id="q-f" name="formula" value="${esc(q.formula || '')}" data-i="prev" style="font-family:monospace"></div>
    <div class="note"><b class="sm">${L('Xem trước', 'Preview')}</b><div id="prev">${tex(q.stem)}${q.formula ? math(q.formula, true) : ''}</div></div>
    <p class="err" role="alert"></p><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-a="close">${L('Hủy', 'Cancel')}</button><button class="btn pri">${L('Lưu', 'Save')}</button></div></form>`, 740);
}
function clean(r) { // kiểm tra và chuẩn hóa một câu hỏi từ biểu mẫu hoặc file nhập
  if (!r || typeof r !== 'object') return { e: L('không phải câu hỏi hợp lệ', 'not a valid question') };
  const s = v => String(v ?? '').trim(), find = (list, v) => list.find(([a, b]) => a === s(v).toLowerCase() || b.toLowerCase() === s(v).toLowerCase())?.[0];
  const level = find(Object.entries(CONFIG.levels).map(([k, l]) => [k, l.name]), r.level); if (!level) return { e: `level "${s(r.level)}" ${L('không hợp lệ', 'is invalid')}` };
  const topic = find(topics(level).map(t => [t.id, t.name]), r.topic); if (!topic) return { e: `topic "${s(r.topic)}" ${L('không thuộc', 'is not in')} ${level}` };
  const difficulty = s(r.difficulty) ? find([['easy', 'easy'], ['medium', 'medium'], ['hard', 'hard']], r.difficulty) : 'medium'; if (!difficulty) return { e: `difficulty "${s(r.difficulty)}" ${L('không hợp lệ', 'is invalid')}` };
  const stem = s(r.stem || r.question); if (!stem) return { e: L('thiếu nội dung câu hỏi', 'missing question text') };
  const options = (Array.isArray(r.options) ? r.options : []).map(o => (o && typeof o === 'object' ? { text: s(o.text), ...(o.why && (s(o.why.vi) || s(o.why.en)) ? { why: { vi: s(o.why.vi), en: s(o.why.en) } } : {}) } : { text: s(o) }));
  while (options.length && !options.at(-1).text) options.pop();
  if (options.length < 2 || options.length > 6 || options.some(o => !o.text)) return { e: L('cần 2 đến 6 phương án, không bỏ trống ở giữa', 'needs 2 to 6 options with no gaps') };
  let answer = r.answer; if (typeof answer !== 'number') answer = /^[a-f]$/i.test(s(answer)) ? s(answer).toUpperCase().charCodeAt(0) - 65 : -1;
  if (!Number.isInteger(answer) || !options[answer]) return { e: L('answer phải là chữ cái của một phương án', 'answer must be the letter of an option') };
  const ex = { vi: s(r.explanation_vi ?? r.explanation?.vi ?? (typeof r.explanation === 'string' ? r.explanation : '')), en: s(r.explanation_en ?? r.explanation?.en) };
  const free = typeof r.is_free === 'boolean' ? r.is_free : !/^(0|false|no|pro)$/i.test(s(r.is_free));
  return { q: { id: s(r.id) || uid('q-'), level, topic, los: s(r.los), difficulty, is_free: free, stem, options, answer, ...(s(r.vignette) ? { vignette: s(r.vignette) } : {}), ...(s(r.group) ? { group: s(r.group) } : {}), ...(s(r.formula) ? { formula: s(r.formula) } : {}), ...(r.trap && typeof r.trap === 'object' ? { trap: { vi: s(r.trap.vi), en: s(r.trap.en) } } : {}), ...(ex.vi || ex.en ? { explanation: ex } : {}), ...(r.generated === true ? { generated: true } : {}) } };
}
function csv(t) {
  const h1 = t.split(/\r?\n/, 1)[0], sep = [',', ';', '\t'].sort((a, b) => h1.split(b).length - h1.split(a).length)[0], rows = []; let r = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"' && t[i + 1] === '"') { c += '"'; i++; } else if (x === '"') q = false; else c += x; } else if (x === '"') q = true; else if (x === sep) { r.push(c); c = ''; } else if (x === '\n') { r.push(c.replace(/\r$/, '')); rows.push(r); r = []; c = ''; } else c += x; }
  if (c || r.length) { r.push(c.replace(/\r$/, '')); rows.push(r); }
  const [h, ...body] = rows.filter(x => x.some(v => v.trim())); if (!h) return [];
  const keys = h.map(x => x.trim().toLowerCase());
  return body.map(b => { const o = Object.fromEntries(keys.map((k, i) => [k, (b[i] || '').trim()])); o.options = ['a', 'b', 'c', 'd', 'e', 'f'].map(k => o['option_' + k] || ''); return o; });
}
function importText(t) {
  if (!isAdmin()) return { e: L('Không có quyền.', 'Not allowed.') };
  t = t.replace(/^\uFEFF/, '').trim(); if (!t) return { e: L('Chưa có nội dung.', 'Nothing to import.') };
  let rows; if (/^[[{]/.test(t)) { try { const j = JSON.parse(t); rows = Array.isArray(j) ? j : j.questions || [j]; } catch (x) { return { e: 'JSON: ' + x.message }; } } else rows = csv(t);
  const res = rows.map(clean), bad = res.map((x, i) => x.e && `${L('Câu', 'Row')} ${i + 1}: ${x.e}`).filter(Boolean);
  if (!rows.length) return { e: L('Không tìm thấy câu hỏi nào.', 'No questions found.') };
  if (bad.length) return { e: L('Chưa nhập câu nào. Hãy sửa rồi thử lại:', 'Nothing was imported. Please fix:') + '\n' + bad.slice(0, 20).join('\n') };
  for (const { q } of res) { db.custom[q.id] = q; db.deleted = db.deleted.filter(d => d !== q.id); }
  save(); buildBank(); return { n: res.length };
}
const TPL = {
  json: JSON.stringify([{ level: 'cfa1', topic: 'fixed', los: 'Duration', difficulty: 'medium', is_free: true, stem: 'A bond has $D_{mod} = 5$. If yields rise by 1%, the price change is closest to:', options: [{ text: '−5%', why: { vi: 'Đúng. Giá đi ngược lợi suất.', en: 'Correct. Price moves inversely to yield.' } }, { text: '0%', why: { vi: 'Sai.', en: 'Incorrect.' } }, { text: '+5%', why: { vi: 'Sai dấu.', en: 'Wrong sign.' } }], answer: 'A', formula: '\\%\\Delta P \\approx -D_{mod}\\,\\Delta y' }], null, 2),
  csv: 'level,topic,los,difficulty,is_free,stem,option_a,option_b,option_c,option_d,answer,explanation_vi,explanation_en,formula,vignette\naa,evidence,D2 Assertions,easy,true,"Which assertion is tested by attending an inventory count?",Existence,Cut-off of wages,Classification,Occurrence of sales,A,"Kiểm kê xác nhận hàng tồn kho có thật.","A count confirms that inventory exists.",,'
};
function download(name, text, type) { const u = URL.createObjectURL(new Blob([text], { type })), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
function importForm() {
  modal(`${mhead(L('Nhập câu hỏi hàng loạt', 'Bulk import'))}<form data-s="imp" class="stack" novalidate><p class="mut">${L('Chọn file .json hoặc .csv, hoặc dán nội dung. Câu trùng mã id sẽ được cập nhật.', 'Choose a .json or .csv file, or paste content. Matching IDs are updated.')}</p>
    <div class="row wrapx"><button type="button" class="btn s" data-a="tpl" data-v="json">${ico('download')}${L('Tải mẫu JSON', 'JSON template')}</button><button type="button" class="btn s" data-a="tpl" data-v="csv">${ico('download')}${L('Tải mẫu CSV', 'CSV template')}</button></div>
    <div><label class="lab" for="i-f">File</label><input id="i-f" type="file" class="fld" accept=".json,.csv" data-c="impFile"></div><div><label class="lab" for="i-t">${L('Nội dung', 'Content')}</label><textarea id="i-t" name="t" class="fld" style="min-height:210px;font-family:monospace;font-size:.85rem" spellcheck="false"></textarea></div>
    <details class="sm"><summary>${L('Mã Topic hợp lệ', 'Valid Topic codes')}</summary>${Object.keys(CONFIG.levels).map(k => `<p class="mut mt1"><b>${k}</b>: ${topics(k).map(t => t.id).join(', ')}</p>`).join('')}</details>
    <p class="err" role="alert"></p><button class="btn pri full">${L('Nhập', 'Import')}</button></form>`, 660);
}
function aUsers() {
  return `<div class="card list">${db.users.map(u => { const l = db.attempts.filter(a => a.userId === u.id); return `<div class="row wrapx" style="padding:16px 20px"><div class="grow" style="min-width:210px"><b>${esc(u.name)}</b> <span class="tag ${planActive(u) || u.role === 'admin' ? 'ok' : ''}">${planName(u)}</span><p class="mut sm">${esc(u.email)}, ${l.length} ${L('lượt làm bài', 'attempts')}${planActive(u) ? `, ${L('đến', 'until')} ${day(u.planUntil)}` : ''}</p></div>
    ${u.role === 'student' ? `<form data-s="grant" data-v="${u.id}" class="row wrapx" style="gap:6px"><select name="plan" class="fld" style="width:auto" aria-label="${L('Gói', 'Plan')}">${opt(Object.entries(CONFIG.plans).map(([k, p]) => [k, p.name]), u.plan)}</select><select name="m" class="fld" style="width:auto" aria-label="${L('Thời hạn', 'Duration')}">${opt([['3', L('3 tháng', '3 months')], ['6', L('6 tháng', '6 months')], ['12', L('12 tháng', '12 months')]], '3')}</select><button class="btn s">${L('Cấp hoặc gia hạn', 'Grant or extend')}</button></form>${planActive(u) ? `<button class="btn s dan" data-a="revoke" data-v="${u.id}">${L('Thu hồi', 'Revoke')}</button>` : ''}` : ''}
    ${u.id !== me.id ? `<button class="btn s" data-a="role" data-v="${u.id}">${u.role === 'admin' ? L('Bỏ quyền Admin', 'Remove admin') : L('Gán Admin', 'Make admin')}</button>` : ''}</div>`; }).join('')}</div>`;
}
function aStats() {
  const rev = db.orders.reduce((s, o) => s + o.amount, 0), who = id => db.users.find(u => u.id === id)?.name || '–';
  return `<dl class="grid g3 kpi">${[[L('Doanh thu demo', 'Demo revenue'), vnd(rev)], [L('Đơn hàng', 'Orders'), db.orders.length], [L('Lượt làm bài', 'Attempts'), db.attempts.length]].map(([a, b]) => `<div class="card"><dt>${a}</dt><dd class="num">${b}</dd></div>`).join('')}</dl>
  ${Object.keys(CONFIG.levels).map(k => { const st = byTopic(db.attempts.filter(a => a.level === k).flatMap(a => a.items)); return st.length ? `<div class="card mt2"><h2 style="margin-bottom:14px">${L('Tỷ lệ đúng toàn hệ thống', 'Accuracy across users')}: ${CONFIG.levels[k].name}</h2>${topicChart(st, k)}</div>` : ''; }).join('')}
  <h2 class="mt3">${L('Đơn hàng', 'Orders')}</h2>${db.orders.length ? `<div class="card scroll mt2"><table style="min-width:560px"><thead><tr><th>${L('Ngày', 'Date')}</th><th>${L('Học viên', 'User')}</th><th>${L('Gói', 'Plan')}</th><th>${L('Cách trả', 'Method')}</th><th class="r">${L('Số tiền', 'Amount')}</th></tr></thead><tbody>${db.orders.slice().reverse().map(o => `<tr><td class="num">${when(o.ts)}</td><td>${esc(who(o.userId))}</td><td>${CONFIG.plans[o.plan].name}, ${o.months} ${L('tháng', 'months')}</td><td>${o.method}</td><td class="r num">${vnd(o.amount)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="mut mt1">${L('Chưa có đơn hàng nào.', 'No orders yet.')}</p>`}`;
}
const setPlan = (u, plan, m) => { u.planUntil = addMonths(planActive(u) && u.plan === plan ? u.planUntil : Date.now(), m); u.plan = plan; };

/* ================= 14. SỰ KIỆN ================= */
const A = {
  close: closeModal, yes() { const f = onYes; onYes = null; closeModal(); f?.(); }, go: v => go(v), nav() { ui.nav = !ui.nav; render(); },
  lang() { lang = lang === 'vi' ? 'en' : 'vi'; LS.set(KEY.lang, lang); render(); },
  theme() { const d = document.documentElement.classList.toggle('dark'); try { localStorage.setItem(KEY.theme, d ? 'dark' : 'light'); } catch (e) {} },
  login() { afterLogin = null; auth('login'); }, auth: v => auth(v),
  account() { modal(`${mhead(esc(me.name))}<p class="mut">${esc(me.email)}</p><p class="mt1">${L('Gói', 'Plan')}: <b>${planName(me)}</b>${planActive(me) ? `, ${L('đến', 'until')} ${day(me.planUntil)}` : ''}</p><div class="stack mt3"><button class="btn full" data-a="theme">${ico('sun-moon')}${L('Đổi sáng hoặc tối', 'Toggle dark mode')}</button>${isAdmin() ? '' : `<button class="btn full" data-a="up" data-v="all_access">${L('Nâng cấp hoặc gia hạn', 'Upgrade or extend')}</button>`}<button class="btn full" data-a="logout">${L('Đăng xuất', 'Sign out')}</button></div>`, 400); },
  logout() { X.save(); X.s = null; X.run = false; me = null; P = null; LS.del(KEY.prac); LS.del(KEY.user); IM = null; buildBank(); closeModal(); go(''); toast(L('Đã đăng xuất.', 'Signed out.')); },
  months(v) { ui.months = +v; if (ui.pay && $('#dlg').open) drawPay(); else render(); },
  buy(v) { if (v === 'free') return me ? go('practice') : (afterLogin = null, auth('register')); upgrade(v); }, up: v => upgrade(v, L('Nội dung này thuộc gói Pro.', 'This content is part of Pro.')),
  payM(v) { ui.pay.method = v; drawPay(); },
  activate() { const p = ui.pay; if (!p || !me) return; const u = me; setPlan(u, p.plan, ui.months); db.orders.push({ id: uid('o'), userId: u.id, plan: p.plan, months: ui.months, amount: p.total, method: p.method, ts: Date.now() }); save(); ui.pay = null; closeModal(); render(); toast(L(`Đã mở ${CONFIG.plans[u.plan].name} đến ${day(u.planUntil)}.`, `${CONFIG.plans[u.plan].name} is active until ${day(u.planUntil)}.`)); },
  level(v) { ui.level = v; ui.pf.topic = 'all'; if (parts()[0] === 'learn') go('learn/' + v); else render(); }, learn: v => go('learn/' + v), print: () => print(),
  guest() { const q = shuffle(bank.filter(x => x.level === 'cfa1' && x.is_free && !x.exam)), pick = [...q.filter(x => !x.generated).slice(0, 7), ...q.filter(x => x.generated).slice(0, 3)]; startPractice(shuffle(pick), 'tutor', 'Mini-quiz'); },
  drill(v) { const [lv, t] = v.split('/'); needLogin(() => { ui.level = lv; startPractice(drillSet(lv, t, 15), 'tutor', topicOf(lv, t).name); }); },
  mode(v) { ui.pf.mode = v; render(); },
  startP() { const f = ui.pf; startPractice(shuffle(pool().filter(canUse)).slice(0, f.n), f.mode, f.topic === 'all' ? L('Luyện tổng hợp', 'Mixed practice') : topicOf(ui.level, f.topic).name); },
  pAns(v) { const i = P.items[P.idx]; if (P.mode === 'tutor' && i.c !== null) return; i.c = +v; LS.set(KEY.prac, P); render(); },
  pMove(v) { P.idx = Math.max(0, Math.min(P.items.length - 1, P.idx + +v)); LS.set(KEY.prac, P); render(); scrollTo(0, 0); },
  pEnd() { const n = P.items.filter(i => i.c === null).length; if (n && P.mode === 'quiz') ask(L('Nộp bài?', 'Submit quiz?'), L(`Còn ${n} câu chưa làm, sẽ tính là sai.`, `${n} unanswered questions will count as wrong.`), L('Nộp bài', 'Submit'), endPractice); else endPractice(); },
  quitP() { ask(L('Thoát phiên luyện tập?', 'Exit practice?'), L('Bạn có thể nộp phần đã làm để lưu điểm, hoặc quay lại làm tiếp.', 'Finish now to save your answers, or go back and continue.'), L('Nộp phần đã làm', 'Finish now'), endPractice); },
  bm(v) { const l = db.bookmarks[ownerId()] ||= []; const i = l.indexOf(v); if (i < 0) l.push(v); else l.splice(i, 1); save(); render(); },
  rf(v) { ui.rf = v; ui.ri = 0; render(); }, ri(v) { ui.ri = +v; render(); },
  mock(k) {
    needLogin(() => { const m = mockDef(k); if (!m) return go('mocks'); if (!mockOpen(m)) return upgrade(CONFIG.levels[m.level].plan, L('Đề này thuộc gói Pro.', 'This mock is part of Pro.'));
      if (X.saved()) return ask(L('Bỏ bài đang dở?', 'Discard unfinished exam?'), L('Bạn đang có một bài thi chưa nộp. Bắt đầu đề mới sẽ xóa bài đó.', 'You have an unsubmitted exam. Starting a new one deletes it.'), L('Xóa và bắt đầu đề mới', 'Delete and start new'), () => startDlg(k), true); startDlg(k); });
  },
  tour(v) { ui.tour = +v; render(); }, msrc(v) { ui.msrc = v; render(); }, newsOff() { ui.newsOff = true; render(); }, stInst(v) { ui.st.inst = !!+v; startDlg(); }, stMin(v) { ui.st.min = +v; startDlg(); },
  xFz(v) { X.s.fz = Math.max(-1, Math.min(4, (X.s.fz || 0) + +v)); X.save(); X.q(); }, xHelp: () => examHelp(), xSrc() { showPage(X.s.src, byId.get(X.items()[X.s.idx].id).page); },
  xNext: () => X.begin(1), xAns(v) { X.cut ? X.toggle(+v) : X.answer(+v); }, xMove: v => X.move(X.s.idx + +v), xGo: v => X.move(+v), xFlag: () => X.flag(),
  xCut() { X.cut = !X.cut; X.state(); }, xHl() { if (X.addHl()) return; X.hl = !X.hl; X.state(); }, xUn(v) { const it = X.items()[X.s.idx]; it.h.splice(+v, 1); X.save(); X.q(); },
  xPad() { X.pad = !X.pad; X.side(); X.state(); }, xNav() { X.drawer = !X.drawer; X.side(); X.state(); }, xFil(v) { X.filter = v; X.side(); }, xHide() { X.s.hide = !X.s.hide; X.clock(); X.save(); },
  xEnd() { const s = X.s, n = X.items().filter(i => i.c === null).length, f = X.items().filter(i => i.f).length, two = s.si < s.ses.length - 1; onYes = () => X.endSession(false);
    modal(`${mhead(two ? L('Kết thúc phiên 1?', 'End Session 1?') : L('Nộp bài thi?', 'Submit exam?'))}<p>${L(`Chưa làm: ${n} câu. Đang cắm cờ: ${f} câu.`, `Unanswered: ${n}. Flagged: ${f}.`)}</p><p class="mut mt1">${two ? L('Bạn sẽ không quay lại được phiên 1.', 'You cannot return to Session 1.') : L('Sau khi nộp, bạn không sửa được đáp án.', 'Answers cannot be changed after submission.')}</p><div class="row wrapx mt3" style="justify-content:flex-end"><button class="btn" data-a="xLeave">${L('Lưu và thoát', 'Save and exit')}</button><button class="btn" data-a="close">${L('Làm tiếp', 'Keep working')}</button><button class="btn pri" data-a="yes">${two ? L('Kết thúc', 'End session') : L('Nộp bài', 'Submit')}</button></div>`, 480); },
  xLeave() { X.save(); X.s = null; X.run = false; closeModal(); go('mocks'); },
  xDrop() { const d = () => { LS.del(X.key()); X.s = null; X.run = false; go('mocks'); }; ask(L('Bỏ bài thi này?', 'Discard this exam?'), L('Mọi đáp án của bài đang dở sẽ bị xóa.', 'All answers in the unfinished exam will be deleted.'), L('Bỏ bài', 'Discard'), d, true); },
  qEdit: v => qForm(v), more() { ui.an += 40; $('#aql').innerHTML = aqList(); icons(); }, imp() { if (isAdmin()) importForm(); },
  qDel(v) { if (!isAdmin()) return; ask(L('Xóa câu hỏi?', 'Delete question?'), esc(byId.get(v)?.stem.slice(0, 140)), L('Xóa', 'Delete'), () => { if (!isAdmin()) return; db.deleted.push(v); save(); buildBank(); render(); toast(L('Đã xóa.', 'Deleted.')); }, true); },
  exp() { if (isAdmin()) download('passm-questions.json', JSON.stringify(bank, null, 2), 'application/json'); }, tpl: v => download('passm-template.' + v, (v === 'csv' ? '\uFEFF' : '') + TPL[v], v === 'csv' ? 'text/csv' : 'application/json'),
  revoke(v) { if (!isAdmin()) return; const u = db.users.find(x => x.id === v); ask(L('Thu hồi gói?', 'Revoke plan?'), L(`${esc(u.name)} sẽ về gói Free ngay.`, `${esc(u.name)} returns to Free immediately.`), L('Thu hồi', 'Revoke'), () => { if (!isAdmin()) return; u.plan = 'free'; u.planUntil = null; save(); render(); }, true); },
  role(v) { if (!isAdmin()) return; const u = db.users.find(x => x.id === v), up = u.role !== 'admin'; ask(up ? L('Gán quyền Admin?', 'Make admin?') : L('Bỏ quyền Admin?', 'Remove admin?'), esc(u.email), L('Xác nhận', 'Confirm'), () => { if (!isAdmin()) return; u.role = up ? 'admin' : 'student'; save(); render(); }); }
};
const err = (f, m) => { $('.err', f).textContent = m; };
const S = {
  async login(d, f) { const u = db.users.find(x => x.email === d.email.trim().toLowerCase()); if (!u || u.hash !== await hash(d.pw, u.salt)) return err(f, L('Email hoặc mật khẩu chưa đúng.', 'Incorrect email or password.')); signIn(u); },
  async register(d, f) {
    const email = d.email.trim().toLowerCase(), name = d.name.trim();
    if (!name) return err(f, L('Hãy nhập họ tên.', 'Enter your name.')); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err(f, L('Email chưa đúng định dạng.', 'Enter a valid email.')); if (d.pw.length < 8) return err(f, L('Mật khẩu cần ít nhất 8 ký tự.', 'Use at least 8 characters.')); if (db.users.some(u => u.email === email)) return err(f, L('Email này đã có tài khoản.', 'This email is already registered.'));
    const id = uid('u'), u = { id, name, email, salt: id, hash: await hash(d.pw, id), role: 'student', plan: 'free', planUntil: null };
    db.users.push(u); for (const a of db.attempts) if (a.userId === 'guest') a.userId = id; if (db.bookmarks.guest) { db.bookmarks[id] = db.bookmarks.guest; delete db.bookmarks.guest; } save(); signIn(u);
  },
  start(d, f) { const s = ui.st, m = s.min === 0 ? 0 : +d.min; if (m !== 0 && !(m >= 1 && m <= 600)) return err(f, L('Nhập từ 1 đến 600 phút.', 'Enter 1 to 600 minutes.')); closeModal(); LS.del(X.key()); X.create(s.k, { inst: s.inst, min: m }); },
  coupon(d) { const c = d.code.trim().toUpperCase(), off = CONFIG.coupons[c] || 0; ui.pay.code = c; ui.pay.off = off; drawPay(); toast(off ? L(`Đã giảm ${off}%.`, `${off}% off applied.`) : L('Mã không hợp lệ.', 'Invalid code.')); },
  q(d, f) { if (!isAdmin()) return; const old = byId.get(f.dataset.v) || {}, r = clean({ ...old, ...d, id: f.dataset.v, generated: false, is_free: !!d.is_free, answer: +d.answer, explanation_vi: d.ex_vi, explanation_en: d.ex_en, options: [0, 1, 2, 3].map(i => ({ text: d['o' + i], why: { vi: d['v' + i], en: d['e' + i] } })) }); if (r.e) return err(f, L('Chưa lưu được: ', 'Not saved: ') + r.e + '.'); for (const k of ['exam', 'page', 'file', 'owner', 'shared']) if (old[k] !== undefined) r.q[k] = old[k]; db.custom[r.q.id] = r.q; save(); buildBank(); closeModal(); render(); toast(L('Đã lưu câu hỏi.', 'Question saved.')); },
  imp(d, f) { const r = importText(d.t); if (r.e) return err(f, r.e); closeModal(); render(); toast(L(`Đã nhập ${r.n} câu.`, `${r.n} questions imported.`)); },
  grant(d, f) { if (!isAdmin()) return; const u = db.users.find(x => x.id === f.dataset.v); setPlan(u, d.plan, +d.m); save(); render(); toast(L(`${u.name} có ${CONFIG.plans[u.plan].name} đến ${day(u.planUntil)}.`, `${u.name} has ${CONFIG.plans[u.plan].name} until ${day(u.planUntil)}.`)); }
};
const C = {
  pf(e) { ui.pf[e.dataset.v] = e.dataset.v === 'n' ? +e.value : e.value; const id = e.id; render(); $('#' + id)?.focus(); }, payPlan(e) { ui.pay.plan = e.value; drawPay(); }, al(e) { ui.al = e.value; ui.an = 40; $('#aql').innerHTML = aqList(); icons(); },
  qLevel(e) { e.form.elements.topic.innerHTML = opt(topics(e.value).map(t => [t.id, t.name])); }, impFile(e) { e.files[0]?.text().then(t => { $('#i-t').value = t; }); }
};
const I = { stMin(e) { ui.st.min = +e.value || 1; }, aq(e) { ui.aq = e.value; ui.an = 40; $('#aql').innerHTML = aqList(); icons(); }, xNote(e) { X.s.note = e.value; X.save(); }, prev(e) { const f = e.form.elements; $('#prev').innerHTML = tex(f.stem.value) + (f.formula.value ? math(f.formula.value, true) : ''); } };
addEventListener('click', e => { const t = e.target.closest?.('[data-a]'); if (t && !t.disabled) A[t.dataset.a]?.(t.dataset.v, t); });
addEventListener('change', e => { const t = e.target.closest('[data-c]'); if (t) C[t.dataset.c](t); });
addEventListener('input', e => { const t = e.target.closest('[data-i]'); if (t) I[t.dataset.i](t); });
addEventListener('submit', e => { const f = e.target.closest('[data-s]'); if (!f) return; e.preventDefault(); S[f.dataset.s](Object.fromEntries(new FormData(f)), f, e.submitter?.value); });
addEventListener('contextmenu', e => { const o = e.target.closest?.('.xo'); if (o) { e.preventDefault(); X.toggle(+o.dataset.v); } });
addEventListener('mousedown', e => { if (e.target.closest?.('[data-a=xHl]')) e.preventDefault(); }); // giữ vùng chữ đang chọn
addEventListener('pointerup', () => { if (X.s && X.hl && X.s.phase === 'run') setTimeout(() => X.addHl(), 0); });
addEventListener('pointerdown', e => { // kéo giấy nháp
  if (!e.target.closest?.('#padh') || e.target.closest('button')) return;
  const p = $('#pad'), r = p.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
  const mv = m => { X.padPos = [Math.max(0, Math.min(innerWidth - r.width, m.clientX - dx)), Math.max(0, Math.min(innerHeight - 60, m.clientY - dy))]; Object.assign(p.style, { left: X.padPos[0] + 'px', top: X.padPos[1] + 'px', right: 'auto' }); };
  addEventListener('pointermove', mv); addEventListener('pointerup', () => removeEventListener('pointermove', mv), { once: true });
});
addEventListener('keydown', e => {
  if (!X.s || !X.run || X.s.phase !== 'run' || $('#dlg').open || e.ctrlKey || e.metaKey || e.altKey || /TEXTAREA|INPUT/.test(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if (/^[a-f]$/.test(k) && !(k === 'f' && byId.get(X.items()[X.s.idx].id).options.length < 6)) X.answer(k.charCodeAt(0) - 97); else if (k === 'arrowright') X.move(X.s.idx + 1); else if (k === 'arrowleft') X.move(X.s.idx - 1); else if (k === 'f') X.flag(); else return;
  e.preventDefault();
});
$('#dlg').addEventListener('cancel', e => { if (X.s && !X.run) e.preventDefault(); }); // hộp hỏi tiếp tục cần một lựa chọn rõ ràng
$('#dlg').addEventListener('close', () => { if (!me) afterLogin = null; });
addEventListener('hashchange', () => { if (parts()[0] !== 'exam' && X.s) { X.save(); X.s = null; X.run = false; } render(); scrollTo(0, 0); });

async function boot() {
  try {
    const r = await fetch('questions.json'); if (!r.ok) throw Error('HTTP ' + r.status);
    DATA = await r.json(); for (const k in DATA.topics) DATA.topics[k].push({ id: 'other', name: 'Chưa phân loại', weight: [0, 0], notes: { vi: [], en: [] }, formulas: [] }); await initDB(); render();
  } catch (e) {
    console.error(e);
    $('#app').innerHTML = '<p style="padding:60px 20px;text-align:center">Không tải được dữ liệu câu hỏi. Hãy kiểm tra mạng rồi tải lại trang. Nếu bạn mở file trực tiếp từ máy, hãy dùng địa chỉ web thay vì mở file.</p>';
  }
}

function examHelp() {
  modal(`${mhead(L('Dùng phòng thi', 'Using the exam room'))}<ul class="guide">${[L('Bấm vào phương án để chọn. Bấm chuột phải để gạch bỏ, hoặc bật Strikethrough.', 'Click an option to select it. Right-click to strike it out, or turn on Strikethrough.'), L('Chọn chữ trong đề rồi bấm Highlight để tô vàng. Bấm vào phần đã tô để xóa.', 'Select text and press Highlight. Click a highlight to remove it.'), L('Cột số bên trái cho biết câu đã làm và câu cắm cờ. Navigator lọc được câu chưa làm.', 'The left rail shows answered and flagged questions. Navigator can filter unanswered ones.'), L('A− và A+ đổi cỡ chữ. Scratchpad là giấy nháp, kéo đi được.', 'A− and A+ change text size. Scratchpad can be dragged.'), L('Phím tắt: A, B, C, D để chọn, mũi tên để chuyển câu, F để cắm cờ.', 'Shortcuts: A, B, C, D to answer, arrows to move, F to flag.')].map(x => `<li>${x}</li>`).join('')}</ul><p class="mut sm mt1">${L('Đồng hồ vẫn chạy khi hộp này mở.', 'The clock keeps running while this is open.')}</p>`, 540);
}