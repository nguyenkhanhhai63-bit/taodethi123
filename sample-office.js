/* Inline Office & Page Setup + Inline Text/Scoring/Batch/Split/Backup Tools (Zero-Modal v2.2). */

const officePresetsKey = 'officePresets';

function defaultSampleLayout() {
 return {
  showPageNum: true,
  pageNumFormat: 'vn-code',
  footerAlign: 'right',
  footerLine: true,
  footerLineStyle: 'single',
  footerText: '',
  headerText: '',
  headerLine: false,
  dept: '',
  headerStyle: 'exam',        // 'exam' | 'official'
  logoData: '',               // data:image/png;base64,...
  logoW: 0,
  logoH: 0,
  studentInfo: 'basic',       // 'none' | 'basic' | 'sbd'
  scoreBox: false,
  signBox: 'none',            // 'none' | '2col' | '3col'
  signTitles: ['Người ra đề', 'Tổ trưởng chuyên môn', 'Ban Giám hiệu duyệt'],
  answerSheet: false,
  endMark: '— HẾT —',
  watermark: '',
  pageBorder: 'none',         // 'none' | 'single' | 'double'
  fontFamily: 'Times New Roman',
  fontSize: 12,
  lineSpace: 'normal',        // 'tight' | 'normal' | 'loose'
  marginPreset: 'exam',       // 'exam' | 'official' | 'wide'
  twoCol: false,
  choiceCols: 'auto',         // 'auto' | '4' | '2' | '1'
  qPrefix: 'Câu',             // 'Question' | 'Câu' | 'num'
  showPoints: false,
  mcPoints: 7,
  openPoints: 3
 };
}

function sampleLayout(e) {
 return { ...defaultSampleLayout(), ...(e?.sample?.layout || {}) };
}

const builtInOfficePresets = [
 {
  id: 'officeDoc',
  name: 'Văn bản hành chính A4 (Quốc hiệu)',
  desc: 'Quốc hiệu CHXHCN VN, lề hành chính 30mm, đường kẻ chân trang, số trang, khung chữ ký 2 cột.',
  layout: {
   ...defaultSampleLayout(),
   headerStyle: 'official',
   studentInfo: 'none',
   marginPreset: 'official',
   footerLine: true,
   footerLineStyle: 'single',
   pageNumFormat: 'vn',
   signBox: '2col',
   signTitles: ['Người lập văn bản', 'Thủ trưởng đơn vị', ''],
   endMark: ''
  }
 },
 {
  id: 'default',
  name: 'Đề kiểm tra gọn (Mặc định)',
  desc: '1 cột, 12pt, lề 15mm, số trang + đường kẻ chân trang.',
  layout: defaultSampleLayout()
 },
 {
  id: 'quiz15',
  name: 'Kiểm tra 15 phút',
  desc: 'Gọn gàng, có khung Điểm & Lời phê, nhãn Câu 1:, lề 15mm.',
  layout: {
   ...defaultSampleLayout(),
   scoreBox: true,
   qPrefix: 'Câu',
   endMark: '— HẾT —',
   pageNumFormat: 'vn',
   footerLine: true,
   footerLineStyle: 'single'
  }
 },
 {
  id: 'semester',
  name: 'Đề thi Học kỳ chuẩn Sở',
  desc: 'Quốc hiệu / Sở GD&ĐT, SBD + Phòng thi, chữ ký duyệt đề, lề hành chính, kèm phiếu tô.',
  layout: {
   ...defaultSampleLayout(),
   dept: 'SỞ GIÁO DỤC VÀ ĐÀO TẠO',
   headerStyle: 'official',
   studentInfo: 'sbd',
   signBox: '3col',
   answerSheet: true,
   marginPreset: 'official',
   footerLine: true,
   footerLineStyle: 'double',
   footerText: 'Thí sinh không được sử dụng tài liệu',
   endMark: '--- HẾT --- (Thí sinh không được sử dụng tài liệu. Giám thị không giải thích gì thêm.)'
  }
 },
 {
  id: 'worksheet2col',
  name: 'Phiếu bài tập 2 cột (Tiết kiệm giấy)',
  desc: 'Chia 2 cột trang A4, cỡ chữ 11pt, giãn dòng chặt để giảm số trang in.',
  layout: {
   ...defaultSampleLayout(),
   twoCol: true,
   fontSize: 11,
   lineSpace: 'tight',
   choiceCols: '2',
   footerLine: true,
   pageNumFormat: 'slash',
   endMark: '— HẾT —'
  }
 }
];

function getOfficePresets() {
 const user = get(officePresetsKey, []);
 return Array.isArray(user) ? user : [];
}

function applyOfficePreset(id) {
 const all = [...builtInOfficePresets, ...getOfficePresets()];
 const p = all.find(x => x.id === id);
 if (!p || !exam?.sample) return;
 const keepLogo = exam.sample.layout?.logoData
  ? { logoData: exam.sample.layout.logoData, logoW: exam.sample.layout.logoW, logoH: exam.sample.layout.logoH }
  : {};
 const isEn = isEnglishSubject(exam.subject);
 const langKeep = p.id === 'default' && isEn ? { qPrefix: 'Question', endMark: '— THE END —' } : {};
 exam.sample.layout = { ...defaultSampleLayout(), ...clone(p.layout), ...langKeep, ...keepLogo, presetId: p.id };
 render();
 notify('Đã áp dụng mẫu định dạng “' + p.name + '”.');
}

function base64ToBytes(dataUrl) {
 const idx = String(dataUrl || '').indexOf(',');
 if (idx < 0) return null;
 const bin = atob(dataUrl.slice(idx + 1));
 const out = new Uint8Array(bin.length);
 for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
 return out;
}

async function readLogoFile(file) {
 if (!file) return null;
 if (file.size > 5 * 1024 * 1024) throw Error('Ảnh logo tối đa 5 MB.');
 const bmp = await createImageBitmap(file);
 const maxDim = 220;
 const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
 const w = Math.max(16, Math.round(bmp.width * scale));
 const h = Math.max(16, Math.round(bmp.height * scale));
 const canvas = document.createElement('canvas');
 canvas.width = w;
 canvas.height = h;
 const ctx = canvas.getContext('2d');
 ctx.drawImage(bmp, 0, 0, w, h);
 bmp.close();
 return { logoData: canvas.toDataURL('image/png'), logoW: w, logoH: h };
}

