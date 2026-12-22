'use strict';
/* Phân loại 10 môn, giải thích đúng sai, chẩn đoán điểm yếu, kế hoạch khắc phục, trang chủ và Practice Pack */

/* ================= 1. MÔN HỌC VÀ PHÂN LOẠI ================= */
// Trọng số chính thức 2027 và 2026, nguồn: trang Level I exam của CFA Institute
const W27 = { ethics: ['Ethical and Professional Standards', 10, 15, 'Ethics'], quant: ['Quantitative Methods', 11, 14, 'Quant'], econ: ['Economics', 6, 9, 'Economics'], fsa: ['Financial Statement Analysis', 11, 14, 'FSA'], corp: ['Corporate Finance', 6, 9, 'Corporate'], equity: ['Equities', 11, 14, 'Equities'], fixed: ['Fixed Income', 11, 14, 'Fixed Income'], deriv: ['Derivatives and Risk Management', 6, 9, 'Derivatives'], alts: ['Alternative Investments', 6, 9, 'Alternatives'], pm: ['Portfolio Construction', 8, 12, 'Portfolio'] };
const SES1 = ['ethics', 'quant', 'econ', 'fsa', 'corp'];
function patchTopics() { for (const t of DATA.topics.cfa1) { const w = W27[t.id]; if (w) { t.old = [t.name, ...t.weight]; t.name = w[0]; t.weight = [w[1], w[2]]; t.short = w[3]; } } }
const shortT = (lv, id) => topicOf(lv, id).short || topicOf(lv, id).name;
const KWVI = { ethics: 'đạo đức|chuẩn mực|xung đột lợi ích|thông tin nội bộ', quant: 'xác suất|giả thuyết|hồi quy|phân phối|độ lệch chuẩn|giá trị hiện tại', econ: 'lạm phát|cung cầu|tỷ giá|chính sách tiền tệ|chính sách tài khóa|độc quyền|độ co giãn', fsa: 'hàng tồn kho|khấu hao|dòng tiền hoạt động|bảng cân đối|báo cáo tài chính|lợi thế thương mại|thuế hoãn lại', corp: 'quản trị công ty|chi phí vốn|cấu trúc vốn|vốn lưu động|dự án', equity: 'cổ phiếu|cổ tức|chỉ số thị trường|thị trường hiệu quả', fixed: 'trái phiếu|lợi suất|kỳ hạn hoàn vốn|xếp hạng tín dụng', deriv: 'quyền chọn|hợp đồng tương lai|hợp đồng kỳ hạn|hoán đổi|phái sinh', alts: 'quỹ phòng hộ|bất động sản|hàng hóa|vốn tư nhân', pm: 'danh mục|đa dạng hóa|rủi ro hệ thống|khẩu vị rủi ro' };
const hasKw = (w, k) => w.includes(` ${k} `) || w.includes(` ${k}s `) || w.includes(` ${k}es `);
const strong = k => (/[ -]/.test(k) ? 2.2 : 1.2);
// Trả về môn, mảng kiến thức và mức chắc chắn. Khi có only, chỉ xét các mảng của môn đó.
function classify(level, text, only) {
  const w = words(text), tot = {}, mod = {};
  if (level === 'cfa1') {
    for (const m of MODS) { if (only && m.t !== only) continue; const s = m.kw.reduce((a, k) => a + (hasKw(w, k) ? strong(k) : 0), 0); if (s) { mod[m.id] = s; tot[m.t] = (tot[m.t] || 0) + s; } }
    for (const [t, k] of Object.entries(KWVI)) for (const x of k.split('|')) if (hasKw(w, x)) tot[t] = (tot[t] || 0) + strong(x);
  }
  for (const [t, k] of Object.entries(KW[level] || {})) { const n = k.split(' ').filter(x => hasKw(w, x)).length; if (n) tot[t] = (tot[t] || 0) + n * (level === 'cfa1' ? .5 : 1); }
  const r = Object.entries(tot).sort((a, b) => b[1] - a[1]), best = r[0];
  if (!best || best[1] < 1) return { t: 'other', m: null, sure: false };
  const m = MODS.filter(x => x.t === best[0] && mod[x.id]).sort((a, b) => mod[b.id] - mod[a.id])[0];
  return { t: best[0], m: m || null, sure: best[1] >= 2 && best[1] - (r[1]?.[1] || 0) >= 1 };
}
function guessTopic(level, text) { return classify(level, text).t; }
const modCache = new Map();
function modOf(q) { // mảng kiến thức của một câu: theo nhãn LOS trước, theo từ khóa sau
  if (!q || q.level !== 'cfa1') return null;
  const k = q.id + '|' + q.topic + '|' + q.los; if (modCache.has(k)) return modCache.get(k);
  const l = MODS.filter(m => m.t === q.topic), los = q.los || '';
  const r = (los && l.find(m => m.n === los || m.los.some(x => los.startsWith(x)))) || classify('cfa1', los + ' ' + q.stem + ' ' + q.options.map(o => o.text).join(' '), q.topic).m;
  modCache.set(k, r || null); return r || null;
}
const topicTag = q => `<span class="tag blue">${ico('tag')}${esc(topicOf(q.level, q.topic).name)}</span>`;
const canEditQ = q => isAdmin() || (q.owner && q.owner === ownerId());
function qMeta(q) {
  const m = modOf(q), sub = m ? m.n : q.los;
  return `<div class="row wrapx" style="gap:6px 8px">${topicTag(q)}${sub ? `<span class="mut sm">${esc(sub)}${m && q.los && q.los !== m.n ? `, ${esc(q.los)}` : ''}</span>` : ''}<span class="tag">${{ easy: L('Dễ', 'Easy'), medium: L('Trung bình', 'Medium'), hard: L('Khó', 'Hard') }[q.difficulty]}</span>${q.generated ? `<span class="tag" title="${L('Câu tính toán sinh từ mẫu với số liệu khác nhau', 'Calculation template with varied inputs')}">${L('Biến thể số liệu', 'Number variant')}</span>` : ''}</div>`;
}
const topicEdit = q => (canEditQ(q) ? `<label class="row wrapx sm mt2" style="gap:8px"><span class="mut">${L('Phân loại sai? Đổi môn:', 'Wrong topic? Change it:')}</span><select class="fld" style="width:auto;min-height:36px;padding:4px 8px" data-c="reTopic" data-v="${esc(q.id)}">${opt(topics(q.level).map(t => [t.id, t.name]), q.topic)}</select></label>` : '');

