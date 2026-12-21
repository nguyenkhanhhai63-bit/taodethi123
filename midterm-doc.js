// Page sequence shared by the browser, print view and editable Word output.
function midPages(e,key){
 if(e.sample)return samplePages(e,key);
 if(e.outline)return dcPages(e,key);
 if(e.byUnit)return unitPages(e,key);
 if(e.focus)return focusPages(e,key);
 const junior=e.g<10,pages=Array.from({length:studentPages(e.g)},()=>[]),b=e.blocks;
 let p=pages[0];
 const add=(kind,text='',props={})=>p.push({kind,text,...props});
 const block=(index,dir)=>{
   const item=b[index];
   add('dir',dir,{section:index});
   if(item.title&&index!==2)add('center',item.title,{block:index});
   add('text',item.text,{block:index});
   if(index>=2)add('source','',{block:index});
 };
 const questions=(from,to)=>{for(let n=from;n<=to;n++)add('q','',{item:e.qs[n-1],section:[23,25].includes(n)?(n===23?4:5):undefined})};
 add('head');
 if(junior){
   add('ident','Họ và tên: .................................................................................       Lớp: .........................');
   add('major','A. PHẦN TRẮC NGHIỆM (6 điểm)');
   add('heading','LANGUAGE IN USE');
   block(0,'Part 1. Choose A, B, C or D to complete the passage.');
   questions(1,5);
   block(1,'Part 2. Read the notice and choose the best word for each gap.');
   questions(6,10);
   block(2,'Part 3. Complete “'+b[2].title+'” with the best word or phrase for each gap.');
   questions(11,15);
   p=pages[1];
   add('heading','READING');
   block(3,'Read the text. Choose the best answer A, B, C or D for each question.');
   questions(16,22);
   add('heading','WRITING');
   add('dir','Choose the correct order of the sentences to make a short text.');
   questions(23,24);
   p=pages[2];
   add('major','B. PHẦN TỰ LUẬN (4 điểm)');
   add('dir','I. Complete each second sentence so that it means the same as the first. (2 points)');
   questions(25,28);
   add('dir','II. Write a paragraph of '+writingSize(e.g)+' words about '+b[6].topic+'. Use the questions below to help you. (2 points)',{section:6,essay:true});
 }else{
 add('major','A. PHẦN TRẮC NGHIỆM');
 add('heading','KNOWLEDGE OF LANGUAGE');
 block(0,'Part 1: Read the following passage and mark the letter A, B, C or D on your answer sheet to indicate the option that best fits each of the numbered blanks.');
 questions(1,5);
 block(1,'Part 2: Read the following school announcement and mark the letter A, B, C or D to indicate the option that best fits each of the numbered blanks.');
 questions(6,10);
 add('heading','READING');
 block(2,'Part 1: Read the following passage entitled “'+b[2].title+'” and mark the letter A, B, C or D on your answer sheet to indicate the option that best fits each of the numbered blanks.');
 p=pages[1];
 questions(11,15);
 block(3,'Part 2: Read the following passage and mark the letter A, B, C or D on your answer sheet to indicate the best answer to each of the following questions.');
 questions(16,17);
 p=pages[2];questions(18,22);
 add('heading','WRITING');
 add('dir','Mark the letter A, B, C or D on your answer sheet to indicate the correct arrangement of the sentences to make a meaningful letter in each of the following questions.');
 questions(23,24);
 p=pages[3];
 add('major','B. PHẦN TỰ LUẬN');
 add('dir','* Rewrite the following sentences using the words given so that they mean the same as the original sentences. (1 point)');
 questions(25,28);
 add('dir','* Write a paragraph of 150–180 words about the pros and cons of '+b[6].topic+'. Use the following ideas. (1 point)',{section:6,essay:true});
 }
 add('ideas');add('lines');
 if(key){
   p=[];pages.push(p);
   add('keytitle','ĐÁP ÁN VÀ GỢI Ý CHẤM');
   add('center','TIẾNG ANH '+e.g+' – GIỮA KỲ II – MÃ ĐỀ '+e.code);
   add('sub',junior?'A. PHẦN TRẮC NGHIỆM (6 điểm) · 0,25 điểm mỗi câu':'A. PHẦN TRẮC NGHIỆM');
   add('keytable');
   add('sub','B. PHẦN TỰ LUẬN');
   add('bold',junior?'Viết lại câu (2 điểm)':'Viết lại câu (1 điểm)');
   add('note','Mỗi câu đúng được '+(junior?'0,5':'0,25')+' điểm. Chấp nhận cách diễn đạt tương đương nếu đúng cấu trúc yêu cầu và giữ nguyên nghĩa.');
   e.qs.slice(24).forEach(q=>add('solution',q.answer,{n:q.n}));
   add('sub',junior?'Viết đoạn văn (2 điểm)':'Viết đoạn văn (1 điểm)');
   add('note','Gợi ý chia điểm, mỗi tiêu chí '+(junior?'0,5':'0,25')+' điểm.');
   for(const text of [junior?'Nội dung đúng chủ đề, trả lời được các ý gợi mở, độ dài '+writingSize(e.g)+' từ.':'Nội dung đúng chủ đề, có cả ưu điểm và hạn chế, độ dài 150–180 từ.','Các ý được sắp xếp hợp lý, có ví dụ và từ nối phù hợp.','Từ vựng đúng ngữ cảnh, tránh lặp từ không cần thiết.','Cấu trúc câu, ngữ pháp, chính tả và dấu câu chính xác.'])add('rubric',text);
   add('sub','Đoạn văn tham khảo ('+wordCount(b[6].model)+' từ)');
   add('model',b[6].model);
 }
 return pages;
}
const wordCount=s=>s.trim().split(/\s+/).filter(Boolean).length;
const midLabel=(e,q)=>(e.levels&&q.level?'('+q.level+') ':'')+'Question '+q.n+':';
function midColumns(q){
 const n=q.n,len=Math.max(...q.choices.map(s=>s.length));
 if(q.sample)return len<=14?4:len<=34?2:1;
 if(q.focus)return n<=15?(len<=15?4:len<=33?2:1):(len<=13?4:len<=34?2:1);
 if(q.junior)return n<=15?(len<=15?4:len<=31?2:1):(len<=15?4:len<=36?2:1);
 if(n>=11&&n<=15||n===18||n===21)return 1;
 if(n<=10)return len<=16?4:len<=34?2:1;
 return len<=14?4:len<=35?2:1
}
const midKeyRows=e=>{
 if(e.sample){
  const mc=e.qs.filter(q=>q.choices.length);
  if(!mc.length)return [];
  const size=mc.length<=16?Math.min(4,mc.length):mc.length<=24?6:mc.length<=35?7:8;
  const rows=Math.ceil(mc.length/size);
  return Array.from({length:rows},(_,r)=>Array.from({length:size},(_,c)=>{
   const q=mc[r*size+c];
   return q?q.n+'. '+(letter(q)||'—'):'';
  }));
 }
 const size=e.outline&&!dcMixed(e)?8:e.focus?7:6;return Array.from({length:e.outline&&!dcMixed(e)?5:4},(_,r)=>e.qs.slice(r*size,(r+1)*size).map(q=>q.n+'. '+letter(q)));
};
function midDoc(e,key=false){
 const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const pack='http://schemas.openxmlformats.org/package/2006/relationships';
 const clean=s=>esc(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'');
 const r=(s,fmt='',size=24)=>'<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/>'+(fmt.includes('b')?'<w:b/>':'')+(fmt.includes('i')?'<w:i/>':'')+'<w:sz w:val="'+size+'"/>'+(fmt.includes('h')?'<w:highlight w:val="yellow"/>':'')+(fmt.includes('u')?'<w:u w:val="single"/>':'')+'</w:rPr><w:t xml:space="preserve">'+clean(s).replaceAll('\n','</w:t><w:br/><w:t xml:space="preserve">')+'</w:t></w:r>';
 const rich=s=>s.split(/(\*\*[^*]+\*\*|\(\d+\) *_+|\bNOT\b)/g).map(t=>t.startsWith('**')?r(t.slice(2,-2),'bu'):r(t.replace(') _',') _'),t==='NOT'||/^\(\d+\)/.test(t)?'b':'')).join('');
 let newPage=false,pageNo=1;
 function para(content,options={}){
   const {keep=false,align='left',before=0,after=0,indent=0,line=e.outline||e.sample?278:e.focus?[0,312,272,282,266,292][pageNo]:e.g<10?[0,295,264,324,308][pageNo]:pageNo===4?292:pageNo===5?290:pageNo===1?262:pageNo===3?292:276,leader=''}=options;
   const start=newPage;newPage=false;
   return '<w:p><w:pPr>'+(keep?'<w:keepNext/>':'')+(start?'<w:pageBreakBefore/>':'')+'<w:widowControl w:val="0"/>'+(leader?'<w:tabs><w:tab w:val="right" w:leader="'+leader+'" w:pos="10036"/></w:tabs>':'')+'<w:spacing w:before="'+before+'" w:after="'+after+'" w:line="'+line+'" w:lineRule="exact"/>'+(indent?'<w:ind w:firstLine="'+indent+'"/>':'')+'<w:jc w:val="'+align+'"/></w:pPr>'+content+'</w:p>';
 }
 const table=(rows,widths,border=false,pad=0,top=0)=>{
   let sides=['top','left','bottom','right','insideH','insideV'];
   return '<w:tbl><w:tblPr><w:tblW w:w="'+widths.reduce((a,b)=>a+b,0)+'" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>'+sides.map(t=>'<w:'+t+' w:val="'+(border?'single':'nil')+'" w:sz="5" w:color="000000"/>').join('')+'</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar>'+sides.slice(0,4).map((s,j)=>'<w:'+s+' w:w="'+(j%2?pad:top)+'" w:type="dxa"/>').join('')+'</w:tblCellMar></w:tblPr><w:tblGrid>'+widths.map(w=>'<w:gridCol w:w="'+w+'"/>').join('')+'</w:tblGrid>'+rows.map(row=>'<w:tr><w:trPr><w:cantSplit/></w:trPr>'+row.map((c,i)=>'<w:tc><w:tcPr><w:tcW w:w="'+widths[i]+'" w:type="dxa"/></w:tcPr>'+c+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>'
 };
 const tab='<w:r><w:tab/></w:r>';
 const urls=[];
 const docPages=midPages(e,key),pageCount=docPages.length-(key?1:0);
 let body='';
 function option(q,k){
   const highlight=key&&q.answer===q.choices[k]?'h':'';
   return r(ABCD[k]+'. ','b'+highlight)+r(q.choices[k],highlight);
 }
 function question(q){
   const {n}=q,style={before:n>=25?100:n>=16?50:10};
   let label=r(midLabel(e,q),'b'),columns=midColumns(q);
   if(!q.standalone&&!q.q&&(q.sample||n<=(q.junior||q.focus?15:10))&&columns>1){
     const widths=columns===4?[2040,2011,2011,2011,2011]:[2040,4022,4022];
     const lines=[];
     for(let i=0;i<4;i+=columns)lines.push([para(i?'':label),...q.choices.slice(i,i+columns).map((_,k)=>para(option(q,i+k)))]);
     body+=table(lines,widths);return;
   }
   if(e.outline||e.sample?q.ordering:(q.focus?n>=27:n===23||n===24)){
     body+=para(label,{...style,keep:true});
     q.q.split('\n').forEach(line=>{let parts=line.match(/^([a-f]\. )(.*)/);body+=para(parts?r(parts[1],'b')+r(parts[2]):r(line),{align:'both'})});
   }else body+=para(label+(q.q?r(' ')+rich(q.q):''),{...style,keep:true});
   if(!q.choices.length){
     body+=para(r('→ '+(q.prefix?q.prefix+' ':''))+tab,{leader:'underscore',before:45,after:40});return;
   }
   if(columns===1){
     q.choices.forEach((_,k)=>body+=para(option(q,k),{keep:k<3&&n<16}));return;
   }
   const rows=[];
   for(let i=0;i<4;i+=columns)rows.push(q.choices.slice(i,i+columns).map((_,k)=>para(option(q,i+k))));
   body+=table(rows,columns===4?[2521,2521,2521,2521]:[5042,5042]);
 }
 for(const [pi,parts] of docPages.entries()){
   pageNo=pi+1;newPage=pi>0;
   for(const node of parts){
     let {kind,text,item}=node;
     switch(kind){
       case 'head':body+=table([
         [para(r(e.school,'b')),para(r(e.title+'\nNĂM HỌC '+e.year,'b'))],
         [para(r('Đề kiểm tra có '+pageCount+' trang')),para(r('MÔN: ','b')+r((e.sample&&e.subject?e.subject:'TIẾNG ANH '+e.g)+'    ')+r('MÃ ĐỀ: '+e.code,'b'))+para(r('Thời gian: '+e.mins+' phút (không kể thời gian giao đề)','i',22),{after:110})]
       ],[4750,5220],true,100,24);break;
       case 'ident':body+=para(r(text,'i'),{before:90,after:30});break;
       case 'major':body+=para(r(text,'bu'),{before:pi===0?150:node.essay?120:0,keep:true});break;
       case 'heading':body+=para(r(text,'b'),{before:50,keep:true});break;
       case 'dir':body+=para(r(text,'bi'),{before:node.essay?150:15,after:node.essay?115:15,keep:true});break;
       case 'center':body+=para(r(text,'b'),{align:'center',before:30,after:20,keep:true});break;
       case 'text':text.split('\n').forEach((s,i)=>body+=para(rich(s),{align:'both',indent:node.block===1?450:0,before:i?25:0}));break;
       case 'source':body+=para(wordCredit(e.blocks[node.block],urls,(s,italic)=>r(s,italic?'i':'',22)),{align:'right',line:e.focus?270:244,before:15,after:20,keep:e.focus||node.block===3});break;
       case 'q':question(item);break;
       case 'ideas':body+=table([['pros','cons'].map(side=>para(r(unitHeading(e,side)+':','b'))+e.blocks[6][side].map(s=>para(r('– '+s),{after:45})).join(''))],[5042,5042],true,120,72);break;
       case 'lines': for(let i=0;i<(e.g<10?16:e.focus?18:19);i++)body+=para(tab,{leader:'dot',before:i?0:65,line:e.g<10?406:e.focus?324:336});break;
       case 'keytitle':body+=para(r(text,'b',28),{align:'center',line:345,after:40});break;
       case 'sub':body+=para(r(text,'b'),{before:175,after:68});break;
       case 'bold':body+=para(r(text,'b'),{after:28});break;
       case 'keytable':{const rows=midKeyRows(e);if(rows.length){const cols=rows[0].length;body+=table(rows.map(row=>row.map(c=>para(r(c,'b'),{align:'center'}))),Array(cols).fill(Math.floor(10080/cols)),true,35,62)}break}
       case 'solution':body+=para(r(node.n+'. ','b')+r(text),{before:70});break;
       case 'note':body+=para(r(text,'i'),{after:38});break;
       case 'rubric':body+=para(r('– '+text));break;
       case 'model':body+=para(r(text),{align:'both',line:320});break;
     }
   }
 }
 body+='<w:sectPr><w:footerReference w:type="default" r:id="rId1"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="851" w:right="851" w:bottom="851" w:left="964" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr>';
 const field=n=>'<w:fldSimple w:instr="'+n+'">'+r(n==='PAGE'?'1':String(docPages.length),'',22)+'</w:fldSimple>';
 const foot=para(r('Trang ','',22)+field('PAGE')+r('/','',22)+field('NUMPAGES')+r(' - Mã đề thi '+e.code+(key?' - Giáo viên':''),'',22),{align:'right',line:258});
 return wordPackage(body,foot,xml,ns,rel,pack,urls);
}