function sampleScoringStats(e) {
 const L = sampleLayout(e);
 const mc = e.qs.filter(q => q.choices.length).length;
 const open = e.qs.length - mc;
 const totalMcPts = open ? (+L.mcPoints || 0) : ((+L.mcPoints || 0) + (+L.openPoints || 0) || 10);
 const totalOpenPts = open ? (+L.openPoints || 0) : 0;
 const perMc = mc ? totalMcPts / mc : 0;
 const perOpen = open ? totalOpenPts / open : 0;
 return { mc, open, totalMcPts, totalOpenPts, perMc, perOpen, total: totalMcPts + totalOpenPts };
}

function sampleSectionPoints(e, b) {
 const L = sampleLayout(e);
 if (!L.showPoints || !b.items?.length) return '';
 const st = sampleScoringStats(e);
 const pts = b.items.reduce((sum, q) => sum + (q.choices.length ? st.perMc : st.perOpen), 0);
 return pts > 0 ? ' (' + dcNumber(pts) + ' điểm)' : '';
}

/* ---------- Answer Sheet HTML & Word helpers ---------- */

function sampleAnswerSheetHtml(e) {
 const mc = e.qs.filter(q => q.choices.length);
 if (!mc.length) return '';
 const cols = mc.length <= 20 ? 2 : mc.length <= 45 ? 3 : 4;
 const perCol = Math.ceil(mc.length / cols);
 let grids = '';
 for (let c = 0; c < cols; c++) {
  const slice = mc.slice(c * perCol, (c + 1) * perCol);
  if (!slice.length) continue;
  grids += '<table class="sm-sheet-col"><thead><tr><th>Câu</th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody>' +
   slice.map(q => '<tr><td><b>' + q.n + '</b></td><td>○</td><td>○</td><td>○</td><td>○</td></tr>').join('') +
   '</tbody></table>';
 }
 return `<div class="sm-ans-sheet">
  <div class="sm-sheet-title">PHIẾU TRẢ LỜI TRẮC NGHIỆM</div>
  <div class="sm-sheet-sub">${esc(e.title || 'ĐỀ KIỂM TRA')} · Môn: ${esc(e.subject || ('TIẾNG ANH ' + e.g))} · <b>Mã đề: ${esc(e.code)}</b></div>
  <div class="sm-sheet-info">Họ và tên: .................................................................   SBD: ...........................   Lớp: ...................</div>
  <div class="sm-sheet-note"><i>Hướng dẫn: Dùng bút chì tô kín một ô tròn (○) tương ứng với phương án đúng của mỗi câu.</i></div>
  <div class="sm-sheet-grid cols-${cols}">${grids}</div>
 </div>`;
}

function sampleAnswerSheetWord(e, para, r, table, contentW) {
 const mc = e.qs.filter(q => q.choices.length);
 if (!mc.length) return '';
 const cols = mc.length <= 20 ? 2 : mc.length <= 45 ? 3 : 4;
 const perCol = Math.ceil(mc.length / cols);
 let out = para(r('PHIẾU TRẢ LỜI TRẮC NGHIỆM', 'b', 28), { align: 'center', before: 40, after: 40 });
 out += para(r((e.title || 'ĐỀ KIỂM TRA') + ' · Môn: ' + (e.subject || ('TIẾNG ANH ' + e.g)) + ' · ', '', 22) + r('Mã đề: ' + e.code, 'b', 22), { align: 'center', after: 80 });
 out += para(r('Họ và tên: ...............................................................   SBD: .........................   Lớp: .................', 'i', 22), { after: 40 });
 out += para(r('Hướng dẫn: Tô kín ô tròn (○) tương ứng với phương án đúng của mỗi câu.', 'i', 20), { after: 110 });

 const totalSubCols = cols * 5;
 const qColW = Math.floor(contentW / totalSubCols * 1.15);
 const optColW = Math.floor((contentW - qColW * cols) / (cols * 4));
 const widths = [];
 for (let c = 0; c < cols; c++) widths.push(qColW, optColW, optColW, optColW, optColW);

 const headerRow = [];
 for (let c = 0; c < cols; c++) {
  headerRow.push(
   para(r('Câu', 'b', 20), { align: 'center' }),
   para(r('A', 'b', 20), { align: 'center' }),
   para(r('B', 'b', 20), { align: 'center' }),
   para(r('C', 'b', 20), { align: 'center' }),
   para(r('D', 'b', 20), { align: 'center' })
  );
 }
 const rows = [headerRow];
 for (let row = 0; row < perCol; row++) {
  const cells = [];
  for (let c = 0; c < cols; c++) {
   const q = mc[c * perCol + row];
   if (q) {
    cells.push(
     para(r(String(q.n), 'b', 20), { align: 'center' }),
     para(r('○', '', 22), { align: 'center' }),
     para(r('○', '', 22), { align: 'center' }),
     para(r('○', '', 22), { align: 'center' }),
     para(r('○', '', 22), { align: 'center' })
    );
   } else {
    for (let k = 0; k < 5; k++) cells.push(para(r('', '', 20), { align: 'center' }));
   }
  }
  rows.push(cells);
 }
 out += table(rows, widths, true, 20, 36);
 return out;
}

/* ---------- Excel CSV, Azota TXT, Quizizz CSV Exporters ---------- */

