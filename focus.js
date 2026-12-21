// The current upper-secondary format has its own pools and drafts.
// Original THPT papers retain their option order and writing task when reopened.
const focusPools={};
const focusNames=['Quảng cáo','Thông báo','Đọc 1 · Cộng đồng','Đọc 2 · Phát minh','Đọc 3 · Mở rộng','Sắp xếp câu','Lợi ích của phát minh'];
const focusRanges=['1–5','6–10','11–15','16–20','21–26','27–28','150–180 từ'];
const focusLevels='TH TH NB NB TH TH VD NB TH NB NB TH TH VD NB NB TH TH VD VD TH NB VD NB TH TH VD VD'.split(' ');
const oldPaper=e=>!!(e?.mid&&!e.sample&&e.g>=10&&!e.focus);
const oldView=g=>g>=10&&oldPaper(exam);
const paperPool=(g,old=false)=>g>=10&&!old?focusPools[g]:midOptions[g];
const partNames=(g,old=false)=>g>=10&&!old?focusNames:midNames;
const ideaHeading=(g,side,focus)=>focus?(side==='pros'?'Benefits':'Examples'):ideaTitle(g,side);
const focusSkills=[
 'Quá khứ tiếp diễn kết hợp quá khứ đơn với when hoặc while',
 'Quá khứ đơn diễn tả sự việc xen vào một hành động đang diễn ra',
 'Hiện tại hoàn thành và dấu hiệu thời gian',
 'Danh động từ (V-ing)',
 'Động từ nguyên mẫu có to',
 'Hiện tại đơn và hiện tại tiếp diễn',
 'Will và be going to',
 'Bị động ở các thì cơ bản',
 'Liên từ nối hai vế câu ghép',
 'Động từ nguyên mẫu không có to'
];
function focusInfo(){
 const e=exam;
 const grammar=e.qs.slice(0,10).map((q,i)=>'<li><b>'+focusSkills[i]+'</b><span>'+letter(q)+'. '+esc(q.answer)+'</span></li>').join('');
 modal('Trọng tâm đề lớp '+e.g+' · Mã '+e.code,
  '<div class="focus-notes"><h3>I. Knowledge of Language · 2,5 điểm</h3><p>Câu 1–5 là quảng cáo, câu 6–10 là thông báo. Đáp án theo đúng thứ tự trên đề đang mở.</p><ol>'+grammar+'</ol>'+
  '<h3>II. Reading · 4 điểm</h3>'+['For a Better Community','Inventions',e.blocks[4].theme].map((t,i)=>'<p><b>'+focusRanges[i+2]+' · '+esc(t)+'</b> — '+esc(e.blocks[i+2].title)+'</p>'+creditHTML(e.blocks[i+2])).join('')+
  '<h3>III. Sắp xếp câu · 0,5 điểm</h3><p>Câu 27 là thư. Câu 28 là '+(e.blocks[5].dialogue?'hội thoại':'đoạn văn dùng First, Second và từ nối')+'. Đổi phần sắp xếp câu để chọn dạng còn lại.</p>'+
  '<h3>IV. Writing · 3 điểm</h3><p>Viết 150–180 từ về lợi ích của '+esc(e.blocks[6].topic)+'. Xem bài mẫu và tiêu chí chấm ở cuối bản giáo viên.</p></div>',null,null,'',true)
}
function focusSets(g,source){
 const pools=Array.from({length:7},()=>[]);
 source.trim().split(/\n\s*\n/).forEach((record,k)=>{
  const lines=record.trim().split('\n').map(s=>s.trim());
  let state=109+g*827+k*2917;
  function mix(items){
   const a=items.slice();
   for(let i=a.length-1;i>0;i--){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    const j=Math.floor(state/4294967296*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
   }
   return a;
  }
  const keys=mix(Array.from({length:28},(_,i)=>i%4));
  let cursor=0;
  function item(choices,q){
   const slot=keys[cursor++],opts=mix(choices.slice(1));
   opts.splice(slot,0,choices[0]);
   return ['ABCD'[slot],...(q?[q]:[]),...opts];
  }
  function rekey([key,q,...opts]){
   const [correct]=opts.splice('ABCD'.indexOf(key),1);
   return item([correct,...opts],q);
  }
  for(let p=0;p<3;p++){
   const [title,s,name,url]=lines.shift().split('~'),items=[];
   const text=s.replaceAll('^','\n').replace(/\[([^\]]+)\]/g,(_,group)=>{
    items.push(item(group.split('|')));
    return '('+cursor+') _______';
   });
   pools[p].push({title,text,items,...(p===2?{source:{name,url,adapted:true}}:{})});
  }
  for(const p of [3,4]){
   const header=lines.shift().split('~');
   const theme=p===4?header.shift():'';
   const [title,text,name,url]=header;
   const items=lines.splice(0,p===3?5:6).map(line=>{
     const [q,...opts]=line.split('|');
     return item(opts,q);
   });
   pools[p].push({title,theme,label:theme?theme+' · '+title:title,text:text.replaceAll('^','\n'),items,source:{name,url,adapted:true}});
  }
  const letterItem=rekey(midOptions[g][4][k].items[0]);
  const [name,...sentences]=lines.shift().split('|');
  const dialogue=k%2===1;
  const alphabet=Array.from('abcde').slice(0,sentences.length);
  let order;
  do {order=mix(alphabet)}while(order.join('')===alphabet.join(''));
  const seq=new Set([order.join('-')]);
  while(seq.size<4)seq.add(mix(alphabet).join('-'));
  const stem=alphabet.map(c=>c+'. '+sentences[order.indexOf(c)]).join('\n');
  pools[5].push({label:(dialogue?'Thư và hội thoại':'Thư và đoạn văn First, Second')+' · '+name,dialogue,items:[letterItem,item([...seq],stem)]});
  const [topic,a,b,c,d]=lines.shift().split('|');
  pools[6].push({topic,pros:[a,b],cons:[c,d],model:lines.shift()});
 });
 focusPools[g]=pools;
}
function focusPages(e,key){
 const pages=[[],[],[],[]],b=e.blocks;
 let p=pages[0];
 const add=(kind,text='',props={})=>p.push({kind,text,...props});
 function task(i,instruction){
  const block=b[i];
  add('dir',instruction,{section:i});
  add('center',block.title,{block:i});
  add('text',block.text,{block:i});
  if(i>=2)add('source','',{block:i});
  for(const q of block.items)add('q','',{item:q});
 }
 add('head');
 add('ident','Họ và tên: ..........................................................................................       Lớp: .........................');
 add('major','I. KNOWLEDGE OF LANGUAGE (2.5 points)');
 task(0,'Read the advertisement. Choose A, B, C or D to complete each numbered blank.');
 task(1,'Read the announcement. Choose A, B, C or D for each blank. In Question 7, use will for a decision made on the spot and be going to for a prior plan or a prediction based on visible evidence.');
 p=pages[1];
 add('major','II. READING (4 points)');
 task(2,'Passage 1 · For a Better Community. Choose the best option for each numbered blank.');
 task(3,'Passage 2 · Inventions. Read the passage and choose the best answer to each question.');
 p=pages[2];
 add('heading','II. READING (continued)');
 task(4,'Passage 3 · '+b[4].theme+'. Read the passage and choose the best answer to each question.');
 p=pages[3];
 add('major','III. SENTENCE ORDERING (0.5 points)',{section:5});
 add('dir','Choose A, B, C or D to put the sentences in order to form a letter in Question 27 and a '+(b[5].dialogue?'conversation':'paragraph')+' in Question 28.');
 for(const q of b[5].items)add('q','',{item:q});
 add('major','IV. WRITING (3 points)',{section:6,essay:true});
 add('dir','Write a paragraph of 150–180 words about the benefits of '+b[6].topic+'. Explain at least two benefits and support them with specific examples. You may use the ideas below.',{essay:true});
 add('ideas');add('lines');
 if(key){
  p=[];pages.push(p);
  add('keytitle','ĐÁP ÁN VÀ GỢI Ý CHẤM');
  add('center','TIẾNG ANH '+e.g+' – GIỮA KỲ II – MÃ ĐỀ '+e.code);
  add('sub','I–III. Trắc nghiệm (7 điểm) · Mỗi câu đúng 0,25 điểm');
  add('keytable');
  add('sub','Trọng tâm phần Knowledge of Language');
  for(const t of ['1–2. Quá khứ đơn và quá khứ tiếp diễn với when hoặc while.','3. Hiện tại hoàn thành và dấu hiệu thời gian.','4–5. Danh động từ (V-ing) và động từ nguyên mẫu có to.','6–7. Hiện tại đơn và tiếp diễn. Phân biệt will và be going to.','8–10. Bị động, câu ghép và động từ nguyên mẫu không có to.'])add('rubric',t);
  add('sub','IV. Viết đoạn văn (3 điểm)');
  for(const t of ['1,0 điểm · Nêu và giải thích ít nhất hai lợi ích của phát minh đã cho.','0,5 điểm · Dùng ví dụ cụ thể, phù hợp để minh họa các lợi ích.','0,5 điểm · Sắp xếp ý mạch lạc, liên kết câu hợp lý, đủ 150–180 từ.','0,5 điểm · Dùng từ vựng phù hợp và chính xác.','0,5 điểm · Dùng đúng cấu trúc câu, ngữ pháp, chính tả và dấu câu.'])add('rubric',t);
  add('note','Chấp nhận ý tưởng và ví dụ khác nếu phù hợp với đề bài.');
  add('sub','Đoạn văn tham khảo ('+wordCount(b[6].model)+' từ)');
  add('model',b[6].model);
 }
 return pages;
}