/* ================= 2. GIẢI THÍCH TỪNG PHƯƠNG ÁN ================= */
// Lời giải trong file nhập thường viết liền: "A is incorrect... B is correct...". Tách ra theo từng phương án.
function splitWhy(t, n) {
  const re = /(?:^|[\s(])(?:[Oo]ption |[Pp]hương án |[Đđ]áp án )?([A-F])\)?\s*(?:is (?:in)?correct|is not correct|is wrong|đúng|sai|không đúng)/g, at = []; let m;
  while ((m = re.exec(t))) at.push([m.index, m[1].toUpperCase().charCodeAt(0) - 65]);
  const out = Array(n).fill(''); if (new Set(at.map(x => x[1])).size < 2) return out;
  at.forEach(([i, k], j) => { if (k < n && !out[k]) out[k] = t.slice(i, at[j + 1]?.[0]).trim(); });
  return out;
}
const bare = s => s.replace(/^(Đúng|Sai|Correct|Incorrect)[.:]\s*/, '');
function explain(q, chosen) {
  const full = isPro(q.level) || !!q.exam, inExam = parts()[0] === 'exam', all = LO(q.explanation), own = q.options.map(o => LO(o.why)), cut = !own.some(Boolean) && all ? splitWhy(all, q.options.length) : [], w = own.map((x, i) => x || cut[i] || ''), any = w.some(Boolean), miss = chosen !== q.answer;
  const row = (i, title, cls) => (w[i] ? `<div class="wy ${cls}"><b>${title}</b><p>${tex(bare(w[i]))}</p></div>` : '');
  const m = modOf(q), rest = q.options.map((_, i) => i).filter(i => i !== q.answer && i !== chosen);
  return `<div class="ex mt2"><h3>${L('Giải thích đáp án', 'Answer explained')}</h3>
    ${row(q.answer, L(`Vì sao ${letter(q.answer)} đúng`, `Why ${letter(q.answer)} is correct`), 'ok')}
    ${miss && chosen !== null && chosen !== undefined ? row(chosen, L(`Vì sao ${letter(chosen)} sai (bạn chọn)`, `Why ${letter(chosen)} is wrong (your answer)`), 'no') : ''}
    ${full ? rest.map(i => row(i, L(`Vì sao ${letter(i)} sai`, `Why ${letter(i)} is wrong`), '')).join('') : ''}
    ${all && !cut.some(Boolean) ? `<div class="wy"><b>${L('Lời giải', 'Solution')}</b><p>${tex(all)}</p></div>` : ''}
    ${!any && !all ? `<p class="mt1 mut">${L('File đề không kèm lời giải cho câu này.', 'The paper has no solution for this question.')}</p>` : ''}
    ${q.formula && full ? `<div class="wy"><b>${L('Công thức', 'Formula')}</b>${math(q.formula, true)}</div>` : ''}
    ${q.trap && full ? `<div class="wy"><b>${L('Bẫy đề thi', 'Exam trap')}</b><p>${tex(LO(q.trap).replace(/^(Bẫy|Trap): /, ''))}</p></div>` : ''}
    ${m ? `<div class="wy core"><b>${L('Kiến thức cần nhớ', 'Key point')}: ${m.n}</b><p>${LO(m.core)}</p>${miss ? `<p class="mt1"><b>${L('Cách sửa.', 'How to fix it.')}</b> ${LO(m.fix)}</p>` : ''}</div>` : ''}
    ${inExam ? '' : `<div class="row wrapx mt2" style="gap:8px">${m && miss ? `<button class="btn s" data-a="drillM" data-v="${m.id}">${L('Luyện mảng này', 'Drill this area')}</button>` : ''}${q.exam && canEditQ(q) ? `<button class="btn s" data-a="whyEdit" data-v="${esc(q.id)}">${ico('pencil')}${any || all ? L('Sửa lời giải', 'Edit solution') : L('Thêm lời giải', 'Add solution')}</button>` : ''}</div>`}
    ${full ? '' : `<p class="sm mt2">${L('Gói Pro giải thích mọi phương án, kèm công thức và bẫy đề thi.', 'Pro explains every option, with formulas and exam traps.')} <button class="link" data-a="up" data-v="${CONFIG.levels[q.level].plan}">${L('Xem gói Pro', 'See Pro')}</button></p>`}</div>`;
}

/* ================= 3. CHẨN ĐOÁN ĐIỂM YẾU ================= */
const CAUSE = () => ({
  blank: [L('Bỏ trống', 'Left blank'), L('Không trừ điểm câu sai, nên luôn chọn một phương án trước khi chuyển câu. Dành 10 phút cuối cho câu còn trống.', 'There is no penalty for guessing, so always choose something. Keep the last 10 minutes for blanks.')],
  rush: [L('Làm quá nhanh', 'Rushed'), L('Các câu này bạn trả lời dưới 30 giây. Đọc lại chữ "most", "least", "except" và đơn vị trước khi chọn.', 'You answered these in under 30 seconds. Re-read "most", "least", "except" and the units first.')],
  slow: [L('Mất quá nhiều thời gian', 'Too slow'), L('Quá 2 phút mà vẫn sai. Đặt mốc 90 giây: chưa ra thì chọn tạm, cắm cờ và đi tiếp.', 'Over 2 minutes and still wrong. At 90 seconds, pick one, flag it and move on.')],
  calc: [L('Sai khi tính toán', 'Calculation slips'), L('Viết công thức và ghi từng biến ra giấy trước khi bấm máy. Làm lại đúng dạng với số khác cho đến khi đúng 5 câu liền.', 'Write the formula and inputs before keying. Repeat the same type with new numbers until five in a row are right.')],
  know: [L('Chưa chắc lý thuyết', 'Concept gap'), L('Đọc lại phần kiến thức cần nhớ, rồi tự giải thích vì sao từng phương án sai mà không nhìn lời giải.', 'Re-read the key point, then explain why each option is wrong without looking.')]
});
const causeOf = (i, q) => (i.c === null ? 'blank' : i.sec < 30 ? 'rush' : i.sec > 120 ? 'slow' : q?.generated || q?.formula ? 'calc' : 'know');
function diagnose(items, level) {
  const m = {};
  for (const i of items) {
    if (i.topic === 'other') continue;
    const q = byId.get(i.id), t = m[i.topic] ||= { id: i.topic, n: 0, ok: 0, sec: 0, causes: {}, mods: {} };
    t.n++; t.ok += i.ok ? 1 : 0; t.sec += i.sec || 0; const mo = modOf(q);
    if (mo) { const x = t.mods[mo.id] ||= { m: mo, n: 0, ok: 0 }; x.n++; x.ok += i.ok ? 1 : 0; }
    if (!i.ok) { const c = causeOf(i, q); t.causes[c] = (t.causes[c] || 0) + 1; }
  }
  return Object.values(m).map(t => {
    const w = topicOf(level, t.id).weight, score = pct(t.ok, t.n), gap = Math.max(0, CONFIG.mps - score), wt = (w[0] + w[1]) / 2;
    return { ...t, score, gap, wt, avg: t.sec / t.n, lift: wt * gap / 100, prio: wt * gap * Math.min(1, t.n / 5), causes: Object.entries(t.causes).sort((a, b) => b[1] - a[1]), mods: Object.values(t.mods).map(x => ({ ...x, score: pct(x.ok, x.n) })).filter(x => x.ok < x.n).sort((a, b) => a.score - b.score || b.n - a.n) };
  }).filter(t => t.gap > 0).sort((a, b) => b.prio - a.prio);
}
function weakCard(d, level, rank, open) {
  const t = topicOf(level, d.id), C_ = CAUSE(), wrong = d.n - d.ok, [c, cn] = band(d.score), n = drillSet(level, d.id, 15).length;
  const head = `<div class="row wrapx btw"><div class="grow" style="min-width:200px"><h3 style="font-size:1.12rem">${rank}. ${t.name}</h3><p class="mut sm">${L(`Đúng ${d.ok}/${d.n} câu, trung bình ${Math.round(d.avg)} giây. Môn này chiếm ${t.weight[0]}–${t.weight[1]}% đề thi.`, `${d.ok} of ${d.n} correct, ${Math.round(d.avg)}s on average. Worth ${t.weight[0]}–${t.weight[1]}% of the exam.`)}</p></div><span class="tag ${c}">${d.score}%, ${cn}</span></div>`;
  if (!open) return `<div class="wk">${head}<p class="mt1 row wrapx" style="gap:8px">${ico('lock')}<span class="mut">${L('Nguyên nhân và cách sửa chi tiết thuộc gói Pro.', 'Detailed causes and fixes are part of Pro.')}</span><button class="link" data-a="up" data-v="${CONFIG.levels[level].plan}">${L('Xem gói Pro', 'See Pro')}</button></p></div>`;
  return `<div class="wk">${head}${d.n < 5 ? `<p class="sm mt1" style="color:var(--warnink)">${L('Mới có ít câu nên kết luận này chưa chắc. Làm thêm vài câu để rõ hơn.', 'Based on few questions, so treat this as a first signal.')}</p>` : ''}
    <div class="grid g2 mt2" style="gap:18px 28px"><div><p class="b sm">${L('Vì sao mất điểm', 'Why you lost marks')}</p>${d.causes.slice(0, 3).map(([k, v]) => `<div style="padding:8px 0;border-top:1px solid var(--line);margin-top:6px"><b>${C_[k][0]}</b> <span class="mut num">${v}/${wrong} ${L('câu sai', 'wrong')}</span><p class="mut sm">${C_[k][1]}</p></div>`).join('')}</div>
    <div><p class="b sm">${L('Mảng cần sửa và cách làm', 'Areas to fix and how')}</p>${d.mods.slice(0, 3).map(x => `<div style="padding:8px 0;border-top:1px solid var(--line);margin-top:6px"><div class="row btw"><b>${x.m.n}</b><span class="tag ${band(x.score)[0]}">${x.ok}/${x.n}</span></div><p class="sm mt1">${LO(x.m.core)}</p><p class="mut sm mt1">${LO(x.m.fix)}</p><button class="link sm" data-a="drillM" data-v="${x.m.id}">${L('Luyện mảng này', 'Drill this area')}</button></div>`).join('') || `<p class="mut sm mt1">${L('Chưa xác định được mảng cụ thể.', 'No specific area identified yet.')}</p>`}</div></div>
    <div class="row wrapx mt2" style="gap:8px"><button class="btn pri s" data-a="drill" data-v="${level}/${d.id}">${L(`Luyện ${n} câu ${t.short || t.name}`, `Drill ${n} ${t.short || t.name} questions`)}</button><button class="btn s" data-a="go" data-v="learn/${level}/${d.id}">${L('Đọc Key Notes và tài liệu', 'Read notes and materials')}</button>${deck(level, d.id).length ? `<button class="btn s" data-a="deck" data-v="${level}/${d.id}">Flashcard</button>` : ''}</div></div>`;
}
function weakBox(items, level, max = 3) {
  const l = diagnose(items, level); if (!items.length) return '';
  if (!l.length) return `<div class="card"><h2>${L('Điểm yếu và cách khắc phục', 'Weak areas and how to fix them')}</h2><p class="mt1">${L(`Mọi môn đã làm đều từ ${CONFIG.mps}% trở lên. Hãy thử Full Mock để kiểm tra sức bền.`, `Every Topic attempted is at ${CONFIG.mps}% or above. Try a Full Mock to test your stamina.`)}</p></div>`;
  const pro = isPro(level);
  return `<div class="card"><div class="row wrapx btw"><h2>${L('Điểm yếu và cách khắc phục', 'Weak areas and how to fix them')}</h2>${me ? `<button class="btn s" data-a="planNew">${ico('calendar-check')}${L('Lập kế hoạch 7 ngày', 'Make a 7-day plan')}</button>` : ''}</div><p class="mut sm mt1">${L('Xếp theo mức ảnh hưởng: môn vừa yếu vừa có trọng số cao đứng trước.', 'Ranked by impact: weak, heavily weighted Topics come first.')}</p>${l.slice(0, max).map((d, i) => weakCard(d, level, i + 1, pro || i === 0)).join('')}</div>`;
}

