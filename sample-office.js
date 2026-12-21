/* Office formatting presets, 4-tab Page/Office dialog, 4-tab Text/Tools/Backup dialog,
   Logo PNG handling, Answer Sheet builder, Excel CSV / Azota / Quizizz exporters. */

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
  id: 'default',
  name: 'Mặc định (Đề thi gọn)',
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
  desc: 'Quốc hiệu / Sở GD&ĐT, SBD + Phòng thi, khung chữ ký duyệt đề, lề hành chính, kèm phiếu tô.',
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

 // Build a unified flat table with `cols` blocks of (Câu, A, B, C, D)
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

/* ---------- 4-Tab Office & Page Setup Dialog ---------- */

function sampleOfficeDialog(initialTab = 0) {
 if (!exam?.sample) return notify('Hãy chuyển sang chế độ Từ file đề mẫu để cấu hình.');
 const L = sampleLayout(exam);
 const sel = (name, label, opts, cur) =>
  '<label>' + label + '<select class="control" name="' + name + '">' +
  opts.map(([v, t]) => '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(t) + '</option>').join('') +
  '</select></label>';

 let logoDraft = { logoData: L.logoData || '', logoW: L.logoW || 0, logoH: L.logoH || 0 };
 const signTitles = Array.isArray(L.signTitles) && L.signTitles.length === 3
  ? L.signTitles
  : ['Người ra đề', 'Tổ trưởng chuyên môn', 'Ban Giám hiệu duyệt'];

 const tabButtons = ['Đầu đề & Chữ ký', 'Trang in & Đường kẻ', 'Chữ, Cột & Phiếu tô', 'Mẫu lưu sẵn']
  .map((t, idx) => '<button type="button" data-otab="' + idx + '" aria-selected="' + (idx === initialTab) + '">' + t + '</button>')
  .join('');

 const body = `
  <div class="sm-modal-tabs" role="tablist">${tabButtons}</div>

  <div class="sm-tab-pane" data-opane="0" ${initialTab === 0 ? '' : 'hidden'}>
   <div class="sm-office-group">
    <h4>Cơ quan chủ quản, Kiểu đầu đề &amp; Logo trường</h4>
    <div class="dc-grid">
     ${input('Sở / Phòng GD&ĐT (tùy chọn)', 'dept', L.dept, 'maxlength="90" placeholder="Ví dụ: SỞ GD&ĐT BÌNH ĐỊNH"')}
     ${sel('headerStyle', 'Kiểu khung tiêu đề đầu đề', [
      ['exam', 'Mẫu đề thi chuẩn (Trường | Đề kiểm tra)'],
      ['official', 'Mẫu hành chính (Sở/Trường | Quốc hiệu CHXHCN VN)']
     ], L.headerStyle)}
    </div>
    <div class="sm-logo-row">
     <div id="smLogoPrev" class="sm-logo-prev">${L.logoData ? '<img src="' + L.logoData + '" alt="Logo">' : '<span>Chưa có logo</span>'}</div>
     <div class="sm-logo-actions">
      <input type="file" id="smLogoInput" accept="image/png,image/jpeg,image/webp" hidden>
      <button type="button" class="btn sm" id="smLogoBtn">${icon('folder')}Chọn ảnh Logo trường</button>
      <button type="button" class="subtle" id="smLogoClear" ${L.logoData ? '' : 'hidden'}>Xóa logo</button>
      <small class="muted">PNG/JPG, tự thu gọn nhẹ để nhúng vào xem trước A4, PDF và Word (.docx).</small>
     </div>
    </div>
   </div>

   <div class="sm-office-group">
    <h4>Thông tin học sinh, Điểm &amp; Khung chữ ký duyệt đề</h4>
    <div class="dc-grid">
     ${sel('studentInfo', 'Dòng thông tin học sinh', [
      ['basic', 'Họ tên & Lớp'],
      ['sbd', 'Họ tên, SBD, Phòng thi & Lớp'],
      ['none', 'Ẩn dòng họ tên']
     ], L.studentInfo)}
     <label class="checkline sm-chk-cell"><input type="checkbox" name="scoreBox" ${L.scoreBox ? 'checked' : ''}>Thêm bảng Điểm &amp; Lời phê giáo viên</label>
    </div>
    <div class="dc-grid">
     ${sel('signBox', 'Khung chữ ký duyệt đề (cuối đề)', [
      ['none', 'Không hiển thị'],
      ['2col', '2 cột (Người ra đề · Tổ trưởng CM)'],
      ['3col', '3 cột (Người ra đề · Tổ trưởng CM · BGH duyệt)']
     ], L.signBox)}
     ${input('Chức danh 1 / 2 / 3 (ngăn cách bằng dấu |)', 'signTitles', signTitles.join(' | '), 'maxlength="140"')}
    </div>
   </div>
  </div>

  <div class="sm-tab-pane" data-opane="1" ${initialTab === 1 ? '' : 'hidden'}>
   <div class="sm-office-group">
    <h4>Đánh số trang &amp; Đường kẻ chân trang (Footer)</h4>
    <div class="dc-grid">
     <label class="checkline sm-chk-cell"><input type="checkbox" name="showPageNum" ${L.showPageNum ? 'checked' : ''}>Hiển thị số trang</label>
     ${sel('pageNumFormat', 'Kiểu đánh số trang', [
      ['vn-code', 'Trang 1/3 - Mã đề thi'],
      ['vn', 'Trang 1 / 3'],
      ['slash', '1 / 3'],
      ['simple', 'Trang 1'],
      ['en', 'Page 1 of 3']
     ], L.pageNumFormat)}
    </div>
    <div class="dc-grid">
     ${sel('footerLineStyle', 'Đường kẻ chân trang', [
      ['none', 'Không kẻ đường'],
      ['single', 'Nét liền mỏng'],
      ['double', 'Nét đôi'],
      ['dashed', 'Nét đứt']
     ], L.footerLine ? L.footerLineStyle : 'none')}
     ${sel('footerAlign', 'Căn lề số trang', [
      ['right', 'Căn phải'],
      ['center', 'Căn giữa'],
      ['left', 'Căn trái']
     ], L.footerAlign)}
    </div>
    ${input('Ghi chú chân trang (bên trái)', 'footerText', L.footerText, 'maxlength="120" placeholder="Ví dụ: Học sinh không được sử dụng tài liệu"')}
   </div>

   <div class="sm-office-group">
    <h4>Đầu trang (Header), Viền trang A4, Watermark &amp; Dòng kết thúc</h4>
    <div class="dc-grid">
     ${input('Tiêu đề đầu trang (lặp lại mỗi trang)', 'headerText', L.headerText, 'maxlength="120" placeholder="Ví dụ: Đề kiểm tra học kỳ II – Năm học 2026-2027"')}
     <label class="checkline sm-chk-cell"><input type="checkbox" name="headerLine" ${L.headerLine ? 'checked' : ''}>Đường kẻ ngang dưới đầu trang</label>
    </div>
    <div class="dc-grid">
     ${sel('pageBorder', 'Đóng khung viền trang A4', [
      ['none', 'Không đóng khung'],
      ['single', 'Khung nét đơn'],
      ['double', 'Khung nét đôi']
     ], L.pageBorder)}
     ${input('Chữ chìm (Watermark)', 'watermark', L.watermark, 'maxlength="40" placeholder="Ví dụ: BẢN NHÁP, NỘI BỘ"')}
    </div>
    ${input('Dòng kết thúc đề (để trống để ẩn)', 'endMark', L.endMark, 'maxlength="150" placeholder="— HẾT — hoặc — THE END —"')}
    <div class="chiprow sm-end-presets">
     <button type="button" data-end="— THE END —">— THE END —</button>
     <button type="button" data-end="— HẾT —">— HẾT —</button>
     <button type="button" data-end="--- HẾT --- (Thí sinh không được sử dụng tài liệu. Giám thị không giải thích gì thêm.)">--- HẾT --- (Kèm ghi chú giám thị)</button>
    </div>
   </div>
  </div>

  <div class="sm-tab-pane" data-opane="2" ${initialTab === 2 ? '' : 'hidden'}>
   <div class="sm-office-group">
    <h4>Phông chữ, Cỡ chữ, Giãn dòng &amp; Lề trang A4</h4>
    <div class="dc-grid">
     ${sel('fontFamily', 'Phông chữ văn bản', [
      ['Times New Roman', 'Times New Roman (Chuẩn hành chính)'],
      ['Arial', 'Arial (Rõ nét, hiện đại)'],
      ['Calibri', 'Calibri (Gọn nhẹ)'],
      ['Cambria', 'Cambria (Sách giáo khoa)']
     ], L.fontFamily)}
     ${sel('fontSize', 'Cỡ chữ', [
      ['11', '11 pt (Gọn)'],
      ['12', '12 pt (Chuẩn)'],
      ['13', '13 pt (Rõ)'],
      ['14', '14 pt (Lớn)']
     ], L.fontSize)}
    </div>
    <div class="dc-grid">
     ${sel('lineSpace', 'Giãn dòng', [
      ['tight', 'Chặt (1.15)'],
      ['normal', 'Chuẩn (1.25)'],
      ['loose', 'Thoáng (1.40)']
     ], L.lineSpace)}
     ${sel('marginPreset', 'Lề trang A4', [
      ['exam', 'Đề thi gọn (15mm)'],
      ['official', 'Hành chính VN (Trái 30mm)'],
      ['wide', 'Đều 4 cạnh (20mm)']
     ], L.marginPreset)}
    </div>
   </div>

   <div class="sm-office-group">
    <h4>Chia cột tiết kiệm giấy, Nhãn câu &amp; Phiếu tô trắc nghiệm</h4>
    <div class="dc-grid">
     ${sel('choiceCols', 'Bố cục đáp án A–D', [
      ['auto', 'Tự động theo độ dài đáp án'],
      ['4', 'Luôn 4 cột (1 hàng A B C D)'],
      ['2', 'Luôn 2 cột (A B / C D)'],
      ['1', 'Luôn 1 cột (xếp dọc)']
     ], L.choiceCols)}
     ${sel('qPrefix', 'Kiểu đánh nhãn câu hỏi', [
      ['Question', 'Question 1: (Tiếng Anh)'],
      ['Câu', 'Câu 1: (Tiếng Việt)'],
      ['num', '1. (Chỉ số thứ tự)']
     ], L.qPrefix)}
    </div>
    <div class="dc-grid">
     <label class="checkline sm-chk-cell"><input type="checkbox" name="twoCol" ${L.twoCol ? 'checked' : ''}>Chia 2 cột trang A4 (tiết kiệm giấy in)</label>
     <label class="checkline sm-chk-cell"><input type="checkbox" name="answerSheet" ${L.answerSheet ? 'checked' : ''}>Kèm trang Phiếu tô trắc nghiệm cuối đề</label>
    </div>
   </div>
  </div>

  <div class="sm-tab-pane" data-opane="3" ${initialTab === 3 ? '' : 'hidden'}>
   <div class="sm-office-group">
    <h4>Mẫu định dạng có sẵn &amp; Mẫu của bạn</h4>
    <p class="dc-muted" style="margin-top:0">Bấm chọn để áp dụng ngay toàn bộ lề, đầu trang, chân trang, chữ ký và bố cục trang in.</p>
    <div id="smPresetList" class="sm-preset-list"></div>
    <div class="dc-row" style="margin-top:14px">
     <input class="control" id="smNewPresetName" placeholder="Đặt tên để lưu cấu hình hiện tại làm mẫu riêng…" maxlength="50" style="flex:1">
     <button type="button" class="btn sm" id="smSavePreset">${icon('save')}Lưu mẫu mới</button>
    </div>
   </div>
  </div>`;

 const extra = '<button type="button" class="subtle" id="smResetLayout">Khôi phục mặc định</button>';
 modal('Định dạng trang in & Văn phòng', body, 'Áp dụng', v => {
  const fl = v.footerLineStyle !== 'none';
  const parts = String(v.signTitles || '').split('|').map(s => s.trim());
  exam.sample.layout = {
   ...sampleLayout(exam),
   dept: (v.dept || '').trim(),
   headerStyle: v.headerStyle,
   logoData: logoDraft.logoData,
   logoW: logoDraft.logoW,
   logoH: logoDraft.logoH,
   studentInfo: v.studentInfo,
   scoreBox: !!v.scoreBox,
   signBox: v.signBox,
   signTitles: [parts[0] || 'Người ra đề', parts[1] || 'Tổ trưởng chuyên môn', parts[2] || 'Ban Giám hiệu duyệt'],
   showPageNum: !!v.showPageNum,
   pageNumFormat: v.pageNumFormat,
   footerAlign: v.footerAlign,
   footerLine: fl,
   footerLineStyle: fl ? v.footerLineStyle : 'single',
   footerText: (v.footerText || '').trim(),
   headerText: (v.headerText || '').trim(),
   headerLine: !!v.headerLine,
   pageBorder: v.pageBorder,
   watermark: (v.watermark || '').trim(),
   endMark: (v.endMark || '').trim(),
   fontFamily: v.fontFamily,
   fontSize: +v.fontSize || 12,
   lineSpace: v.lineSpace,
   marginPreset: v.marginPreset,
   choiceCols: v.choiceCols,
   qPrefix: v.qPrefix,
   twoCol: !!v.twoCol,
   answerSheet: !!v.answerSheet
  };
  render();
  notify('Đã áp dụng định dạng trang in cho xem trước A4, bản in PDF và file Word.');
 }, extra, true);
 $('#modal').classList.add('dc-dialog');

 // Tab switching
 $$('[data-otab]').forEach(btn => btn.onclick = () => {
  const idx = btn.dataset.otab;
  $$('[data-otab]').forEach(b => b.setAttribute('aria-selected', String(b === btn)));
  $$('[data-opane]').forEach(p => p.hidden = p.dataset.opane !== idx);
 });

 // Logo upload
 $('#smLogoBtn').onclick = () => $('#smLogoInput').click();
 $('#smLogoInput').onchange = async ev => {
  const f = ev.target.files?.[0];
  if (!f) return;
  try {
   logoDraft = await readLogoFile(f);
   $('#smLogoPrev').innerHTML = '<img src="' + logoDraft.logoData + '" alt="Logo">';
   $('#smLogoClear').hidden = false;
  } catch (err) {
   notify(err.message);
  }
 };
 $('#smLogoClear').onclick = () => {
  logoDraft = { logoData: '', logoW: 0, logoH: 0 };
  $('#smLogoPrev').innerHTML = '<span>Chưa có logo</span>';
  $('#smLogoClear').hidden = true;
 };

 $$('[data-end]').forEach(b => b.onclick = () => { $('[name=endMark]').value = b.dataset.end; });

 $('#smResetLayout').onclick = () => {
  exam.sample.layout = defaultSampleLayout();
  $('#modal').close();
  render();
  notify('Đã khôi phục định dạng trang in mặc định.');
 };

 function renderPresets() {
  const userList = getOfficePresets();
  const rows = [
   ...builtInOfficePresets.map(p => ({ ...p, builtin: true })),
   ...userList.map(p => ({ ...p, builtin: false }))
  ];
  $('#smPresetList').innerHTML = rows.map(p => `
   <div class="sm-preset-item">
    <div><b>${esc(p.name)}</b><small>${esc(p.desc || 'Mẫu định dạng do bạn lưu')}</small></div>
    <div class="flex">
     <button type="button" class="btn sm" data-apply-preset="${esc(p.id)}">Áp dụng</button>
     ${p.builtin ? '' : '<button type="button" class="ico danger" data-del-preset="' + esc(p.id) + '" title="Xóa mẫu">' + icon('trash') + '</button>'}
    </div>
   </div>`).join('');
  $$('[data-apply-preset]').forEach(b => b.onclick = () => {
   applyOfficePreset(b.dataset.applyPreset);
   $('#modal').close();
  });
  $$('[data-del-preset]').forEach(b => b.onclick = () => {
   const next = getOfficePresets().filter(x => x.id !== b.dataset.delPreset);
   put(officePresetsKey, next);
   renderPresets();
   notify('Đã xóa mẫu định dạng.');
  });
 }
 renderPresets();

 $('#smSavePreset').onclick = () => {
  const name = $('#smNewPresetName').value.trim();
  if (!name) return notify('Hãy nhập tên cho mẫu định dạng.');
  const fd = Object.fromEntries(new FormData($('#form')));
  const fl = fd.footerLineStyle !== 'none';
  const parts = String(fd.signTitles || '').split('|').map(s => s.trim());
  const savedLayout = {
   ...sampleLayout(exam),
   dept: (fd.dept || '').trim(),
   headerStyle: fd.headerStyle,
   studentInfo: fd.studentInfo,
   scoreBox: !!fd.scoreBox,
   signBox: fd.signBox,
   signTitles: [parts[0] || 'Người ra đề', parts[1] || 'Tổ trưởng chuyên môn', parts[2] || 'Ban Giám hiệu duyệt'],
   showPageNum: !!fd.showPageNum,
   pageNumFormat: fd.pageNumFormat,
   footerAlign: fd.footerAlign,
   footerLine: fl,
   footerLineStyle: fl ? fd.footerLineStyle : 'single',
   footerText: (fd.footerText || '').trim(),
   headerText: (fd.headerText || '').trim(),
   headerLine: !!fd.headerLine,
   pageBorder: fd.pageBorder,
   watermark: (fd.watermark || '').trim(),
   endMark: (fd.endMark || '').trim(),
   fontFamily: fd.fontFamily,
   fontSize: +fd.fontSize || 12,
   lineSpace: fd.lineSpace,
   marginPreset: fd.marginPreset,
   choiceCols: fd.choiceCols,
   qPrefix: fd.qPrefix,
   twoCol: !!fd.twoCol,
   answerSheet: !!fd.answerSheet,
   logoData: '' // keep presets lightweight
  };
  const next = [{ id: 'u-' + uid(), name, desc: savedLayout.fontFamily + ' ' + savedLayout.fontSize + 'pt · ' + (savedLayout.twoCol ? '2 cột' : '1 cột'), layout: savedLayout }, ...getOfficePresets()];
  if (put(officePresetsKey, next)) {
   $('#smNewPresetName').value = '';
   renderPresets();
   notify('Đã lưu mẫu “' + name + '”.');
  }
 };
}

/* ---------- 4-Tab Text, Scoring, Split/Dedupe & Backup Tools Dialog ---------- */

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

function sampleToolsDialog(initialTab = 0) {
 const hasSample = sampleValid(exam);
 const L = hasSample ? sampleLayout(exam) : defaultSampleLayout();
 const st = hasSample ? sampleScoringStats(exam) : { mc: 0, open: 0, perMc: 0, perOpen: 0 };
 const dupes = hasSample ? findSampleDuplicates(exam) : [];

 const tabNames = ['Tìm & Sửa nhanh', 'Thang điểm', 'Tách đề & Lọc trùng', 'Sao lưu dữ liệu'];
 const tabButtons = tabNames.map((t, idx) =>
  '<button type="button" data-ttab="' + idx + '" aria-selected="' + (idx === initialTab) + '">' + t + '</button>'
 ).join('');

 const body = `
  <div class="sm-modal-tabs" role="tablist">${tabButtons}</div>

  <div class="sm-tab-pane" data-tpane="0" ${initialTab === 0 ? '' : 'hidden'}>
   ${!hasSample ? '<p class="dc-warning">Hãy nhập file đề mẫu trước để dùng công cụ sửa văn bản trên đề.</p>' : `
   <div class="sm-office-group">
    <h4>Tìm &amp; Thay thế hàng loạt (Find &amp; Replace)</h4>
    <div class="dc-grid">
     <label>Tìm cụm từ<input class="control" id="smFindTxt" placeholder="Ví dụ: Nam hoặc lỗi OCR…"></label>
     <label>Thay bằng<input class="control" id="smReplTxt" placeholder="Nội dung thay thế"></label>
    </div>
    <div class="dc-row" style="margin-top:10px">
     <label class="checkline"><input type="checkbox" id="smFindCase">Phân biệt chữ hoa / thường</label>
     <span id="smFindCount" class="muted"></span>
     <button type="button" class="btn sm primary" id="smDoReplace">Thay thế tất cả</button>
    </div>
   </div>
   <div class="sm-office-group">
    <h4>Làm sạch &amp; Chuẩn hóa văn bản (1-click)</h4>
    <p class="dc-muted" style="margin-top:0">Tự động xóa khoảng trắng thừa, ký tự ẩn từ PDF/OCR, chuẩn hóa dấu gạch chân chỗ trống và đánh lại số thứ tự câu 1..N.</p>
    <div class="flex" style="flex-wrap:wrap;gap:10px">
     <button type="button" class="btn sm" id="smRunClean">${icon('sparkles')}Chuẩn hóa toàn bộ văn bản</button>
     <button type="button" class="btn sm" id="smRunRenumber">${icon('list')}Đánh lại số câu 1..N</button>
    </div>
   </div>`}
  </div>

  <div class="sm-tab-pane" data-tpane="1" ${initialTab === 1 ? '' : 'hidden'}>
   ${!hasSample ? '<p class="dc-warning">Hãy nhập file đề mẫu trước để chia thang điểm.</p>' : `
   <div class="sm-office-group">
    <h4>Chia thang điểm tự động cho đề hiện tại</h4>
    <p class="dc-muted" style="margin-top:0">Đề hiện có <b>${st.mc} câu trắc nghiệm</b>${st.open ? ' và <b>' + st.open + ' câu tự luận</b>' : ''}.</p>
    <div class="dc-grid">
     <label>Điểm phần Trắc nghiệm<input class="control" id="smMcPts" type="number" step="0.5" min="0" max="100" value="${st.open ? L.mcPoints : (L.mcPoints + L.openPoints || 10)}"></label>
     <label>Điểm phần Tự luận<input class="control" id="smOpenPts" type="number" step="0.5" min="0" max="100" value="${st.open ? L.openPoints : 0}" ${st.open ? '' : 'disabled'}></label>
    </div>
    <label class="checkline" style="margin-top:10px"><input type="checkbox" id="smShowPts" ${L.showPoints ? 'checked' : ''}>Tự động ghi số điểm vào tiêu đề mỗi phần &amp; bảng đáp án</label>
    <p id="smPtsPreview" class="dc-preview" style="margin-top:12px"></p>
    <div class="dc-row" style="margin-top:10px"><span></span><button type="button" class="btn sm primary" id="smApplyPts">Áp dụng thang điểm</button></div>
   </div>`}
  </div>

  <div class="sm-tab-pane" data-tpane="2" ${initialTab === 2 ? '' : 'hidden'}>
   ${!hasSample ? '<p class="dc-warning">Hãy nhập file đề mẫu trước để lọc trùng hoặc tách đề.</p>' : `
   <div class="sm-office-group">
    <h4>Kiểm tra &amp; Lọc câu trùng lặp (sau khi gộp file)</h4>
    <div id="smDupeBox">${dupes.length
     ? '<p class="dc-warning">Phát hiện <b>' + dupes.length + ' câu trùng lặp</b>: ' + dupes.slice(0, 5).map(d => 'Câu ' + d.n + ' trùng Câu ' + d.firstN).join(', ') + (dupes.length > 5 ? '…' : '') + '.</p><button type="button" class="btn sm" id="smRemoveDupes">' + icon('trash') + 'Xóa ' + dupes.length + ' câu trùng &amp; đánh lại số</button>'
     : '<p class="dc-private" style="margin-top:0">' + icon('check') + 'Không phát hiện câu hỏi trùng lặp trong đề hiện tại.</p>'}</div>
   </div>
   <div class="sm-office-group">
    <h4>Tách 1 đề lớn thành nhiều đề nhỏ không trùng câu (.zip)</h4>
    <p class="dc-muted" style="margin-top:0">Hữu ích khi bạn tải lên 1 ngân hàng nhiều câu (ví dụ 60–100 câu) và muốn chia thành nhiều đề ngắn riêng biệt.</p>
    <div class="dc-grid">
     <label>Số đề muốn tách (2–10)<input class="control" id="smSplitNum" type="number" min="2" max="10" value="2"></label>
     <label>Mã đề bắt đầu<input class="control" id="smSplitCode" value="${esc(exam.code || '101')}" maxlength="6"></label>
    </div>
    <p id="smSplitInfo" class="muted" style="margin:6px 0 10px"></p>
    <button type="button" class="btn sm primary" id="smDoSplit">${icon('download')}Tách đề &amp; Tải gói ZIP</button>
   </div>`}
  </div>

  <div class="sm-tab-pane" data-tpane="3" ${initialTab === 3 ? '' : 'hidden'}>
   <div class="sm-office-group">
    <h4>Sao lưu &amp; Khôi phục toàn bộ dữ liệu EngTest (.json)</h4>
    <p class="dc-muted" style="margin-top:0">Xuất toàn bộ Kho đề thi (${saved.length} đề), Ngân hàng câu cá nhân (${custom.length} câu), Thông tin giáo viên, Đề mẫu đang soạn và Mẫu định dạng văn phòng thành 1 tệp <code>.json</code> để chuyển sang máy tính khác hoặc sao lưu an toàn.</p>
    <div class="flex" style="flex-wrap:wrap;gap:10px;margin-top:10px">
     <button type="button" class="btn sm primary" id="smExportBackup">${icon('download')}Tải tệp sao lưu (.json)</button>
     <input type="file" id="smImportBackupFile" accept=".json,application/json" hidden>
     <button type="button" class="btn sm" id="smImportBackupBtn">${icon('folder')}Khôi phục từ tệp (.json)</button>
    </div>
    <p id="smBackupMsg" class="muted" style="margin-top:10px"></p>
   </div>
  </div>`;

 modal('Công cụ văn bản & Dữ liệu', body, null, null, '', true);
 $('#modal').classList.add('dc-dialog');

 $$('[data-ttab]').forEach(btn => btn.onclick = () => {
  const idx = btn.dataset.ttab;
  $$('[data-ttab]').forEach(b => b.setAttribute('aria-selected', String(b === btn)));
  $$('[data-tpane]').forEach(p => p.hidden = p.dataset.tpane !== idx);
 });

 if (hasSample) {
  // Tab 0: Find & Replace + Clean
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function countMatches() {
   const q = $('#smFindTxt').value;
   if (!q) { $('#smFindCount').textContent = ''; return 0; }
   const re = new RegExp(escRe(q), $('#smFindCase').checked ? 'g' : 'gi');
   let count = 0;
   const scan = s => { const m = String(s || '').match(re); if (m) count += m.length; };
   for (const b of exam.blocks) {
    scan(b.heading); scan(b.dir); scan(b.title); scan(b.text);
    for (const item of b.items) { scan(item.q); scan(item.answer); item.choices.forEach(scan); }
   }
   $('#smFindCount').textContent = count ? 'Tìm thấy ' + count + ' vị trí' : 'Không tìm thấy';
   return count;
  }
  $('#smFindTxt').oninput = countMatches;
  $('#smFindCase').onchange = countMatches;
  $('#smDoReplace').onclick = () => {
   const find = $('#smFindTxt').value, repl = $('#smReplTxt').value;
   if (!find) return notify('Nhập cụm từ cần tìm.');
   const re = new RegExp(escRe(find), $('#smFindCase').checked ? 'g' : 'gi');
   let changed = 0;
   const rep = s => {
    const str = String(s || '');
    const m = str.match(re);
    if (!m) return str;
    changed += m.length;
    return str.replace(re, repl);
   };
   const applyToList = list => {
    for (const b of list) {
     b.heading = rep(b.heading); b.dir = rep(b.dir); b.title = rep(b.title);
     if (b.text !== undefined) b.text = rep(b.text);
     if (b.passage !== undefined) b.passage = rep(b.passage);
     for (const item of b.items) {
      item.q = rep(item.q);
      if (item.answer) item.answer = rep(item.answer);
      item.choices = item.choices.map(rep);
     }
    }
   };
   applyToList(exam.blocks);
   const currentChanged = changed;
   if (exam.sample.sections) applyToList(exam.sample.sections);
   if (!currentChanged) return notify('Không có vị trí nào khớp để thay thế.');
   exam.edited = true;
   render();
   countMatches();
   notify('Đã thay thế ' + currentChanged + ' vị trí trong đề.');
  };

  $('#smRunClean').onclick = () => {
   for (const b of exam.blocks) {
    b.heading = sampleCleanText(b.heading); b.dir = sampleCleanText(b.dir);
    b.title = sampleCleanText(b.title); b.text = sampleCleanText(b.text);
    for (const q of b.items) {
     q.q = sampleCleanText(q.q); q.choices = q.choices.map(sampleCleanText);
     if (q.answer) q.answer = sampleCleanText(q.answer);
    }
   }
   for (const s of exam.sample.sections || []) {
    s.heading = sampleCleanText(s.heading); s.dir = sampleCleanText(s.dir);
    s.title = sampleCleanText(s.title); s.passage = sampleCleanText(s.passage);
    for (const q of s.items) {
     q.q = sampleCleanText(q.q); q.choices = q.choices.map(sampleCleanText);
     if (q.answer) q.answer = sampleCleanText(q.answer);
    }
   }
   exam.edited = true;
   render();
   notify('Đã chuẩn hóa toàn bộ văn bản đề.');
  };

  $('#smRunRenumber').onclick = () => {
   renumberSampleExam(exam);
   exam.edited = true;
   render();
   notify('Đã đánh lại số câu liên tục từ 1 đến ' + exam.qs.length + '.');
  };

  // Tab 1: Auto Scoring
  function updatePtsPreview() {
   const mcP = +$('#smMcPts').value || 0;
   const opP = st.open ? (+$('#smOpenPts').value || 0) : 0;
   const perMc = st.mc ? mcP / st.mc : 0;
   const perOp = st.open ? opP / st.open : 0;
   $('#smPtsPreview').innerHTML = '<div><strong>Tổng: ' + dcNumber(mcP + opP) + ' điểm</strong><span>' +
    (st.mc ? 'Trắc nghiệm: ' + dcNumber(perMc) + ' điểm/câu' : '') +
    (st.mc && st.open ? ' · ' : '') +
    (st.open ? 'Tự luận: ' + dcNumber(perOp) + ' điểm/câu' : '') + '</span></div>';
  }
  $('#smMcPts').oninput = updatePtsPreview;
  $('#smOpenPts').oninput = updatePtsPreview;
  updatePtsPreview();
  $('#smApplyPts').onclick = () => {
   const lay = sampleLayout(exam);
   lay.mcPoints = +$('#smMcPts').value || 0;
   lay.openPoints = st.open ? (+$('#smOpenPts').value || 0) : 0;
   lay.showPoints = $('#smShowPts').checked;
   exam.sample.layout = lay;
   render();
   notify('Đã cập nhật thang điểm cho đề.');
  };

  // Tab 2: Dedupe & Split
  if ($('#smRemoveDupes')) {
   $('#smRemoveDupes').onclick = () => {
    const toRemove = new Set(findSampleDuplicates(exam).map(d => d.bi + ':' + d.qi));
    exam.blocks.forEach((b, bi) => {
     b.items = b.items.filter((_, qi) => !toRemove.has(bi + ':' + qi));
    });
    renumberSampleExam(exam);
    exam.edited = true;
    render();
    $('#smDupeBox').innerHTML = '<p class="dc-private" style="margin-top:0">' + icon('check') + 'Đã xóa các câu trùng lặp và đánh lại số thứ tự.</p>';
    notify('Đã lọc sạch câu trùng lặp.');
   };
  }

  function updateSplitInfo() {
   const k = Math.max(2, Math.min(10, +$('#smSplitNum').value || 2));
   const totalQ = exam.qs.length;
   const per = Math.floor(totalQ / k);
   $('#smSplitInfo').textContent = per < 1
    ? 'Đề chỉ có ' + totalQ + ' câu, không đủ để tách thành ' + k + ' đề.'
    : 'Mỗi đề sẽ gồm khoảng ' + per + ' câu (tổng ' + totalQ + ' câu, không trùng câu giữa các đề).';
   $('#smDoSplit').disabled = per < 1;
  }
  $('#smSplitNum').oninput = updateSplitInfo;
  updateSplitInfo();

  $('#smDoSplit').onclick = () => {
   const k = Math.max(2, Math.min(10, +$('#smSplitNum').value || 2));
   const startCode = ($('#smSplitCode').value || '101').trim();
   // Flatten non-cloze standalone items, or distribute sections/items round-robin into k sub-exams
   const allQ = exam.qs.map(q => clone(q));
   const buckets = Array.from({ length: k }, () => []);
   allQ.forEach((q, idx) => buckets[idx % k].push(q));
   const files = {};
   const variants = [];
   for (let i = 0; i < k; i++) {
    const code = i === 0 ? startCode : sampleNextCode(startCode, i);
    const items = buckets[i].map((q, j) => ({
     origN: q.origN || (j + 1),
     q: q.q,
     choices: q.choices.slice(),
     key: q.answer ? q.choices.indexOf(q.answer) : -1,
     answer: q.answer || '',
     open: !q.choices.length,
     ordering: !!q.ordering,
     lockChoices: false,
     level: q.level || '',
     prefix: q.prefix || ''
    }));
    const srcCfg = {
     school: exam.school,
     title: exam.title,
     year: exam.year,
     subject: exam.subject,
     g: exam.g,
     mins: exam.mins,
     fileName: exam.sample.fileName,
     options: exam.sample.options,
     layout: exam.sample.layout,
     sections: [{ id: uid(), heading: 'I. CÂU HỎI', dir: 'Choose the best answer A, B, C or D for each question.', title: '', passage: '', cloze: false, lockOrder: false, items }]
    };
    const sub = sampleBuildExam(srcCfg, exam, (Date.now() + (i + 1) * 9973) >>> 0, code);
    variants.push(sub);
    files['De-tach-Ma-' + code + '-Hoc-sinh.docx'] = midDoc(sub, false);
    files['De-tach-Ma-' + code + '-Giao-vien.docx'] = midDoc(sub, true);
   }
   files['Bang-dap-an-Excel.csv'] = buildExcelAnswerCsv(variants);
   const blob = new Blob([storedZip(files)], { type: 'application/zip' });
   const url = URL.createObjectURL(blob);
   const a = document.createElement('a');
   a.href = url;
   a.download = 'Tach-' + k + '-de-nho.zip';
   document.body.appendChild(a);
   a.click();
   a.remove();
   setTimeout(() => URL.revokeObjectURL(url), 5000);
   notify('Đã tách thành ' + k + ' đề nhỏ và tải gói ZIP.');
  };
 }

 // Tab 3: Backup & Restore JSON
 $('#smExportBackup').onclick = () => {
  const dump = {
   app: 'EngTest',
   version: 2,
   exportedAt: new Date().toISOString(),
   profile,
   saved,
   custom,
   sampleDraft: get(sampleDraftKey, null),
   officePresets: getOfficePresets()
  };
  const dateStr = new Date().toISOString().slice(0, 10);
  triggerTextDownload(JSON.stringify(dump, null, 2), 'EngTest-Sao-luu-' + dateStr + '.json', 'application/json;charset=utf-8');
  $('#smBackupMsg').textContent = 'Đã tải xuống tệp sao lưu (' + saved.length + ' đề, ' + custom.length + ' câu cá nhân, ' + getOfficePresets().length + ' mẫu văn phòng).';
 };
 $('#smImportBackupBtn').onclick = () => $('#smImportBackupFile').click();
 $('#smImportBackupFile').onchange = async ev => {
  const f = ev.target.files?.[0];
  if (!f) return;
  try {
   const data = JSON.parse(await f.text());
   if (data?.app !== 'EngTest') throw Error('Tệp không đúng định dạng sao lưu của EngTest.');
   const sCount = Array.isArray(data.saved) ? data.saved.length : 0;
   const cCount = Array.isArray(data.custom) ? data.custom.length : 0;
   const pCount = Array.isArray(data.officePresets) ? data.officePresets.length : 0;
   if (data.profile) { profile = data.profile; put('profile', profile); updateProfile(); }
   if (Array.isArray(data.saved)) {
    const ids = new Set(data.saved.map(x => x.savedId));
    saved = [...data.saved, ...saved.filter(x => !ids.has(x.savedId))];
    put('saved', saved);
   }
   if (Array.isArray(data.custom)) {
    const ids = new Set(data.custom.map(x => x.id));
    custom = [...data.custom, ...custom.filter(x => !ids.has(x.id))];
    put('custom', custom);
   }
   if (Array.isArray(data.officePresets)) {
    const ids = new Set(data.officePresets.map(x => x.id));
    put(officePresetsKey, [...data.officePresets, ...getOfficePresets().filter(x => !ids.has(x.id))]);
   }
   if (data.sampleDraft && sampleValid(data.sampleDraft)) {
    put(sampleDraftKey, data.sampleDraft);
   }
   render();
   $('#smBackupMsg').textContent = 'Đã khôi phục thành công: ' + sCount + ' đề thi, ' + cCount + ' câu cá nhân, ' + pCount + ' mẫu định dạng.';
   notify('Đã khôi phục dữ liệu từ tệp sao lưu.');
  } catch (err) {
   $('#smBackupMsg').textContent = 'Lỗi: ' + (err.message || 'Không đọc được tệp JSON.');
  }
  ev.target.value = '';
 };
}
