/* Sample exam import, review, shuffling (answers & questions), preview, and batch Word export. */
const sampleDraftKey = 'sampleDraft';
let sampleInspTab = 0;

const sampleSubjects = [
 'TOÁN HỌC', 'NGỮ VĂN', 'TIẾNG ANH', 'VẬT LÝ', 'HÓA HỌC', 'SINH HỌC',
 'LỊCH SỬ', 'ĐỊA LÝ', 'GDKT & PHÁP LUẬT', 'TIN HỌC', 'KHOA HỌC TỰ NHIÊN',
 'CÔNG NGHỆ', 'GDCD', 'TỔNG HỢP'
];
const isEnglishSubject = s => /tiếng\s*anh|english/i.test(String(s || ''));

const sampleFixedChoiceRe = /^(?:all\s+(?:of\s+the\s+above|are\s+correct|three)|none\s+of\s+the\s+above|tất\s+cả(?:\s+các\s+(?:đáp\s+án|phương\s+án|câu|ý)(?:\s+trên)?)?\s+đều\s+(?:đúng|sai)|không\s+có\s+(?:đáp\s+án|phương\s+án)\s+nào\s+đúng)\.?$/i;
const sampleLetterRefChoiceRe = /\b(?:both\s+[a-d]\s+and\s+[a-d]|either\s+[a-d]\s+or\s+[a-d]|[a-d]\s+and\s+[a-d](?:\s+are\s+correct)?|cả\s+[a-d]\s+và\s+[a-d]|(?:đáp|phương)\s+án\s+[a-d]\s+và\s+[a-d])\b/i;

const sampleHeadingRe = /^(?:(?:PHẦN|PART|SECTION)\s+[A-Z0-9IVX]+|[A-D]\.\s*(?:PHẦN|PART|MULTIPLE|WRITING|READING|LANGUAGE|LISTENING|TRẮC\s+NGHIỆM|TỰ\s+LUẬN)|[IVX]{1,4}\.\s+[A-ZÀ-Ỹ])/i;
const sampleDirectiveRe = /^(?:Read\s+the\s+following|Choose\s+(?:the\s+|A,\s*B)|Mark\s+the\s+letter|Complete\s+(?:the|each)|Rewrite\s+the|Put\s+the|Arrange\s+the|Write\s+a\s+|Give\s+the\s+correct|Supply\s+the\s+correct|Fill\s+in\s+|Chọn\s+(?:đáp\s+án|phương\s+án|từ|câu)|Khoanh\s+tròn|Hãy\s+chọn|Đọc\s+(?:đoạn\s+văn|văn\s+bản|ngữ\s+liệu)|Viết\s+lại|Hoàn\s+thành|Sắp\s+xếp|Tìm\s+từ|Giải\s+các\s+bài|Trả\s+lời\s+các\s+câu|Passage\s+\d|Task\s+\d)/i;
const sampleHeaderNoiseRe = /^(?:SỞ\s+GIÁO\s+DỤC|PHÒNG\s+GIÁO\s+DỤC|TRƯỜNG\s+|ĐỀ\s+(?:KIỂM\s+TRA|THI|KHẢO\s+SÁT)|NĂM\s+HỌC|MÔN\s*[:.]|MÃ\s+ĐỀ|THỜI\s+GIAN|Đề\s+(?:kiểm\s+tra|thi)\s+có\s+\d|Họ\s+và\s+tên|Lớp\s*[:.]|SBD|Số\s+báo\s+danh|HƯỚNG\s+DẪN|CỘNG\s+HÒA\s+XÃ\s+HỘI|Độc\s+lập\s*-\s*Tự\s+do|---+$|==+$)/i;

function sampleScope(e) {
 const name = e.sample?.fileName ? e.sample.fileName.replace(/\.[^.]+$/, '') : 'Đề mẫu';
 const applied = e.sample?.applied || e.sample?.options;
 const flags = [];
 if (applied?.shuffleAnswers) flags.push('Đảo đáp án');
 if (applied?.shuffleQuestions) flags.push('Đảo câu');
 return 'Từ đề mẫu · ' + name + (flags.length ? ' · ' + flags.join(', ') : '');
}

function sampleAutoName(e) {
 const base = e.sample?.fileName ? e.sample.fileName.replace(/\.[^.]+$/, '') : 'Đề mẫu';
 return (e.title || 'ĐỀ KIỂM TRA') + ' · ' + base + ' · Mã ' + e.code;
}

function sampleCleanText(raw) {
 return String(raw || '')
  .replace(/\r\n?/g, '\n')
  .replace(/[\u200b-\u200d\ufeff\u00ad]/g, '')
  .replace(/[“”]/g, '"')
  .replace(/[‘’]/g, "'")
  .replace(/[‐‑–]/g, '-')
  .replace(/\t+/g, ' ')
  .replace(/[ \u00a0]{2,}/g, ' ')
  .replace(/\b(Question|Câu|Cau)(\d{1,3})\b/gi, '$1 $2')
  .replace(/(^|\s)(\*?[A-D]\.)(?=[A-Za-zÀ-ỹ0-9])/gm, '$1$2 ')
  .replace(/\((\d{1,3})\)\s*(?:_{2,}|\.{3,}|…+)/g, '($1) _______')
  .replace(/[ \t]+$/gm, '')
  .replace(/\n{3,}/g, '\n\n')
  .trim();
}

function samplePageNumLabel(e, pageNo, totalPages, key) {
 const L = sampleLayout(e);
 if (!L.showPageNum) return '';
 const staff = key ? ' - Giáo viên' : '';
 switch (L.pageNumFormat) {
  case 'vn': return 'Trang ' + pageNo + ' / ' + totalPages + staff;
  case 'slash': return pageNo + ' / ' + totalPages + staff;
  case 'simple': return 'Trang ' + pageNo + staff;
  case 'en': return 'Page ' + pageNo + ' of ' + totalPages + (key ? ' - Teacher' : '');
  default: return 'Trang ' + pageNo + '/' + totalPages + ' - Mã đề thi ' + e.code + staff;
 }
}

function blankSample(g = 10, subject = 'TOÁN HỌC') {
 const grade = midGrades.includes(g) ? g : 10;
 const school = profile.school || 'TRƯỜNG ...........................................';
 const isEn = isEnglishSubject(subject);
 const layout = { ...defaultSampleLayout(), qPrefix: isEn ? 'Question' : 'Câu', endMark: isEn ? '— THE END —' : '— HẾT —' };
 return {
  mid: true,
  sample: {
   fileName: '',
   options: { shuffleAnswers: true, shuffleQuestions: false, keepFixedChoices: true },
   layout,
   sections: []
  },
  g: grade,
  subject,
  units: [],
  blocks: [],
  qs: [],
  mins: 45,
  year: '2026-2027',
  code: '101',
  name: '',
  savedId: '',
  school,
  title: 'ĐỀ KIỂM TRA',
  edited: false,
  levels: false,
  cycle: 0
 };
}

function sampleValid(e) {
 return !!(e?.sample && Array.isArray(e.blocks) && e.blocks.length > 0 && Array.isArray(e.qs) && e.qs.length > 0);
}

function readSampleDraft() {
 const e = get(sampleDraftKey, null);
 if (sampleValid(e)) return loadSample(e, e.blocks);
 return blankSample(exam?.g || 10);
}

function loadSample(base, blocks) {
 base.blocks = blocks;
 base.qs = blocks.flatMap(b => b.items || []);
 return base;
}

function sampleMeta(text) {
 const head = text.split('\n').slice(0, 20).join('\n');
 const school = head.match(/^(TRƯỜNG\s+[^\n]{3,80})$/im)?.[1]?.trim() || '';
 const title = head.match(/^(ĐỀ\s+(?:KIỂM\s+TRA|THI|KHẢO\s+SÁT)[^\n]{0,70})$/im)?.[1]?.trim() || '';
 const year = head.match(/NĂM\s+HỌC\s*[:.]?\s*([0-9]{4}\s*[-–]\s*[0-9]{4})/i)?.[1]?.replace(/\s+/g, '') || '';
 const gMatch = head.match(/(?:LỚP|KHỐI|GRADE|TOÁN|VẬT\s*LÝ|HÓA\s*HỌC|SINH\s*HỌC|LỊCH\s*SỬ|ĐỊA\s*LÝ|NGỮ\s*VĂN|TIN\s*HỌC|KHTN|GDCD|TIẾNG\s+ANH|ENGLISH)\s*(1[012]|[1-9])\b/i);
 const g = gMatch ? +gMatch[1] : 0;
 const minsMatch = head.match(/(?:Thời\s+gian(?:\s+làm\s+bài)?\s*[:.]?\s*)(\d{1,3})\s*(?:phút|minutes?)/i);
 const mins = minsMatch ? Math.max(5, Math.min(240, +minsMatch[1])) : 0;
 const codeMatch = head.match(/MÃ\s+ĐỀ(?:\s+THI)?\s*[:.]?\s*([A-Za-z0-9-]{1,6})/i);
 const code = codeMatch ? codeMatch[1].trim() : '';
 const subjectMatch = head.match(/MÔN(?:\s+THI)?\s*[:.]\s*([^\n|·]{2,45}?)(?:\s{2,}|MÃ\s+ĐỀ|THỜI\s+GIAN|$)/i);
 let subject = subjectMatch ? subjectMatch[1].trim() : '';
 if (!subject) {
  const autoSub = head.match(/\b(TOÁN(?:\s+HỌC)?|VẬT\s+LÝ|HÓA\s+HỌC|SINH\s+HỌC|LỊCH\s+SỬ|ĐỊA\s+LÝ|NGỮ\s+VĂN|TIN\s+HỌC|KHOA\s+HỌC\s+TỰ\s+NHIÊN|KHTN|GDKT\s*(?:&|VÀ)\s*PL|GDCD|CÔNG\s+NGHỆ|TIẾNG\s+ANH)(?:\s+(1[012]|[1-9]))?\b/i);
  if (autoSub) subject = autoSub[0].trim().toUpperCase();
 }
 return { school, title, year, g, mins, code, subject };
}