/* ================= 4. KẾ HOẠCH 7 NGÀY ================= */
const pkey = lv => ownerId() + '|' + lv, dayMs = 864e5, day0 = t => new Date(t).setHours(0, 0, 0, 0);
function makePlan(lv) {
  const items = myAttempts(lv).flatMap(a => a.items), w = diagnose(items, lv).slice(0, 3); if (!w.length) return null;
  const at = i => w[i % w.length], mo = (d, i = 0) => d.mods[i]?.m.id || d.mods[0]?.m.id || '';
  const T = (d, k, t, m, min) => ({ d, k, t, m, min, done: false });
  return { start: day0(Date.now()), made: Date.now(), base: Object.fromEntries(w.map(d => [d.id, d.score])), tasks: [
    T(0, 'read', at(0).id, mo(at(0)), 30), T(1, 'drill', at(0).id, mo(at(0)), 25), T(2, 'read', at(1).id, mo(at(1), w.length < 2 ? 1 : 0), 30), T(3, 'drill', at(1).id, mo(at(1), w.length < 2 ? 1 : 0), 25), T(4, 'drill', at(2).id, mo(at(2)), 30), T(5, 'wrong', '', '', 30), T(6, 'mock', '', '', 30)] };
}
function taskState(p, t, lv) { // luyện đủ 8 câu và đạt mốc thì tự đánh dấu xong
  if (t.done) return true;
  const l = myAttempts(lv).filter(a => a.finishedAt > p.made);
  if (t.k === 'mock') return l.some(a => a.mode === 'mock');
  if (t.k === 'drill') return l.some(a => { const s = a.items.filter(i => i.topic === t.t); return s.length >= 8 && pct(s.filter(i => i.ok).length, s.length) >= CONFIG.mps; });
  return false;
}
function planView(lv) {
  const p = db.plans[pkey(lv)], goal = db.goal[ownerId()] || '', left = goal ? Math.ceil((new Date(goal + 'T00:00') - day0(Date.now())) / dayMs) : null;
  const goalBox = `<div class="card row wrapx btw"><div><h2>${L('Ngày thi của bạn', 'Your exam date')}</h2><p class="mut sm">${left === null ? L('Đặt ngày thi để thấy còn bao nhiêu ngày.', 'Set the date to see how many days are left.') : left >= 0 ? L(`Còn ${left} ngày.`, `${left} days left.`) : L('Ngày này đã qua.', 'This date has passed.')}</p></div><input type="date" class="fld" style="width:auto" value="${goal}" data-c="goal" aria-label="${L('Ngày thi', 'Exam date')}"></div>`;
  if (!p) return `${goalBox}<div class="card mt2"><h2>${L('Chưa có kế hoạch', 'No plan yet')}</h2><p class="mut mt1">${L('Kế hoạch 7 ngày được lập từ các môn bạn đang yếu nhất.', 'The 7-day plan is built from your weakest Topics.')}</p><button class="btn pri mt2" data-a="planNew">${L('Lập kế hoạch', 'Make a plan')}</button></div>`;
  const now = Object.fromEntries(byTopic(myAttempts(lv).filter(a => a.finishedAt > p.made).flatMap(a => a.items)).map(s => [s.id, s])), n = p.tasks.filter(t => taskState(p, t, lv)).length;
  const text = t => { const nm = t.t && topicOf(lv, t.t).name, m = MODS.find(x => x.id === t.m); return { read: [L(`Đọc lại ${nm}`, `Review ${nm}`), m ? `${m.n}: ${LO(m.fix)}` : L('Đọc Key Notes và công thức.', 'Read the Key Notes and formulas.')], drill: [L(`Luyện 15 câu ${nm}`, `Drill 15 ${nm} questions`), L(`Mục tiêu từ ${CONFIG.mps}% trở lên. Chưa đạt thì đọc lại giải thích và làm thêm một lượt.`, `Aim for ${CONFIG.mps}% or more. If you miss it, read the explanations and repeat.`)], wrong: [L('Làm lại câu sai', 'Redo wrong answers'), L('Mở Sổ lỗi sai, làm lại mọi câu mà không xem lời giải trước.', 'Open the mistake log and redo each question before reading the solution.')], mock: [L('Kiểm tra lại bằng Mini-Mock', 'Retest with a Mini-Mock'), L('So điểm từng môn với lúc bắt đầu kế hoạch.', 'Compare each Topic with your starting score.')] }[t.k]; };
  return `${goalBox}<div class="card mt2"><div class="row wrapx btw"><h2>${L('Kế hoạch 7 ngày', '7-day plan')}</h2><span class="row"><span class="mut num">${n}/${p.tasks.length} ${L('việc xong', 'done')}</span><button class="btn s" data-a="planNew">${L('Lập lại', 'Rebuild')}</button></span></div><div class="pbar mt2"><b style="width:${pct(n, p.tasks.length)}%"></b></div>
  ${p.tasks.map((t, i) => { const ok = taskState(p, t, lv), [a, b] = text(t), d = p.start + t.d * dayMs, today = day0(Date.now()) === day0(d); return `<div class="task ${ok ? 'done' : ''}"><input type="checkbox" ${ok ? 'checked' : ''} data-c="task" data-v="${i}" aria-label="${L('Đã xong', 'Done')}: ${esc(a)}"><div class="grow"><p class="sm ${today ? 'b' : 'mut'}">${today ? L('Hôm nay', 'Today') : new Date(d).toLocaleDateString(L('vi-VN', 'en-GB'), { weekday: 'long', day: '2-digit', month: '2-digit' })}, ${t.min} ${L('phút', 'min')}</p><b>${a}</b><p class="mut sm">${b}</p></div><button class="btn s" data-a="taskGo" data-v="${i}">${L('Mở', 'Open')}</button></div>`; }).join('')}</div>
  <div class="card mt2"><h2>${L('Tiến bộ so với lúc bắt đầu', 'Progress since you started')}</h2>${Object.entries(p.base).map(([t, s]) => { const x = now[t]; return `<div class="row wrapx btw" style="padding:11px 0;border-top:1px solid var(--line);margin-top:8px"><b>${topicOf(lv, t).name}</b><span class="num">${s}% → ${x ? `<b>${x.score}%</b> <span class="tag ${x.score > s ? 'ok' : x.score < s ? 'bad' : ''}">${x.score > s ? '+' : ''}${x.score - s} ${L('điểm', 'pts')}</span> <span class="mut sm">(${x.ok}/${x.n})</span>` : `<span class="mut">${L('chưa làm lại', 'not retested')}</span>`}</span></div>`; }).join('')}</div>`;
}

