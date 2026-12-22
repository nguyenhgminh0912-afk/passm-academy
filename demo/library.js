'use strict';
/* ================= KHO FILE (IndexedDB) + PDF.js ================= */
const Files = {
  open() { return this.p ||= new Promise((ok, no) => { const r = indexedDB.open('pm2_files', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => { this.p = null; no(r.error); }; }); },
  async run(mode, fn) { const d = await this.open(); return new Promise((ok, no) => { const t = d.transaction('f', mode), r = fn(t.objectStore('f')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error || Error('IndexedDB')); }); },
  put(id, blob) { return this.run('readwrite', s => s.put(blob, id)); }, get(id) { return this.run('readonly', s => s.get(id)); }, del(id) { return this.run('readwrite', s => s.delete(id)); }
};
const PDFV = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/';
let pdfLib;
async function openPdf(data) {
  pdfLib ||= import(PDFV + 'build/pdf.min.mjs').then(m => { m.GlobalWorkerOptions.workerSrc = PDFV + 'build/pdf.worker.min.mjs'; return m; });
  const lib = await pdfLib.catch(() => { pdfLib = null; throw Error(L('Không tải được bộ đọc PDF. Kiểm tra mạng rồi thử lại.', 'Could not load the PDF reader. Check your connection.')); });
  try { return await lib.getDocument({ data: new Uint8Array(data), cMapUrl: PDFV + 'cmaps/', cMapPacked: true, standardFontDataUrl: PDFV + 'standard_fonts/', isEvalSupported: false }).promise; }
  catch (e) { throw Error(e.name === 'PasswordException' ? L('File PDF có mật khẩu. Hãy bỏ mật khẩu rồi tải lại.', 'This PDF is password protected. Remove the password and retry.') : L('Không mở được file PDF này. File có thể bị hỏng.', 'Could not open this PDF. It may be damaged.')); }
}
async function drawPage(pdf, n, canvas, width) {
  const pg = await pdf.getPage(n), v1 = pg.getViewport({ scale: 1 }), dpr = Math.min(devicePixelRatio || 1, 2), v = pg.getViewport({ scale: width / v1.width * dpr });
  canvas.width = v.width; canvas.height = v.height; canvas.style.width = width + 'px';
  const t = pg.render({ canvasContext: canvas.getContext('2d'), viewport: v }); return t;
}
async function showPage(fileId, n) { // mở một trang PDF gốc trong hộp thoại
  modal(`${mhead(L('Trang PDF gốc', 'Original PDF page') + ' ' + n)}<div id="srcp" style="overflow:auto"><p class="mut">${L('Đang mở…', 'Opening…')}</p></div>`, 900);
  try {
    const b = await Files.get(fileId); if (!b) throw Error(L('Không còn file gốc trong trình duyệt này.', 'The source file is no longer in this browser.'));
    const pdf = await openPdf(await b.arrayBuffer()), c = document.createElement('canvas'), box = $('#srcp'); if (!box) return;
    box.replaceChildren(c); await (await drawPage(pdf, n, c, Math.max(560, box.clientWidth))).promise; pdf.destroy();
  } catch (e) { const box = $('#srcp'); if (box) box.innerHTML = `<p class="err">${esc(e.message)}</p>`; }
}
const srcBtn = q => (q.file && q.page ? `<button class="btn s mt1" data-a="srcPage" data-v="${q.file}|${q.page}">${ico('file-text')}${L('Xem trang PDF gốc', 'View original page')}</button>` : '');

/* ================= TỦ SÁCH ================= */
const SAMPLE_DOCS = [
  { id: 's-note-cfa', title: 'Key Notes CFA Level I', kind: 'note', level: 'cfa1', topic: '', url: 'files/key-notes-cfa1.pdf', free: true, shared: true, src: 'PassM' },
  { id: 's-form-cfa', title: 'Formula Sheet CFA Level I', kind: 'sgk', level: 'cfa1', topic: '', url: 'files/formula-sheet-cfa1.pdf', free: false, shared: true, src: 'PassM' },
  { id: 's-note-aa', title: 'Key Notes ACCA AA', kind: 'note', level: 'aa', topic: '', url: 'files/key-notes-aa.pdf', free: true, shared: true, src: 'PassM' }
];
const allDocs = () => [...db.docs.filter(canSee).slice().reverse(), ...SAMPLE_DOCS];
const docOpen = d => d.free || isPro(d.level) || d.owner === ownerId();
const KIND = k => (k === 'sgk' ? L('SGK, tài liệu', 'Textbook') : 'Note');
const mb = n => (n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1) + ' MB');
function bookCard(d) {
  const ok = docOpen(d), pg = db.lastPage[ownerId()]?.[d.id];
  return `<div class="card book"><button class="cover ${d.kind}" data-a="readDoc" data-v="${d.id}"><span>${KIND(d.kind)}, ${CONFIG.levels[d.level].name}</span><b>${esc(d.title)}</b></button><div style="padding:13px 15px" class="grow"><p class="sm">${d.topic ? topicOf(d.level, d.topic).name : L('Mọi Topic', 'All Topics')}</p><p class="mut sm">${esc(d.src || '')}${d.pages ? `, ${d.pages} ${L('trang', 'pages')}` : ''}${d.size ? `, ${mb(d.size)}` : ''}</p></div>
  <div class="row btw" style="padding:0 15px 14px"><button class="btn s ${ok ? 'pri' : ''}" data-a="readDoc" data-v="${d.id}">${ok ? (pg > 1 ? L(`Đọc tiếp trang ${pg}`, `Resume page ${pg}`) : L('Đọc', 'Read')) : ico('lock') + L('Mở khóa', 'Unlock')}</button>${d.owner && d.owner === ownerId() ? `<button class="btn ic dan" data-a="delDoc" data-v="${d.id}" aria-label="${L('Xóa', 'Delete')} ${esc(d.title)}">${ico('trash-2')}</button>` : ''}</div></div>`;
}
function library() {
  const l = allDocs().filter(d => d.level === ui.level && (ui.lib === 'all' || d.kind === ui.lib));
  return `<div class="row wrapx btw"><div><h1>${L('Sách và Note', 'Books and notes')}</h1><p class="mut mt1">${L('Đọc PDF ngay trên trang, ghi chú theo từng trang.', 'Read PDFs on the page and take notes by page.')}</p></div><button class="btn pri" data-a="upDoc">${ico('upload')}${L('Tải PDF lên', 'Upload PDF')}</button></div>
  <div class="row wrapx mt3" style="gap:10px 24px">${levelTabs()}<div class="row wrapx" style="gap:6px" role="group" aria-label="${L('Loại', 'Type')}">${[['all', L('Tất cả', 'All')], ['sgk', L('SGK, tài liệu', 'Textbooks')], ['note', 'Note']].map(([v, t]) => `<button class="btn s ${ui.lib === v ? 'on' : ''}" data-a="libK" data-v="${v}" aria-pressed="${ui.lib === v}">${t}</button>`).join('')}</div></div>
  <div class="books mt3">${l.map(bookCard).join('') || `<p class="mut">${L('Chưa có tài liệu nào trong mục này.', 'Nothing here yet.')}</p>`}</div>
  <p class="mut sm mt3">${L('File bạn tải lên chỉ lưu trong trình duyệt này. Hãy tải tài liệu bạn có quyền sử dụng.', 'Uploads stay in this browser. Upload only material you have the right to use.')}</p>`;
}
function topicDocs(level, id) {
  const l = allDocs().filter(d => d.level === level && (d.topic === id || !d.topic));
  return l.map(d => `<div class="row btw" style="padding:11px 0;border-top:1px solid var(--line);margin-top:10px"><span class="grow"><b style="overflow-wrap:anywhere">${esc(d.title)}</b> <span class="tag">${KIND(d.kind)}</span></span><button class="btn s" data-a="readDoc" data-v="${d.id}">${docOpen(d) ? L('Đọc', 'Read') : ico('lock') + L('Mở khóa', 'Unlock')}</button></div>`).join('');
}
const audience = () => isAdmin() ? `<div><label class="lab" for="d-a">${L('Ai được xem', 'Who can see it')}</label><select id="d-a" name="aud" class="fld">${opt([['free', L('Mọi học viên', 'All students')], ['pro', L('Học viên Pro', 'Pro students')], ['me', L('Chỉ mình tôi', 'Only me')]], 'free')}</select></div>` : '';
const audOf = v => (isAdmin() ? { shared: v !== 'me', free: v !== 'pro' } : { shared: false, free: true });
function docForm(level, topic) {
  modal(`${mhead(L('Tải PDF lên', 'Upload PDF'))}<form data-s="doc" class="stack" novalidate>
    <label class="drop">${ico('upload')}<span class="b" style="display:block" id="d-n">${L('Chọn file PDF', 'Choose PDF files')}</span><span class="mut sm">${L('Chọn được nhiều file, tối đa 200 MB mỗi file', 'Multiple files allowed, up to 200 MB each')}</span><input type="file" name="f" accept="application/pdf,.pdf" multiple data-c="docPick"></label>
    <div><label class="lab" for="d-t">${L('Tên hiển thị', 'Title')}</label><input id="d-t" name="title" class="fld" placeholder="${L('Bỏ trống để dùng tên file', 'Leave blank to use the file name')}"></div>
    <div class="grid g2"><div><label class="lab" for="d-k">${L('Loại', 'Type')}</label><select id="d-k" name="kind" class="fld">${opt([['note', 'Note'], ['sgk', L('SGK, tài liệu', 'Textbook')]], topic || ui.lib !== 'sgk' ? 'note' : 'sgk')}</select></div>
    <div><label class="lab" for="q-level">${L('Chương trình', 'Programme')}</label><select id="q-level" name="level" class="fld" data-c="docLevel">${opt(Object.entries(CONFIG.levels).map(([k, l]) => [k, l.name]), level)}</select></div>
    <div><label class="lab" for="d-p">Topic</label><select id="d-p" name="topic" class="fld">${docTopics(level, topic)}</select></div>${audience()}</div>
    <p class="err" role="alert"></p><button class="btn pri full">${L('Tải lên', 'Upload')}</button></form>`, 560);
}
const docTopics = (level, cur) => opt([['', L('Mọi Topic', 'All Topics')], ...topics(level).filter(t => t.weight[1]).map(t => [t.id, t.name])], cur || '');
const isPdf = async f => new TextDecoder('latin1').decode(await f.slice(0, 1024).arrayBuffer()).includes('%PDF-');