function sampleParse(text, manualKeys = '') {
 if (text.length > 550000) throw Error('Nội dung tệp quá dài. Hãy chia nhỏ tệp đề mẫu.');
 let s = text.replace(/\r\n?/g, '\n')
  .replace(/\u00ad/g, '')
  .replace(/[\t\u00a0 ]+/g, ' ')
  .replace(/[‐‑–]/g, '-')
  .replace(/^\s*(?:Trang|Page)\s+\d+\s*(?:\/\s*\d+)?.*$/gmi, '')
  .replace(/^\s*[-—–]{2,}\s*(?:THE\s+END|HẾT)\s*[-—–]{2,}\s*$/gmi, '')
  .replace(/(\S) +(?=(?:Question|Câu)\s*\d+\s*[:.)])/gi, '$1\n')
  .trim();

 const meta = sampleMeta(s);

 // Split out trailing answer key section if present
 const km = s.match(/^(?:(?:bảng\s+)?đáp\s*án(?:\s+và\s+(?:hướng\s+dẫn|gợi\s+ý)\s+chấm)?|answer\s*keys?|keys?)[ \t]*[:.-]?[ \t]*(?=\n|\d|$|[A-D]\s+[A-D]\b)/im);
 const keyPart = km ? s.slice(km.index + km[0].length) : '';
 const keys = { ...dcKeyMap(keyPart), ...dcKeyMap(manualKeys) };

 // Also extract open-question answers from key section if formatted like "25. Answer sentence"
 const openKeys = {};
 if (keyPart) {
  for (const line of keyPart.split('\n')) {
   const m = line.trim().match(/^(?:(?:Question|Câu)\s*)?(\d{1,3})\s*[.):-]\s*(.+)$/i);
   if (m && !/^[A-D](?:[\s.,;]|$)/i.test(m[2]) && m[2].length > 3) {
    openKeys[+m[1]] = m[2].trim();
   }
  }
 }
 if (km) s = s.slice(0, km.index).trim();

 const sections = [];
 let sec = null;
 let current = null;
 let seenQuestion = false;
 let pendingLines = [];

 function ensureSection() {
  if (!sec) {
   sec = { id: uid(), heading: '', dir: '', title: '', passage: '', cloze: false, lockOrder: false, items: [] };
   sections.push(sec);
  }
  return sec;
 }

 function flushPendingIntoPassage() {
  if (!pendingLines.length) return;
  const cleaned = pendingLines.filter(l => !sampleHeaderNoiseRe.test(l));
  pendingLines = [];
  if (!cleaned.length) return;
  const target = ensureSection();
  // If first line looks like a short title (no ending period, < 85 chars) and there are more lines
  if (!target.passage && !target.title && cleaned.length >= 2 && cleaned[0].length < 85 && !/[.?!:]$/.test(cleaned[0]) && !/^\(\d+\)/.test(cleaned[0])) {
   target.title = cleaned.shift();
  }
  const body = cleaned.join('\n').trim();
  if (body) {
   target.passage = target.passage ? target.passage + '\n' + body : body;
  }
 }

 function flushQuestion() {
  if (!current) return;
  const { no, level } = current;
  let chunk = current.body.join('\n').trim();
  current = null;

  // Detect inline answer key annotations
  const answer = chunk.match(/(?:^|\n|\s)(?:đáp\s*án|dap\s*an|answer|key|correct\s+answer|ans\.?)(?:\s*[:=-]\s*|\s+(?=[ABCD]\s*$))([A-D])\b/i);
  if (answer) chunk = chunk.substring(0, answer.index).trim();
  const lineKey = chunk.match(/\s*\[([A-D])\]\s*$/i);
  if (lineKey) chunk = chunk.substring(0, lineKey.index).trim();

  // Detect A, B, C, D choices (lookbehind avoids consuming trailing space before next option)
  const marks = [];
  for (const m of chunk.matchAll(/(?<=^|\s)(\*|✓|✔)?[\[(]?([ABCD])(?:\s*[.．):\]：]|(?=\s*[-–]\s))(?:\s*(\*|✓|✔))?/g)) {
   if (m[2] === ABCD[marks.length]) marks.push(m);
  }

  const target = ensureSection();

  if (marks.length === 4) {
   const stem = chunk.slice(0, marks[0].index).trim();
   let key = -1;
   const choices = Array.from({ length: 4 }, (_, i) => {
    const m = marks[i];
    let val = chunk.slice(m.index + m[0].length, marks[i + 1]?.index ?? chunk.length).trim();
    if (m[1] || m[3] || /[✓✔*]\s*$/.test(val)) key = i;
    return val.replace(/[✓✔*]\s*$/, '').replace(/\s+/g, ' ').trim();
   });
   const inline = (answer || lineKey)?.[1]?.toUpperCase();
   key = keys[no] ?? (inline ? ABCD.indexOf(inline) : key);
   const ordering = /(?:^|\n)a\.\s+.+\n+b\.\s+/i.test(stem);
   target.items.push({
    origN: no,
    q: ordering ? stem : stem.replace(/\s+/g, ' '),
    choices,
    key: Number.isInteger(key) && key >= 0 && key < 4 ? key : -1,
    answer: key >= 0 && key < 4 ? choices[key] : '',
    open: false,
    ordering,
    lockChoices: false,
    level: level || '',
    prefix: ''
   });
  } else {
   // Open / writing / rewrite question
   const arrow = chunk.match(/\n?\s*(?:→|->|=>)\s*([^\n_.]*)[._\s]*$/);
   let stem = chunk;
   let prefix = '';
   if (arrow) {
    stem = chunk.slice(0, arrow.index).trim();
    prefix = arrow[1].trim();
   }
   const suggested = openKeys[no] || '';
   if (stem || prefix) {
    target.items.push({
     origN: no,
     q: stem,
     choices: [],
     key: -1,
     answer: suggested,
     open: true,
     ordering: false,
     lockChoices: true,
     level: level || '',
     prefix
    });
   }
  }
 }

 const rawLines = s.split('\n');
 for (const raw of rawLines) {
  let line = raw.trim();
  if (!line) continue;

  // Strip optional level tag (NB)/(TH)/(VD) while remembering it
  let level = '';
  const lvl = line.match(/^\((NB|TH|VD|VDC)\)\s*/i);
  if (lvl) {
   level = lvl[1].toUpperCase();
   line = line.slice(lvl[0].length).trim();
  }

  // Skip leading exam header metadata before the first section or question
  if (!seenQuestion && !sec && sampleHeaderNoiseRe.test(line)) continue;

  // Detect major section heading (keep long "Part 1. Read the following..." lines as directives)
  const isPartDir = /^(?:Part|Task|Section)\s+[A-Z0-9IVX]+[.:]\s+(?:Read|Choose|Mark|Complete|Rewrite|Write|Put|Arrange|Fill|Give|Supply|Chọn|Đọc|Viết|Hoàn|Sắp)/i.test(line);
  if (sampleHeadingRe.test(line) && !isPartDir && !/^(?:Question|Câu)\s*\d/i.test(line) && line.length < 110) {
   flushQuestion();
   flushPendingIntoPassage();
   if (!sec || sec.items.length || sec.passage || sec.dir) {
    sec = { id: uid(), heading: line, dir: '', title: '', passage: '', cloze: false, lockOrder: false, items: [] };
    sections.push(sec);
   } else {
    sec.heading = sec.heading ? sec.heading + ' · ' + line : line;
   }
   continue;
  }

  // Detect instruction/directive line (starts a new sub-section if current already has items)
  if ((isPartDir || sampleDirectiveRe.test(line)) && !/^(?:Question|Câu)\s*\d/i.test(line) && !/^[A-D][.):]\s/.test(line)) {
   flushQuestion();
   flushPendingIntoPassage();
   if (!sec || sec.items.length || sec.passage) {
    sec = { id: uid(), heading: '', dir: line, title: '', passage: '', cloze: false, lockOrder: false, items: [] };
    sections.push(sec);
   } else {
    sec.dir = sec.dir ? sec.dir + ' ' + line : line;
   }
   continue;
  }

  // Detect numbered question start (supports Question 1, Câu 1, Bài 1, 1.)
  const qm = line.match(/^(?:(?:Question|Câu|Cau|Bài|Bai|Q)\s*\.?\s*(\d{1,3})\b\s*[.):–-]?|(\d{1,3})\s*[.)：:-])\s*(.*)$/i);
  // Avoid matching a year or passage sentence that just happens to start with a number like "2024."
  const qNum = qm ? +(qm[1] || qm[2]) : 0;
  const isQuestionLine = qm && qNum >= 1 && qNum <= 250 && (qm[1] || qNum <= 120);

  if (isQuestionLine) {
   flushQuestion();
   flushPendingIntoPassage();
   seenQuestion = true;
   current = { no: qNum, level, body: qm[3] ? [qm[3]] : [] };
   continue;
  }

  if (current) {
   // If we already collected 4 choices (A-D) and encounter a long prose line that isn't a choice, it's probably a new passage
   const soFar = current.body.join('\n');
   const hasD = /(?:^|\s)(?:\*|✓|✔)?\s*[\[(]?D(?:\s*[.．):\]：])/.test(soFar);
   if (hasD && /[.?!]\s*$/.test(soFar) && line.length > 70 && !/^(?:đáp\s*án|answer|key)/i.test(line)) {
    flushQuestion();
    sec = { id: uid(), heading: '', dir: '', title: '', passage: '', cloze: false, lockOrder: false, items: [] };
    sections.push(sec);
    pendingLines.push(line);
    continue;
   }
   current.body.push(line);
  } else {
   pendingLines.push(line);
  }
 }

 flushQuestion();
 flushPendingIntoPassage();

 // Clean empty sections and detect cloze passages (passages with numbered blanks like (1) _____)
 const cleanSections = sections.filter(x => x.items.length > 0 || x.passage || x.dir);
 cleanSections.forEach((x, idx) => {
  const blanks = Array.from(x.passage.matchAll(/\((\d+)\)\s*(?:_+|\.{3,}|…+)/g), m => +m[1]);
  if (blanks.length >= 2) {
   x.cloze = true;
   x.lockOrder = true;
  }
  if (!x.heading && !x.dir) {
   const isEn = isEnglishSubject(meta.subject);
   x.dir = x.cloze
    ? (isEn ? 'Read the following passage and choose the best option for each numbered blank.' : 'Đọc đoạn văn sau và chọn phương án thích hợp điền vào mỗi chỗ trống.')
    : x.passage
     ? (isEn ? 'Read the following passage and choose the best answer to each question.' : 'Đọc ngữ liệu sau và chọn đáp án đúng nhất cho mỗi câu hỏi.')
     : x.items.every(q => q.open)
      ? (isEn ? 'Complete the following writing tasks.' : 'Hoàn thành các câu hỏi tự luận sau.')
      : idx === 0
       ? (isEn ? 'Choose the best answer A, B, C or D for each question.' : 'Chọn phương án trả lời đúng nhất (A, B, C hoặc D) cho mỗi câu hỏi.')
       : '';
  }
 });

 // Normalize sequential numbering if any question lacked clear numbering
 let seq = 0;
 cleanSections.forEach(x => x.items.forEach(q => {
  seq++;
  if (!q.origN) q.origN = seq;
 }));

 return { meta, sections: cleanSections };
}

function sampleDemoVietnamese() {
 return `TRƯỜNG THPT CHU VĂN AN
ĐỀ KIỂM TRA ĐỊNH KỲ
NĂM HỌC 2026-2027
MÔN: KHOA HỌC TỰ NHIÊN & TỔNG HỢP    MÃ ĐỀ: 201
Thời gian: 45 phút

I. PHẦN TRẮC NGHIỆM
Chọn phương án trả lời đúng nhất A, B, C hoặc D cho mỗi câu hỏi.
Câu 1: Nghiệm của phương trình 2x - 6 = 0 là giá trị nào sau đây?
A. x = -3   B. x = 2   *C. x = 3   D. x = 6
Câu 2: Trong hệ đo lường quốc tế SI, đơn vị của cường độ dòng điện là gì?
*A. Ampe (A)   B. Vôn (V)   C. Ôm (Ω)   D. Oát (W)
Câu 3: Công thức hóa học của nước tinh khiết là gì?
A. CO2   *B. H2O   C. NaCl   D. O2
Câu 4: Chiến thắng Điện Biên Phủ lịch sử diễn ra vào ngày tháng năm nào?
A. 02/09/1945   B. 19/08/1945   *C. 07/05/1954   D. 30/04/1975
Câu 5: Đỉnh núi cao nhất Việt Nam và khu vực Đông Dương là đỉnh nào?
A. Ngọc Linh   *B. Fansipan   C. Bạch Mã   D. Lang Biang
Câu 6: Trong bảng tính Excel, hàm nào dùng để tính tổng các giá trị trong vùng chọn?
*A. SUM   B. AVERAGE   C. COUNT   D. MAX
Câu 7: Hoạt động nào sau đây góp phần bảo vệ môi trường bền vững?
A. Phân loại và tái chế rác thải   B. Tiết kiệm điện và nước sạch   C. Hạn chế túi ni-lông dùng một lần   *D. Tất cả các đáp án trên đều đúng
Câu 8: Nguồn năng lượng nào sau đây là năng lượng tái tạo?
A. Năng lượng mặt trời   B. Năng lượng gió   *C. Cả A và B đều đúng   D. Than đá

II. PHẦN TỰ LUẬN
Trình bày ngắn gọn câu trả lời cho các bài sau.
Câu 9: Giải phương trình bậc hai: x^2 - 5x + 6 = 0.
→ Nghiệm của phương trình là: _____________________________________.
Câu 10: Nêu hai biện pháp thiết thực giúp tiết kiệm điện trong trường học và gia đình.
→ Biện pháp: ______________________________________________________.

ĐÁP ÁN
9. x = 2 hoặc x = 3.
10. Tắt các thiết bị điện khi ra khỏi phòng; tận dụng ánh sáng tự nhiên và sử dụng đèn LED tiết kiệm điện.`;
}