/* ================= 5. SỔ LỖI SAI ================= */
function mistakes(lv) { // câu mà lần làm gần nhất vẫn sai
  const last = new Map(); for (const a of myAttempts(lv).slice().reverse()) for (const i of a.items) last.set(i.id, i);
  return [...last.values()].filter(i => !i.ok && byId.has(i.id));
}
function mistakeView(lv) {
  const all = mistakes(lv), l = all.filter(i => ui.mt === 'all' || i.topic === ui.mt), by = {}, C_ = CAUSE(), notes = db.mnotes[ownerId()] || {};
  for (const i of all) by[i.topic] = (by[i.topic] || 0) + 1;
  if (!all.length) return `<div class="card"><h2>${L('Chưa có câu sai nào', 'No mistakes to show')}</h2><p class="mut mt1">${L('Câu nào làm sai hoặc bỏ trống sẽ được gom vào đây.', 'Wrong and blank answers are collected here.')}</p></div>`;
  return `<div class="row wrapx btw"><div class="row wrapx" style="gap:6px">${[['all', L('Tất cả', 'All'), all.length], ...topics(lv).filter(t => by[t.id]).map(t => [t.id, t.short || t.name, by[t.id]])].map(([v, t, n]) => `<button class="btn s ${ui.mt === v ? 'on' : ''}" data-a="mt" data-v="${v}" aria-pressed="${ui.mt === v}">${t} (${n})</button>`).join('')}</div><button class="btn pri s" data-a="redo">${L(`Làm lại ${Math.min(20, l.filter(i => canUse(byId.get(i.id))).length)} câu`, `Redo ${Math.min(20, l.length)}`)}</button></div>
  <div class="mt2">${l.slice(0, ui.mn).map(i => { const q = byId.get(i.id); return `<details class="card mk"><summary><span class="grow">${qMeta(q)}<span class="q">${tex(q.stem)}</span></span><span class="tag warn">${C_[causeOf(i, q)][0]}</span></summary><div class="mt2">${vig(q)}${optsHTML(q, i.c, true)}${explain(q, i.c)}<label class="lab mt2" for="mn-${esc(q.id)}">${L('Ghi chú của tôi', 'My note')}</label><textarea class="fld" id="mn-${esc(q.id)}" data-i="mnote" data-v="${esc(q.id)}" placeholder="${L('Mình sai vì…', 'I got this wrong because…')}">${esc(notes[q.id] || '')}</textarea></div></details>`; }).join('')}</div>${l.length > ui.mn ? `<button class="btn mt2" data-a="mMore">${L(`Xem thêm (${l.length - ui.mn})`, `Show more (${l.length - ui.mn})`)}</button>` : ''}`;
}