/* ================= ĐỌC PDF ================= */
const Reader = {
  d: null, pdf: null, n: 1, z: 1, txt: [], hits: null, job: null, seq: 0,
  async mount(id) {
    const d = allDocs().find(x => x.id === id), seq = ++this.seq; if (!d || !docOpen(d)) return;
    if (this.d?.id !== id || !this.pdf) {
      this.pdf?.destroy(); Object.assign(this, { d, pdf: null, z: 1, txt: [], hits: null, n: db.lastPage[ownerId()]?.[id] || 1 });
      try {
        let buf; if (d.url) { const r = await fetch(d.url); if (!r.ok) throw Error(L('Không tải được tài liệu.', 'Could not load the document.')); buf = await r.arrayBuffer(); }
        else { const b = await Files.get(id); if (!b) throw Error(L('File không còn trong trình duyệt này. Hãy tải lên lại.', 'The file is no longer in this browser. Please upload it again.')); buf = await b.arrayBuffer(); }
        const pdf = await openPdf(buf); if (seq !== this.seq) return pdf.destroy(); this.pdf = pdf;
      } catch (e) { const p = $('#page'); if (p) p.innerHTML = `<p class="card">${esc(e.message)}</p>`; return; }
    }
    this.show(Math.min(this.n, this.pdf.numPages));
  },
  async show(n) {
    if (!this.pdf) return; n = Math.max(1, Math.min(this.pdf.numPages, n || 1)); this.n = n;
    (db.lastPage[ownerId()] ||= {})[this.d.id] = n; save();
    const box = $('#page'); if (!box) return;
    $('#rp').value = n; $('#rt').textContent = '/ ' + this.pdf.numPages; $('[data-a=rPg][data-v="-1"]').disabled = n === 1; $('[data-a=rPg][data-v="1"]').disabled = n === this.pdf.numPages; $('#rz').textContent = Math.round(this.z * 100) + '%';
    this.notes();
    const c = document.createElement('canvas'), seq = this.sq = (this.sq || 0) + 1; c.setAttribute('role', 'img'); c.setAttribute('aria-label', L('Trang', 'Page') + ' ' + n);
    this.job?.cancel();
    try { const t = await drawPage(this.pdf, n, c, Math.min(920, box.clientWidth - 34) * this.z); if (seq !== this.sq) return t.cancel(); this.job = t; await t.promise; if (seq === this.sq) { box.replaceChildren(c); box.scrollTop = 0; } } catch (e) { if (e.name !== 'RenderingCancelledException') console.error(e); }
  },
  notes() {
    const l = (db.pageNotes[ownerId()]?.[this.d.id] || []).slice().sort((a, b) => a.p - b.p), box = $('#rnotes'); if (!box) return;
    $('#rn-l').textContent = L(`Ghi chú cho trang ${this.n}`, `Note for page ${this.n}`);
    box.innerHTML = l.map(x => `<div style="border-top:1px solid var(--line);padding:10px 0"><div class="row btw"><button class="link sm" data-a="rGo" data-v="${x.p}">${L('Trang', 'Page')} ${x.p}</button><button class="link sm" data-a="rnDel" data-v="${x.id}">${L('Xóa', 'Delete')}</button></div><p class="sm" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(x.t)}</p></div>`).join('') || `<p class="mut sm">${L('Chưa có ghi chú.', 'No notes yet.')}</p>`;
  },
  async find(k) {
    const box = $('#rhits'); k = k.trim().toLowerCase(); if (!k || !this.pdf) { box.innerHTML = ''; return; }
    box.innerHTML = `<p class="mut sm">${L('Đang tìm…', 'Searching…')}</p>`; const out = [], pdf = this.pdf;
    for (let i = 1; i <= pdf.numPages && out.length < 30; i++) { if (pdf !== this.pdf) return; const t = this.txt[i] ||= (await (await pdf.getPage(i)).getTextContent()).items.map(x => x.str + (x.hasEOL ? ' ' : '')).join('').normalize('NFC'); const at = t.toLowerCase().indexOf(k); if (at >= 0) out.push([i, t.slice(Math.max(0, at - 30), at + k.length + 40)]); }
    if ($('#rhits')) $('#rhits').innerHTML = out.map(([p, t]) => `<button class="full sm" style="padding:8px 0;border-top:1px solid var(--line)" data-a="rGo" data-v="${p}"><b>${L('Trang', 'Page')} ${p}</b> ${esc(t)}</button>`).join('') || `<p class="mut sm">${L('Không tìm thấy. PDF scan sẽ không tìm được chữ.', 'Nothing found. Scanned PDFs cannot be searched.')}</p>`;
  }
};
function read(id) {
  const d = allDocs().find(x => x.id === id); if (!d) return `<h1>${L('Không tìm thấy tài liệu', 'Document not found')}</h1><button class="btn mt2" data-a="go" data-v="library">${L('Về tủ sách', 'Back to library')}</button>`;
  if (!docOpen(d)) return `<h1>${esc(d.title)}</h1><div class="mt2">${lockBox(d.level, L('Tài liệu này thuộc gói Pro.', 'This document is part of Pro.'))}</div>`;
  return `<button class="link" data-a="go" data-v="library">← ${L('Sách và Note', 'Books and notes')}</button><div class="row wrapx btw mt1"><h2 style="overflow-wrap:anywhere">${esc(d.title)}</h2><div class="row" style="gap:6px"><button class="btn s" data-a="rPg" data-v="-1" aria-label="${L('Trang trước', 'Previous page')}">‹</button><input id="rp" class="fld num" style="width:62px;min-height:38px;padding:5px 8px" inputmode="numeric" data-c="rJump" aria-label="${L('Đến trang', 'Go to page')}"><span id="rt" class="num"></span><button class="btn s" data-a="rPg" data-v="1" aria-label="${L('Trang sau', 'Next page')}">›</button><button class="btn s" data-a="rZ" data-v="-0.2" aria-label="${L('Thu nhỏ', 'Zoom out')}">−</button><span id="rz" class="num sm"></span><button class="btn s" data-a="rZ" data-v="0.2" aria-label="${L('Phóng to', 'Zoom in')}">+</button></div></div>
  <div class="read mt2"><div class="page" id="page" tabindex="0"><p style="color:#fff">${L('Đang mở tài liệu…', 'Opening…')}</p></div><div><div class="card"><form data-s="rFind" class="row" style="gap:6px"><input class="fld" name="k" type="search" placeholder="${L('Tìm trong tài liệu', 'Search document')}" aria-label="${L('Tìm trong tài liệu', 'Search document')}"><button class="btn ic" aria-label="${L('Tìm', 'Search')}">${ico('search')}</button></form><div id="rhits" class="mt1" style="max-height:220px;overflow:auto"></div></div>
  <div class="card mt2"><form data-s="rNote"><label class="lab" for="rn" id="rn-l">${L('Ghi chú', 'Note')}</label><textarea id="rn" name="t" class="fld"></textarea><button class="btn pri s mt1">${L('Lưu ghi chú', 'Save note')}</button></form><div id="rnotes" class="mt2" style="max-height:300px;overflow:auto"></div></div></div></div>`;
}