function csvEscape(v) {
 const s = String(v ?? '');
 return /[",\r\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
}

function triggerTextDownload(content, filename, mime = 'text/plain;charset=utf-8') {
 const blob = new Blob([content], { type: mime });
 const url = URL.createObjectURL(blob);
 const a = document.createElement('a');
 a.href = url;
 a.download = filename;
 document.body.appendChild(a);
 a.click();
 a.remove();
 setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function buildExcelAnswerCsv(exams) {
 const first = exams[0];
 const mcCount = first.qs.filter(q => q.choices.length).length;
 const lines = [];
 lines.push(['Câu', ...exams.map(ex => 'Mã ' + ex.code)].map(csvEscape).join(','));
 for (let i = 0; i < mcCount; i++) {
  const q0 = first.qs.filter(q => q.choices.length)[i];
  const row = [q0.n];
  for (const ex of exams) {
   const q = ex.qs.filter(x => x.choices.length)[i];
   row.push(q && q.answer ? letter(q) : '');
  }
  lines.push(row.map(csvEscape).join(','));
 }
 return '\uFEFF' + lines.join('\r\n');
}

function exportSampleCsv(e) {
 if (!sampleValid(e)) return notify('Hãy nhập file đề mẫu trước.');
 triggerTextDownload(buildExcelAnswerCsv([e]), 'Dap-an-Ma-' + e.code + '.csv', 'text/csv;charset=utf-8');
 notify('Đã tải bảng đáp án Excel (.csv) cho mã đề ' + e.code + '.');
}

function exportAzotaText(e) {
 if (!sampleValid(e)) return notify('Hãy nhập file đề mẫu trước.');
 const out = [];
 for (const b of e.blocks) {
  if (b.heading) out.push(b.heading);
  if (b.dir) out.push(b.dir);
  if (b.title) out.push(b.title);
  if (b.text) out.push(b.text);
  for (const q of b.items) {
   out.push('Câu ' + q.n + ': ' + (q.q || ''));
   if (q.choices.length) {
    q.choices.forEach((c, idx) => {
     const mark = q.answer && q.answer === c ? '*' : '';
     out.push(mark + ABCD[idx] + '. ' + c);
    });
   } else if (q.answer) {
    out.push('Đáp án: ' + q.answer);
   }
  }
  out.push('');
 }
 triggerTextDownload(out.join('\r\n'), 'Azota-Ma-' + e.code + '.txt');
 notify('Đã xuất tệp chuẩn nhập Azota (.txt).');
}

function exportQuizizzCsv(e) {
 if (!sampleValid(e)) return notify('Hãy nhập file đề mẫu trước.');
 const mc = e.qs.filter(q => q.choices.length === 4);
 if (!mc.length) return notify('Đề không có câu trắc nghiệm 4 lựa chọn.');
 const rows = [['Question Text', 'Question Type', 'Option 1', 'Option 2', 'Option 3', 'Option 4', 'Correct Answer', 'Time in seconds']];
 for (const q of mc) {
  const ansIdx = q.answer ? q.choices.indexOf(q.answer) + 1 : 1;
  rows.push([
   q.q || ('Blank (' + q.n + ')'),
   'Multiple Choice',
   q.choices[0] || '',
   q.choices[1] || '',
   q.choices[2] || '',
   q.choices[3] || '',
   ansIdx > 0 ? ansIdx : 1,
   30
  ]);
 }
 const csv = '\uFEFF' + rows.map(r => r.map(csvEscape).join(',')).join('\r\n');
 triggerTextDownload(csv, 'Quizizz-Ma-' + e.code + '.csv', 'text/csv;charset=utf-8');
 notify('Đã xuất tệp chuẩn nhập Quizizz (.csv).');
}

/* ---------- Helper utilities for Duplicate Detection & Renumbering ---------- */

function findSampleDuplicates(e) {
 const seen = new Map();
 const dupes = [];
 e.blocks.forEach((b, bi) => {
  b.items.forEach((q, qi) => {
   if (!q.q && !q.choices.length) return;
   const sig = dcNorm((q.q || '') + '|' + q.choices.join('|'));
   if (!sig) return;
   if (seen.has(sig)) dupes.push({ bi, qi, n: q.n, firstN: seen.get(sig), text: q.q || q.choices.join(' / ') });
   else seen.set(sig, q.n);
  });
 });
 return dupes;
}

function renumberSampleExam(e) {
 let n = 0;
 for (const b of e.blocks) {
  const map = new Map();
  for (const q of b.items) {
   n++;
   map.set(q.n, n);
   q.n = n;
  }
  if (b.cloze && b.text) {
   let idx = 0;
   b.text = b.text.replace(/\((\d+)\)\s*(?:_+|\.{3,}|…+)/g, (_, num) => {
    const mapped = map.get(+num) || b.items[idx]?.n || +num;
    idx++;
    return '(' + mapped + ') _______';
   });
  }
 }
 e.blocks = e.blocks.filter(b => b.items.length > 0);
 loadSample(e, e.blocks);
}

/* ---------- 100% INLINE Tab 2: Trang in & Văn phòng ---------- */

function renderOfficeInlinePane(e) {
 const L = sampleLayout(e);
 const allPresets = [...builtInOfficePresets, ...getOfficePresets()];
 const userPresets = getOfficePresets();
 const signTitles = Array.isArray(L.signTitles) && L.signTitles.length === 3
  ? L.signTitles
  : ['Người ra đề', 'Tổ trưởng chuyên môn', 'Ban Giám hiệu duyệt'];

 const sel = (id, label, opts, cur) =>
  '<label class="sm-in-lbl">' + label + '<select id="' + id + '" class="control">' +
  opts.map(([v, t]) => '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(t) + '</option>').join('') +
  '</select></label>';

 const presetOpts = '<option value="">— Chọn mẫu áp dụng nhanh —</option>' +
  allPresets.map(p => '<option value="' + esc(p.id) + '"' + (L.presetId === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>').join('');

 const userPresetChips = userPresets.length
  ? '<div class="sm-user-presets">' + userPresets.map(p =>
     '<span class="sm-up-chip"><button type="button" data-do="applyPreset" data-v="' + esc(p.id) + '">' + esc(p.name) + '</button><button type="button" class="danger" data-do="delPreset" data-v="' + esc(p.id) + '" title="Xóa mẫu">×</button></span>'
    ).join('') + '</div>'
  : '';

 return `
  <details class="sm-acc" open>
   <summary>Mẫu định dạng nhanh (Presets)</summary>
   <div class="sm-acc-body">
    <select id="smPresetSelect" class="control sm-preset-sel" aria-label="Mẫu định dạng văn phòng">${presetOpts}</select>
    ${userPresetChips}
    <div class="sm-inline-row">
     <input class="control" id="smNewPresetName" placeholder="Tên mẫu riêng mới…" maxlength="45">
     <button type="button" class="btn sm" data-do="savePreset">${icon('save')}Lưu</button>
    </div>
   </div>
  </details>

  <details class="sm-acc" open>
   <summary>Đánh số trang, Đường kẻ &amp; Khung A4</summary>
   <div class="sm-acc-body">
    <div class="sm-toggles">
     <label class="checkline"><input id="smLayPage" type="checkbox" ${L.showPageNum ? 'checked' : ''}>Hiển thị đánh số trang</label>
     <label class="checkline"><input id="smLayFootLine" type="checkbox" ${L.footerLine ? 'checked' : ''}>Đường kẻ ngang chân trang</label>
     <label class="checkline"><input id="smLayHeadLine" type="checkbox" ${L.headerLine ? 'checked' : ''}>Đường kẻ ngang dưới đầu trang</label>
    </div>
    <div class="sm-mini-grid">
     ${sel('smLayNumFmt', 'Kiểu số trang', [
      ['vn-code', 'Trang 1/3 - Mã đề'],
      ['vn', 'Trang 1 / 3'],
      ['slash', '1 / 3'],
      ['simple', 'Trang 1'],
      ['en', 'Page 1 of 3']
     ], L.pageNumFormat)}
     ${sel('smLayLineStyle', 'Kiểu đường kẻ chân', [
      ['none', 'Không kẻ'],
      ['single', 'Nét liền mỏng'],
      ['double', 'Nét đôi'],
      ['dashed', 'Nét đứt']
     ], L.footerLine ? L.footerLineStyle : 'none')}
     ${sel('smLayFootAlign', 'Căn lề số trang', [
      ['right', 'Căn phải'],
      ['center', 'Căn giữa'],
      ['left', 'Căn trái']
     ], L.footerAlign)}
     ${sel('smLayBorder', 'Khung viền trang A4', [
      ['none', 'Không khung'],
      ['single', 'Khung nét đơn'],
      ['double', 'Khung nét đôi']
     ], L.pageBorder)}
    </div>
    <label class="sm-in-lbl">Ghi chú chân trang (bên trái)<input class="control" id="smLayFootTxt" value="${esc(L.footerText)}" maxlength="120" placeholder="VD: Thí sinh không được dùng tài liệu"></label>
    <label class="sm-in-lbl">Tiêu đề đầu trang lặp lại (Header)<input class="control" id="smLayHeadTxt" value="${esc(L.headerText)}" maxlength="120" placeholder="VD: Đề kiểm tra HK II – Lưu hành nội bộ"></label>
    <label class="sm-in-lbl">Chữ chìm (Watermark)<input class="control" id="smLayWatermark" value="${esc(L.watermark)}" maxlength="40" placeholder="VD: BẢN NHÁP, NỘI BỘ"></label>
    <label class="sm-in-lbl">Dòng kết thúc đề<input class="control" id="smLayEndMark" value="${esc(L.endMark)}" maxlength="150" placeholder="— HẾT — hoặc để trống để ẩn"></label>
    <div class="chiprow sm-end-presets">
     <button type="button" data-do="setEndMark" data-v="— HẾT —">— HẾT —</button>
     <button type="button" data-do="setEndMark" data-v="— THE END —">— THE END —</button>
     <button type="button" data-do="setEndMark" data-v="--- HẾT --- (Thí sinh không được sử dụng tài liệu. Giám thị không giải thích gì thêm.)">Ghi chú giám thị</button>
    </div>
   </div>
  </details>

  <details class="sm-acc" open>
   <summary>Đầu đề, Logo trường, Điểm &amp; Chữ ký</summary>
   <div class="sm-acc-body">
    <div class="sm-mini-grid">
     ${sel('smLayHeadStyle', 'Kiểu khung đầu đề', [
      ['exam', 'Chuẩn đề thi'],
      ['official', 'Quốc hiệu CHXHCN VN']
     ], L.headerStyle)}
     ${sel('smLayStudent', 'Dòng học sinh', [
      ['basic', 'Họ tên & Lớp'],
      ['sbd', 'Họ tên, SBD, Phòng, Lớp'],
      ['none', 'Ẩn dòng họ tên']
     ], L.studentInfo)}
    </div>
    <label class="sm-in-lbl">Sở / Phòng GD&amp;ĐT (tùy chọn)<input class="control" id="smLayDept" value="${esc(L.dept)}" maxlength="90" placeholder="VD: SỞ GIÁO DỤC VÀ ĐÀO TẠO"></label>
    <div class="sm-toggles" style="margin-top:8px">
     <label class="checkline"><input id="smLayScore" type="checkbox" ${L.scoreBox ? 'checked' : ''}>Thêm bảng Điểm &amp; Lời phê giáo viên</label>
    </div>
    <div class="sm-mini-grid">
     ${sel('smLaySign', 'Khung chữ ký cuối đề', [
      ['none', 'Không hiển thị'],
      ['2col', '2 cột (Ra đề · Tổ trưởng)'],
      ['3col', '3 cột (+ Ban Giám hiệu)']
     ], L.signBox)}
     <div></div>
    </div>
    ${L.signBox !== 'none' ? '<label class="sm-in-lbl">Chức danh chữ ký (ngăn bằng |)<input class="control" id="smLaySignTitles" value="' + esc(signTitles.join(' | ')) + '" maxlength="140"></label>' : ''}
    <div class="sm-logo-row">
     <div id="smLogoPrev" class="sm-logo-prev">${L.logoData ? '<img src="' + L.logoData + '" alt="Logo">' : '<span>Logo</span>'}</div>
     <div class="sm-logo-actions">
      <input type="file" id="smLogoInput" accept="image/png,image/jpeg,image/webp" hidden>
      <button type="button" class="btn sm" data-do="pickLogo">${icon('folder')}Chọn Logo</button>
      ${L.logoData ? '<button type="button" class="subtle danger" data-do="clearLogo">Xóa</button>' : ''}
     </div>
    </div>
   </div>
  </details>

  <details class="sm-acc" open>
   <summary>Chữ, Lề A4, Chia 2 cột &amp; Phiếu tô</summary>
   <div class="sm-acc-body">
    <div class="sm-mini-grid">
     ${sel('smLayFont', 'Phông chữ', [
      ['Times New Roman', 'Times New Roman'],
      ['Arial', 'Arial'],
      ['Calibri', 'Calibri'],
      ['Cambria', 'Cambria']
     ], L.fontFamily)}
     ${sel('smLaySize', 'Cỡ chữ', [
      ['11', '11 pt (Gọn)'],
      ['12', '12 pt (Chuẩn)'],
      ['13', '13 pt (Rõ)'],
      ['14', '14 pt (Lớn)']
     ], L.fontSize)}
     ${sel('smLaySpace', 'Giãn dòng', [
      ['tight', 'Chặt (1.15)'],
      ['normal', 'Chuẩn (1.25)'],
      ['loose', 'Thoáng (1.40)']
     ], L.lineSpace)}
     ${sel('smLayMargin', 'Lề trang A4', [
      ['exam', 'Đề thi gọn (15mm)'],
      ['official', 'Hành chính (Trái 30mm)'],
      ['wide', 'Đều 4 cạnh (20mm)']
     ], L.marginPreset)}
     ${sel('smLayChoiceCols', 'Cột đáp án A–D', [
      ['auto', 'Tự động'],
      ['4', 'Luôn 4 cột'],
      ['2', 'Luôn 2 cột'],
      ['1', 'Luôn 1 cột']
     ], L.choiceCols)}
     ${sel('smLayPrefix', 'Nhãn câu hỏi', [
      ['Câu', 'Câu 1: (Tiếng Việt)'],
      ['Question', 'Question 1: (Tiếng Anh)'],
      ['num', '1. (Chỉ số)']
     ], L.qPrefix)}
    </div>
    <div class="sm-toggles" style="margin-top:9px">
     <label class="checkline"><input id="smLayTwoCol" type="checkbox" ${L.twoCol ? 'checked' : ''}>Chia 2 cột trang A4 (tiết kiệm giấy)</label>
     <label class="checkline"><input id="smLaySheet" type="checkbox" ${L.answerSheet ? 'checked' : ''}>Kèm trang Phiếu tô trắc nghiệm</label>
    </div>
    <button type="button" class="subtle" style="margin-top:8px" data-do="resetOfficeLayout">${icon('reset')}Khôi phục định dạng trang in mặc định</button>
   </div>
  </details>`;
}

/* ---------- 100% INLINE Tab 3: Công cụ Văn bản, Điểm, Tách đề, ZIP & Sao lưu ---------- */

function renderToolsInlinePane(e) {
 const has = sampleValid(e);
 const L = sampleLayout(e);
 const st = has ? sampleScoringStats(e) : { mc: 0, open: 0, perMc: 0, perOpen: 0 };
 const dupes = has ? findSampleDuplicates(e) : [];

 return `
  <details class="sm-acc" open>
   <summary>Tìm &amp; Thay thế · Chuẩn hóa văn bản</summary>
   <div class="sm-acc-body">
    ${!has ? '<p class="muted">Tải lên hoặc mở đề mẫu để tìm &amp; sửa nhanh trên đề.</p>' : `
    <div class="sm-mini-grid">
     <label class="sm-in-lbl">Tìm cụm từ<input class="control" id="smFindTxt" placeholder="Từ cần tìm…"></label>
     <label class="sm-in-lbl">Thay bằng<input class="control" id="smReplTxt" placeholder="Thay thế…"></label>
    </div>
    <div class="sm-inline-row" style="margin-top:8px">
     <label class="checkline" style="flex:1"><input type="checkbox" id="smFindCase">Hoa/thường</label>
     <span id="smFindCount" class="muted"></span>
     <button type="button" class="btn sm primary" data-do="inlineReplace">Thay tất cả</button>
    </div>
    <div class="sm-inline-row" style="margin-top:8px">
     <button type="button" class="btn sm" style="flex:1" data-do="inlineClean">${icon('sparkles')}Chuẩn hóa văn bản</button>
     <button type="button" class="btn sm" style="flex:1" data-do="inlineRenumber">${icon('list')}Đánh số 1..N</button>
    </div>`}
   </div>
  </details>

  <details class="sm-acc" open>
   <summary>Chia thang điểm tự động</summary>
   <div class="sm-acc-body">
    ${!has ? '<p class="muted">Mở đề để chia thang điểm tự động.</p>' : `
    <div class="sm-mini-grid">
     <label class="sm-in-lbl">Điểm Trắc nghiệm (${st.mc} câu)<input class="control" id="smLayMcPts" type="number" step="0.5" min="0" max="100" value="${st.open ? L.mcPoints : (L.mcPoints + L.openPoints || 10)}"></label>
     <label class="sm-in-lbl">Điểm Tự luận (${st.open} câu)<input class="control" id="smLayOpenPts" type="number" step="0.5" min="0" max="100" value="${st.open ? L.openPoints : 0}" ${st.open ? '' : 'disabled'}></label>
    </div>
    <label class="checkline" style="margin-top:8px"><input id="smLayShowPts" type="checkbox" ${L.showPoints ? 'checked' : ''}>Tự ghi số điểm vào tiêu đề mỗi phần</label>
    <p class="muted" style="margin-top:6px">Mỗi câu TN: <b>${dcNumber(st.perMc)} đ</b>${st.open ? ' · Mỗi câu TL: <b>' + dcNumber(st.perOpen) + ' đ</b>' : ''}</p>`}
   </div>
  </details>

  <details class="sm-acc" open>
   <summary>Tạo nhiều mã đề (.zip) &amp; Xuất đa định dạng</summary>
   <div class="sm-acc-body">
    ${!has ? '<p class="muted">Mở đề để xuất nhiều mã đề, Excel, Azota, Quizizz.</p>' : `
    <div class="sm-mini-grid">
     <label class="sm-in-lbl">Số mã đề (2–20)<input class="control" id="smBatchCount" type="number" min="2" max="20" value="4"></label>
     <label class="sm-in-lbl">Mã bắt đầu<input class="control" id="smBatchStart" value="${esc(e.code || '101')}" maxlength="6"></label>
    </div>
    <div class="sm-toggles" style="margin-top:8px">
     <label class="checkline"><input id="smBatchStu" type="checkbox" checked>Word học sinh (.docx)</label>
     <label class="checkline"><input id="smBatchTea" type="checkbox" checked>Word giáo viên (.docx)</label>
     <label class="checkline"><input id="smBatchSum" type="checkbox" checked>Bảng đáp án tổng hợp (.docx)</label>
     <label class="checkline"><input id="smBatchCsv" type="checkbox" checked>Bảng đáp án Excel (.csv)</label>
    </div>
    <button type="button" class="btn sm primary" style="width:100%;margin-top:9px" data-do="runInlineBatch">${icon('download')}Tải gói ZIP nhiều mã đề</button>
    <div class="split" style="margin-top:8px">
     <button type="button" class="btn sm" data-do="sampleCsv">Excel (.csv)</button>
     <button type="button" class="btn sm" data-do="sampleAzota">Azota (.txt)</button>
     <button type="button" class="btn sm" data-do="sampleQuizizz">Quizizz</button>
    </div>`}
   </div>
  </details>

  <details class="sm-acc" open>
   <summary>Lọc câu trùng &amp; Tách đề nhỏ (.zip)</summary>
   <div class="sm-acc-body">
    ${!has ? '<p class="muted">Mở đề để kiểm tra câu trùng hoặc tách đề lớn.</p>' : `
    ${dupes.length
     ? '<p class="dc-warning" style="margin:0 0 8px">Phát hiện <b>' + dupes.length + ' câu trùng</b> (' + dupes.slice(0, 3).map(d => 'Câu ' + d.n + '=' + d.firstN).join(', ') + ').</p><button type="button" class="btn sm" style="width:100%;margin-bottom:10px" data-do="inlineRemoveDupes">' + icon('trash') + 'Xóa ' + dupes.length + ' câu trùng &amp; đánh lại số</button>'
     : '<p class="dc-private" style="margin:0 0 10px">' + icon('check') + 'Không có câu hỏi trùng lặp.</p>'}
    <div class="sm-mini-grid">
     <label class="sm-in-lbl">Tách thành (2–10 đề)<input class="control" id="smSplitNum" type="number" min="2" max="10" value="2"></label>
     <label class="sm-in-lbl">Mã bắt đầu<input class="control" id="smSplitCode" value="${esc(e.code || '101')}" maxlength="6"></label>
    </div>
    <button type="button" class="btn sm" style="width:100%;margin-top:8px" data-do="runInlineSplit">${icon('download')}Tách đề nhỏ &amp; Tải ZIP</button>`}
   </div>
  </details>

  <details class="sm-acc" open>
   <summary>Sao lưu &amp; Khôi phục toàn bộ dữ liệu (.json)</summary>
   <div class="sm-acc-body">
    <p class="muted" style="margin-bottom:8px">Gồm ${saved.length} đề đã lưu, ${custom.length} câu cá nhân, hồ sơ giáo viên và ${getOfficePresets().length} mẫu văn phòng.</p>
    <div class="sm-inline-row">
     <button type="button" class="btn sm primary" style="flex:1" data-do="exportBackupJson">${icon('download')}Sao lưu (.json)</button>
     <input type="file" id="smBackupInput" accept=".json,application/json" hidden>
     <button type="button" class="btn sm" style="flex:1" data-do="importBackupJson">${icon('folder')}Khôi phục</button>
    </div>
   </div>
  </details>`;
}

/* ---------- Inline Action Handlers (Zero Popups) ---------- */

function runOfficeInlineAction(action, rawVal) {
 switch (action) {
  case 'applyPreset': applyOfficePreset(rawVal); return true;
  case 'delPreset': {
   const next = getOfficePresets().filter(x => x.id !== rawVal);
   put(officePresetsKey, next);
   render();
   notify('Đã xóa mẫu định dạng.');
   return true;
  }
  case 'savePreset': {
   const name = ($('#smNewPresetName')?.value || '').trim();
   if (!name) { notify('Hãy nhập tên mẫu mới trước khi lưu.'); return true; }
   const L = { ...sampleLayout(exam), logoData: '' };
   const next = [{ id: 'u-' + uid(), name, desc: L.fontFamily + ' ' + L.fontSize + 'pt · ' + (L.twoCol ? '2 cột' : '1 cột'), layout: L }, ...getOfficePresets()];
   if (put(officePresetsKey, next)) {
    render();
    notify('Đã lưu mẫu “' + name + '”.');
   }
   return true;
  }
  case 'setEndMark': {
   const L = sampleLayout(exam);
   L.endMark = String(rawVal || '');
   exam.sample.layout = L;
   if ($('#smLayEndMark')) $('#smLayEndMark').value = L.endMark;
   renderPaperOnly();
   return true;
  }
  case 'pickLogo': $('#smLogoInput')?.click(); return true;
  case 'clearLogo': {
   const L = sampleLayout(exam);
   L.logoData = ''; L.logoW = 0; L.logoH = 0;
   exam.sample.layout = L;
   render();
   notify('Đã xóa logo trường.');
   return true;
  }
  case 'resetOfficeLayout': {
   const isEn = isEnglishSubject(exam.subject);
   exam.sample.layout = { ...defaultSampleLayout(), qPrefix: isEn ? 'Question' : 'Câu', endMark: isEn ? '— THE END —' : '— HẾT —' };
   render();
   notify('Đã khôi phục định dạng trang in mặc định.');
   return true;
  }
  case 'inlineReplace': {
   if (!sampleValid(exam)) return true;
   const find = $('#smFindTxt')?.value || '', repl = $('#smReplTxt')?.value || '';
   if (!find) { notify('Nhập cụm từ cần tìm.'); return true; }
   const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
   const re = new RegExp(escRe(find), $('#smFindCase')?.checked ? 'g' : 'gi');
   let changed = 0;
   const rep = s => { const str = String(s || ''), m = str.match(re); if (!m) return str; changed += m.length; return str.replace(re, repl); };
   const applyList = list => {
    for (const b of list) {
     b.heading = rep(b.heading); b.dir = rep(b.dir); b.title = rep(b.title);
     if (b.text !== undefined) b.text = rep(b.text);
     if (b.passage !== undefined) b.passage = rep(b.passage);
     for (const item of b.items) { item.q = rep(item.q); if (item.answer) item.answer = rep(item.answer); item.choices = item.choices.map(rep); }
    }
   };
   applyList(exam.blocks);
   const n = changed;
   if (exam.sample.sections) applyList(exam.sample.sections);
   if (!n) { notify('Không tìm thấy vị trí nào khớp.'); return true; }
   exam.edited = true;
   renderPaperOnly();
   if (sampleWorkOpen) renderSampleWork();
   notify('Đã thay thế ' + n + ' vị trí.');
   return true;
  }
  case 'inlineClean': {
   if (!sampleValid(exam)) return true;
   for (const b of exam.blocks) {
    b.heading = sampleCleanText(b.heading); b.dir = sampleCleanText(b.dir);
    b.title = sampleCleanText(b.title); b.text = sampleCleanText(b.text);
    for (const q of b.items) { q.q = sampleCleanText(q.q); q.choices = q.choices.map(sampleCleanText); if (q.answer) q.answer = sampleCleanText(q.answer); }
   }
   for (const s of exam.sample.sections || []) {
    s.heading = sampleCleanText(s.heading); s.dir = sampleCleanText(s.dir);
    s.title = sampleCleanText(s.title); s.passage = sampleCleanText(s.passage);
    for (const q of s.items) { q.q = sampleCleanText(q.q); q.choices = q.choices.map(sampleCleanText); if (q.answer) q.answer = sampleCleanText(q.answer); }
   }
   exam.edited = true;
   render();
   notify('Đã chuẩn hóa toàn bộ văn bản đề.');
   return true;
  }
  case 'inlineRenumber': {
   if (!sampleValid(exam)) return true;
   renumberSampleExam(exam);
   exam.edited = true;
   render();
   notify('Đã đánh lại số câu từ 1 đến ' + exam.qs.length + '.');
   return true;
  }
  case 'inlineRemoveDupes': {
   if (!sampleValid(exam)) return true;
   const toRemove = new Set(findSampleDuplicates(exam).map(d => d.bi + ':' + d.qi));
   exam.blocks.forEach((b, bi) => { b.items = b.items.filter((_, qi) => !toRemove.has(bi + ':' + qi)); });
   renumberSampleExam(exam);
   exam.edited = true;
   render();
   notify('Đã xóa câu trùng lặp và đánh lại số thứ tự.');
   return true;
  }
  case 'runInlineBatch': {
   if (!sampleValid(exam)) { notify('Hãy nhập đề mẫu trước.'); return true; }
   const count = Math.max(2, Math.min(20, +($('#smBatchCount')?.value) || 4));
   const startCode = ($('#smBatchStart')?.value || exam.code || '101').trim();
   const incStu = $('#smBatchStu') ? $('#smBatchStu').checked : true;
   const incTea = $('#smBatchTea') ? $('#smBatchTea').checked : true;
   const incSum = $('#smBatchSum') ? $('#smBatchSum').checked : true;
   const incCsv = $('#smBatchCsv') ? $('#smBatchCsv').checked : true;
   if (!incStu && !incTea && !incSum && !incCsv) { notify('Chọn ít nhất một loại tệp để xuất.'); return true; }
   const srcCfg = { school: exam.school, title: exam.title, year: exam.year, subject: exam.subject, g: exam.g, mins: exam.mins, fileName: exam.sample.fileName, options: exam.sample.options, layout: exam.sample.layout, sections: exam.sample.sections };
   const baseSeed = (Date.now() ^ 0x5f3759df) >>> 0, variants = [], files = {};
   for (let i = 0; i < count; i++) {
    const code = i === 0 ? startCode : sampleNextCode(startCode, i);
    const ex = sampleBuildExam(srcCfg, exam, (baseSeed + Math.imul(i + 1, 2654435761)) >>> 0, code);
    variants.push(ex);
    if (incStu) files['De-ma-' + code + '-Hoc-sinh.docx'] = midDoc(ex, false);
    if (incTea) files['De-ma-' + code + '-Giao-vien.docx'] = midDoc(ex, true);
   }
   if (incSum) files['Bang-dap-an-tong-hop.docx'] = sampleSummaryDoc(variants);
   if (incCsv) files['Bang-dap-an-Excel.csv'] = buildExcelAnswerCsv(variants);
   const blob = new Blob([storedZip(files)], { type: 'application/zip' });
   const url = URL.createObjectURL(blob), a = document.createElement('a');
   a.href = url; a.download = 'Bo-de-' + count + '-ma-de.zip';
   document.body.appendChild(a); a.click(); a.remove();
   setTimeout(() => URL.revokeObjectURL(url), 5000);
   notify('Đã tải gói ZIP gồm ' + count + ' mã đề (' + variants.map(x => x.code).join(', ') + ').');
   return true;
  }
  case 'runInlineSplit': {
   if (!sampleValid(exam)) { notify('Hãy nhập đề mẫu trước.'); return true; }
   const k = Math.max(2, Math.min(10, +($('#smSplitNum')?.value) || 2));
   if (exam.qs.length < k) { notify('Đề chỉ có ' + exam.qs.length + ' câu, chưa đủ để tách thành ' + k + ' đề.'); return true; }
   const startCode = ($('#smSplitCode')?.value || exam.code || '101').trim();
   const buckets = Array.from({ length: k }, () => []);
   exam.qs.forEach((q, idx) => buckets[idx % k].push(clone(q)));
   const files = {}, variants = [];
   for (let i = 0; i < k; i++) {
    const code = i === 0 ? startCode : sampleNextCode(startCode, i);
    const items = buckets[i].map((q, j) => ({ origN: q.origN || (j + 1), q: q.q, choices: q.choices.slice(), key: q.answer ? q.choices.indexOf(q.answer) : -1, answer: q.answer || '', open: !q.choices.length, ordering: !!q.ordering, lockChoices: false, level: q.level || '', prefix: q.prefix || '' }));
    const srcCfg = { school: exam.school, title: exam.title, year: exam.year, subject: exam.subject, g: exam.g, mins: exam.mins, fileName: exam.sample.fileName, options: exam.sample.options, layout: exam.sample.layout, sections: [{ id: uid(), heading: 'I. CÂU HỎI', dir: isEnglishSubject(exam.subject) ? 'Choose the best answer A, B, C or D.' : 'Chọn phương án trả lời đúng nhất A, B, C hoặc D.', title: '', passage: '', cloze: false, lockOrder: false, items }] };
    const sub = sampleBuildExam(srcCfg, exam, (Date.now() + (i + 1) * 9973) >>> 0, code);
    variants.push(sub);
    files['De-tach-Ma-' + code + '-Hoc-sinh.docx'] = midDoc(sub, false);
    files['De-tach-Ma-' + code + '-Giao-vien.docx'] = midDoc(sub, true);
   }
   files['Bang-dap-an-Excel.csv'] = buildExcelAnswerCsv(variants);
   const blob = new Blob([storedZip(files)], { type: 'application/zip' });
   const url = URL.createObjectURL(blob), a = document.createElement('a');
   a.href = url; a.download = 'Tach-' + k + '-de-nho.zip';
   document.body.appendChild(a); a.click(); a.remove();
   setTimeout(() => URL.revokeObjectURL(url), 5000);
   notify('Đã tách thành ' + k + ' đề nhỏ và tải gói ZIP.');
   return true;
  }
  case 'exportBackupJson': {
   const dump = { app: 'EduOffice', version: 3, exportedAt: new Date().toISOString(), profile, saved, custom, sampleDraft: get(sampleDraftKey, null), officePresets: getOfficePresets() };
   triggerTextDownload(JSON.stringify(dump, null, 2), 'EduOffice-Sao-luu-' + new Date().toISOString().slice(0, 10) + '.json', 'application/json;charset=utf-8');
   notify('Đã tải xuống tệp sao lưu toàn bộ dữ liệu (.json).');
   return true;
  }
  case 'importBackupJson': $('#smBackupInput')?.click(); return true;
 }
 return false;
}

// Keep compatibility if anything calls sampleToolsDialog / sampleOfficeDialog (switches inline tab instead of opening a modal!)
function sampleOfficeDialog() {
 if (!exam?.sample) { exam = readSampleDraft(); history.replaceState(null, '', '#van-phong'); }
 sampleInspTab = 1;
 render();
}
function sampleToolsDialog() {
 if (!exam?.sample) { exam = readSampleDraft(); history.replaceState(null, '', '#van-phong'); }
 sampleInspTab = 2;
 render();
}

// Global inline input/change listeners for live zero-modal editing
document.addEventListener('input', ev => {
 if (!exam?.sample) return;
 const el = ev.target, id = el.id;
 // Find count preview
 if (id === 'smFindTxt') {
  const q = el.value;
  if (!q || !sampleValid(exam)) { if ($('#smFindCount')) $('#smFindCount').textContent = ''; return; }
  const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $('#smFindCase')?.checked ? 'g' : 'gi');
  let c = 0;
  const scan = s => { const m = String(s || '').match(re); if (m) c += m.length; };
  for (const b of exam.blocks) { scan(b.heading); scan(b.dir); scan(b.title); scan(b.text); for (const q2 of b.items) { scan(q2.q); scan(q2.answer); q2.choices.forEach(scan); } }
  if ($('#smFindCount')) $('#smFindCount').textContent = c ? c + ' khớp' : '0 khớp';
  return;
 }
 // Live exam header fields (zero cursor loss!)
 if (['smHeadSchool', 'smHeadTitle', 'smHeadYear', 'smHeadCode', 'smHeadMins', 'smHeadSubCustom'].includes(id)) {
  if (id === 'smHeadSchool') exam.school = el.value;
  else if (id === 'smHeadTitle') exam.title = el.value || 'ĐỀ KIỂM TRA';
  else if (id === 'smHeadYear') exam.year = el.value;
  else if (id === 'smHeadCode') exam.code = el.value || '101';
  else if (id === 'smHeadMins') exam.mins = Math.max(1, Math.min(240, +el.value || 45));
  else if (id === 'smHeadSubCustom') exam.subject = el.value.toUpperCase();
  renderPaperOnly();
  return;
 }
 // Live office text fields (zero cursor loss!)
 if (['smLayFootTxt', 'smLayHeadTxt', 'smLayWatermark', 'smLayEndMark', 'smLayDept', 'smLaySignTitles'].includes(id)) {
  const L = sampleLayout(exam);
  if (id === 'smLayFootTxt') L.footerText = el.value;
  else if (id === 'smLayHeadTxt') L.headerText = el.value;
  else if (id === 'smLayWatermark') L.watermark = el.value;
  else if (id === 'smLayEndMark') L.endMark = el.value;
  else if (id === 'smLayDept') L.dept = el.value;
  else if (id === 'smLaySignTitles') {
   const parts = el.value.split('|').map(s => s.trim());
   L.signTitles = [parts[0] || 'Người ra đề', parts[1] || 'Tổ trưởng chuyên môn', parts[2] || 'Ban Giám hiệu duyệt'];
  }
  exam.sample.layout = L;
  renderPaperOnly();
 }
});

document.addEventListener('change', async ev => {
 const el = ev.target, id = el.id;
 if (id === 'smLogoInput' && el.files?.[0] && exam?.sample) {
  try {
   const logo = await readLogoFile(el.files[0]);
   const L = sampleLayout(exam);
   Object.assign(L, logo);
   exam.sample.layout = L;
   render();
   notify('Đã gắn Logo trường vào đầu trang.');
  } catch (err) { notify(err.message); }
  el.value = '';
  return;
 }
 if (id === 'smBackupInput' && el.files?.[0]) {
  try {
   const data = JSON.parse(await el.files[0].text());
   if (data?.app !== 'EduOffice' && data?.app !== 'EngTest') throw Error('Tệp không đúng định dạng sao lưu EduOffice.');
   if (data.profile) { profile = data.profile; put('profile', profile); updateProfile(); }
   if (Array.isArray(data.saved)) { const ids = new Set(data.saved.map(x => x.savedId)); saved = [...data.saved, ...saved.filter(x => !ids.has(x.savedId))]; put('saved', saved); }
   if (Array.isArray(data.custom)) { const ids = new Set(data.custom.map(x => x.id)); custom = [...data.custom, ...custom.filter(x => !ids.has(x.id))]; put('custom', custom); }
   if (Array.isArray(data.officePresets)) { const ids = new Set(data.officePresets.map(x => x.id)); put(officePresetsKey, [...data.officePresets, ...getOfficePresets().filter(x => !ids.has(x.id))]); }
   if (data.sampleDraft && sampleValid(data.sampleDraft)) put(sampleDraftKey, data.sampleDraft);
   render();
   notify('Đã khôi phục dữ liệu thành công từ tệp JSON.');
  } catch (err) { notify('Lỗi khôi phục: ' + (err.message || 'Tệp JSON không hợp lệ.')); }
  el.value = '';
  return;
 }
 if (!exam?.sample) return;
 // Live layout selects & checkboxes
 const layMap = {
  smLayPage: () => { const L = sampleLayout(exam); L.showPageNum = el.checked; return L; },
  smLayFootLine: () => { const L = sampleLayout(exam); L.footerLine = el.checked; return L; },
  smLayHeadLine: () => { const L = sampleLayout(exam); L.headerLine = el.checked; return L; },
  smLayScore: () => { const L = sampleLayout(exam); L.scoreBox = el.checked; return L; },
  smLaySheet: () => { const L = sampleLayout(exam); L.answerSheet = el.checked; return L; },
  smLayTwoCol: () => { const L = sampleLayout(exam); L.twoCol = el.checked; return L; },
  smLayNumFmt: () => { const L = sampleLayout(exam); L.pageNumFormat = el.value; return L; },
  smLayLineStyle: () => { const L = sampleLayout(exam); L.footerLine = el.value !== 'none'; if (el.value !== 'none') L.footerLineStyle = el.value; return L; },
  smLayFootAlign: () => { const L = sampleLayout(exam); L.footerAlign = el.value; return L; },
  smLayBorder: () => { const L = sampleLayout(exam); L.pageBorder = el.value; return L; },
  smLayHeadStyle: () => { const L = sampleLayout(exam); L.headerStyle = el.value; return L; },
  smLayStudent: () => { const L = sampleLayout(exam); L.studentInfo = el.value; return L; },
  smLaySign: () => { const L = sampleLayout(exam); L.signBox = el.value; return L; },
  smLayFont: () => { const L = sampleLayout(exam); L.fontFamily = el.value; return L; },
  smLaySize: () => { const L = sampleLayout(exam); L.fontSize = +el.value || 12; return L; },
  smLaySpace: () => { const L = sampleLayout(exam); L.lineSpace = el.value; return L; },
  smLayMargin: () => { const L = sampleLayout(exam); L.marginPreset = el.value; return L; },
  smLayChoiceCols: () => { const L = sampleLayout(exam); L.choiceCols = el.value; return L; },
  smLayPrefix: () => { const L = sampleLayout(exam); L.qPrefix = el.value; return L; },
  smLayMcPts: () => { const L = sampleLayout(exam); L.mcPoints = +el.value || 0; return L; },
  smLayOpenPts: () => { const L = sampleLayout(exam); L.openPoints = +el.value || 0; return L; },
  smLayShowPts: () => { const L = sampleLayout(exam); L.showPoints = el.checked; return L; }
 };
 if (layMap[id]) {
  exam.sample.layout = layMap[id]();
  render();
 }
});