/* ================= 6. BIỂU ĐỒ ================= */
function lineChart(pts, o) { // pts: [nhãn, giá trị, chú thích]; rê chuột hoặc Tab để xem từng điểm
  const W = Math.max(280, Math.min(1040, innerWidth - 90) * (o.half || 1)), H = o.h || 250, l = 40, r = 16, t = 24, b = 34, lo = o.min, hi = o.max, x = i => (pts.length < 2 ? (W + l - r) / 2 : l + i * (W - l - r) / (pts.length - 1)), y = v => t + (hi - v) / (hi - lo) * (H - t - b), step = Math.ceil(pts.length / Math.max(2, Math.floor((W - l) / 74))), cw = pts.length < 2 ? W : (W - l - r) / (pts.length - 1);
  const grid = []; for (let v = lo; v <= hi; v += o.step) grid.push(v);
  return `<svg class="lc" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label)}">${grid.map(v => `<line x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}" class="g"/><text x="${l - 8}" y="${y(v) + 4}" text-anchor="end">${v}%</text>`).join('')}
  ${o.ref ? `<line x1="${l}" x2="${W - r}" y1="${y(o.ref[0])}" y2="${y(o.ref[0])}" class="rf"/><text x="${l + 6}" y="${y(o.ref[0]) - 7}" class="rl">${o.ref[1]}</text>` : ''}
  <polyline points="${pts.map((p, i) => x(i) + ',' + y(p[1])).join(' ')}"/>
  ${pts.map((p, i) => { const tx = Math.max(l + 60, Math.min(W - r - 60, x(i))); return `<g class="pt" tabindex="0" aria-label="${esc(p[0])}: ${p[1]}%"><rect x="${x(i) - cw / 2}" y="${t - 20}" width="${cw}" height="${H - b - t + 20}" fill="transparent"/><line x1="${x(i)}" x2="${x(i)}" y1="${t}" y2="${H - b}" class="ch"/><circle cx="${x(i)}" cy="${y(p[1])}" r="4.5"/><text x="${tx}" y="13" text-anchor="middle" class="tp">${esc(p[2] || p[0] + ': ' + p[1] + '%')}</text></g>${(pts.length - 1 - i) % step ? '' : `<text x="${x(i)}" y="${H - 10}" text-anchor="${i === pts.length - 1 && pts.length > 1 ? 'end' : i === 0 && pts.length > 1 ? 'start' : 'middle'}">${esc(p[0])}</text>`}`; }).join('')}
  ${pts.length ? `<text x="${Math.min(W - r, x(pts.length - 1))}" y="${y(pts.at(-1)[1]) - 11}" text-anchor="end" class="ed">${pts.at(-1)[1]}%</text>` : ''}</svg>`;
}
function topicChart(stats, level) {
  const o = topics(level).map(t => stats.find(s => s.id === t.id)).filter(Boolean);
  return `<div role="list">${o.map(s => { const [c, n] = band(s.score); return `<div class="tb" role="listitem"><span>${topicOf(level, s.id).name} <span class="mut sm num">${s.ok}/${s.n}</span></span><span class="trk" title="${s.ok}/${s.n}"><b class="c-${c}" style="width:${s.score}%"></b><i style="left:${CONFIG.mps}%"></i></span><b class="num r">${s.score}%</b><span class="tag ${c}">${n}</span></div>`; }).join('')}</div><p class="mut sm mt1">${L(`Vạch đứng là mốc MPS ước tính ${CONFIG.mps}%. Đây không phải con số chính thức.`, `The vertical line marks an estimated ${CONFIG.mps}% MPS, not an official figure.`)}</p>`;
}

/* ================= 7. TRANG KẾT QUẢ ================= */
function readiness(stats, lv) { // điểm trung bình theo trọng số của các môn đã làm
  let s = 0, w = 0, all = 0; for (const t of topics(lv)) { const k = (t.weight[0] + t.weight[1]) / 2, x = stats.find(v => v.id === t.id); all += k; if (x) { s += x.score * k; w += k; } }
  return w ? { score: Math.round(s / w), cover: Math.round(w / all * 100) } : null;
}
function dashboard(sub = '') {
  if (!me) return `<h1>${L('Kết quả', 'Results')}</h1><div class="card mt3" style="max-width:640px"><p>${L('Đăng nhập để lưu điểm, xem điểm yếu từng môn và nhận kế hoạch ôn.', 'Sign in to save scores, see weak Topics and get a study plan.')}</p><div class="row wrapx mt2"><button class="btn pri" data-a="login">${L('Đăng nhập', 'Sign in')}</button><button class="btn" data-a="demoRoom">${L('Thi thử không cần tài khoản', 'Try the exam room without an account')}</button></div></div>`;
  const lv = ui.level, list = myAttempts(lv), items = list.flatMap(a => a.items), stats = byTopic(items), ok = items.filter(i => i.ok).length, sec = items.reduce((s, i) => s + i.sec, 0), tabs = [['', L('Tổng quan', 'Overview')], ['weak', L('Điểm yếu', 'Weak areas')], ['plan', L('Kế hoạch', 'Plan')], ['mistakes', L('Sổ lỗi sai', 'Mistake log')], ['history', L('Lịch sử', 'History')]];
  const head = `<div class="row wrapx btw"><div><h1>${L('Kết quả học tập', 'Your results')}</h1><p class="mut mt1">${esc(me.name)}, ${planName(me)}${planActive(me) ? L(` đến ${day(me.planUntil)}`, ` until ${day(me.planUntil)}`) : ''}</p></div>${levelTabs()}</div>`;
  if (!list.length) return `${head}<div class="card mt3" style="text-align:center;padding:48px 20px"><h2>${L('Chưa có bài làm nào', 'No attempts yet')}</h2><p class="mut mt1">${L('Làm một Mini-Mock 20 câu để hệ thống tìm ra môn bạn đang yếu.', 'Take a 20-question Mini-Mock to find your weak Topics.')}</p><div class="row wrapx mt2" style="justify-content:center"><button class="btn pri" data-a="go" data-v="mocks">${L('Thi thử', 'Mock exams')}</button><button class="btn" data-a="go" data-v="practice">Practice Pack</button></div></div>`;
  const nav = `<div class="tabs mt3" role="group">${tabs.map(([k, n]) => `<button class="${sub === k ? 'on' : ''}" data-a="go" data-v="dashboard${k ? '/' + k : ''}" ${sub === k ? 'aria-current="page"' : ''}>${n}</button>`).join('')}</div>`;
  if (sub === 'weak') return `${head}${nav}<div class="mt2">${weakBox(items, lv, 10)}</div>`;
  if (sub === 'plan') return `${head}${nav}<div class="mt2">${planView(lv)}</div>`;
  if (sub === 'mistakes') return `${head}${nav}<div class="mt2">${mistakeView(lv)}</div>`;
  if (sub === 'history') return `${head}${nav}${historyTable(list)}`;
  const rd = readiness(stats, lv), mk = list.filter(a => a.mode === 'mock'), tr = list.slice(0, 15).reverse();
  return `${head}${nav}<dl class="grid g4 kpi mt2">${[[L('Mức sẵn sàng', 'Readiness'), rd ? rd.score + '%' : '–', rd ? L(`theo trọng số, đã làm môn chiếm ${rd.cover}% đề`, `weighted, covering ${rd.cover}% of the exam`) : ''], [L('Tỷ lệ đúng', 'Accuracy'), pct(ok, items.length) + '%', `${ok}/${items.length} ${L('câu', 'questions')}`], [L('Mock gần nhất', 'Latest mock'), mk[0] ? mk[0].score + '%' : '–', mk[0] ? day(mk[0].finishedAt) : L('chưa thi', 'none yet')], [L('Thời gian mỗi câu', 'Time per question'), Math.round(sec / items.length) + 's', L(`mục tiêu ${CONFIG.targetSec} giây`, `target ${CONFIG.targetSec}s`)]].map(([a, b, c]) => `<div class="card"><dt>${a}</dt><dd class="num">${b}</dd><p class="mut sm">${c}</p></div>`).join('')}</dl>
  <div class="mt2">${weakBox(items, lv, 1)}</div>
  ${tr.length > 1 ? `<div class="card mt2"><h2>${L('Xu hướng điểm', 'Score trend')}</h2><p class="mut sm">${L('15 bài gần nhất. Rê chuột vào từng điểm để xem bài nào.', 'Last 15 attempts. Hover a point for details.')}</p>${lineChart(tr.map(a => [new Date(a.finishedAt).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' }), a.score, `${a.title.slice(0, 26)}: ${a.score}%`]), { min: 0, max: 100, step: 25, label: L('Điểm các bài gần nhất', 'Recent scores'), ref: [CONFIG.mps, L(`Mốc ${CONFIG.mps}%`, `${CONFIG.mps}% mark`)] })}</div>` : ''}
  <div class="card mt2"><h2 style="margin-bottom:14px">${L('Độ chính xác theo môn', 'Accuracy by Topic')}</h2>${topicChart(stats, lv)}</div>
  <div class="card mt2"><h2 style="margin-bottom:14px">${L('Tốc độ làm bài', 'Time management')}</h2>${timeChart(stats, lv)}</div>`;
}

/* ================= 8. PRACTICE PACK ================= */
const packQs = m => bank.filter(q => q.level === 'cfa1' && modOf(q)?.id === m.id);
function packList(lv) {
  if (lv === 'cfa1') return MODS.map(m => ({ id: m.id, t: m.t, n: m.n, qs: packQs(m) }));
  return topics(lv).filter(t => t.weight[1]).map(t => ({ id: 't-' + t.id, t: t.id, n: t.name, qs: bank.filter(q => q.level === lv && q.topic === t.id) }));
}
function lastRes(lv) { const r = {}; for (const a of myAttempts(lv).slice().reverse()) for (const i of a.items) if (i.c !== null) r[i.id] = i.ok; return r; }
function packRows() {
  const lv = ui.level, k = ui.pq.trim().toLowerCase(), last = lastRes(lv), ti = topics(lv).map(t => t.id), all = packList(lv), l = all.filter(p => (ui.pt === 'all' || p.t === ui.pt) && (!k || (p.n + ' ' + topicOf(lv, p.t).name).toLowerCase().includes(k)));
  return `<div class="row btw" style="padding:14px 18px"><h2>${ui.pt === 'all' ? L('Tất cả môn', 'All Topics') : topicOf(lv, ui.pt).name}</h2><span class="mut num">${l.length} ${L('gói', 'packs')}</span></div>${l.map(p => { const open = p.qs.filter(canUse).length, did = p.qs.filter(q => q.id in last), s = pct(did.filter(q => last[q.id]).length, did.length), no = `${ti.indexOf(p.t) + 1}.${String(all.filter(x => x.t === p.t).indexOf(p) + 1).padStart(2, '0')}`; return `<div class="pack"><div><span class="mut sm">${no} ${esc(shortT(lv, p.t))}</span><br><b>${esc(p.n)}</b></div><span class="num"><b>${p.qs.length}</b> ${L('câu', 'Q')}</span><span class="num mut">${Math.ceil(Math.min(20, open || p.qs.length) * 1.5)} ${L('phút', 'min')}</span><span>${did.length ? `<span class="tag ${band(s)[0]}">${s}%</span>` : `<span class="mut sm">${L('Chưa làm', 'New')}</span>`}</span><button class="btn s ${open ? 'pri' : ''}" data-a="pack" data-v="${p.id}">${open ? L('Luyện', 'Practise') : ico('lock') + L('Mở khóa', 'Unlock')}</button></div>`; }).join('') || `<p class="mut" style="padding:20px">${L('Không có gói nào khớp.', 'No matching packs.')}</p>`}`;
}
function practice(sub) {
  if (P && P.owner !== ownerId()) P = null;
  if (sub === 'run' && P) return runPractice();
  const lv = ui.level, all = packList(lv), res = P ? `<div class="note mt2 row wrapx btw"><span>${L('Phiên luyện đang dở', 'Unfinished session')}: <b>${esc(P.title)}</b>, ${L('câu', 'question')} ${P.idx + 1}/${P.items.length}</span><button class="btn s" data-a="go" data-v="practice/run">${L('Làm tiếp', 'Resume')}</button></div>` : '';
  const tabs = `<div class="tabs mt3">${[['', L('Theo mảng kiến thức', 'By learning area')], ['custom', L('Tự chọn câu', 'Build your own')]].map(([k, n]) => `<button class="${(sub || '') === k ? 'on' : ''}" data-a="go" data-v="practice${k ? '/' + k : ''}">${n}</button>`).join('')}</div>`;
  const head = `<div class="row wrapx btw"><div><h1>Practice Pack</h1><p class="mut mt1">${L('Mỗi gói là một mảng kiến thức. Xem đúng sai và giải thích ngay sau từng câu.', 'Each pack covers one learning area, with explanations after every question.')}</p></div>${levelTabs()}</div>${res}${tabs}`;
  if (sub === 'custom') return head + customPractice();
  return `${head}<div class="packs mt2"><aside class="card"><label class="lab" for="pk-q">${L('Tìm gói', 'Find a pack')}</label><input id="pk-q" class="fld" type="search" value="${esc(ui.pq)}" data-i="pq" placeholder="${L('Ví dụ: duration', 'e.g. duration')}"><p class="lab mt2">${L('Môn', 'Topic')}</p><div class="side">${[['all', L('Tất cả môn', 'All Topics'), all.length], ...topics(lv).filter(t => t.weight[1]).map(t => [t.id, t.name, all.filter(p => p.t === t.id).length])].map(([v, n, c]) => `<button class="${ui.pt === v ? 'on' : ''}" data-a="pt" data-v="${v}" aria-pressed="${ui.pt === v}"><span>${n}</span><span class="num">${c}</span></button>`).join('')}</div></aside><div class="card list" id="pkl">${packRows()}</div></div>`;
}

/* ================= 9. TRANG CHỦ ================= */
// Tỷ lệ đỗ Level I từng kỳ, nguồn: thông cáo kết quả của CFA Institute
const WINS = [['02/24', 44], ['05/24', 46], ['08/24', 44], ['11/24', 43], ['02/25', 45], ['05/25', 45], ['08/25', 43], ['11/25', 43], ['02/26', 45], ['05/26', 39], ['08/26', 43]];
const SITS = [['08/2026', 28145, 43], ['05/2026', 31566, 39], ['02/2026', 24006, 45], ['11/2025', 26752, 43]];
function landing() {
  const T = TOUR(), t = T[ui.tour], wl = ui.level, go_ = (id, n) => `<button data-a="jump" data-v="${id}">${n}</button>`;
  const faq = [
    [L('Hệ thống tìm điểm yếu bằng cách nào?', 'How are weak areas found?'), L('Mỗi câu được gắn với một trong 10 môn và một mảng kiến thức nhỏ hơn. Sau khi nộp bài, hệ thống so tỷ lệ đúng với mốc 70%, xét thêm thời gian làm và trọng số môn để xếp thứ tự ưu tiên.', 'Every question is tagged with one of 10 Topics and a smaller learning area. After you submit, accuracy is compared with a 70% mark, then ranked using time spent and Topic weight.')],
    [L('Đề mình tải lên có được phân loại môn không?', 'Are uploaded papers classified too?'), L('Có. Hệ thống đoán môn từ từ khóa trong câu hỏi và đánh dấu câu chưa chắc. Bạn đổi lại được khi kiểm tra đề hoặc khi xem lại bài.', 'Yes. Topics are guessed from keywords and uncertain ones are marked. You can change them when checking the paper or reviewing results.')],
    [L('Nhập đề PDF có chính xác không?', 'How accurate is PDF import?'), L('PDF có chữ chọn được thì đọc tốt nếu câu hỏi đánh số và phương án có A, B, C. Bảng và công thức dễ mất định dạng nên trang gốc luôn mở kèm được. PDF scan chưa đọc được.', 'PDFs with selectable text work well when questions are numbered and options lettered. Tables may lose layout, so the original page can be opened. Scans are not supported.')],
    [L('File tải lên được lưu ở đâu?', 'Where are my files stored?'), L('Trong bản demo, file chỉ nằm trong trình duyệt bạn đang dùng. Máy khác không thấy, và xóa dữ liệu trình duyệt sẽ mất file.', 'In this demo, files stay in the browser you are using. Other devices cannot see them, and clearing browser data removes them.')],
    [L('Phòng thi có giống thi thật không?', 'Is the exam room like the real one?'), L('Bố cục và công cụ dựa trên thông tin công khai về kỳ thi trên máy: hai phiên 135 phút, highlight, gạch phương án, cắm cờ, màn hình rà soát. Đây là bản mô phỏng độc lập, không phải phần mềm của Prometric.', 'Layout and tools follow public information about the computer-based exam: two 135-minute sessions, highlight, strikeout, flags and a review screen. It is an independent simulation, not Prometric software.')],
    [L('Có phải trả tiền không?', 'Do I have to pay?'), L('Chưa. Bản demo không thu tiền, giá chỉ để minh họa.', 'Not yet. The demo takes no payment and prices are illustrative.')]
  ];
  const band_ = [L('10 MÔN CFA LEVEL I', '10 CFA LEVEL I TOPICS'), L('GIẢI THÍCH TỪNG PHƯƠNG ÁN', 'EVERY OPTION EXPLAINED'), L('NHẬP ĐỀ PDF, EXCEL', 'PDF AND EXCEL IMPORT'), L('KẾ HOẠCH 7 NGÀY', '7-DAY PLAN'), 'FLASHCARD', L('TỦ TÀI LIỆU 10 MÔN', '10-TOPIC LIBRARY'), L('SỔ LỖI SAI', 'MISTAKE LOG')];
  return `<div class="strip"><div class="wrap"><span>${L('TỶ LỆ ĐỖ 08/2026', 'PASS RATE 08/2026')} <b>43%</b></span><span>${L('ĐỀ THẬT', 'REAL EXAM')} <b>180 ${L('CÂU', 'QUESTIONS')}</b></span><span>${L('HAI PHIÊN', 'TWO SESSIONS')} <b>135 ${L('PHÚT', 'MIN')}</b></span><span>${L('NHỊP LÀM', 'PACE')} <b>90 ${L('GIÂY/CÂU', 'SEC/QUESTION')}</b></span><span>${L('MPS ƯỚC TÍNH', 'ESTIMATED MPS')} <b>~70%</b></span></div></div>
  <section class="hero"><div class="wrap"><div><h1>${L('Biết rõ <u>điểm yếu</u>, sửa đúng chỗ trước ngày thi', 'Find your <u>weak areas</u> and fix them before exam day')}</h1>
    <p>${L('Thi thử CFA Level I trong phòng thi mô phỏng. Nộp bài là biết sai ở môn nào, vì sao sai và cần làm gì trong 7 ngày tới.', 'Sit CFA Level I mocks in a simulated exam room. See which Topics cost you marks, why, and what to do over the next 7 days.')}</p>
    <div class="row wrapx mt3"><button class="btn pri" data-a="demoRoom">${L('Vào phòng thi mẫu', 'Enter the sample exam')}</button><button class="btn" data-a="go" data-v="import">${ico('upload')}${L('Tải đề của bạn lên', 'Upload your paper')}</button></div><p class="sm" style="margin-top:12px">${L('Đề mẫu 10 câu, 15 phút, không cần tài khoản.', '10 questions, 15 minutes, no account needed.')}</p></div>
    <div class="shot" aria-hidden="true"><div class="bar" style="background:#141B3E"><span>Session 1</span><b>01:38:12</b><span>Question 24 / 90</span></div>
      <div class="bd"><p style="margin:0 0 10px;font-size:13px;color:#3346C8;font-weight:700">Fixed Income · Duration and convexity</p><p style="line-height:1.6;background:#EEF0FA;padding:12px">A bond has a <span style="background:#FFEB3B">modified duration of 7.5</span> and convexity of 80. If its yield rises by 50 basis points, the percentage price change is closest to:</p>
      ${[['−3.85%', 'background:#FDE6E6;border-color:#EF4444'], ['−3.75%', ''], ['−3.65%', 'background:#DDF8EA;border-color:#10B981']].map(([x, c], i) => `<div class="op" style="align-items:center"><b>${letter(i)}</b><span style="flex:1;border:1.5px solid #4B5474;padding:9px 12px;${c}">${x}</span></div>`).join('')}<p style="font-size:13.5px;margin-top:10px;border-left:3px solid #EF4444;padding-left:10px">${L('A sai vì trừ phần convexity. Convexity dương luôn làm giá giảm ít hơn.', 'A is wrong because it subtracts convexity. Positive convexity always softens the price fall.')}</p></div></div></div></section>
  <div class="mq" aria-hidden="true"><div>${[...band_, ...band_, ...band_, ...band_].map(x => `<span>${x}</span>`).join('')}</div></div>
  <nav class="anch" aria-label="${L('Mục trong trang', 'On this page')}"><div class="wrap">${go_('s-how', L('Cách hoạt động', 'How it works'))}${go_('s-pass', L('Tỷ lệ đỗ', 'Pass rates'))}${go_('s-w', L('Tỷ trọng môn', 'Topic weights'))}${go_('s-lib', L('Tài liệu', 'Materials'))}${go_('s-price', L('Bảng giá', 'Pricing'))}${go_('s-faq', 'FAQ')}</div></nav>
  <section class="sec" id="s-how" style="border-top:0"><div class="wrap"><h2 class="big">${L('Từ một câu sai đến việc cần làm hôm nay', 'From a wrong answer to today’s task')}</h2><ol class="grid g4 mt3">${[[L('Thi hoặc luyện', 'Sit or practise'), L('Dùng đề PassM hoặc đề PDF, Excel của bạn.', 'Use a PassM paper or your own PDF or Excel.')], [L('Xem vì sao sai', 'See why'), L('Mỗi phương án có lý do đúng hoặc sai, kèm kiến thức cần nhớ.', 'Each option has a reason, plus the key point.')], [L('Nhận điểm yếu', 'Get weak areas'), L('Câu nào thuộc môn nào, mất điểm vì lý thuyết, tính toán hay thời gian.', 'Which Topic, and whether theory, calculation or time cost you.')], [L('Làm theo kế hoạch', 'Follow the plan'), L('7 việc trong 7 ngày, rồi thi lại để so điểm.', '7 tasks in 7 days, then a retest to compare.')]].map(([a, b], i) => `<li style="border-top:3px solid var(--gold);padding-top:14px"><h3>${i + 1}. ${a}</h3><p class="mut mt1">${b}</p></li>`).join('')}</ol>
    <div class="card tour mt4"><div class="tl">${T.map((x, i) => `<button class="${i === ui.tour ? 'on' : ''}" data-a="tour" data-v="${i}" aria-pressed="${i === ui.tour}">${x[0]}</button>`).join('')}</div><div class="pv" aria-hidden="true">${t[4]}</div><div><h3 style="font-size:1.15rem">${t[2]}</h3><p class="mut mt1">${t[3]}</p><button class="btn pri mt2" data-a="go" data-v="${t[1]}">${L('Mở', 'Open')} ${t[0]}</button></div></div></div></section>
  <section class="sec" id="s-pass" style="background:var(--card)"><div class="wrap"><h2 class="big">${L('Hơn một nửa thí sinh chưa qua Level I', 'More than half do not pass Level I')}</h2><dl class="grid g4 kpi mt3">${[['43%', L('đỗ kỳ 08/2026', 'passed in 08/2026')], ['28.145', L('thí sinh kỳ 08/2026', 'candidates in 08/2026')], ['49%', L('đỗ, nhóm thi lần đầu', 'pass rate, first-timers')], ['29%', L('đỗ, nhóm từng hoãn thi', 'pass rate, after deferring')]].map(([a, b]) => `<div class="card"><dd class="num" style="margin:0">${lang === 'en' ? a.replace('.', ',') : a}</dd><dt>${b}</dt></div>`).join('')}</dl>
    <div class="card mt2"><h3>${L('Tỷ lệ đỗ Level I theo kỳ thi', 'Level I pass rate by exam window')}</h3>${lineChart(WINS.map(([a, b]) => [a, b, L(`Kỳ ${a}: ${b}%`, `${a}: ${b}%`)]), { min: 30, max: 50, step: 5, label: L('Tỷ lệ đỗ Level I từ 02/2024 đến 08/2026', 'Level I pass rate, 02/2024 to 08/2026'), ref: [41, L('Trung bình 1963–2026: 41%', '1963–2026 average: 41%')] })}</div>
    <div class="scroll card mt2"><table><thead><tr><th>${L('Kỳ thi', 'Window')}</th><th class="r">${L('Thí sinh', 'Candidates')}</th><th class="r">${L('Tỷ lệ đỗ', 'Pass rate')}</th></tr></thead><tbody>${SITS.map(([a, b, c]) => `<tr><td class="num">${a}</td><td class="r num">${b.toLocaleString(L('vi-VN', 'en-GB'))}</td><td class="r num"><b>${c}%</b></td></tr>`).join('')}</tbody></table></div>
    <p class="mut sm mt1">${L('Nguồn:', 'Source:')} <a class="link" href="https://www.cfainstitute.org/programs/cfa-program/candidate-resources/exam-results" target="_blank" rel="noopener">CFA Institute</a>.</p></div></section>
  <section class="sec" id="s-w"><div class="wrap"><div class="row wrapx btw"><h2 class="big">${L('Tỷ trọng từng môn', 'Topic weights')}</h2>${levelTabs()}</div>${wl === 'cfa1' ? `<p class="mut mt1">${L('Trọng số 2027 là bản mới nhất. Mock của PassM dùng trọng số này.', 'The 2027 weights are the latest and are used in PassM mocks.')}</p>` : ''}<div class="scroll card mt3"><table><thead><tr><th>${L('Môn', 'Topic')}</th>${wl === 'cfa1' ? `<th class="r">2027</th><th class="r">2026</th><th class="r">${L('Số câu 2027', 'Questions 2027')}</th><th></th>` : `<th class="r">${L('Tỷ trọng', 'Weight')}</th>`}</tr></thead><tbody>${topics(wl).filter(x => x.weight[1]).map(x => `<tr><td><b>${x.name}</b>${x.old && x.old[0] !== x.name ? `<br><span class="mut sm">${L('2026 gọi là', '2026 name:')} ${x.old[0]}</span>` : ''}</td><td class="r num">${x.weight[0]}–${x.weight[1]}%</td>${wl === 'cfa1' ? `<td class="r num mut">${x.old[1]}–${x.old[2]}%</td><td class="r num">${Math.round(x.weight[0] * 1.8)}–${Math.round(x.weight[1] * 1.8)}</td><td class="r"><button class="btn s" data-a="topicPack" data-v="${x.id}">${L('Luyện', 'Practise')}</button></td>` : ''}</tr>`).join('')}</tbody></table></div></div></section>
  <section class="sec" id="s-lib" style="background:var(--card)"><div class="wrap"><h2 class="big">${L('Tủ tài liệu cho đủ 10 môn', 'A library for all 10 Topics')}</h2><p class="mut mt1" style="max-width:62ch">${L('Thả nhiều file PDF cùng lúc. Hệ thống đọc vài trang đầu, đề xuất môn và loại cho từng file, bạn sửa lại rồi lưu.', 'Drop many PDFs at once. The first pages are read to suggest a Topic and type for each file, which you can change before saving.')}</p><div class="tiles mt3">${topics('cfa1').filter(x => x.weight[1]).map(x => `<button data-a="libTopic" data-v="${x.id}"><b>${x.name}</b><span>${x.weight[0]}–${x.weight[1]}%</span></button>`).join('')}</div><button class="btn pri mt3" data-a="libTopic" data-v="all">${ico('upload')}${L('Mở tủ tài liệu', 'Open the library')}</button></div></section>
  <section class="sec" id="s-price"><div class="wrap"><div class="row wrapx btw"><h2 class="big">${L('Bảng giá', 'Pricing')}</h2>${monthPick()}</div>${priceCards()}</div></section>
  <section class="sec" id="s-faq" style="background:var(--card)"><div class="wrap" style="max-width:820px"><h2 class="big" style="margin-bottom:22px">${L('Câu hỏi thường gặp', 'Common questions')}</h2>${faq.map(([q, a]) => `<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
  <section class="cta"><div class="wrap"><h2 class="big">${L('Làm 10 câu, biết ngay môn nào cần ôn', 'Answer 10 questions and see what to revise')}</h2><button class="btn mt3" data-a="demoRoom">${L('Vào phòng thi mẫu', 'Enter the sample exam')}</button></div></section>`;
}

/* ================= 10. SỰ KIỆN ================= */
Object.assign(ui, { mt: 'all', mn: 20, pt: 'all', pq: '' });
Object.assign(A, {
  jump(v) { const e = document.getElementById(v); if (e) scrollTo({ top: e.getBoundingClientRect().top + scrollY - 112, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
  demoRoom() { const go = () => { LS.del(X.key()); X.create('demo'); }; X.saved() ? ask(L('Bỏ bài đang dở?', 'Discard unfinished exam?'), L('Bạn đang có một bài thi chưa nộp. Vào đề mẫu sẽ xóa bài đó.', 'You have an unsubmitted exam. The sample will replace it.'), L('Xóa và vào đề mẫu', 'Delete and continue'), go, true) : go(); },
  drillM(v) {
    const m = MODS.find(x => x.id === v); if (!m) return;
    needLogin(() => { const last = lastRes('cfa1'), own = shuffle(packQs(m).filter(canUse)).sort((a, b) => (last[a.id] === true) - (last[b.id] === true)).slice(0, 15), more = own.length < 8 ? shuffle(bank.filter(q => q.level === 'cfa1' && q.topic === m.t && canUse(q) && !own.includes(q))).slice(0, 10 - own.length) : []; startPractice([...own, ...more], 'tutor', m.n); });
  },
  pack(v) {
    const p = packList(ui.level).find(x => x.id === v), l = p.qs.filter(canUse); if (!p.qs.length) return toast(L('Gói này chưa có câu hỏi.', 'This pack has no questions yet.'));
    if (!l.length) return upgrade(CONFIG.levels[ui.level].plan, L('Gói này thuộc Pro.', 'This pack is part of Pro.'));
    startPractice(shuffle(l).slice(0, 20), 'tutor', p.n);
  },
  pt(v) { ui.pt = v; render(); }, topicPack(v) { ui.level = 'cfa1'; ui.pt = v; go('practice'); },
  mt(v) { ui.mt = v; ui.mn = 20; render(); }, mMore() { ui.mn += 20; render(); },
  redo() { const l = mistakes(ui.level).filter(i => ui.mt === 'all' || i.topic === ui.mt).map(i => byId.get(i.id)).filter(canUse); startPractice(shuffle(l).slice(0, 20), 'tutor', L('Làm lại câu sai', 'Redo mistakes')); },
  planNew() {
    const lv = ui.level, k = pkey(lv), run = () => { const p = makePlan(lv); if (!p) return toast(L('Chưa có môn nào dưới mốc 70% để lập kế hoạch.', 'No Topic is below 70%, so there is nothing to plan.')); db.plans[k] = p; save(); go('dashboard/plan'); };
    db.plans[k] ? ask(L('Lập lại kế hoạch?', 'Rebuild the plan?'), L('Kế hoạch mới tính theo kết quả hiện tại. Các việc đã đánh dấu xong sẽ mất.', 'The new plan uses your current results. Completed marks will be cleared.'), L('Lập lại', 'Rebuild'), run) : run();
  },
  taskGo(v) { const lv = ui.level, t = db.plans[pkey(lv)].tasks[v]; if (t.k === 'read') go(`learn/${lv}/${t.t}`); else if (t.k === 'drill') t.m ? A.drillM(t.m) : A.drill(`${lv}/${t.t}`); else if (t.k === 'wrong') go('dashboard/mistakes'); else go('mocks'); },
  whyEdit(v) {
    const q = byId.get(v); if (!q || !canEditQ(q)) return;
    modal(`${mhead(L('Lời giải cho câu này', 'Solution for this question'))}<form data-s="why" data-v="${esc(v)}" class="stack" novalidate><p class="mut sm">${tex(q.stem)}</p>${q.options.map((o, i) => `<div><label class="lab" for="w-${i}">${letter(i)}. ${tex(o.text)} ${i === q.answer ? `<span class="tag ok">${L('Đúng', 'Correct')}</span>` : ''}</label><textarea id="w-${i}" name="w${i}" class="fld" style="min-height:60px" placeholder="${i === q.answer ? L('Vì sao đúng', 'Why it is correct') : L('Vì sao sai', 'Why it is wrong')}">${esc(LO(o.why))}</textarea></div>`).join('')}<div><label class="lab" for="w-ex">${L('Lời giải chung', 'Overall solution')}</label><textarea id="w-ex" name="ex" class="fld">${esc(LO(q.explanation))}</textarea></div><button class="btn pri full">${L('Lưu', 'Save')}</button></form>`, 600);
  },
  help() { modal(`${mhead(L('Cần trợ giúp?', 'Need help?'))}<div class="stack">${[['demoRoom', '', 'monitor', L('Xem phòng thi hoạt động thế nào', 'See how the exam room works')], ['helpGo', 'guide', 'file-spreadsheet', L('Cách nhập đề PDF, Excel', 'How to import a PDF or Excel paper')], ['helpGo', 'library', 'library', L('Tải tài liệu 10 môn', 'Upload materials for 10 Topics')], ['helpGo', 'dashboard/weak', 'target', L('Xem điểm yếu của tôi', 'See my weak areas')]].map(([a, v, i, t]) => `<button class="btn full" style="justify-content:flex-start" data-a="${a}" data-v="${v}">${ico(i)}${t}</button>`).join('')}</div>`, 420); },
  helpGo(v) { closeModal(); go(v); }
});
Object.assign(C, {
  goal(e) { if (e.value) db.goal[ownerId()] = e.value; else delete db.goal[ownerId()]; save(); render(); },
  task(e) { const lv = ui.level, p = db.plans[pkey(lv)], t = p.tasks[e.dataset.v]; t.done = e.checked; save(); render(); },
  reTopic(e) { // đổi môn thì mọi lần làm trước cũng tính lại theo môn mới
    const q = byId.get(e.dataset.v); if (!q || !canEditQ(q)) return; const n = { ...q, topic: e.value }; db.custom[q.id] = n; for (const a of db.attempts) for (const i of a.items) if (i.id === q.id) i.topic = e.value;
    save(); buildBank(); render(); toast(L(`Đã chuyển sang ${topicOf(q.level, e.value).name}.`, `Moved to ${topicOf(q.level, e.value).name}.`));
  }
});
Object.assign(I, {
  pq(e) { ui.pq = e.value; $('#pkl').innerHTML = packRows(); icons(); },
  mnote(e) { const m = db.mnotes[ownerId()] ||= {}; if (e.value.trim()) m[e.dataset.v] = e.value; else delete m[e.dataset.v]; save(); }
});
Object.assign(S, {
  why(d, f) { const q = byId.get(f.dataset.v); if (!q || !canEditQ(q)) return; const n = { ...q, options: q.options.map((o, i) => { const w = d['w' + i].trim(), x = { ...o }; if (w) x.why = { vi: w, en: w }; else delete x.why; return x; }) }; if (d.ex.trim()) n.explanation = { vi: d.ex.trim(), en: '' }; else delete n.explanation; db.custom[q.id] = n; save(); buildBank(); closeModal(); render(); toast(L('Đã lưu lời giải.', 'Solution saved.')); }
});