/* ================= FLASHCARD ================= */
const deck = (lv, t) => [...topicOf(lv, t).formulas.map(([n, f], i) => ({ id: `f-${lv}-${t}-${i}`, q: n, tex: f })), ...db.cards.filter(c => c.level === lv && c.topic === t && c.owner === ownerId())];
function cards(lv, t) {
  if (CONFIG.levels[lv] && t) return cardRun(lv, t);
  const known = new Set(db.known[ownerId()] || []), l = topics(ui.level).filter(x => x.weight[1]);
  return `<div class="row wrapx btw"><div><h1>Flashcard</h1><p class="mut mt1">${L('Mỗi Topic là một bộ thẻ công thức. Bạn tự thêm thẻ được.', 'Each Topic is a formula deck. Add your own cards too.')}</p></div><button class="btn pri" data-a="addCard">${ico('plus')}${L('Thêm thẻ', 'Add card')}</button></div><div class="mt3">${levelTabs()}</div>
  <div class="card list mt2">${l.map(x => { const d = deck(ui.level, x.id), n = d.filter(c => known.has(c.id)).length, ok = x.free || isPro(ui.level) || d.some(c => c.owner); return `<div class="row wrapx" style="padding:15px 20px"><span class="grow" style="min-width:190px"><b>${x.name}</b></span><span class="mut sm num">${d.length} ${L('thẻ', 'cards')}${n ? `, ${L('đã nhớ', 'known')} ${n}` : ''}</span><button class="btn s" data-a="deck" data-v="${ui.level}/${x.id}" ${d.length ? '' : 'disabled'}>${!d.length ? L('Chưa có thẻ', 'No cards') : ok ? L('Học', 'Study') : ico('lock') + L('Mở khóa', 'Unlock')}</button></div>`; }).join('')}</div>`;
}
function cardRun(lv, t) {
  const tp = topicOf(lv, t), pro = tp.free || isPro(lv), d = deck(lv, t).filter(c => pro || c.owner); if (!d.length) return lockBox(lv, L('Bộ thẻ này thuộc gói Pro.', 'This deck is part of Pro.'));
  const i = ui.card % d.length, c = d[i], known = (db.known[ownerId()] || []).includes(c.id);
  return `<div style="max-width:680px;margin:0 auto"><button class="link" data-a="go" data-v="cards">← Flashcard</button><div class="row btw mt1"><h2>${tp.name}</h2><span class="num">${i + 1}/${d.length}</span></div><button class="card flip mt2" data-a="flip" aria-live="polite">${ui.back ? `<div style="max-width:100%;overflow:auto">${c.tex ? math(c.tex, true) : tex(c.a)}</div>` : `<b>${tex(c.q)}</b><span class="mut sm">${L('Bấm để lật thẻ', 'Click to flip')}</span>`}</button>
  <div class="row wrapx btw mt2"><button class="btn" data-a="cardMv" data-v="-1">← ${L('Trước', 'Previous')}</button><button class="btn ${known ? 'on' : ''}" data-a="cardOk" data-v="${c.id}" aria-pressed="${known}">${ico('check')}${known ? L('Đã nhớ', 'Known') : L('Đánh dấu đã nhớ', 'Mark as known')}</button>${c.owner ? `<button class="btn dan" data-a="cardDel" data-v="${c.id}">${L('Xóa thẻ', 'Delete')}</button>` : ''}<button class="btn pri" data-a="cardMv" data-v="1">${L('Tiếp', 'Next')} →</button></div></div>`;
}