function sampleDemoText() {
 return `TRƯỜNG THPT NGUYỄN DU
ĐỀ KIỂM TRA GIỮA KỲ II
NĂM HỌC 2026-2027
MÔN: TIẾNG ANH 10    MÃ ĐỀ: 101
Thời gian: 45 phút

I. KNOWLEDGE OF LANGUAGE
Choose the best answer A, B, C or D to complete each sentence.
Question 1: While we _______ donations last Saturday, a family brought us fifty books.
A. sort   *B. were sorting   C. are sorting   D. have sorted
Question 2: Our team _______ six reading lamps since March.
A. tested   B. tests   *C. has tested   D. is testing
Question 3: The inventor decided _______ a lighter battery for the portable lamp.
*A. to design   B. designing   C. design   D. designed
Question 4: Look at those dark clouds! It _______ rain soon.
A. will   B. was going to   *C. is going to   D. has to
Question 5: The classroom bins _______ every afternoon by the students on duty.
A. empty   B. emptied   C. are emptying   *D. are emptied
Question 6: Which of the following activities helps protect the environment?
A. Recycling paper   B. Saving electricity   C. Planting trees   *D. All of the above

II. READING
Part 1. Read the passage and choose the best option for each numbered blank.
Light for Every Desk
Our school club has built a small lamp that works during power cuts. Last month, we (7) _______ five prototypes in the science room. Each lamp uses a solar panel (8) _______ sits on a windowsill during the day. Students enjoy (9) _______ the devices at home and writing feedback for our team. We hope this useful (10) _______ will help younger pupils study safely in the evening.
Question 7: A. test   *B. tested   C. testing   D. have test
Question 8: *A. that   B. who   C. where   D. whose
Question 9: A. to use   B. use   *C. using   D. used
Question 10: A. invent   B. inventive   C. invented   *D. invention

Part 2. Read the following passage and choose the best answer to each question.
Books on Wheels
Every Saturday morning, a group of high school students fills a small wooden cart with storybooks and pushes it along quiet village lanes. Many younger children live far from the district library, so the mobile cart brings reading closer to their homes.
Each child can borrow two books for a week and exchange them on the next visit. Parents say their children now spend less time on phones and look forward to Saturday mornings. Next term, the volunteers plan to add a box of English picture books.
Question 11: When do the students push the book cart through the village?
*A. On Saturday mornings   B. Every afternoon   C. On Sunday evenings   D. Once a month
Question 12: How many books can each child borrow at one time?
A. One   *B. Two   C. Three   D. Five
Question 13: What do the volunteers plan to add next term?
A. New bicycles   B. Comic magazines   *C. English picture books   D. A computer corner

III. WRITING
Rewrite the following sentences so that they mean the same as the original ones.
Question 14: They started working as volunteers three years ago.
→ They have _________________________________________________.
Question 15: People planted hundreds of trees along the river last spring.
→ Hundreds of trees __________________________________________.

ĐÁP ÁN
14. They have worked as volunteers for three years.
15. Hundreds of trees were planted along the river last spring.`;
}

