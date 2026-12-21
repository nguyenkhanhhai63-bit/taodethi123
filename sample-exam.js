/* Office A4 studio, document formatter, multi-subject exam mixer & inline workbench (v3.0). */
const sampleDraftKey = 'sampleDraft';
let sampleInspTab = 0;
let sampleOfficeMode = 'mix'; // 'mix' | 'doc' | 'tools'
let sampleWorkOpen = false;
let sampleWorkRaw = '';
let sampleWorkKeys = '';
let sampleWorkFiles = [];
let sampleWorkScanned = false;
let sampleWorkWordOnly = false;
let sampleWorkFocusQ = -1;
let sampleWorkFocusSec = -1;
let sampleWorkGuideOpen = false;
let sampleCustomSubOpen = false;
const sampleWorkCtx = { busy: false, worker: null };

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
 if (e.sample?.docMode) return 'Văn bản A4 · ' + (e.sample.fileName ? e.sample.fileName.replace(/\.[^.]+$/, '') : 'Hành chính');
 const name = e.sample?.fileName ? e.sample.fileName.replace(/\.[^.]+$/, '') : 'Đề mẫu';
 const applied = e.sample?.applied || e.sample?.options;
 const flags = [];
 if (applied?.shuffleAnswers) flags.push('Đảo đáp án');
 if (applied?.shuffleQuestions) flags.push('Đảo câu');
 return 'Từ đề mẫu · ' + name + (flags.length ? ' · ' + flags.join(', ') : '');
}