/* ================= SỰ KIỆN ================= */
Object.assign(A, {
  srcPage(v) { const [f, p] = v.split('|'); showPage(f, +p); }, libK(v) { ui.lib = v; render(); },
  readDoc(v) { const d = allDocs().find(x => x.id === v); if (d) docOpen(d) ? go('read/' + v) : upgrade(CONFIG.levels[d.level].plan, L('Tài liệu này thuộc gói Pro.', 'This document is part of Pro.')); },
  upDoc(v) { const [lv, t] = v ? v.split('/') : [ui.level, '']; needLogin(() => docForm(lv, t)); },
  delDoc(v) { const d = db.docs.find(x => x.id === v && x.owner === ownerId()); if (d) ask(L('Xóa tài liệu?', 'Delete document?'), L(`"${esc(d.title)}" và các ghi chú của nó sẽ bị xóa khỏi trình duyệt này.`, `"${esc(d.title)}" and its notes will be removed from this browser.`), L('Xóa', 'Delete'), async () => { db.docs = db.docs.filter(x => x !== d); for (const u in db.pageNotes) delete db.pageNotes[u][v]; save(); await Files.del(v).catch(() => {}); render(); toast(L('Đã xóa.', 'Deleted.')); }, true); },
  rPg: v => Reader.show(Reader.n + +v), rGo: v => Reader.show(+v), rZ(v) { Reader.z = Math.max(.4, Math.min(3, Reader.z + +v)); Reader.show(Reader.n); },
  rnDel(v) { const m = db.pageNotes[ownerId()]; m[Reader.d.id] = m[Reader.d.id].filter(x => x.id !== v); save(); Reader.notes(); },
  deck(v) { const [lv, t] = v.split('/'); if (!topicOf(lv, t).free && !isPro(lv) && !deck(lv, t).some(c => c.owner)) return upgrade(CONFIG.levels[lv].plan, L('Bộ thẻ này thuộc gói Pro.', 'This deck is part of Pro.')); ui.card = 0; ui.back = false; go('cards/' + v); },
  flip() { ui.back = !ui.back; render(); }, cardMv(v) { const [, lv, t] = parts(), n = deck(lv, t).filter(c => topicOf(lv, t).free || isPro(lv) || c.owner).length; ui.card = (ui.card + +v + n) % n; ui.back = false; render(); },
  cardOk(v) { const l = db.known[ownerId()] ||= [], i = l.indexOf(v); i < 0 ? l.push(v) : l.splice(i, 1); save(); render(); },
  cardDel(v) { db.cards = db.cards.filter(c => c.id !== v || c.owner !== ownerId()); save(); const [, lv, t] = parts(); deck(lv, t).length ? render() : go('cards'); },
  addCard() { needLogin(() => modal(`${mhead(L('Thêm thẻ', 'Add card'))}<form data-s="card" class="stack" novalidate><div><label class="lab" for="c-t">Topic</label><select id="c-t" name="topic" class="fld">${opt(topics(ui.level).filter(t => t.weight[1]).map(t => [t.id, t.name]))}</select></div><div><label class="lab" for="c-q">${L('Mặt trước', 'Front')}</label><textarea id="c-q" name="q" class="fld"></textarea></div><div><label class="lab" for="c-a">${L('Mặt sau, công thức đặt trong $...$', 'Back, formulas in $...$')}</label><textarea id="c-a" name="a" class="fld"></textarea></div><p class="err" role="alert"></p><button class="btn pri full">${L('Lưu thẻ', 'Save card')}</button></form>`, 480)); }
});
Object.assign(S, {
  async doc(d, f) {
    const fs = [...f.elements.f.files]; if (!fs.length) return err(f, L('Hãy chọn ít nhất một file PDF.', 'Choose at least one PDF.'));
    const b = $('button.pri', f); b.disabled = true; let ok = 0; const bad = [];
    for (const x of fs) {
      b.textContent = L(`Đang lưu ${ok + bad.length + 1}/${fs.length}…`, `Saving ${ok + bad.length + 1}/${fs.length}…`);
      try {
        if (x.size > 200 * 1048576) throw Error(L('lớn hơn 200 MB', 'larger than 200 MB')); if (!await isPdf(x)) throw Error(L('không phải file PDF', 'not a PDF file'));
        const pdf = await openPdf(await x.arrayBuffer()), pages = pdf.numPages; pdf.destroy(); const id = uid('d'); await Files.put(id, x);
        db.docs.push({ id, title: (fs.length === 1 && d.title.trim()) || x.name.replace(/\.pdf$/i, ''), kind: d.kind, level: d.level, topic: d.topic, size: x.size, pages, owner: me.id, src: me.name, ts: Date.now(), ...audOf(d.aud) }); ok++;
      } catch (e) { bad.push(`${x.name}: ${e.name === 'QuotaExceededError' ? L('hết chỗ lưu trong trình duyệt', 'browser storage is full') : e.message}`); }
    }
    save(); ui.level = d.level; if (ok) navigator.storage?.persist?.().catch(() => {});
    if (bad.length) { b.disabled = false; b.textContent = L('Tải lên', 'Upload'); f.elements.f.value = ''; $('#d-n').textContent = L('Chọn file PDF', 'Choose PDF files'); render(); return err(f, (ok ? L(`Đã lưu ${ok} file. `, `${ok} saved. `) : '') + L('Chưa lưu được:', 'Not saved:') + '\n' + bad.join('\n')); }
    closeModal(); if (parts()[0] !== 'learn') { if (ui.lib !== 'all') ui.lib = d.kind; go('library'); } render(); toast(L(`Đã tải lên ${ok} tài liệu.`, `${ok} uploaded.`));
  },
  rFind(d) { Reader.find(d.k); },
  rNote(d, f) { const t = d.t.trim(); if (!t || !Reader.d) return; ((db.pageNotes[ownerId()] ||= {})[Reader.d.id] ||= []).push({ id: uid('n'), p: Reader.n, t }); save(); f.reset(); Reader.notes(); },
  card(d, f) { if (!d.q.trim() || !d.a.trim()) return err(f, L('Hãy điền cả hai mặt thẻ.', 'Fill in both sides.')); db.cards.push({ id: uid('c'), owner: ownerId(), level: ui.level, topic: d.topic, q: d.q.trim(), a: d.a.trim() }); save(); closeModal(); render(); toast(L('Đã thêm thẻ.', 'Card added.')); }
});
Object.assign(C, {
  lvl(e) { A.level(e.value); }, docPick(e) { $('#d-n').textContent = [...e.files].map(f => f.name).join(', ') || L('Chọn file PDF', 'Choose PDF files'); }, docLevel(e) { e.form.elements.topic.innerHTML = docTopics(e.value); }, rJump(e) { Reader.show(parseInt(e.value, 10) || Reader.n); }
});
for (const t of ['dragover', 'dragleave', 'drop']) addEventListener(t, e => { // kéo thả file vào ô tải lên
  const z = e.target.closest?.('.drop'); if (!z) return; e.preventDefault(); z.classList.toggle('over', t === 'dragover');
  if (t === 'drop' && e.dataTransfer.files.length) { const i = $('input', z); i.files = e.dataTransfer.files; i.dispatchEvent(new Event('change', { bubbles: true })); }
});
boot();