function sampleShuffleChoices(choices, key, keepFixed, targetSlot, rng) {
 const n = choices.length;
 if (n < 2) return { choices: choices.slice(), key };
 // If any choice references specific letters (e.g. "Cả A và B đều đúng" / "Both A and B"), lock all choices!
 if (keepFixed && choices.some(c => sampleLetterRefChoiceRe.test(c.trim()))) {
  return { choices: choices.slice(), key };
 }
 const locked = keepFixed ? choices.map(c => sampleFixedChoiceRe.test(c.trim())) : choices.map(() => false);
 const freeIdx = [];
 for (let i = 0; i < n; i++) if (!locked[i]) freeIdx.push(i);
 if (freeIdx.length < 2) return { choices: choices.slice(), key };

 const result = choices.slice();
 const correctText = key >= 0 && key < n ? choices[key] : null;
 const correctLocked = key >= 0 && locked[key];

 let pool = freeIdx.map(i => choices[i]);
 // Shuffle pool using rng
 function mixArr(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
   const j = Math.floor(rng() * (i + 1));
   [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
 }

 // Try to place correct answer at balanced targetSlot if possible and not locked
 if (correctText !== null && !correctLocked && freeIdx.includes(targetSlot)) {
  const others = mixArr(pool.filter(c => c !== correctText));
  const placed = [];
  let oi = 0;
  for (const idx of freeIdx) {
   placed.push(idx === targetSlot ? correctText : others[oi++]);
  }
  pool = placed;
 } else {
  let attempt = mixArr(pool);
  // Avoid identical permutation if possible
  if (attempt.every((v, i) => v === pool[i]) && pool.length >= 2) {
   attempt.push(attempt.shift());
  }
  pool = attempt;
 }

 freeIdx.forEach((idx, k) => { result[idx] = pool[k]; });
 const newKey = correctText !== null ? result.indexOf(correctText) : -1;
 return { choices: result, key: newKey };
}

function sampleMakeRng(seed) {
 let s = seed >>> 0;
 return () => {
  s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
  return s / 4294967296;
 };
}

function sampleBuildExam(sourceCfg, prev = null, seed = null, codeOverride = null) {
 const cfg = clone(sourceCfg);
 const opts = cfg.options || { shuffleAnswers: true, shuffleQuestions: false, keepFixedChoices: true };
 const usedSeed = seed ?? ((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
 const rng = sampleMakeRng(usedSeed);

 // Count total MC questions to prepare balanced answer slots A/B/C/D
 const totalMc = cfg.sections.reduce((acc, s) => acc + s.items.filter(q => !q.open && q.choices.length === 4).length, 0);
 const slots = Array.from({ length: totalMc }, (_, i) => i % 4);
 for (let i = slots.length - 1; i > 0; i--) {
  const j = Math.floor(rng() * (i + 1));
  [slots[i], slots[j]] = [slots[j], slots[i]];
 }
 let mcCursor = 0;
 let qNumber = 0;

 const blocks = cfg.sections.map((sec, sIdx) => {
  let orderedItems = sec.items.map(q => clone(q));

  // Optionally shuffle question order within this section (skip cloze & locked sections)
  if (opts.shuffleQuestions && !sec.cloze && !sec.lockOrder && orderedItems.length > 1) {
   const mcItems = orderedItems.filter(q => !q.open);
   const openItems = orderedItems.filter(q => q.open);
   for (let i = mcItems.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [mcItems[i], mcItems[j]] = [mcItems[j], mcItems[i]];
   }
   orderedItems = [...mcItems, ...openItems];
  }

  const origToNew = new Map();
  const builtItems = orderedItems.map(item => {
   const n = ++qNumber;
   origToNew.set(item.origN, n);
   const origLetter = item.key >= 0 && item.key < 4 ? ABCD[item.key] : '';
   let choices = item.choices.slice();
   let key = item.key;
   if (!item.open && choices.length === 4) {
    const slot = slots[mcCursor++] ?? (n % 4);
    if (opts.shuffleAnswers && !item.lockChoices) {
     const res = sampleShuffleChoices(choices, key, opts.keepFixedChoices, slot, rng);
     choices = res.choices;
     key = res.key;
    }
   }
   return {
    n,
    origN: item.origN,
    origLetter,
    q: item.q,
    choices: item.open ? [] : choices,
    answer: item.open ? (item.answer || '') : (key >= 0 && key < choices.length ? choices[key] : ''),
    level: item.level || '',
    prefix: item.prefix || '',
    ordering: !!item.ordering,
    standalone: !!item.q,
    sample: true,
    open: !!item.open
   };
  });

  // Update numbered blanks in cloze passage to match new sequential question numbers
  let text = sec.passage || '';
  if (sec.cloze && text) {
   let blankIdx = 0;
   text = text.replace(/\((\d+)\)\s*(?:_+|\.{3,}|…+)/g, (_, num) => {
    const mapped = origToNew.get(+num) || builtItems[blankIdx]?.n || +num;
    blankIdx++;
    return '(' + mapped + ') _______';
   });
  }

  return {
   id: sec.id || uid(),
   heading: sec.heading || '',
   dir: sec.dir || '',
   title: sec.title || '',
   text,
   cloze: !!sec.cloze,
   lockOrder: !!sec.lockOrder,
   items: builtItems,
   us: []
  };
 });

 const base = blankSample(cfg.g || prev?.g || 10);
 base.sample = {
  fileName: cfg.fileName || '',
  options: clone(opts),
  applied: clone(opts),
  layout: clone(cfg.layout || prev?.sample?.layout || defaultSampleLayout()),
  sections: clone(cfg.sections)
 };
 base.school = cfg.school ?? prev?.school ?? base.school;
 base.title = cfg.title || prev?.title || 'ĐỀ KIỂM TRA';
 base.year = cfg.year || prev?.year || base.year;
 base.mins = cfg.mins || prev?.mins || 45;
 base.g = cfg.g || prev?.g || 10;
 base.subject = cfg.subject || ('TIẾNG ANH ' + base.g);
 base.levels = prev?.levels ?? blocks.some(b => b.items.some(q => q.level));
 base.cycle = (prev?.cycle || 0) + 1;
 if (codeOverride !== null) {
  base.code = String(codeOverride);
 } else if (prev?.sample && prev.qs?.length) {
  base.code = sampleNextCode(prev.code);
 } else {
  base.code = cfg.code || '101';
 }
 return loadSample(base, blocks);
}

function sampleNextCode(code, step = 1) {
 const raw = String(code || '101').trim();
 const m = raw.match(/^(.*?)(\d+)$/);
 if (!m) return String(100 + step);
 const num = parseInt(m[2], 10) + step;
 return m[1] + String(num).padStart(m[2].length, '0');
}

function samplePages(e, key) {
 const L = sampleLayout(e);
 const fsScale = 12 / (L.fontSize || 12);
 const lsScale = L.lineSpace === 'tight' ? 1.08 : L.lineSpace === 'loose' ? 0.87 : 1;
 const mScale = L.marginPreset === 'exam' ? 1 : 0.92;
 const colScale = L.twoCol ? 1.75 : 1;
 const pageCap = Math.max(30, Math.round(50 * fsScale * lsScale * mScale * colScale));
 const pages = [[]];
 let pg = pages[0], left = Math.max(24, pageCap - Math.round((7 + (L.scoreBox ? 5 : 0)) * colScale));
 const add = (kind, text = '', props = {}) => pg.push({ kind, text, ...props });
 const next = () => { pg = []; pages.push(pg); left = pageCap; };
 const widths = [25,33,41,50,50,83,78,18,33,33,50,56,25,33,25,28,50,50,50,50,50,50,50,50,50,50,28,28,56,56,56,44,92,72,67,67,72,61,56,72,72,33,39,72,61,89,72,72,56,72,67,56,61,72,72,94,72,72,61,33,28,33,47,50,33,44,50,44,50,44,33,50,50,28,28,50,28,78,50,50,50,50,33,39,28,50,50,72,50,50,44,48,20,48,54];
 const lineW = L.twoCol ? 1920 : 3940;
 function wrap(txt, width = lineW) {
  let lines = 0;
  for (const line of String(txt || '').split('\n')) {
   let used = 0; lines++;
   for (const word of line.split(/\s+/)) {
    const size = Array.from(word).reduce((n, x) => n + (widths[x.charCodeAt(0) - 32] || 51), 0);
    if (used && used + size > width) { lines++; used = 0; }
    used += size + 25;
    if (used > width + 25) { lines += Math.floor((used - 26) / width); used %= width; }
   }
  }
  return lines;
 }
 const reserve = n => { if (left < n && pg.length) next(); left -= n; };
 function cost(q) {
  if (!q.choices.length) return wrap(midLabel(e, q) + ' ' + q.q, lineW) + 2.2;
  const cols = midColumns(q, e), inline = !q.standalone && !q.q && cols > 1 && !L.twoCol, w = (inline ? 3240 : lineW) / cols;
  let lines = inline ? 0 : q.ordering ? 1 + wrap(q.q) : wrap(midLabel(e, q) + '  ' + q.q, lineW);
  for (let j = 0; j < q.choices.length; j += cols) {
   lines += Math.max(...q.choices.slice(j, j + cols).map(v => wrap('D. ' + v, w)));
  }
  return lines + (inline ? .2 : .38);
 }

 add('head');
 if (L.studentInfo === 'sbd') {
  add('ident', 'Họ và tên: ........................................   SBD: ...............   Phòng: ......   Lớp: ..........');
  left -= 2;
 } else if (L.studentInfo !== 'none') {
  add('ident', 'Họ và tên: .....................................................................   Lớp: ...................');
  left -= 2;
 }
 if (L.scoreBox) {
  add('scorebox');
 }

 e.blocks.forEach((b, p) => {
  const ptTag = sampleSectionPoints(e, b);
  const headingText = b.heading ? b.heading + ptTag : '';
  const dirText = !b.heading && b.dir ? b.dir + ptTag : b.dir;
  const headerH = (headingText ? 2 : 0) + (dirText ? wrap(dirText) + 0.8 : 0) + (b.title ? 1.6 : 0) + (b.text ? wrap(b.text) + 1 : 0);
  const firstTwo = b.items.slice(0, 2).reduce((a, q) => a + cost(q), 0);
  if (pg.length > 2 && left < Math.min(headerH + firstTwo, pageCap - 2)) next();
  left -= headerH;
  if (headingText) add('major', headingText, { section: p });
  if (dirText) add('dir', dirText, { section: headingText ? undefined : p });
  if (b.title) add('center', b.title, { block: p });
  if (b.text) add('text', b.text, { block: p });
  b.items.forEach((item, idx) => {
   reserve(cost(item));
   add('q', '', { item, section: !headingText && !dirText && idx === 0 ? p : undefined });
  });
 });

 if (L.endMark) {
  reserve(2);
  add('endmark', L.endMark);
 }
 if (L.signBox && L.signBox !== 'none') {
  reserve(7);
  add('signbox');
 }

 const mcAll = e.qs.filter(q => q.choices.length);
 if (L.answerSheet && mcAll.length) {
  next();
  add('answersheet');
 }

 if (key) {
  next();
  add('keytitle', 'ĐÁP ÁN VÀ BẢNG ĐỐI CHIẾU');
  add('center', (e.subject || ('TIẾNG ANH ' + e.g)) + ' – MÃ ĐỀ ' + e.code);
  const mc = mcAll;
  const open = e.qs.filter(q => !q.choices.length);
  const answered = mc.filter(q => q.answer).length;
  const st = sampleScoringStats(e);
  if (mc.length) {
   add('sub', 'I. Đáp án trắc nghiệm (' + mc.length + ' câu' + (L.showPoints ? ' · ' + dcNumber(st.totalMcPts) + ' điểm · ' + dcNumber(st.perMc) + ' đ/câu' : '') + (answered < mc.length ? ' · ' + answered + ' câu đã gắn đáp án' : '') + ')');
   add('keytable');
  }
  if (open.length) {
   add('sub', (mc.length ? 'II. ' : '') + 'Phần tự luận (' + open.length + ' câu' + (L.showPoints ? ' · ' + dcNumber(st.totalOpenPts) + ' điểm · ' + dcNumber(st.perOpen) + ' đ/câu' : '') + ')');
   open.forEach(q => add('solution', q.answer || '(Chưa nhập đáp án gợi ý)', { n: q.n }));
  }
  const applied = e.sample?.applied || e.sample?.options;
  if (applied?.shuffleAnswers || applied?.shuffleQuestions) {
   add('sub', 'Đối chiếu với đề gốc');
   const notes = [];
   if (applied.shuffleAnswers) notes.push('Đã đảo phương án A–D');
   if (applied.shuffleQuestions) notes.push('Đã đảo thứ tự câu hỏi trong từng phần');
   if (applied.keepFixedChoices) notes.push('Giữ cố định các đáp án tổng hợp (All of the above, cả A và B...)');
   add('note', notes.join(' · ') + '.');
   const mapped = mc.map(q => 'Câu ' + q.n + ' (' + (letter(q) || '—') + ') ← Gốc ' + q.origN + (q.origLetter ? ' (' + q.origLetter + ')' : ''));
   for (let i = 0; i < mapped.length; i += 4) {
    add('rubric', mapped.slice(i, i + 4).join('   |   '));
   }
  }
 }

 return pages;
}

function sampleEmptyView(e) {
 const has = sampleValid(e);
 const actions = $('[data-do=save]').parentElement;
 actions.hidden = !has;
 $('#unitBoard').hidden = has;
 $('#preview').classList.toggle('scope-open', !has);
 if (has) return;
 const curSub = e.subject || 'TOÁN HỌC';
 const subChips = sampleSubjects.slice(0, 10).map(s =>
  '<button type="button" class="' + (curSub.toUpperCase() === s ? 'selected' : '') + '" data-do="pickSubject" data-v="' + esc(s) + '">' + esc(s) + '</button>'
 ).join('');

 $('#unitBoard').innerHTML = `
  <div class="subject-mark">${icon('swap')} Công cụ Văn phòng &amp; Trộn đề Đa môn · Mở cho mọi môn học · v2.1</div>
  <h2>Tạo đề, đảo đáp án &amp; trình bày văn bản A4 cho mọi môn học</h2>
  <p>Dùng cho <b>Toán, Vật lý, Hóa học, Sinh học, Ngữ văn, Lịch sử, Địa lý, Tin học, Tiếng Anh, KHTN…</b> Tải lên Word (.docx, .doc), PDF, ảnh chụp hoặc TXT — mọi xử lý đều diễn ra an toàn trên máy của bạn.</p>
  <div class="sm-sub-strip">
   <span class="label">Chọn nhanh môn học:</span>
   <div class="chiprow" style="margin-top:6px">${subChips}</div>
  </div>
  <div class="sm-hero-grid">
   <button type="button" class="sm-feature sm-feature-btn" data-do="sampleImport"><b>1. Đảo đề / Gộp nhiều file</b><span>Tải 1 hoặc nhiều file Word, PDF, ảnh; tự nhận đáp án tô vàng, gạch chân, chữ đỏ, dấu * và trộn mã đề.</span></button>
   <button type="button" class="sm-feature sm-feature-btn" data-do="sampleImportClean"><b>2. Chuyển PDF / Ảnh → Word A4 sạch</b><span>Giữ nguyên thứ tự câu gốc, làm sạch khoảng trắng thừa, chuẩn hóa văn bản và xuất file .docx chuẩn in.</span></button>
   <button type="button" class="sm-feature sm-feature-btn" data-do="sampleOffice"><b>3. Định dạng Trang in &amp; Văn phòng</b><span>Số trang, đường kẻ chân trang, Logo trường, Quốc hiệu CHXHCN VN, khung điểm, chữ ký duyệt đề, 2 cột &amp; phiếu tô.</span></button>
   <button type="button" class="sm-feature sm-feature-btn" data-do="sampleTools"><b>4. Công cụ Văn bản &amp; Sao lưu</b><span>Tìm &amp; thay thế hàng loạt, chia thang điểm, lọc trùng, tách đề nhỏ, xuất Excel/Azota/Quizizz &amp; sao lưu JSON.</span></button>
  </div>
  <div class="scope-footer">
   <span class="unit-count">Miễn phí · Xử lý cục bộ trên trình duyệt · Dùng cho mọi môn</span>
   <div class="flex" style="gap:8px;flex-wrap:wrap">
    <button class="btn" data-do="sampleQuickDemoVn">${icon('sparkles')}Thử đề Đa môn (VN)</button>
    <button class="btn" data-do="sampleQuickDemo">${icon('book')}Thử đề Tiếng Anh</button>
    <button class="btn primary" data-do="sampleImport">${icon('folder')}Chọn file tải lên</button>
   </div>
  </div>`;
}

function sampleFields(e) {
 const has = sampleValid(e);
 const L = sampleLayout(e);
 const allPresets = [...builtInOfficePresets, ...getOfficePresets()];
 const presetOptions = '<option value="">— Chọn mẫu định dạng nhanh —</option>' +
  allPresets.map(p => '<option value="' + esc(p.id) + '"' + (L.presetId === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>').join('');

 const tabsHtml = `
  <div class="sm-insp-tabs" role="tablist">
   <button type="button" data-do="smTab" data-v="0" aria-selected="${sampleInspTab === 0}">Đề &amp; Đảo</button>
   <button type="button" data-do="smTab" data-v="1" aria-selected="${sampleInspTab === 1}">Trang in</button>
   <button type="button" data-do="smTab" data-v="2" aria-selected="${sampleInspTab === 2}">Công cụ</button>
  </div>`;

 const curSub = e.subject || 'TOÁN HỌC';
 const subOptions = [...new Set([curSub, ...sampleSubjects])].map(s =>
  '<option value="' + esc(s) + '"' + (s === curSub ? ' selected' : '') + '>' + esc(s) + '</option>'
 ).join('') + '<option value="__custom__">Môn khác (Tự nhập)…</option>';

 let pane0 = '';
 if (!has) {
  pane0 = `
   <div class="field"><div class="label">Môn học</div><select id="smSubSelect" class="control">${subOptions}</select></div>
   <button class="dc-launch" data-do="sampleImport">${icon('folder')}Tải file đề để đảo / định dạng${icon('plus')}</button>
   <button class="btn sm" style="width:100%;margin-top:8px" data-do="sampleImportClean">${icon('file')}Chỉ chuyển PDF/Ảnh → Word sạch</button>
   <p class="muted sm-side-note">Dùng được cho mọi môn học: Toán, Lý, Hóa, Sinh, Văn, Sử, Địa, Tin học, Tiếng Anh…</p>`;
 } else {
  const opts = e.sample.options;
  const mcCount = e.qs.filter(q => q.choices.length).length;
  const openCount = e.qs.length - mcCount;
  const sections = e.blocks.map((b, i) => {
   const range = b.items.length > 1 ? b.items[0].n + '–' + b.items.at(-1).n : b.items.length ? 'Câu ' + b.items[0].n : '';
   const name = b.title || b.heading || (b.cloze ? 'Bài điền từ' : b.text ? 'Đọc hiểu' : 'Phần ' + (i + 1));
   return '<div class="section-entry"><button class="section-jump" data-do="jump" data-v="' + i + '" title="' + esc(name) + '"><span>' + esc(name) + '</span><small>' + esc(range) + '</small></button></div>';
  }).join('');
  pane0 = `
   <button class="dc-current" style="margin-top:0" data-do="sampleImport">
    <span>${icon('file')}${esc(e.sample.fileName || 'Đề mẫu đã nhập')}${icon('pen')}</span>
    <strong>${e.qs.length} câu (${mcCount} trắc nghiệm${openCount ? ' · ' + openCount + ' tự luận' : ''})</strong>
    <small>Đổi file, gộp thêm file hoặc duyệt lại</small>
   </button>
   <div class="field"><div class="label">Môn học</div><select id="smSubSelect" class="control">${subOptions}</select></div>
   <div class="split" style="margin-top:10px">
    <div><div class="label">Thời gian</div><button class="unit-btn" data-do="headerEdit">${icon('time')}<span>${e.mins} phút</span>${icon('down')}</button></div>
    <div><div class="label">Mã đề</div><button class="unit-btn" data-do="headerEdit"><span>${esc(e.code)}</span>${icon('pen')}</button></div>
   </div>
   <button data-do="headerEdit" class="school-name" title="Sửa thông tin đầu đề">${icon('book')}<span>${esc(e.school || 'Thêm tên trường')}</span>${icon('pen')}</button>
   <div class="field-head"><strong>Tùy chọn đảo đề</strong></div>
   <div class="sm-toggles">
    <label class="checkline"><input id="smOptAns" type="checkbox" ${opts.shuffleAnswers ? 'checked' : ''}>Đảo đáp án A, B, C, D</label>
    <label class="checkline"><input id="smOptQs" type="checkbox" ${opts.shuffleQuestions ? 'checked' : ''}>Đảo thứ tự câu hỏi trong từng phần</label>
    <label class="checkline"><input id="smOptFixed" type="checkbox" ${opts.keepFixedChoices ? 'checked' : ''}>Giữ cố định “Tất cả đều đúng / Cả A và B”</label>
   </div>
   <button class="remix" data-do="sampleShuffleOnly">${icon('swap')}Đảo đáp án, giữ thứ tự câu</button>
   <div class="field-head"><strong>Các phần trong đề</strong><span class="pill">${e.blocks.length} phần</span></div>
   <div class="section-list">${sections}</div>`;
 }

 const pane1 = `
  <div class="label">Mẫu định dạng nhanh (Preset)</div>
  <select id="smPresetSelect" class="control sm-preset-sel" aria-label="Mẫu định dạng văn phòng">${presetOptions}</select>
  <div class="sm-toggles" style="margin-top:10px">
   <label class="checkline"><input id="smLayPage" type="checkbox" ${L.showPageNum ? 'checked' : ''}>Đánh số trang</label>
   <label class="checkline"><input id="smLayFootLine" type="checkbox" ${L.footerLine ? 'checked' : ''}>Đường kẻ chân trang</label>
   <label class="checkline"><input id="smLayScore" type="checkbox" ${L.scoreBox ? 'checked' : ''}>Khung Điểm &amp; Lời phê giáo viên</label>
   <label class="checkline"><input id="smLaySheet" type="checkbox" ${L.answerSheet ? 'checked' : ''}>Kèm trang Phiếu tô trắc nghiệm</label>
   <label class="checkline"><input id="smLayTwoCol" type="checkbox" ${L.twoCol ? 'checked' : ''}>Chia 2 cột trang A4 (tiết kiệm giấy)</label>
  </div>
  <div class="sm-mini-grid">
   <label>Kiểu đầu đề
    <select id="smLayHeadStyle" class="control">
     <option value="exam" ${L.headerStyle === 'exam' ? 'selected' : ''}>Chuẩn đề thi</option>
     <option value="official" ${L.headerStyle === 'official' ? 'selected' : ''}>Quốc hiệu VN</option>
    </select>
   </label>
   <label>Đường kẻ chân trang
    <select id="smLayLineStyle" class="control">
     <option value="none" ${!L.footerLine ? 'selected' : ''}>Không kẻ</option>
     <option value="single" ${L.footerLine && L.footerLineStyle === 'single' ? 'selected' : ''}>Nét liền</option>
     <option value="double" ${L.footerLine && L.footerLineStyle === 'double' ? 'selected' : ''}>Nét đôi</option>
     <option value="dashed" ${L.footerLine && L.footerLineStyle === 'dashed' ? 'selected' : ''}>Nét đứt</option>
    </select>
   </label>
   <label>Nhãn câu hỏi
    <select id="smLayPrefix" class="control">
     <option value="Question" ${L.qPrefix === 'Question' ? 'selected' : ''}>Question 1:</option>
     <option value="Câu" ${L.qPrefix === 'Câu' ? 'selected' : ''}>Câu 1:</option>
     <option value="num" ${L.qPrefix === 'num' ? 'selected' : ''}>1.</option>
    </select>
   </label>
   <label>Cỡ chữ A4
    <select id="smLaySize" class="control">
     <option value="11" ${L.fontSize === 11 ? 'selected' : ''}>11 pt</option>
     <option value="12" ${L.fontSize === 12 ? 'selected' : ''}>12 pt</option>
     <option value="13" ${L.fontSize === 13 ? 'selected' : ''}>13 pt</option>
     <option value="14" ${L.fontSize === 14 ? 'selected' : ''}>14 pt</option>
    </select>
   </label>
  </div>
  <button class="btn sm" style="width:100%;margin-top:12px" data-do="sampleOffice">${icon('sliders')}Cài đặt đầy đủ (Logo, Chữ ký, Watermark…)</button>`;

 const pane2 = `
  <div class="sm-tool-cards">
   <button class="sm-tool-card" data-do="sampleToolsTab" data-v="0">${icon('search')}<div><b>Tìm &amp; Thay thế · Chuẩn hóa</b><small>Sửa hàng loạt lỗi OCR, khoảng trắng thừa, đánh lại số câu</small></div></button>
   <button class="sm-tool-card" data-do="sampleToolsTab" data-v="1">${icon('sliders')}<div><b>Chia thang điểm tự động</b><small>Tự tính điểm mỗi câu và ghi điểm vào tiêu đề từng phần</small></div></button>
   <button class="sm-tool-card" data-do="sampleToolsTab" data-v="2">${icon('list')}<div><b>Lọc câu trùng &amp; Tách đề nhỏ</b><small>Xóa câu trùng sau gộp file, tách đề lớn thành nhiều đề .zip</small></div></button>
   <button class="sm-tool-card" data-do="sampleBatch">${icon('download')}<div><b>Tạo nhiều mã đề (.zip + Excel)</b><small>Sinh 2–20 mã đề Word học sinh, giáo viên &amp; bảng đáp án</small></div></button>
   <button class="sm-tool-card" data-do="sampleToolsTab" data-v="3">${icon('save')}<div><b>Sao lưu &amp; Khôi phục (.json)</b><small>Xuất / nhập toàn bộ Kho đề, câu hỏi &amp; mẫu định dạng</small></div></button>
  </div>
  ${has ? `<div class="field-head"><strong>Xuất nhanh định dạng khác</strong></div>
  <div class="split" style="margin-top:6px">
   <button class="btn sm" data-do="sampleCsv">Excel</button>
   <button class="btn sm" data-do="sampleAzota">Azota</button>
   <button class="btn sm" data-do="sampleQuizizz">Quizizz</button>
  </div>` : ''}`;

 $('#fields').innerHTML = tabsHtml +
  '<div data-spane="0"' + (sampleInspTab === 0 ? '' : ' hidden') + '>' + pane0 + '</div>' +
  '<div data-spane="1"' + (sampleInspTab === 1 ? '' : ' hidden') + '>' + pane1 + '</div>' +
  '<div data-spane="2"' + (sampleInspTab === 2 ? '' : ' hidden') + '>' + pane2 + '</div>';
}

function openSampleImport(forceFresh = false, wordOnly = false) {
 const hasExisting = !forceFresh && !wordOnly && sampleValid(exam) && exam.sample?.sections?.length;
 const state = {
  fileName: hasExisting ? exam.sample.fileName : '',
  raw: '',
  keys: '',
  files: [],
  scanned: false,
  reuse: !!hasExisting,
  meta: {
   school: hasExisting ? exam.school : (profile.school || ''),
   title: hasExisting ? exam.title : 'ĐỀ KIỂM TRA',
   year: hasExisting ? exam.year : '2026-2027',
   subject: hasExisting ? exam.subject : (exam?.subject || 'TOÁN HỌC'),
   g: hasExisting ? exam.g : (exam?.g || 10),
   mins: hasExisting ? exam.mins : 45,
   code: hasExisting ? exam.code : '101'
  },
  options: wordOnly
   ? { shuffleAnswers: false, shuffleQuestions: false, keepFixedChoices: true }
   : hasExisting
    ? clone(exam.sample.options)
    : { shuffleAnswers: true, shuffleQuestions: false, keepFixedChoices: true },
  sections: hasExisting ? clone(exam.sample.sections) : [],
  lastParse: null
 };
 smImportStep(state);
}

function smImportStep(state) {
 const reuseBox = state.reuse
  ? '<div class="dc-stored"><span>Đang có đề mẫu <b>' + esc(state.fileName || 'đã nhập') + '</b> (' + state.sections.reduce((a, s) => a + s.items.length, 0) + ' câu).</span><button class="subtle" id="smReplaceFile" type="button">Nhập file đề khác</button></div>'
  : '';
 const body = `
  <div class="dc-steps">
   <span class="now"><b>1</b>Nhập file đề mẫu</span>
   <span><b>2</b>Duyệt &amp; tạo đề mới</span>
  </div>
  ${reuseBox}
  <section id="smSource" ${state.reuse ? 'hidden' : ''}>
   <div id="smDrop" class="dc-drop">
    <input hidden type="file" id="smFiles" multiple accept=".doc,.docx,.pdf,.png,.jpg,.jpeg,.webp,.bmp,.txt">
    <button type="button" id="smBrowse" class="btn">${icon('folder')}Chọn 1 hoặc nhiều tệp</button>
    <div><b>Kéo thả file đề mẫu (chọn nhiều file để gộp đề)</b><p>Word (.docx, .doc), PDF, ảnh chụp OCR, TXT · Tối đa 25 MB/tệp</p></div>
   </div>
   <p class="dc-status" id="smProgress" role="status">${esc(state.files.join(' · '))}</p>
   <div class="dc-row">
    <label for="smRaw">Nội dung đề / văn bản</label>
    <button type="button" id="smClean" class="subtle">Chuẩn hóa văn bản</button>
    <button type="button" id="smExampleVn" class="subtle">Ví dụ Đa môn</button>
    <button type="button" id="smExample" class="subtle">Ví dụ Tiếng Anh</button>
    <button type="button" id="smClear" class="subtle">Xóa</button>
   </div>
   <textarea id="smRaw" class="control" rows="8" maxlength="550000" spellcheck="false" placeholder="Tải file ở trên hoặc dán toàn bộ đề thi mẫu vào đây…&#10;1. While we ____ donations, a family brought fifty books.&#10;A. sort   *B. were sorting   C. are sorting   D. have sorted">${esc(state.raw)}</textarea>
   <label class="dc-option">Bảng đáp án bổ sung <span>(nếu đáp án nằm riêng)</span><input class="control" id="smKeys" placeholder="1.B   2.C   3.A   4.D" value="${esc(state.keys)}" maxlength="5000"></label>
   <p class="dc-muted">Tự động nhận diện đáp án đánh dấu bằng tô vàng, gạch chân, chữ đỏ trong Word, dấu <b>*</b> trước phương án (ví dụ <code>*B.</code>), hoặc bảng ĐÁP ÁN cuối đề.</p>
  </section>
  <div class="sm-opt-box">
   <div class="dc-row" style="margin:0"><b>Tùy chọn tạo đề mới</b><button type="button" id="smWordOnly" class="subtle">Chỉ chuyển Word sạch (không đảo)</button></div>
   <label class="checkline"><input type="checkbox" id="smInitAns" ${state.options.shuffleAnswers ? 'checked' : ''}>Đảo đáp án A, B, C, D</label>
   <label class="checkline"><input type="checkbox" id="smInitQs" ${state.options.shuffleQuestions ? 'checked' : ''}>Đảo thứ tự câu hỏi trong từng phần (tự giữ nguyên thứ tự bài điền từ)</label>
   <label class="checkline"><input type="checkbox" id="smInitFixed" ${state.options.keepFixedChoices ? 'checked' : ''}>Giữ cố định các đáp án “All of the above”, “Both A and B”, “Tất cả đều đúng”</label>
  </div>
  <div class="dc-private">${icon('check')}Tệp đề mẫu được đọc cục bộ trên máy của bạn, không tải lên máy chủ.</div>`;

 modal('Thêm file đề mẫu', body, 'Tiếp tục duyệt đề', () => {
  if (ctx.busy) return 'Đang đọc tệp. Vui lòng chờ hoàn tất.';
  record();
  if (!state.reuse) {
   if (!state.raw.trim()) return 'Hãy chọn tệp đề mẫu hoặc dán nội dung đề.';
   try {
    const hash = JSON.stringify([state.raw, state.keys]);
    if (hash !== state.lastParse) {
     const parsed = sampleParse(state.raw, state.keys);
     const count = parsed.sections.reduce((a, s) => a + s.items.length, 0);
     if (!count) return 'Chưa nhận diện được câu hỏi nào. Kiểm tra đánh số câu (1., Question 1:) và các lựa chọn A, B, C, D hoặc bấm “Thử ví dụ”.';
     state.sections = parsed.sections;
     const m = parsed.meta;
     if (m.school) state.meta.school = m.school;
     if (m.title) state.meta.title = m.title;
     if (m.year) state.meta.year = m.year;
     if (m.g) state.meta.g = m.g;
     if (m.subject) state.meta.subject = m.subject;
     if (m.mins) state.meta.mins = m.mins;
     if (m.code) state.meta.code = m.code;
     if (!state.fileName) state.fileName = state.files[0] || 'Đề dán trực tiếp';
     state.lastParse = hash;
    }
   } catch (err) {
    return err.message;
   }
  }
  smReviewStep(state);
  return false;
 }, '', true);
 $('#modal').classList.add('dc-dialog');

 const raw = $('#smRaw'), keys = $('#smKeys'), progress = $('#smProgress'), drop = $('#smDrop'), browse = $('#smBrowse');
 const ctx = { cancelled: false, busy: false };
 const record = () => {
  state.raw = raw.value;
  state.keys = keys.value;
  state.options.shuffleAnswers = $('#smInitAns').checked;
  state.options.shuffleQuestions = $('#smInitQs').checked;
  state.options.keepFixedChoices = $('#smInitFixed').checked;
 };
 const clean = () => { ctx.cancelled = true; ctx.worker?.terminate(); };
 $('#modal').addEventListener('close', clean, { once: true });

 if (state.reuse) {
  $('#smReplaceFile').onclick = () => {
   state.reuse = false;
   state.lastParse = null;
   state.fileName = '';
   smImportStep(state);
  };
 }
 browse.onclick = () => $('#smFiles').click();
 $('#smWordOnly').onclick = () => {
  $('#smInitAns').checked = false;
  $('#smInitQs').checked = false;
  record();
  progress.textContent = 'Đã chuyển sang chế độ giữ nguyên thứ tự gốc (chỉ làm sạch & xuất Word chuẩn A4).';
 };
 $('#smClean').onclick = () => {
  if (!raw.value.trim()) return;
  raw.value = sampleCleanText(raw.value);
  record();
  progress.textContent = 'Đã làm sạch khoảng trắng thừa, ký tự rác và chuẩn hóa dấu câu.';
 };
 $('#smExampleVn').onclick = () => {
  if (raw.value.trim() && !window.confirm('Thay nội dung đang nhập bằng đề mẫu Đa môn (Tiếng Việt)?')) return;
  raw.value = sampleDemoVietnamese();
  keys.value = '';
  state.files = ['De-mau-Da-mon-VN.docx'];
  state.fileName = 'De-mau-Da-mon-VN.docx';
  state.scanned = false;
  progress.textContent = 'Ví dụ đề Đa môn Tiếng Việt (10 câu · Toán, Lý, Hóa, Sử, Địa, Tin học + Tự luận)';
  raw.scrollTop = 0;
  record();
 };
 $('#smExample').onclick = () => {
  if (raw.value.trim() && !window.confirm('Thay nội dung đang nhập bằng đề mẫu ví dụ?')) return;
  raw.value = sampleDemoText();
  keys.value = '';
  state.files = ['De-mau-Tieng-Anh-10.docx'];
  state.fileName = 'De-mau-Tieng-Anh-10.docx';
  state.scanned = false;
  progress.textContent = 'Ví dụ đề mẫu minh họa (15 câu · gồm trắc nghiệm, điền từ, đọc hiểu, viết câu)';
  raw.scrollTop = 0;
  record();
 };
 $('#smClear').onclick = () => {
  raw.value = ''; keys.value = ''; state.files = []; state.fileName = ''; state.scanned = false;
  progress.textContent = ''; record(); raw.focus();
 };

 const readFiles = async files => {
  if (!files.length || ctx.busy) return;
  ctx.busy = true; progress.classList.remove('bad');
  const buttons = [browse, $('#smExample'), $('#smClear'), $('#form [type=submit]')];
  buttons.forEach(el => el.disabled = true); raw.readOnly = true;
  const errors = [];
  for (const [idx, file] of [...files].entries()) {
   if (ctx.cancelled) break;
   ctx.report = msg => progress.textContent = (idx + 1) + '/' + files.length + ' · ' + file.name + ' · ' + msg;
   ctx.report('Đang đọc…');
   try {
    const text = (await outlineFiles.extract(file, ctx)).trim();
    if (ctx.cancelled) break;
    if (!text) throw Error('Không tìm thấy chữ trong tệp.');
    if (text.length + raw.value.length > 549990) throw Error('Nội dung quá dài.');
    raw.value = (raw.value.trim() + '\n\n' + text).trim();
    state.scanned ||= !!ctx.ocr;
    state.files.push(file.name);
    if (!state.fileName) state.fileName = file.name;
    record();
   } catch (e) {
    errors.push(file.name + ' · ' + (e.name === 'PasswordException' ? 'PDF có mật khẩu.' : e.message || 'Không đọc được tệp.'));
   }
  }
  if (ctx.worker) { ctx.worker.terminate(); ctx.worker = null; }
  if (ctx.cancelled) return;
  buttons.forEach(el => el.disabled = false); ctx.busy = false; raw.readOnly = false;
  progress.textContent = [...state.files, ...errors, ...(state.scanned ? ['Đã OCR từ ảnh — hãy kiểm tra lại chữ và đáp án.'] : [])].join(' · ');
  progress.classList.toggle('bad', errors.length > 0);
  $('#smFiles').value = ''; raw.scrollTop = 0;
 };

 $('#smFiles').onchange = ev => readFiles(ev.target.files);
 drop.ondragover = ev => { ev.preventDefault(); drop.classList.add('over'); };
 drop.ondragleave = () => drop.classList.remove('over');
 drop.ondrop = ev => { ev.preventDefault(); drop.classList.remove('over'); readFiles(ev.dataTransfer.files); };
 raw.onpaste = ev => { if (ev.clipboardData.files.length) { ev.preventDefault(); readFiles(ev.clipboardData.files); } };
}

function smReviewStep(state) {
 const allItems = () => state.sections.flatMap(s => s.items);
 const body = `
  <div class="dc-steps">
   <span class="done"><b>${icon('check')}</b>Nhập file đề mẫu</span>
   <span class="now"><b>2</b>Duyệt &amp; tạo đề mới</span>
  </div>
  ${state.scanned ? '<p class="dc-warning">Đề được đọc từ ảnh (OCR). Hãy rà soát nhanh chính tả và phương án đúng trước khi tạo đề mới.</p>' : ''}
  <div class="dc-grid sm-meta-grid">
   <label>Tiêu đề đề thi<input class="control" id="smTitle" value="${esc(state.meta.title)}" maxlength="90"></label>
   <label>Môn / Lớp<input class="control" id="smSubject" value="${esc(state.meta.subject || ('TIẾNG ANH ' + state.meta.g))}" maxlength="50"></label>
   <label>Mã đề mới<input class="control" id="smCode" value="${esc(sampleNextCode(state.meta.code))}" maxlength="6"></label>
   <label>Thời gian (phút)<input class="control" id="smMins" type="number" min="1" max="240" value="${state.meta.mins}"></label>
  </div>
  <div class="dc-bar">
   <div id="smSummary" aria-live="polite"></div>
  </div>
  <p class="dc-muted">Bấm vào phương án A, B, C, D để chọn hoặc đổi đáp án đúng. Đề vẫn tạo được ngay cả khi một số câu chưa gắn đáp án.</p>
  <div id="smReviewList"></div>`;

 const backBtn = '<button class="subtle" type="button" id="smBack">Quay lại</button>';
 modal('Duyệt đề mẫu · ' + (state.fileName || 'Đề mới'), body, 'Tạo đề mới', () => {
  state.meta.title = $('#smTitle').value.trim() || 'ĐỀ KIỂM TRA';
  state.meta.subject = $('#smSubject').value.trim() || ('TIẾNG ANH ' + state.meta.g);
  const code = $('#smCode').value.trim() || '102';
  state.meta.mins = Math.max(1, Math.min(240, +$('#smMins').value || 45));
  const cleanSecs = state.sections.filter(s => s.items.length > 0);
  if (!cleanSecs.length) return 'Đề cần có ít nhất một câu hỏi.';

  const isEn = isEnglishSubject(state.meta.subject);
  const baseLayout = sampleLayout(exam);
  const autoLayout = {
   ...baseLayout,
   qPrefix: isEn ? (baseLayout.qPrefix === 'num' ? 'num' : 'Question') : (baseLayout.qPrefix === 'num' ? 'num' : 'Câu'),
   endMark: baseLayout.endMark === '— THE END —' && !isEn ? '— HẾT —' : baseLayout.endMark === '— HẾT —' && isEn ? '— THE END —' : baseLayout.endMark
  };
  const srcCfg = {
   ...state.meta,
   fileName: state.fileName,
   options: state.options,
   layout: autoLayout,
   sections: cleanSecs
  };
  const next = sampleBuildExam(srcCfg, exam?.sample ? exam : null, null, code);
  exam = next;
  answerTab = false;
  zoom = 100;
  render(true);
  if (innerWidth <= 920) $('#preview').scrollIntoView({ behavior: 'smooth' });
  notify('Đã tạo đề mới từ file mẫu · Mã đề ' + exam.code);
 }, backBtn, true);
 $('#modal').classList.add('dc-dialog');

 $('#smBack').onclick = () => smImportStep(state);

 function updateSummary() {
  const items = allItems();
  const mc = items.filter(q => !q.open);
  const withKey = mc.filter(q => q.key >= 0 && q.key < 4).length;
  const open = items.length - mc.length;
  $('#smSummary').innerHTML = `<b>${items.length} câu hỏi</b> · ${mc.length} trắc nghiệm (${withKey} có đáp án${withKey < mc.length ? ', <span class="bad">' + (mc.length - withKey) + ' chưa chọn đáp án</span>' : ''})${open ? ' · ' + open + ' tự luận' : ''}`;
 }

 function drawList() {
  let html = '';
  state.sections.forEach((sec, si) => {
   const label = sec.heading || sec.title || ('Phần ' + (si + 1));
   html += `<div class="sm-sec-box" data-si="${si}">
    <div class="sm-sec-head">
     <div><b>${esc(label)}</b>${sec.cloze ? ' <span class="dc-tag">Điền từ · Giữ thứ tự câu</span>' : sec.passage ? ' <span class="dc-tag">Đọc hiểu</span>' : ''}</div>
     ${!sec.cloze && sec.items.length > 1 ? '<label class="sm-lock"><input type="checkbox" data-seclock="' + si + '" ' + (sec.lockOrder ? 'checked' : '') + '>Khóa thứ tự câu</label>' : ''}
    </div>
    ${sec.dir ? '<p class="dc-muted sm-sec-dir">' + esc(sec.dir) + '</p>' : ''}
    ${sec.passage ? '<div class="sm-passage-preview">' + (sec.title ? '<b>' + esc(sec.title) + '</b>\n' : '') + midText(sec.passage) + '</div>' : ''}
    ${sec.items.map((q, qi) => `
     <article class="dc-entry" data-si="${si}" data-qi="${qi}">
      <div class="dc-entry-top">
       <label><b>Câu ${q.origN}</b> ${q.open ? '<span class="pill">Tự luận</span>' : ''}</label>
       ${!q.open ? '<label class="sm-lock"><input type="checkbox" data-qlock="1" ' + (q.lockChoices ? 'checked' : '') + '>Không đảo đáp án</label>' : ''}
       <button type="button" class="subtle" data-editq="1">${icon('pen')}Sửa</button>
       <button type="button" class="ico danger" data-delq="1" title="Xóa câu">${icon('trash')}</button>
      </div>
      ${q.q ? '<div class="dc-stem">' + lines(q.q) + '</div>' : ''}
      ${!q.open
       ? '<div class="dc-choice-list">' + q.choices.map((c, ci) => '<button type="button" data-pick="' + ci + '" aria-pressed="' + (q.key === ci) + '"><b>' + ABCD[ci] + '.</b> <span>' + esc(c) + '</span></button>').join('') + '</div>'
       : '<div class="sm-open-ans">' + (q.prefix ? '<span>→ ' + esc(q.prefix) + ' …</span>' : '') + '<small>Đáp án gợi ý: ' + esc(q.answer || '(chưa có)') + '</small></div>'}
      <div class="dc-edit" hidden>
       <label>Nội dung câu hỏi<textarea class="control" data-field="q" rows="2">${esc(q.q)}</textarea></label>
       ${!q.open
        ? '<div class="dc-grid">' + q.choices.map((c, ci) => '<label>' + ABCD[ci] + '<input class="control" data-opt="' + ci + '" value="' + esc(c) + '"></label>').join('') + '</div>'
        : '<label>Cụm từ gợi ý đầu dòng<input class="control" data-field="prefix" value="' + esc(q.prefix || '') + '"></label><label>Đáp án gợi ý<textarea class="control" data-field="answer" rows="2">' + esc(q.answer || '') + '</textarea></label>'}
      </div>
     </article>`).join('')}
   </div>`;
  });
  $('#smReviewList').innerHTML = html;
  updateSummary();
 }

 const box = $('#smReviewList');
 box.onclick = ev => {
  const btn = ev.target.closest('button');
  if (!btn) return;
  const art = btn.closest('.dc-entry');
  if (!art) return;
  const si = +art.dataset.si, qi = +art.dataset.qi, q = state.sections[si].items[qi];
  if (btn.dataset.pick !== undefined) {
   const ci = +btn.dataset.pick;
   q.key = q.key === ci ? -1 : ci;
   q.answer = q.key >= 0 ? q.choices[q.key] : '';
   art.querySelectorAll('[data-pick]').forEach(el => el.setAttribute('aria-pressed', String(+el.dataset.pick === q.key)));
   updateSummary();
  } else if (btn.dataset.editq) {
   const ed = art.querySelector('.dc-edit');
   ed.hidden = !ed.hidden;
   btn.innerHTML = ed.hidden ? icon('pen') + 'Sửa' : 'Xong';
  } else if (btn.dataset.delq) {
   state.sections[si].items.splice(qi, 1);
   drawList();
  }
 };
 box.onchange = ev => {
  const el = ev.target;
  if (el.dataset.seclock !== undefined) {
   state.sections[+el.dataset.seclock].lockOrder = el.checked;
   return;
  }
  const art = el.closest('.dc-entry');
  if (!art) return;
  const q = state.sections[+art.dataset.si].items[+art.dataset.qi];
  if (el.dataset.qlock) q.lockChoices = el.checked;
 };
 box.oninput = ev => {
  const el = ev.target, art = el.closest('.dc-entry');
  if (!art) return;
  const q = state.sections[+art.dataset.si].items[+art.dataset.qi];
  if (el.dataset.opt !== undefined) {
   const ci = +el.dataset.opt;
   q.choices[ci] = el.value;
   art.querySelectorAll('[data-pick] span')[ci].textContent = el.value;
   if (q.key === ci) q.answer = el.value;
  } else if (el.dataset.field === 'q') {
   q.q = el.value;
   const stem = art.querySelector('.dc-stem');
   if (stem) stem.innerHTML = lines(el.value);
  } else if (el.dataset.field === 'answer') {
   q.answer = el.value;
  } else if (el.dataset.field === 'prefix') {
   q.prefix = el.value;
  }
 };

 drawList();
}

function sampleEditQuestion(n) {
 const item = exam.qs[n - 1];
 if (!item) return;
 const open = !item.choices.length;
 let body = '<p class="mid-excerpt">Câu gốc số ' + item.origN + (item.origLetter ? ' · Đáp án gốc: ' + item.origLetter : '') + '</p>';
 body += input(item.ordering ? 'Các câu cần sắp xếp' : 'Nội dung câu hỏi', 'q', item.q, 'rows="' + (item.ordering ? 7 : 3) + '" maxlength="1800"', true);
 if (open) {
  body += input('Cụm từ cho sẵn ở dòng trả lời', 'prefix', item.prefix || '', 'maxlength="120"') +
   input('Đáp án gợi ý', 'answer', item.answer || '', 'rows="2" maxlength="1000"', true);
 } else {
  const curIdx = item.choices.indexOf(item.answer);
  body += '<div class="label">Chọn đáp án đúng (có thể để trống nếu chưa có)</div><div class="option-grid mid-options">' +
   item.choices.map((v, i) => '<div class="opt-edit"><label><input type="radio" value="' + i + '" name="answer" ' + (curIdx === i ? 'checked' : '') + '> ' + ABCD[i] + '</label><input class="control" aria-label="Đáp án ' + ABCD[i] + '" name="opt' + i + '" value="' + esc(v) + '" maxlength="420" required></div>').join('') +
   '</div>';
 }
 modal('Chỉnh sửa câu ' + n, body, 'Lưu thay đổi', v => {
  if (open) {
   item.q = v.q.trim();
   item.prefix = (v.prefix || '').trim();
   item.answer = (v.answer || '').trim();
  } else {
   const choices = item.choices.map((_, k) => v['opt' + k].trim());
   if (choices.some(a => !a)) return 'Nhập đủ bốn phương án A, B, C, D.';
   item.q = v.q.trim();
   item.standalone = !!item.q;
   item.choices = choices;
   item.answer = v.answer !== undefined && v.answer !== '' ? choices[+v.answer] : '';
  }
  exam.edited = true;
  render();
  notify('Đã cập nhật câu ' + n + '.');
 }, '', true);
}

function sampleEditSection(i) {
 const b = exam.blocks[i];
 if (!b) return;
 modal('Sửa đoạn văn / tiêu đề phần',
  input('Tiêu đề phần', 'heading', b.heading || '', 'maxlength="140"') +
  input('Yêu cầu / Hướng dẫn', 'dir', b.dir || '', 'maxlength="300"') +
  input('Tiêu đề bài đọc', 'title', b.title || '', 'maxlength="140"') +
  input('Nội dung đoạn văn', 'text', b.text || '', 'rows="10" maxlength="6000"', true),
  'Lưu thay đổi', v => {
   b.heading = v.heading.trim();
   b.dir = v.dir.trim();
   b.title = v.title.trim();
   b.text = v.text.trim();
   exam.edited = true;
   render();
   notify('Đã cập nhật nội dung phần.');
  }, '', true);
}

function sampleSummaryDoc(exams) {
 const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const ns = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const pack = 'http://schemas.openxmlformats.org/package/2006/relationships';
 const clean = s => esc(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '');
 const r = (s, b = false, sz = 24) => '<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>' + (b ? '<w:b/>' : '') + '<w:sz w:val="' + sz + '"/></w:rPr><w:t xml:space="preserve">' + clean(s) + '</w:t></w:r>';
 const para = (s, align = 'left', before = 40, after = 40) => '<w:p><w:pPr><w:spacing w:before="' + before + '" w:after="' + after + '"/><w:jc w:val="' + align + '"/></w:pPr>' + s + '</w:p>';

 const first = exams[0];
 const mcCount = first.qs.filter(q => q.choices.length).length;
 let body = para(r('BẢNG ĐÁP ÁN TỔNG HỢP', true, 30), 'center', 0, 60);
 body += para(r((first.title || 'ĐỀ KIỂM TRA') + ' · ' + (first.subject || ('TIẾNG ANH ' + first.g)), true, 24), 'center', 0, 140);

 if (mcCount > 0) {
  const cols = exams.length + 1;
  const colW = Math.floor(9900 / cols);
  const widths = [Math.min(1300, colW), ...Array(exams.length).fill(Math.floor((9900 - Math.min(1300, colW)) / exams.length))];
  const sides = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'];
  const headerRow = [para(r('Câu', true, 22), 'center'), ...exams.map(ex => para(r('Mã ' + ex.code, true, 22), 'center'))];
  const dataRows = [];
  for (let i = 0; i < mcCount; i++) {
   const q0 = first.qs.filter(q => q.choices.length)[i];
   const cells = [para(r(String(q0.n), true, 22), 'center')];
   for (const ex of exams) {
    const q = ex.qs.filter(x => x.choices.length)[i];
    cells.push(para(r(q && q.answer ? letter(q) : '—', false, 22), 'center'));
   }
   dataRows.push(cells);
  }
  const allRows = [headerRow, ...dataRows];
  body += '<w:tbl><w:tblPr><w:tblW w:w="' + widths.reduce((a, b) => a + b, 0) + '" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>' +
   sides.map(t => '<w:' + t + ' w:val="single" w:sz="5" w:color="000000"/>').join('') +
   '</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>' +
   widths.map(w => '<w:gridCol w:w="' + w + '"/>').join('') + '</w:tblGrid>' +
   allRows.map(row => '<w:tr><w:trPr><w:cantSplit/></w:trPr>' + row.map((c, idx) => '<w:tc><w:tcPr><w:tcW w:w="' + widths[idx] + '" w:type="dxa"/></w:tcPr>' + c + '</w:tc>').join('') + '</w:tr>').join('') + '</w:tbl>';
 }

 body += '<w:sectPr><w:footerReference w:type="default" r:id="rId1"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="850" w:right="965" w:bottom="850" w:left="965" w:header="370" w:footer="390" w:gutter="0"/></w:sectPr>';
 const foot = para(r('Bảng đáp án tổng hợp (' + exams.map(x => x.code).join(', ') + ')', false, 20), 'right');
 return wordPackage(body, foot, xml, ns, rel, pack, []);
}

function sampleBatchDialog() {
 if (!sampleValid(exam)) return notify('Hãy nhập file đề mẫu trước.');
 const body = `
  <p class="muted">Sinh cùng lúc nhiều mã đề khác nhau từ đề mẫu hiện tại và tải về trong một tệp ZIP.</p>
  <div class="split">
   ${input('Số lượng mã đề (2–20)', 'count', 4, 'type="number" min="2" max="20" required')}
   ${input('Mã đề bắt đầu', 'startCode', exam.code || '101', 'maxlength="6" required')}
  </div>
  <div class="sm-opt-box">
   <b>Tệp có trong gói ZIP</b>
   <label class="checkline"><input type="checkbox" name="incStudent" checked>Bản học sinh (.docx) cho từng mã đề</label>
   <label class="checkline"><input type="checkbox" name="incTeacher" checked>Bản giáo viên có đáp án (.docx) cho từng mã đề</label>
   <label class="checkline"><input type="checkbox" name="incSummary" checked>Bảng đáp án tổng hợp tất cả mã đề (.docx)</label>
   <label class="checkline"><input type="checkbox" name="incCsv" checked>Bảng đáp án Excel (.csv) cho phần mềm chấm điểm</label>
  </div>`;
 modal('Tạo nhiều mã đề (.zip)', body, 'Tải gói ZIP', v => {
  const count = Math.max(2, Math.min(20, +v.count || 4));
  const startCode = (v.startCode || '101').trim();
  const incStudent = !!v.incStudent;
  const incTeacher = !!v.incTeacher;
  const incSummary = !!v.incSummary;
  const incCsv = !!v.incCsv;
  if (!incStudent && !incTeacher && !incSummary && !incCsv) return 'Chọn ít nhất một loại tệp để xuất.';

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
   sections: exam.sample.sections
  };

  const baseSeed = (Date.now() ^ 0x5f3759df) >>> 0;
  const variants = [];
  const files = {};
  for (let i = 0; i < count; i++) {
   const code = i === 0 ? startCode : sampleNextCode(startCode, i);
   const ex = sampleBuildExam(srcCfg, exam, (baseSeed + Math.imul(i + 1, 2654435761)) >>> 0, code);
   variants.push(ex);
   if (incStudent) files['De-ma-' + code + '-Hoc-sinh.docx'] = midDoc(ex, false);
   if (incTeacher) files['De-ma-' + code + '-Giao-vien.docx'] = midDoc(ex, true);
  }
  if (incSummary) files['Bang-dap-an-tong-hop.docx'] = sampleSummaryDoc(variants);
  if (incCsv) files['Bang-dap-an-Excel.csv'] = buildExcelAnswerCsv(variants);

  const blob = new Blob([storedZip(files)], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Bo-de-mau-' + count + '-ma-de.zip';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  notify('Đã tạo gói ZIP gồm ' + count + ' mã đề (' + variants.map(x => x.code).join(', ') + ').');
 });
}

function sampleRegenerate(onlyAnswers = false) {
 if (!sampleValid(exam)) return openSampleImport();
 const savedOpt = clone(exam.sample.options);
 const runOpt = onlyAnswers
  ? { ...savedOpt, shuffleAnswers: true, shuffleQuestions: false }
  : savedOpt;
 const srcCfg = {
  school: exam.school,
  title: exam.title,
  year: exam.year,
  subject: exam.subject,
  g: exam.g,
  mins: exam.mins,
  fileName: exam.sample.fileName,
  options: runOpt,
  sections: exam.sample.sections
 };
 exam = sampleBuildExam(srcCfg, exam);
 exam.sample.applied = clone(runOpt);
 exam.sample.options = savedOpt;
 answerTab = false;
 render(true);
 if (innerWidth <= 920) $('#preview').scrollIntoView({ behavior: 'smooth' });
 notify((onlyAnswers ? 'Đã đảo đáp án' : 'Đã tạo đề mới từ đề mẫu') + ' · Mã đề ' + exam.code);
}

function sampleHandle(action, i, rawVal) {
 switch (action) {
  case 'sampleImport': openSampleImport(false, false); return true;
  case 'sampleImportClean': openSampleImport(true, true); return true;
  case 'pickSubject': {
   const sub = String(rawVal || '').trim();
   if (sub) {
    exam.subject = sub;
    const L = sampleLayout(exam), isEn = isEnglishSubject(sub);
    L.qPrefix = isEn ? 'Question' : 'Câu';
    L.endMark = isEn ? '— THE END —' : '— HẾT —';
    exam.sample.layout = L;
    render();
    notify('Đã chọn môn: ' + sub);
   }
   return true;
  }
  case 'shareOffice': {
   const link = location.origin + location.pathname + '#van-phong';
   if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(link).then(() => notify('Đã sao chép link Văn phòng · Đa môn để gửi đồng nghiệp!'));
   } else {
    prompt('Sao chép liên kết chia sẻ công cụ Văn phòng · Đa môn:', link);
   }
   return true;
  }
  case 'sampleQuickDemoVn':
  case 'sampleQuickDemo': {
   const vn = action === 'sampleQuickDemoVn';
   const parsed = sampleParse(vn ? sampleDemoVietnamese() : sampleDemoText(), '');
   const m = parsed.meta;
   const sub = m.subject || (vn ? 'KHOA HỌC TỰ NHIÊN & TỔNG HỢP' : 'TIẾNG ANH 10');
   const L = { ...sampleLayout(exam), qPrefix: vn ? 'Câu' : 'Question', endMark: vn ? '— HẾT —' : '— THE END —' };
   const srcCfg = {
    school: m.school || exam.school,
    title: m.title || 'ĐỀ KIỂM TRA',
    year: m.year || '2026-2027',
    subject: sub,
    g: m.g || 10,
    mins: m.mins || 45,
    code: vn ? '202' : '102',
    fileName: vn ? 'De-mau-Da-mon-VN.docx' : 'De-mau-Tieng-Anh-10.docx',
    options: exam.sample?.options || { shuffleAnswers: true, shuffleQuestions: false, keepFixedChoices: true },
    layout: L,
    sections: parsed.sections
   };
   exam = sampleBuildExam(srcCfg, exam, null, vn ? '202' : '102');
   answerTab = false; zoom = 100; render(true);
   notify(vn ? 'Đã mở đề mẫu Đa môn (Tiếng Việt) · Dùng thử các công cụ văn phòng ngay!' : 'Đã mở đề mẫu Tiếng Anh (15 câu)!');
   return true;
  }
  case 'smTab': sampleInspTab = i; sampleFields(exam); return true;
  case 'sampleOffice': sampleOfficeDialog(0); return true;
  case 'sampleTools': sampleToolsDialog(sampleValid(exam) ? 0 : 3); return true;
  case 'sampleToolsTab': sampleToolsDialog(i); return true;
  case 'sampleBatch': sampleBatchDialog(); return true;
  case 'sampleCsv': exportSampleCsv(exam); return true;
  case 'sampleAzota': exportAzotaText(exam); return true;
  case 'sampleQuizizz': exportQuizizzCsv(exam); return true;
  case 'sampleShuffleOnly':
   guardDraft(() => sampleRegenerate(true));
   return true;
  case 'generate':
   if (!sampleValid(exam)) { openSampleImport(); return true; }
   guardDraft(() => sampleRegenerate(false));
   return true;
  case 'midQ': sampleEditQuestion(i); return true;
  case 'midBlock': sampleEditSection(i); return true;
  case 'reset':
   confirmAction('Xóa đề mẫu đang soạn?', 'Xóa đề mẫu hiện tại để nhập tệp khác. Các đề đã lưu trong kho vẫn được giữ.', 'Đặt lại', () => {
    exam = blankSample(exam.g);
    answerTab = false;
    zoom = 100;
    render(true);
   });
   return true;
  case 'help':
   modal('Tạo đề từ file đề mẫu & Văn phòng', '<ol class="guide"><li>Chọn 1 hoặc nhiều tệp (.docx, .doc, .pdf, ảnh OCR hoặc .txt) để tạo đề mới hoặc gộp đề.</li><li>Bật <b>Đảo đáp án A–D</b> / <b>Đảo câu</b> để sinh mã đề mới, hoặc chọn <b>Chỉ chuyển Word sạch</b> để giữ nguyên thứ tự gốc.</li><li>Dùng mục <b>Văn phòng &amp; Trang in</b> để chọn nhanh mẫu (15 phút, Học kỳ chuẩn Sở, Phiếu 2 cột), đánh số trang, đường kẻ chân trang, logo trường, khung điểm, chữ ký duyệt đề và phiếu tô trắc nghiệm.</li><li>Dùng <b>Công cụ</b> để Tìm &amp; thay thế hàng loạt, chuẩn hóa văn bản, chia thang điểm tự động, lọc câu trùng, tách đề lớn thành nhiều đề nhỏ, và sao lưu/khôi phục toàn bộ dữ liệu (.json).</li><li>Ở mục <b>Xuất đề</b> có thể tải Word học sinh/giáo viên, in PDF, xuất bảng đáp án Excel (.csv), định dạng Azota/Quizizz hoặc gói ZIP nhiều mã đề.</li></ol>', null, null, '', true);
   return true;
 }
 if (['export', 'save', 'midDownload', 'midPrint', 'quickprint', 'key'].includes(action) && !sampleValid(exam)) {
  notify('Hãy nhập file đề mẫu trước.');
  return true;
 }
 return false;
}

document.addEventListener('change', ev => {
 if (!exam?.sample) return;
 if (ev.target.id === 'smSubSelect') {
  const val = ev.target.value;
  if (val === '__custom__') {
   modal('Nhập tên môn học / tài liệu', input('Tên môn học hoặc loại tài liệu', 'sub', exam.subject || '', 'required maxlength="60" placeholder="Ví dụ: TOÁN 12, HÓA HỌC 11, ĐỀ THI THỬ…" autofocus'), 'Áp dụng', v => {
    const s = v.sub.trim();
    if (!s) return 'Vui lòng nhập tên môn học.';
    exam.subject = s.toUpperCase();
    const L = sampleLayout(exam), isEn = isEnglishSubject(s);
    L.qPrefix = isEn ? 'Question' : 'Câu';
    L.endMark = isEn ? '— THE END —' : '— HẾT —';
    exam.sample.layout = L;
    render();
   });
   return;
  }
  exam.subject = val;
  const L = sampleLayout(exam), isEn = isEnglishSubject(val);
  L.qPrefix = isEn ? 'Question' : 'Câu';
  L.endMark = isEn ? '— THE END —' : '— HẾT —';
  exam.sample.layout = L;
  render();
  return;
 }
 if (ev.target.id === 'smPresetSelect' && ev.target.value) {
  applyOfficePreset(ev.target.value);
  return;
 }
 if (['smOptAns', 'smOptQs', 'smOptFixed'].includes(ev.target.id)) {
  exam.sample.options.shuffleAnswers = $('#smOptAns').checked;
  exam.sample.options.shuffleQuestions = $('#smOptQs').checked;
  exam.sample.options.keepFixedChoices = $('#smOptFixed').checked;
  put(sampleDraftKey, exam);
 }
 if (['smLayPage', 'smLayFootLine', 'smLayScore', 'smLaySheet', 'smLayTwoCol', 'smLayHeadStyle', 'smLayLineStyle', 'smLayPrefix', 'smLaySize'].includes(ev.target.id)) {
  const L = sampleLayout(exam), id = ev.target.id;
  if (id === 'smLayPage') L.showPageNum = ev.target.checked;
  else if (id === 'smLayFootLine') L.footerLine = ev.target.checked;
  else if (id === 'smLayScore') L.scoreBox = ev.target.checked;
  else if (id === 'smLaySheet') L.answerSheet = ev.target.checked;
  else if (id === 'smLayTwoCol') L.twoCol = ev.target.checked;
  else if (id === 'smLayHeadStyle') L.headerStyle = ev.target.value;
  else if (id === 'smLayLineStyle') {
   const st = ev.target.value;
   L.footerLine = st !== 'none';
   if (st !== 'none') L.footerLineStyle = st;
  } else if (id === 'smLayPrefix') L.qPrefix = ev.target.value;
  else if (id === 'smLaySize') L.fontSize = +ev.target.value || 12;
  exam.sample.layout = L;
  render();
 }
});