function sampleAutoName(e) {
 if (e.sample?.docMode) return (e.title || 'Văn bản hành chính A4') + (e.year ? ' · ' + e.year : '');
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
 return !!(e?.sample && Array.isArray(e.blocks) && e.blocks.length > 0 && ((Array.isArray(e.qs) && e.qs.length > 0) || e.blocks.some(b => b.text || b.heading || b.title)));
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

function sampleDemoOfficeDoc() {
 return `SỞ GIÁO DỤC VÀ ĐÀO TẠO
TRƯỜNG THPT CHU VĂN AN
THÔNG BÁO KẾ HOẠCH TỔ CHỨC HỘI NGHỊ TỔNG KẾT NĂM HỌC
Số: 28/TB-THPT · Ngày 15 tháng 05 năm 2027

I. MỤC ĐÍCH – YÊU CẦU
Tổng kết, đánh giá toàn diện kết quả thực hiện nhiệm vụ năm học 2026–2027 của các tổ chuyên môn, bộ phận văn phòng và đề ra phương hướng trọng tâm cho năm học mới.
Tổ chức hội nghị trang trọng, thiết thực, tiết kiệm và đúng tiến độ; các tổ chuyên môn chuẩn bị đầy đủ báo cáo số liệu trước ngày họp.

II. THỜI GIAN, ĐỊA ĐIỂM VÀ THÀNH PHẦN
Thời gian: 08 giờ 00 phút, Thứ Sáu ngày 28/05/2027.
Địa điểm: Hội trường lớn tầng 2 – Khu Hiệu bộ.
Thành phần tham dự: Ban Giám hiệu, Tổ trưởng các tổ chuyên môn, đại diện Công đoàn và toàn thể cán bộ, giáo viên, nhân viên nhà trường.

III. TỔ CHỨC THỰC HIỆN
1. Văn phòng nhà trường chịu trách nhiệm chuẩn bị hội trường, tài liệu in ấn khổ A4, danh sách đại biểu và công tác hậu cần.
2. Các tổ chuyên môn gửi báo cáo tổng kết và đề xuất thi đua về bộ phận Văn thư chậm nhất vào 16h30 ngày 24/05/2027.
3. Đề nghị toàn thể cán bộ, giáo viên và nhân viên sắp xếp công việc tham dự đầy đủ, đúng giờ.`;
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
 if (!e.sample?.docMode) {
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

function setSampleOfficeMode(mode) {
 if (!['mix', 'doc', 'tools'].includes(mode)) return;
 sampleOfficeMode = mode;
 if (mode === 'mix') {
  sampleInspTab = 0;
  sampleWorkWordOnly = false;
 } else if (mode === 'doc') {
  sampleInspTab = 1;
  sampleWorkWordOnly = true;
 } else if (mode === 'tools') {
  sampleInspTab = 2;
 }
 render();
}

function sampleParseOfficeDoc(raw) {
 const s = sampleCleanText(raw);
 const rawLines = s.split('\n').map(x => x.trim()).filter(Boolean);
 let dept = '', school = '', title = '', subRef = '';
 const bodyLines = [];
 let headerDone = false;

 for (let idx = 0; idx < rawLines.length; idx++) {
  const line = rawLines[idx];
  if (!headerDone && idx < 6) {
   if (/^(?:SỞ|PHÒNG|BỘ|ỦY\s+BAN|UBND|CÔNG\s+TY|TỔNG\s+CÔNG\s+TY)\s+/i.test(line) && !dept) { dept = line; continue; }
   if (/^(?:TRƯỜNG|BAN|TRUNG\s+TÂM|VĂN\s+PHÒNG|CHI\s+NHÁNH|CƠ\s+QUAN)\s+/i.test(line) && !school) { school = line; continue; }
   if (/^(?:THÔNG\s+BÁO|KẾ\s+HOẠCH|BIÊN\s+BẢN|BÁO\s+CÁO|CÔNG\s+VĂN|QUYẾT\s+ĐỊNH|TỜ\s+TRÌNH|HƯỚNG\s+DẪN|QUY\s+ĐỊNH|NỘI\s+QUY)/i.test(line) && !title) { title = line; continue; }
   if (/^(?:Số\s*[:.]|Ngày\s+\d|V\/v\s*[:.]|Kính\s+gửi)/i.test(line) && !subRef) { subRef = line; headerDone = true; continue; }
   if (/^[IVX]{1,4}\.\s+/.test(line)) { headerDone = true; }
  }
  headerDone = true;
  bodyLines.push(line);
 }

 const sections = [];
 let cur = null;
 for (const line of bodyLines) {
  const isHeading = /^(?:[IVX]{1,4}\.\s+\S|PHẦN\s+[A-Z0-9IVX]+|CHƯƠNG\s+[A-Z0-9IVX]+|ĐIỀU\s+\d+)/i.test(line) && line.length < 110;
  if (isHeading) {
   cur = { id: uid(), heading: line, dir: '', title: '', passage: '', cloze: false, lockOrder: true, items: [] };
   sections.push(cur);
  } else {
   if (!cur) {
    cur = { id: uid(), heading: '', dir: '', title: '', passage: '', cloze: false, lockOrder: true, items: [] };
    sections.push(cur);
   }
   cur.passage = cur.passage ? cur.passage + '\n' + line : line;
  }
 }
 if (!sections.length && rawLines.length) {
  sections.push({ id: uid(), heading: '', dir: '', title: '', passage: rawLines.join('\n'), cloze: false, lockOrder: true, items: [] });
 }
 return { meta: { dept, school, title: title || 'VĂN BẢN HÀNH CHÍNH', year: subRef }, sections };
}

function sampleEmptyView(e) {
 const has = sampleValid(e);
 const actions = $('[data-do=save]').parentElement;
 actions.hidden = !has;
}

function sampleFields(e) {
 const has = sampleValid(e);
 const isDoc = !!e.sample?.docMode;
 const opts = e.sample?.options || { shuffleAnswers: true, shuffleQuestions: false, keepFixedChoices: true };
 const curSub = e.subject || 'TOÁN HỌC';
 const isCustomSub = sampleCustomSubOpen || !sampleSubjects.includes(curSub);

 const tabsHtml = `
  <div class="sm-insp-tabs" role="tablist">
   <button type="button" data-do="smTab" data-v="0" aria-selected="${sampleInspTab === 0}">${isDoc ? 'Văn bản' : 'Đề &amp; Đảo'}</button>
   <button type="button" data-do="smTab" data-v="1" aria-selected="${sampleInspTab === 1}">Trang in</button>
   <button type="button" data-do="smTab" data-v="2" aria-selected="${sampleInspTab === 2}">Công cụ</button>
  </div>`;

 const subOptions = sampleSubjects.map(s =>
  '<option value="' + esc(s) + '"' + (!isCustomSub && s === curSub ? ' selected' : '') + '>' + esc(s) + '</option>'
 ).join('') + '<option value="__custom__"' + (isCustomSub ? ' selected' : '') + '>Môn / Nhóm khác (Tự nhập)…</option>';

 const docTypeToggle = has ? `
  <div class="sm-doc-switch">
   <button type="button" data-do="setDocMode" data-v="0" aria-pressed="${!isDoc}">Đề kiểm tra</button>
   <button type="button" data-do="setDocMode" data-v="1" aria-pressed="${isDoc}">Văn bản hành chính</button>
  </div>` : '';

 const headerInputsHtml = `
  <details class="sm-acc" open>
   <summary>Thông tin đầu trang (Sửa trực tiếp)</summary>
   <div class="sm-acc-body">
    ${!isDoc ? `
     <label class="sm-in-lbl">Môn học / Lĩnh vực
      <select id="smSubSelect" class="control">${subOptions}</select>
     </label>
     ${isCustomSub ? '<label class="sm-in-lbl">Tên môn tùy chỉnh<input class="control" id="smHeadSubCustom" value="' + esc(curSub) + '" maxlength="60" placeholder="VD: TOÁN 12, KHTN 8, PHIẾU KHẢO SÁT…"></label>' : ''}
    ` : ''}
    <label class="sm-in-lbl">Tên cơ quan / Trường học<input class="control" id="smHeadSchool" value="${esc(e.school || '')}" maxlength="100" placeholder="Nhập tên cơ quan hoặc trường…"></label>
    <label class="sm-in-lbl">${isDoc ? 'Tiêu đề văn bản' : 'Tiêu đề đề thi'}<input class="control" id="smHeadTitle" value="${esc(e.title || '')}" maxlength="140" placeholder="${isDoc ? 'THÔNG BÁO / KẾ HOẠCH / BÁO CÁO…' : 'ĐỀ KIỂM TRA…'}"></label>
    ${isDoc ? `
     <label class="sm-in-lbl">Số ký hiệu / Ngày tháng (dòng phụ)<input class="control" id="smHeadYear" value="${esc(e.year || '')}" maxlength="90" placeholder="VD: Số 28/TB · Ngày 15/05/2027"></label>
    ` : `
     <div class="sm-mini-grid">
      <label class="sm-in-lbl">Năm học<input class="control" id="smHeadYear" value="${esc(e.year || '')}" maxlength="20" placeholder="2026-2027"></label>
      <label class="sm-in-lbl">Mã đề<input class="control" id="smHeadCode" value="${esc(e.code || '101')}" maxlength="8"></label>
     </div>
     <label class="sm-in-lbl">Thời gian làm bài (phút)<input class="control" id="smHeadMins" type="number" min="1" max="240" value="${e.mins || 45}"></label>
    `}
   </div>
  </details>`;

 const shuffleBoxHtml = !isDoc ? `
  <details class="sm-acc" open>
   <summary>Tùy chọn trộn &amp; đảo đề</summary>
   <div class="sm-acc-body">
    <div class="sm-toggles">
     <label class="checkline"><input id="smOptAns" type="checkbox" ${opts.shuffleAnswers ? 'checked' : ''}>Đảo đáp án A, B, C, D</label>
     <label class="checkline"><input id="smOptQs" type="checkbox" ${opts.shuffleQuestions ? 'checked' : ''}>Đảo thứ tự câu hỏi trong từng phần</label>
     <label class="checkline"><input id="smOptFixed" type="checkbox" ${opts.keepFixedChoices ? 'checked' : ''}>Giữ cố định “Tất cả đều đúng / Cả A và B”</label>
    </div>
    ${has ? `<button type="button" class="remix" style="margin-top:9px" data-do="sampleShuffleOnly">${icon('swap')}Đảo đáp án, giữ thứ tự câu</button>` : ''}
   </div>
  </details>` : '';

 let pane0 = '';
 if (!has) {
  pane0 = `
   <div class="sm-quick-bar">
    <button type="button" class="btn sm primary" style="width:100%" data-do="sampleQuickDemoOffice">${icon('file')}Thử Văn bản hành chính A4</button>
    <div class="sm-inline-row" style="margin-top:6px">
     <button type="button" class="btn sm" style="flex:1" data-do="sampleQuickDemoVn">${icon('sparkles')}Đề Đa môn</button>
     <button type="button" class="btn sm" style="flex:1" data-do="sampleImportClean">${icon('sliders')}Word sạch</button>
    </div>
   </div>
   ${headerInputsHtml}
   ${shuffleBoxHtml}
   <p class="muted sm-side-note">Hỗ trợ mọi loại văn bản hành chính A4 và đề thi mọi môn học. Tải file hoặc dán nội dung ở khung bên phải để bắt đầu ngay.</p>`;
 } else {
  const mcCount = e.qs.filter(q => q.choices.length).length;
  const openCount = e.qs.length - mcCount;
  const sections = e.blocks.map((b, i) => {
   const range = b.items.length > 1 ? b.items[0].n + '–' + b.items.at(-1).n : b.items.length ? 'Câu ' + b.items[0].n : 'Mục ' + (i + 1);
   const name = b.title || b.heading || (b.cloze ? 'Bài điền từ' : b.text ? b.text.slice(0, 32) + '…' : 'Mục ' + (i + 1));
   return '<div class="section-entry"><button class="section-jump" data-do="jump" data-v="' + i + '" title="' + esc(name) + '"><span>' + esc(name) + '</span><small>' + esc(range) + '</small></button></div>';
  }).join('');
  pane0 = `
   <button class="dc-current" style="margin-top:0;margin-bottom:10px" data-do="sampleWorkTab">
    <span>${icon('pen')}${esc(e.sample.fileName || (isDoc ? 'Văn bản A4' : 'Tài liệu đã nhập'))}</span>
    <strong>${isDoc ? (e.blocks.length + ' mục nội dung · Văn bản A4') : (e.qs.length + ' câu (' + mcCount + ' TN' + (openCount ? ' · ' + openCount + ' TL' : '') + ')')}</strong>
    <small>Mở vùng Nhập thêm file / Chỉnh sửa trực tiếp</small>
   </button>
   ${docTypeToggle}
   ${headerInputsHtml}
   ${shuffleBoxHtml}
   <details class="sm-acc" open>
    <summary>${isDoc ? 'Mục lục văn bản' : 'Các phần trong đề'} (${e.blocks.length})</summary>
    <div class="sm-acc-body">
     <div class="section-list">${sections}</div>
     ${isDoc ? '<button type="button" class="btn sm" style="width:100%;margin-top:8px" data-do="addDocSection">' + icon('plus') + 'Thêm mục mới</button>' : ''}
    </div>
   </details>`;
 }

 const pane1 = renderOfficeInlinePane(e);
 const pane2 = renderToolsInlinePane(e);

 $('#fields').innerHTML = tabsHtml +
  '<div data-spane="0"' + (sampleInspTab === 0 ? '' : ' hidden') + '>' + pane0 + '</div>' +
  '<div data-spane="1"' + (sampleInspTab === 1 ? '' : ' hidden') + '>' + pane1 + '</div>' +
  '<div data-spane="2"' + (sampleInspTab === 2 ? '' : ' hidden') + '>' + pane2 + '</div>';
}

/* ---------- 100% INLINE Right Workbench (#sampleWork): Import + Live Review & Edit ---------- */

function syncSourceQuestion(origN, updater) {
 if (!exam?.sample?.sections) return;
 for (const sec of exam.sample.sections) {
  const found = sec.items.find(it => it.origN === origN);
  if (found) { updater(found); return; }
 }
}

function buildFromSampleWorkbench() {
 if (sampleWorkCtx.busy) return notify('Đang đọc tệp, vui lòng chờ hoàn tất.');
 const rawEl = $('#smRaw'), keysEl = $('#smKeys');
 if (rawEl) sampleWorkRaw = rawEl.value;
 if (keysEl) sampleWorkKeys = keysEl.value;
 if (!sampleWorkRaw.trim()) {
  notify('Hãy chọn tệp, dán nội dung văn bản / đề mẫu hoặc bấm nút dùng thử.');
  rawEl?.focus();
  return;
 }
 try {
  const parsed = sampleParse(sampleWorkRaw, sampleWorkKeys);
  const count = parsed.sections.reduce((a, s) => a + s.items.length, 0);
  const preferDoc = sampleOfficeMode === 'doc' && !count;

  // If no numbered questions were found, treat cleanly as an Office A4 Document!
  if (!count || preferDoc) {
   const docParsed = sampleParseOfficeDoc(sampleWorkRaw);
   const docPreset = builtInOfficePresets.find(p => p.id === 'officeDoc')?.layout || defaultSampleLayout();
   const L = { ...defaultSampleLayout(), ...clone(docPreset), ...(docParsed.meta.dept ? { dept: docParsed.meta.dept } : {}), presetId: 'officeDoc' };
   const srcCfg = {
    school: docParsed.meta.school || exam.school || profile.school || 'CƠ QUAN / ĐƠN VỊ',
    title: docParsed.meta.title || 'VĂN BẢN HÀNH CHÍNH',
    year: docParsed.meta.year || '',
    subject: 'VĂN BẢN HÀNH CHÍNH',
    g: exam.g || 10,
    mins: 45,
    code: '001',
    fileName: sampleWorkFiles[0] || 'Van-ban-A4',
    options: { shuffleAnswers: false, shuffleQuestions: false, keepFixedChoices: true },
    layout: L,
    sections: docParsed.sections
   };
   exam = sampleBuildExam(srcCfg, null, null, '001');
   exam.sample.docMode = true;
   sampleOfficeMode = 'doc';
   sampleWorkOpen = false;
   sampleWorkFocusQ = -1;
   sampleWorkFocusSec = -1;
   answerTab = false;
   zoom = 100;
   render(true);
   notify('Đã trình bày thành Văn bản chuẩn A4 (' + exam.blocks.length + ' mục).');
   return;
  }

  const m = parsed.meta;
  const hadExam = sampleValid(exam) && !exam.sample?.docMode;
  const subject = m.subject || exam.subject || 'TOÁN HỌC';
  const isEn = isEnglishSubject(subject);
  const baseLayout = sampleLayout(exam);
  const autoLayout = {
   ...baseLayout,
   qPrefix: isEn ? (baseLayout.qPrefix === 'num' ? 'num' : 'Question') : (baseLayout.qPrefix === 'num' ? 'num' : 'Câu'),
   endMark: baseLayout.endMark === '— THE END —' && !isEn ? '— HẾT —' : baseLayout.endMark === '— HẾT —' && isEn ? '— THE END —' : baseLayout.endMark
  };
  const opts = sampleWorkWordOnly
   ? { shuffleAnswers: false, shuffleQuestions: false, keepFixedChoices: true }
   : clone(exam.sample?.options || { shuffleAnswers: true, shuffleQuestions: false, keepFixedChoices: true });
  const nextCode = hadExam ? sampleNextCode(exam.code) : (m.code || exam.code || '101');
  const srcCfg = {
   school: m.school || exam.school || profile.school || 'TRƯỜNG ...........................................',
   title: m.title || (hadExam ? exam.title : 'ĐỀ KIỂM TRA'),
   year: m.year || exam.year || '2026-2027',
   subject,
   g: m.g || exam.g || 10,
   mins: m.mins || exam.mins || 45,
   code: nextCode,
   fileName: sampleWorkFiles[0] || 'Đề dán trực tiếp',
   options: opts,
   layout: autoLayout,
   sections: parsed.sections
  };
  exam = sampleBuildExam(srcCfg, hadExam ? exam : null, null, nextCode);
  exam.sample.docMode = false;
  sampleWorkOpen = false;
  sampleWorkFocusQ = -1;
  sampleWorkFocusSec = -1;
  answerTab = false;
  zoom = 100;
  render(true);
  notify('Đã tạo tài liệu hoàn chỉnh (' + exam.qs.length + ' câu · Mã đề ' + exam.code + ').');
 } catch (err) {
  notify(err.message || 'Không phân tích được nội dung tệp.');
 }
}

function renderSampleWork() {
 const host = $('#sampleWork');
 if (!host || !exam?.sample) return;
 const has = sampleValid(exam);
 const curSub = exam.subject || 'TOÁN HỌC';
 const subChips = sampleSubjects.slice(0, 10).map(s =>
  '<button type="button" class="' + (curSub.toUpperCase() === s ? 'selected' : '') + '" data-do="pickSubject" data-v="' + esc(s) + '">' + esc(s) + '</button>'
 ).join('');

 const guideHtml = sampleWorkGuideOpen ? `
  <div class="sm-work-guide">
   <div class="sm-wg-head">
    <b>Hướng dẫn sử dụng nhanh · EduOffice Văn phòng A4 (v3.0)</b>
    <button type="button" class="ico" data-do="closeGuide" aria-label="Đóng hướng dẫn">${icon('close')}</button>
   </div>
   <ol class="guide">
    <li>Chọn 1 hoặc nhiều tệp (.docx, .doc, .pdf, ảnh chụp OCR, .txt) hoặc dán trực tiếp <b>văn bản hành chính</b> hay <b>đề kiểm tra bất kỳ môn nào</b> rồi bấm <b>Phân tích &amp; Trình bày A4</b>.</li>
    <li>Hệ thống tự nhận dạng: nếu là văn bản thường (Thông báo, Kế hoạch, Biên bản, Công văn…) sẽ dựng ngay mẫu hành chính A4; nếu có câu hỏi sẽ mở đầy đủ bộ công cụ trộn mã đề.</li>
    <li>Mọi tùy chọn <b>Trang in</b> (số trang, đường kẻ, Quốc hiệu, logo, chữ ký, khung viền, chữ chìm, 2 cột) và <b>Công cụ</b> (Tìm &amp; thay thế, chuẩn hóa, ZIP nhiều mã, lọc trùng, tách đề, sao lưu JSON) đều hiển thị trực tiếp bên cột trái.</li>
    <li>Cần ngân hàng câu hỏi chuyên sâu theo môn? Mở mục <b>Kho môn học</b> trên thanh trên cùng (hiện đã có Tiếng Anh 6–12, các môn khác sẽ bổ sung theo lộ trình).</li>
   </ol>
  </div>` : '';

 const importCardHtml = `
  <details class="sm-work-card" id="smImportAcc" ${!has || sampleWorkWordOnly ? 'open' : ''}>
   <summary class="sm-wc-sum">
    <div>
     <b>${icon('folder')}Nhập / Chuyển đổi &amp; Gộp tài liệu (Word, PDF, Ảnh OCR, TXT)</b>
     <small>${has ? (exam.sample.docMode ? 'Đang mở Văn bản A4 (' + exam.blocks.length + ' mục)' : 'Đang mở đề ' + exam.qs.length + ' câu') + ' · Bấm để mở rộng nhập hoặc gộp thêm file' : 'Hỗ trợ Văn bản hành chính A4 (Thông báo, Kế hoạch, Biên bản…) và Trộn đề mọi môn học'}</small>
    </div>
    ${!has ? '<span class="pill">Xử lý cục bộ · An toàn 100%</span>' : ''}
   </summary>
   <div class="sm-wc-body">
    ${!has && sampleOfficeMode !== 'doc' ? `<div class="sm-sub-strip"><span class="label">Chọn nhanh môn / nhóm tài liệu:</span><div class="chiprow" style="margin-top:6px">${subChips}</div></div>` : ''}
    <div id="smDrop" class="dc-drop">
     <input hidden type="file" id="smFiles" multiple accept=".doc,.docx,.pdf,.png,.jpg,.jpeg,.webp,.bmp,.txt">
     <button type="button" id="smBrowse" class="btn primary">${icon('folder')}Chọn 1 hoặc nhiều tệp</button>
     <div><b>Kéo thả file Word, PDF, ảnh chụp hoặc TXT vào đây</b><p>Hỗ trợ chuyển đổi sang A4 sạch, gộp nhiều tệp, trích xuất OCR từ ảnh &amp; tự nhận đáp án đánh dấu</p></div>
    </div>
    <p class="dc-status" id="smProgress" role="status">${esc(sampleWorkFiles.join(' · '))}</p>
    <div class="dc-row">
     <label for="smRaw">Nội dung văn bản / đề mẫu</label>
     <button type="button" id="smClean" class="subtle">Chuẩn hóa văn bản</button>
     <button type="button" id="smExampleOffice" class="subtle">Nạp mẫu Văn bản A4</button>
     <button type="button" id="smExampleVn" class="subtle">Nạp mẫu Đề Đa môn</button>
     <button type="button" id="smClear" class="subtle">Xóa ô nhập</button>
    </div>
    <textarea id="smRaw" class="control" rows="${has ? 6 : 9}" maxlength="550000" spellcheck="false" placeholder="Tải file ở trên hoặc dán trực tiếp văn bản hành chính (Thông báo, Kế hoạch, Báo cáo…) hoặc đề kiểm tra bất kỳ môn nào vào đây…">${esc(sampleWorkRaw)}</textarea>
    ${sampleOfficeMode !== 'doc' ? `<label class="sm-in-lbl" style="margin-top:8px">Bảng đáp án bổ sung (nếu là đề trắc nghiệm có đáp án tách riêng)
     <input class="control" id="smKeys" placeholder="VD: 1.B   2.C   3.A   4.D" value="${esc(sampleWorkKeys)}" maxlength="5000">
    </label>` : ''}
    <div class="sm-import-foot">
     <label class="checkline"><input type="checkbox" id="smWorkWordOnly" ${sampleWorkWordOnly ? 'checked' : ''}>Giữ nguyên nội dung gốc (chỉ chuẩn hóa &amp; trình bày Word A4, không đảo)</label>
     <div class="flex" style="gap:8px;flex-wrap:wrap">
      ${!has ? `<button type="button" class="btn" data-do="sampleQuickDemoOffice">${icon('file')}Thử Văn bản hành chính A4</button><button type="button" class="btn" data-do="sampleQuickDemoVn">${icon('sparkles')}Thử Đề Đa môn</button>` : ''}
      <button type="button" class="btn primary" data-do="sampleBuildNow">${icon('sparkles')}Phân tích &amp; Trình bày A4</button>
     </div>
    </div>
   </div>
  </details>`;

 let editorHtml = '';
 if (has) {
  const mc = exam.qs.filter(q => q.choices.length);
  const withKey = mc.filter(q => !!q.answer).length;
  const openCnt = exam.qs.length - mc.length;
  const secListHtml = exam.blocks.map((b, si) => {
   const label = b.heading || b.title || ('Phần ' + (si + 1));
   const srcSec = exam.sample.sections?.[si];
   return `
    <div class="sm-sec-box" data-edit-sec="${si}">
     <div class="sm-sec-head">
      <div><b>${esc(label)}</b>${b.cloze ? ' <span class="dc-tag">Điền từ · Giữ thứ tự</span>' : b.text ? ' <span class="dc-tag">Đọc hiểu</span>' : ''}</div>
      <div class="flex" style="gap:10px">
       ${!b.cloze && b.items.length > 1 ? '<label class="sm-lock"><input type="checkbox" data-seclock="' + si + '" ' + (b.lockOrder ? 'checked' : '') + '>Khóa thứ tự câu</label>' : ''}
      </div>
     </div>
     <details class="sm-inline-ed" ${si === sampleWorkFocusSec ? 'open' : ''}>
      <summary>Sửa tiêu đề, yêu cầu hoặc đoạn văn của phần này</summary>
      <div class="sm-inline-ed-body">
       <div class="sm-mini-grid">
        <label class="sm-in-lbl">Tiêu đề phần<input class="control" data-secfield="heading" data-si="${si}" value="${esc(b.heading || '')}" maxlength="140"></label>
        <label class="sm-in-lbl">Tiêu đề bài đọc (nếu có)<input class="control" data-secfield="title" data-si="${si}" value="${esc(b.title || '')}" maxlength="140"></label>
       </div>
       <label class="sm-in-lbl">Yêu cầu / Hướng dẫn<input class="control" data-secfield="dir" data-si="${si}" value="${esc(b.dir || '')}" maxlength="300"></label>
       <label class="sm-in-lbl">Nội dung đoạn văn (nếu có)<textarea class="control" data-secfield="text" data-si="${si}" rows="${b.text ? 5 : 2}" maxlength="6000">${esc(b.text || '')}</textarea></label>
      </div>
     </details>
     ${b.items.map((q, qi) => {
      const open = !q.choices.length;
      const curKeyIdx = open ? -1 : q.choices.indexOf(q.answer);
      const srcQ = srcSec?.items?.find(x => x.origN === q.origN);
      const lockedQ = !!srcQ?.lockChoices;
      return `
       <article class="dc-entry" data-si="${si}" data-qi="${qi}" data-edit-qn="${q.n}">
        <div class="dc-entry-top">
         <label><b>Câu ${q.n}</b>${q.origN && q.origN !== q.n ? ' <span class="sm-tag-ref">Gốc ' + q.origN + '</span>' : ''} ${open ? '<span class="pill">Tự luận</span>' : ''}</label>
         ${!open ? '<label class="sm-lock"><input type="checkbox" data-qlock="1" ' + (lockedQ ? 'checked' : '') + '>Không đảo đáp án</label>' : ''}
         <button type="button" class="ico danger" data-delq="1" title="Xóa câu ${q.n}">${icon('trash')}</button>
        </div>
        ${q.q ? '<div class="dc-stem">' + lines(q.q) + '</div>' : ''}
        ${!open
         ? '<div class="dc-choice-list">' + q.choices.map((c, ci) => '<button type="button" data-pick="' + ci + '" aria-pressed="' + (curKeyIdx === ci) + '"><b>' + ABCD[ci] + '.</b> <span>' + esc(c) + '</span></button>').join('') + '</div>'
         : '<div class="sm-open-ans">' + (q.prefix ? '<span>→ ' + esc(q.prefix) + ' …</span>' : '') + '<small>Đáp án gợi ý: ' + esc(q.answer || '(chưa có)') + '</small></div>'}
        <details class="sm-inline-ed sm-q-ed" ${q.n === sampleWorkFocusQ ? 'open' : ''}>
         <summary>Sửa nội dung câu ${q.n}</summary>
         <div class="sm-inline-ed-body">
          <label class="sm-in-lbl">Nội dung câu hỏi<textarea class="control" data-field="q" rows="${q.ordering ? 5 : 2}" maxlength="1800">${esc(q.q || '')}</textarea></label>
          ${!open
           ? '<div class="sm-mini-grid">' + q.choices.map((c, ci) => '<label class="sm-in-lbl">Phương án ' + ABCD[ci] + '<input class="control" data-opt="' + ci + '" value="' + esc(c) + '" maxlength="450"></label>').join('') + '</div>'
           : '<label class="sm-in-lbl">Cụm từ gợi ý đầu dòng<input class="control" data-field="prefix" value="' + esc(q.prefix || '') + '" maxlength="150"></label><label class="sm-in-lbl">Đáp án gợi ý<textarea class="control" data-field="answer" rows="2" maxlength="1000">' + esc(q.answer || '') + '</textarea></label>'}
         </div>
        </details>
       </article>`;
     }).join('')}
    </div>`;
  }).join('');

  editorHtml = `
   <section class="sm-work-card sm-work-editor">
    <div class="sm-we-head">
     <div>
      <b>${exam.sample.docMode ? 'Chỉnh sửa trực tiếp nội dung văn bản A4' : 'Chỉnh sửa trực tiếp câu hỏi &amp; đáp án'}</b>
      <div class="muted" id="smWorkSummary">${exam.sample.docMode ? (exam.blocks.length + ' mục văn bản · Chỉnh trực tiếp bên dưới') : (exam.qs.length + ' câu · ' + mc.length + ' trắc nghiệm (' + withKey + ' có đáp án' + (withKey < mc.length ? ', <span class="bad">' + (mc.length - withKey) + ' chưa chọn</span>' : '') + ')' + (openCnt ? ' · ' + openCnt + ' tự luận' : ''))}</div>
     </div>
     <div class="flex" style="gap:8px">
      ${exam.sample.docMode ? '<button type="button" class="btn sm" data-do="addDocSection">' + icon('plus') + 'Thêm mục</button>' : '<button type="button" class="btn sm" data-do="key">' + icon('key') + 'Xem đáp án A4</button>'}
      <button type="button" class="btn sm primary" data-do="exam">${icon('file')}Xem bản A4</button>
     </div>
    </div>
    ${sampleWorkScanned ? '<p class="dc-warning" style="margin:8px 0 0">Nội dung được nhận dạng từ ảnh (OCR). Bấm vào từng mục bên dưới để rà soát nhanh.</p>' : ''}
    <p class="muted" style="margin:6px 0 10px">${exam.sample.docMode ? 'Mở từng mục bên dưới để sửa tiêu đề và nội dung đoạn văn — thay đổi tự động cập nhật lên trang A4.' : 'Bấm trực tiếp vào phương án <b>A, B, C, D</b> để đặt đáp án đúng. Mọi sửa đổi tự động lưu và cập nhật ngay lên trang A4.'}</p>
    <div id="smWorkList">${secListHtml}</div>
   </section>`;
 }

 host.innerHTML = guideHtml + importCardHtml + editorHtml;
 bindSampleWorkEvents(host);
}

function bindSampleWorkEvents(host) {
 const raw = host.querySelector('#smRaw');
 const keys = host.querySelector('#smKeys');
 const progress = host.querySelector('#smProgress');
 const drop = host.querySelector('#smDrop');
 const browse = host.querySelector('#smBrowse');
 const fileInput = host.querySelector('#smFiles');
 const wordOnlyChk = host.querySelector('#smWorkWordOnly');

 if (raw) raw.oninput = () => { sampleWorkRaw = raw.value; };
 if (keys) keys.oninput = () => { sampleWorkKeys = keys.value; };
 if (wordOnlyChk) wordOnlyChk.onchange = () => { sampleWorkWordOnly = wordOnlyChk.checked; };

 if (browse && fileInput) browse.onclick = () => fileInput.click();
 host.querySelector('#smClean')?.addEventListener('click', () => {
  if (!raw?.value.trim()) return;
  raw.value = sampleCleanText(raw.value);
  sampleWorkRaw = raw.value;
  if (progress) progress.textContent = 'Đã làm sạch khoảng trắng thừa, ký tự rác và chuẩn hóa dấu câu.';
 });
 host.querySelector('#smExampleOffice')?.addEventListener('click', () => {
  raw.value = sampleDemoOfficeDoc();
  sampleWorkRaw = raw.value;
  if (keys) { keys.value = ''; sampleWorkKeys = ''; }
  sampleWorkFiles = ['Thong-bao-Ke-hoach-A4.docx'];
  sampleWorkScanned = false;
  sampleOfficeMode = 'doc';
  sampleWorkWordOnly = true;
  if (wordOnlyChk) wordOnlyChk.checked = true;
  if (progress) progress.textContent = 'Đã nạp mẫu Văn bản hành chính A4. Bấm “Phân tích & Trình bày A4” để xem ngay.';
  raw.scrollTop = 0;
 });
 host.querySelector('#smExampleVn')?.addEventListener('click', () => {
  raw.value = sampleDemoVietnamese();
  sampleWorkRaw = raw.value;
  if (keys) { keys.value = ''; sampleWorkKeys = ''; }
  sampleWorkFiles = ['De-mau-Da-mon-VN.docx'];
  sampleWorkScanned = false;
  if (progress) progress.textContent = 'Đã nạp ví dụ Đa môn (Tiếng Việt · 10 câu). Bấm “Phân tích & Tạo đề ngay” để xem bản A4.';
  raw.scrollTop = 0;
 });
 host.querySelector('#smExample')?.addEventListener('click', () => {
  raw.value = sampleDemoText();
  sampleWorkRaw = raw.value;
  if (keys) { keys.value = ''; sampleWorkKeys = ''; }
  sampleWorkFiles = ['De-mau-Tieng-Anh-10.docx'];
  sampleWorkScanned = false;
  if (progress) progress.textContent = 'Đã nạp ví dụ Tiếng Anh (15 câu). Bấm “Phân tích & Tạo đề ngay” để xem bản A4.';
  raw.scrollTop = 0;
 });
 host.querySelector('#smClear')?.addEventListener('click', () => {
  raw.value = ''; sampleWorkRaw = '';
  if (keys) { keys.value = ''; sampleWorkKeys = ''; }
  sampleWorkFiles = []; sampleWorkScanned = false;
  if (progress) progress.textContent = '';
  raw.focus();
 });

 const readFiles = async files => {
  if (!files?.length || sampleWorkCtx.busy) return;
  sampleWorkCtx.busy = true;
  progress?.classList.remove('bad');
  if (browse) browse.disabled = true;
  if (raw) raw.readOnly = true;
  const errors = [];
  for (const [idx, file] of [...files].entries()) {
   sampleWorkCtx.report = msg => { if (progress) progress.textContent = (idx + 1) + '/' + files.length + ' · ' + file.name + ' · ' + msg; };
   sampleWorkCtx.report('Đang đọc…');
   try {
    const text = (await outlineFiles.extract(file, sampleWorkCtx)).trim();
    if (!text) throw Error('Không tìm thấy chữ trong tệp.');
    if (text.length + raw.value.length > 549990) throw Error('Nội dung quá dài.');
    raw.value = (raw.value.trim() + '\n\n' + text).trim();
    sampleWorkRaw = raw.value;
    sampleWorkScanned ||= !!sampleWorkCtx.ocr;
    sampleWorkFiles.push(file.name);
   } catch (e) {
    errors.push(file.name + ' · ' + (e.name === 'PasswordException' ? 'PDF có mật khẩu.' : e.message || 'Không đọc được tệp.'));
   }
  }
  if (sampleWorkCtx.worker) { sampleWorkCtx.worker.terminate(); sampleWorkCtx.worker = null; }
  sampleWorkCtx.busy = false;
  if (browse) browse.disabled = false;
  if (raw) raw.readOnly = false;
  if (progress) {
   progress.textContent = [...sampleWorkFiles, ...errors, ...(sampleWorkScanned ? ['Đã OCR từ ảnh — hãy kiểm tra lại chữ và đáp án.'] : [])].join(' · ');
   progress.classList.toggle('bad', errors.length > 0);
  }
  if (fileInput) fileInput.value = '';
  raw?.scrollTo(0, 0);
 };

 if (fileInput) fileInput.onchange = ev => readFiles(ev.target.files);
 if (drop) {
  drop.ondragover = ev => { ev.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = ev => { ev.preventDefault(); drop.classList.remove('over'); readFiles(ev.dataTransfer.files); };
 }
 if (raw) raw.onpaste = ev => { if (ev.clipboardData?.files?.length) { ev.preventDefault(); readFiles(ev.clipboardData.files); } };

 const list = host.querySelector('#smWorkList');
 if (!list) return;

 const updateWorkSummary = () => {
  const sumEl = host.querySelector('#smWorkSummary');
  if (!sumEl) return;
  const mc = exam.qs.filter(q => q.choices.length);
  const withKey = mc.filter(q => !!q.answer).length;
  const openCnt = exam.qs.length - mc.length;
  sumEl.innerHTML = `${exam.qs.length} câu · ${mc.length} trắc nghiệm (${withKey} có đáp án${withKey < mc.length ? ', <span class="bad">' + (mc.length - withKey) + ' chưa chọn</span>' : ''})${openCnt ? ' · ' + openCnt + ' tự luận' : ''}`;
 };

 list.onclick = ev => {
  const btn = ev.target.closest('button');
  if (!btn) return;
  const art = btn.closest('.dc-entry');
  if (!art) return;
  const si = +art.dataset.si, qi = +art.dataset.qi;
  const b = exam.blocks[si], q = b?.items?.[qi];
  if (!q) return;
  if (btn.dataset.pick !== undefined) {
   const ci = +btn.dataset.pick;
   const curIdx = q.choices.indexOf(q.answer);
   const nextIdx = curIdx === ci ? -1 : ci;
   q.answer = nextIdx >= 0 ? q.choices[nextIdx] : '';
   syncSourceQuestion(q.origN, srcQ => {
    const idx = q.answer ? srcQ.choices.indexOf(q.answer) : -1;
    srcQ.key = idx;
    srcQ.answer = idx >= 0 ? srcQ.choices[idx] : '';
   });
   art.querySelectorAll('[data-pick]').forEach(el => el.setAttribute('aria-pressed', String(+el.dataset.pick === nextIdx)));
   exam.edited = true;
   put(sampleDraftKey, exam);
   updateWorkSummary();
  } else if (btn.dataset.delq) {
   const origN = q.origN;
   b.items.splice(qi, 1);
   if (exam.sample.sections) {
    exam.sample.sections.forEach(s => { s.items = s.items.filter(it => it.origN !== origN); });
    exam.sample.sections = exam.sample.sections.filter(s => s.items.length > 0);
   }
   renumberSampleExam(exam);
   exam.edited = true;
   render();
   notify('Đã xóa câu hỏi và đánh lại số thứ tự.');
  }
 };

 list.onchange = ev => {
  const el = ev.target;
  if (el.dataset.seclock !== undefined) {
   const si = +el.dataset.seclock;
   if (exam.blocks[si]) exam.blocks[si].lockOrder = el.checked;
   if (exam.sample.sections?.[si]) exam.sample.sections[si].lockOrder = el.checked;
   put(sampleDraftKey, exam);
   return;
  }
  const art = el.closest('.dc-entry');
  if (!art) return;
  const q = exam.blocks[+art.dataset.si]?.items?.[+art.dataset.qi];
  if (q && el.dataset.qlock) {
   syncSourceQuestion(q.origN, srcQ => { srcQ.lockChoices = el.checked; });
   put(sampleDraftKey, exam);
  }
 };

 list.oninput = ev => {
  const el = ev.target;
  if (el.dataset.secfield) {
   const si = +el.dataset.si, fld = el.dataset.secfield;
   const b = exam.blocks[si], srcSec = exam.sample.sections?.[si];
   if (!b) return;
   b[fld] = el.value;
   if (srcSec) {
    if (fld === 'text') srcSec.passage = el.value;
    else srcSec[fld] = el.value;
   }
   if (fld === 'heading' || fld === 'title') {
    const headB = el.closest('.sm-sec-box')?.querySelector('.sm-sec-head b');
    if (headB) headB.textContent = b.heading || b.title || ('Phần ' + (si + 1));
   }
   exam.edited = true;
   put(sampleDraftKey, exam);
   return;
  }
  const art = el.closest('.dc-entry');
  if (!art) return;
  const q = exam.blocks[+art.dataset.si]?.items?.[+art.dataset.qi];
  if (!q) return;
  if (el.dataset.opt !== undefined) {
   const ci = +el.dataset.opt;
   const oldVal = q.choices[ci];
   const wasAns = q.answer && q.answer === oldVal;
   q.choices[ci] = el.value;
   if (wasAns) q.answer = el.value;
   const span = art.querySelectorAll('[data-pick] span')[ci];
   if (span) span.textContent = el.value;
   syncSourceQuestion(q.origN, srcQ => {
    const idx = srcQ.choices.indexOf(oldVal);
    if (idx >= 0) {
     srcQ.choices[idx] = el.value;
     if (srcQ.key === idx) srcQ.answer = el.value;
    } else if (ci < srcQ.choices.length) {
     srcQ.choices[ci] = el.value;
     if (srcQ.key === ci) srcQ.answer = el.value;
    }
   });
  } else if (el.dataset.field === 'q') {
   q.q = el.value;
   q.standalone = !!q.q;
   const stem = art.querySelector('.dc-stem');
   if (stem) stem.innerHTML = lines(el.value);
   syncSourceQuestion(q.origN, srcQ => { srcQ.q = el.value; });
  } else if (el.dataset.field === 'answer') {
   q.answer = el.value;
   const ansSmall = art.querySelector('.sm-open-ans small');
   if (ansSmall) ansSmall.textContent = 'Đáp án gợi ý: ' + (el.value || '(chưa có)');
   syncSourceQuestion(q.origN, srcQ => { srcQ.answer = el.value; });
  } else if (el.dataset.field === 'prefix') {
   q.prefix = el.value;
   syncSourceQuestion(q.origN, srcQ => { srcQ.prefix = el.value; });
  }
  exam.edited = true;
  put(sampleDraftKey, exam);
 };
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

function sampleRegenerate(onlyAnswers = false) {
 if (!sampleValid(exam)) {
  if (sampleWorkRaw.trim()) return buildFromSampleWorkbench();
  sampleWorkOpen = true;
  render(true);
  notify('Hãy chọn file, dán nội dung văn bản / đề mẫu hoặc bấm nút dùng thử.');
  return;
 }
 if (exam.sample.docMode) {
  downloadDoc(exam, false);
  notify('Đã tải xuống văn bản Word chuẩn A4 (.docx).');
  return;
 }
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
  layout: exam.sample.layout,
  sections: exam.sample.sections
 };
 exam = sampleBuildExam(srcCfg, exam);
 exam.sample.applied = clone(runOpt);
 exam.sample.options = savedOpt;
 sampleWorkOpen = false;
 answerTab = false;
 render(true);
 if (innerWidth <= 920) $('#preview').scrollIntoView({ behavior: 'smooth' });
 notify((onlyAnswers ? 'Đã đảo đáp án' : 'Đã tạo đề mới từ đề mẫu') + ' · Mã đề ' + exam.code);
}

function sampleHandle(action, i, rawVal) {
 if (runOfficeInlineAction(action, rawVal)) return true;
 switch (action) {
  case 'sampleWorkTab':
   sampleWorkOpen = true;
   render(true);
   return true;
  case 'sampleImport':
   sampleWorkOpen = true;
   sampleWorkWordOnly = false;
   sampleOfficeMode = 'mix';
   render(true);
   setTimeout(() => { $('#smImportAcc')?.setAttribute('open', ''); $('#smRaw')?.focus(); }, 20);
   return true;
  case 'sampleImportClean':
   sampleWorkOpen = true;
   sampleWorkWordOnly = true;
   sampleOfficeMode = 'doc';
   render(true);
   setTimeout(() => { $('#smImportAcc')?.setAttribute('open', ''); $('#smRaw')?.focus(); }, 20);
   notify('Đã bật chế độ Trình bày A4 sạch (giữ nguyên thứ tự gốc). Chọn file hoặc dán văn bản ở khung bên phải.');
   return true;
  case 'sampleBuildNow':
   buildFromSampleWorkbench();
   return true;
  case 'setDocMode': {
   const nextDoc = !!i;
   exam.sample.docMode = nextDoc;
   sampleOfficeMode = nextDoc ? 'doc' : 'mix';
   if (nextDoc) {
    const docPreset = builtInOfficePresets.find(p => p.id === 'officeDoc')?.layout;
    if (docPreset) exam.sample.layout = { ...sampleLayout(exam), headerStyle: 'official', studentInfo: 'none', endMark: '' };
    answerTab = false;
   }
   render();
   notify(nextDoc ? 'Đã chuyển sang chế độ Văn bản hành chính A4.' : 'Đã chuyển sang chế độ Đề kiểm tra.');
   return true;
  }
  case 'addDocSection': {
   const newSec = { id: uid(), heading: 'MỤC MỚI ' + (exam.blocks.length + 1), dir: '', title: '', text: 'Nhập nội dung văn bản tại đây…', passage: 'Nhập nội dung văn bản tại đây…', cloze: false, lockOrder: true, items: [], us: [] };
   exam.blocks.push(newSec);
   if (exam.sample.sections) exam.sample.sections.push(clone(newSec));
   sampleWorkOpen = true;
   sampleWorkFocusSec = exam.blocks.length - 1;
   exam.edited = true;
   render();
   setTimeout(() => {
    const el = document.querySelector('[data-edit-sec="' + sampleWorkFocusSec + '"]');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
   }, 30);
   return true;
  }
  case 'closeGuide':
   sampleWorkGuideOpen = false;
   renderSampleWork();
   return true;
  case 'pickSubject': {
   const sub = String(rawVal || '').trim();
   if (sub) {
    sampleCustomSubOpen = false;
    exam.subject = sub;
    const L = sampleLayout(exam), isEn = isEnglishSubject(sub);
    L.qPrefix = isEn ? 'Question' : 'Câu';
    L.endMark = isEn ? '— THE END —' : '— HẾT —';
    exam.sample.layout = L;
    render();
    notify('Đã chọn môn / nhóm: ' + sub);
   }
   return true;
  }
  case 'shareOffice': {
   const link = location.origin + location.pathname + '#van-phong';
   if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(link).then(() => notify('Đã sao chép liên kết EduOffice Văn phòng A4 để gửi đồng nghiệp!'));
   } else {
    notify('Sao chép liên kết: ' + link);
   }
   return true;
  }
  case 'sampleQuickDemoOffice': {
   const docParsed = sampleParseOfficeDoc(sampleDemoOfficeDoc());
   const docPreset = builtInOfficePresets.find(p => p.id === 'officeDoc')?.layout || defaultSampleLayout();
   const L = { ...defaultSampleLayout(), ...clone(docPreset), dept: docParsed.meta.dept || 'SỞ GIÁO DỤC VÀ ĐÀO TẠO', presetId: 'officeDoc' };
   const srcCfg = {
    school: docParsed.meta.school || 'TRƯỜNG THPT CHU VĂN AN',
    title: docParsed.meta.title,
    year: docParsed.meta.year,
    subject: 'VĂN BẢN HÀNH CHÍNH',
    g: 10,
    mins: 45,
    code: '001',
    fileName: 'Thong-bao-Ke-hoach-A4.docx',
    options: { shuffleAnswers: false, shuffleQuestions: false, keepFixedChoices: true },
    layout: L,
    sections: docParsed.sections
   };
   exam = sampleBuildExam(srcCfg, null, null, '001');
   exam.sample.docMode = true;
   sampleOfficeMode = 'doc';
   sampleInspTab = 1;
   sampleWorkOpen = false;
   sampleWorkFocusQ = -1;
   sampleWorkFocusSec = -1;
   answerTab = false;
   zoom = 100;
   render(true);
   notify('Đã mở mẫu Văn bản hành chính A4 · Chỉnh trực tiếp Quốc hiệu, số trang, chữ ký ở cột trái!');
   return true;
  }
  case 'sampleQuickDemoVn':
  case 'sampleQuickDemo': {
   const vn = action === 'sampleQuickDemoVn';
   const parsed = sampleParse(vn ? sampleDemoVietnamese() : sampleDemoText(), '');
   const m = parsed.meta;
   const sub = m.subject || (vn ? 'KHOA HỌC TỰ NHIÊN & TỔNG HỢP' : 'TIẾNG ANH 10');
   const L = { ...sampleLayout(exam), headerStyle: 'exam', studentInfo: 'basic', qPrefix: vn ? 'Câu' : 'Question', endMark: vn ? '— HẾT —' : '— THE END —' };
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
   sampleCustomSubOpen = false;
   exam = sampleBuildExam(srcCfg, exam, null, vn ? '202' : '102');
   exam.sample.docMode = false;
   sampleOfficeMode = 'mix';
   sampleInspTab = 0;
   sampleWorkOpen = false;
   sampleWorkFocusQ = -1;
   sampleWorkFocusSec = -1;
   answerTab = false;
   zoom = 100;
   render(true);
   notify(vn ? 'Đã mở đề mẫu Đa môn (Tiếng Việt) · Chỉnh trực tiếp ở cột trái!' : 'Đã mở đề mẫu Tiếng Anh (15 câu)!');
   return true;
  }
  case 'smTab':
   sampleInspTab = i;
   sampleOfficeMode = i === 1 ? 'doc' : i === 2 ? 'tools' : 'mix';
   $$('[data-omode]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.omode === sampleOfficeMode)));
   sampleFields(exam);
   return true;
  case 'sampleOffice':
   setSampleOfficeMode('doc');
   return true;
  case 'sampleTools':
  case 'sampleToolsTab':
   setSampleOfficeMode('tools');
   return true;
  case 'sampleBatch':
   sampleInspTab = 2;
   sampleFields(exam);
   setTimeout(() => {
    const el = $('#smBatchCount');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el?.focus();
   }, 30);
   return true;
  case 'sampleCsv': exportSampleCsv(exam); return true;
  case 'sampleAzota': exportAzotaText(exam); return true;
  case 'sampleQuizizz': exportQuizizzCsv(exam); return true;
  case 'sampleShuffleOnly':
   sampleRegenerate(true);
   return true;
  case 'generate':
   sampleRegenerate(false);
   return true;
  case 'jump':
   if (sampleWorkOpen) { sampleWorkOpen = false; render(); }
   jumpPart(i);
   return true;
  case 'headerEdit':
   sampleInspTab = 0;
   sampleFields(exam);
   setTimeout(() => {
    const el = $('#smHeadSchool');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el?.focus();
   }, 30);
   return true;
  case 'midQ':
   sampleWorkOpen = true;
   sampleWorkFocusQ = i;
   sampleWorkFocusSec = -1;
   render();
   setTimeout(() => {
    const el = document.querySelector('[data-edit-qn="' + i + '"]');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
   }, 30);
   return true;
  case 'midBlock':
   sampleWorkOpen = true;
   sampleWorkFocusSec = i;
   sampleWorkFocusQ = -1;
   render();
   setTimeout(() => {
    const el = document.querySelector('[data-edit-sec="' + i + '"]');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
   }, 30);
   return true;
  case 'reset':
   exam = blankSample(exam.g, exam.subject || 'TOÁN HỌC');
   sampleWorkOpen = true;
   sampleWorkRaw = '';
   sampleWorkKeys = '';
   sampleWorkFiles = [];
   sampleWorkScanned = false;
   sampleWorkWordOnly = false;
   sampleWorkFocusQ = -1;
   sampleWorkFocusSec = -1;
   answerTab = false;
   zoom = 100;
   render(true);
   notify('Đã đặt lại về màn hình trống.');
   return true;
  case 'help':
   sampleWorkOpen = true;
   sampleWorkGuideOpen = !sampleWorkGuideOpen;
   render(true);
   return true;
 }
 if (['export', 'save', 'midDownload', 'midPrint', 'quickprint', 'key'].includes(action) && !sampleValid(exam)) {
  notify('Hãy nhập đề hoặc bấm “Thử đề Đa môn (VN)” trước.');
  return true;
 }
 return false;
}

document.addEventListener('change', ev => {
 if (!exam?.sample) return;
 if (ev.target.id === 'smSubSelect') {
  const val = ev.target.value;
  if (val === '__custom__') {
   sampleCustomSubOpen = true;
   sampleFields(exam);
   setTimeout(() => {
    const el = $('#smHeadSubCustom');
    el?.focus();
    el?.select?.();
   }, 20);
   return;
  }
  sampleCustomSubOpen = false;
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
});
