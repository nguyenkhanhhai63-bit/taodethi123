const dcFold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
const dcNorm=s=>dcFold(s).replace(/[^a-z0-9]+/g,' ').trim();
const dcNumber=n=>Number(n.toFixed(2)).toLocaleString('vi-VN',{maximumFractionDigits:2});
function dcTarget(c){
 const total=c.format==='standard'?28:40,points=c.basis==='points',divisor=points?40:total;
 const exact=c.percent*divisor/100,count=c.round==='up'?Math.ceil(exact-1e-8):Math.round(exact);
 const capacity=total===28?(c.g>=10?28:24):40,actual=count*100/divisor;
 let error='';
 if(!Number.isFinite(c.percent)||c.percent<=0||c.percent>100)error='Nhập tỷ lệ lớn hơn 0 và tối đa 100%.';
 else if(count<1)error='Chưa đủ một câu. Hãy tăng tỷ lệ hoặc chọn làm tròn lên.';
 else if(count>capacity)error='Mẫu này có '+capacity+' câu trắc nghiệm, tối đa '+dcNumber(capacity*100/divisor)+'% theo '+(points?'điểm':'số câu')+'. Giảm tỷ lệ hoặc chọn mẫu 40 câu.';
 return {total,count,capacity,actual,points,error,rounded:Math.abs(actual-c.percent)>.0001};
}
function dcKeyMap(text){
 const keys={};
 for(const m of text.matchAll(/(?:^|[\s,;|])(?:Câu\s*|Q(?:uestion)?\s*)?(\d{1,3})\s*[-.):=–]?\s*([ABCD])(?=$|[\s.,;|)])/gi))keys[+m[1]]=ABCD.indexOf(m[2].toUpperCase());
 const lines=text.trim().split('\n').map(s=>s.trim().split(/[\s,;|]+/));
 for(let i=1;i<lines.length;i++){
   const ns=lines[i-1],answers=lines[i];
   if(ns.length===answers.length&&ns.every(x=>/^\d+$/.test(x))&&answers.every(x=>/^[A-D]$/i.test(x)))ns.forEach((x,j)=>keys[+x]=ABCD.indexOf(answers[j].toUpperCase()));
 }
 if(!Object.keys(keys).length&&/^[abcd\s.,;|]+$/i.test(text))text.toUpperCase().replace(/[^ABCD]/g,'').split('').forEach((s,i)=>keys[i+1]=ABCD.indexOf(s));
 return keys;
}
function dcParse(text,manualKeys=''){
 if(text.length>550000)throw Error('Nội dung quá dài. Hãy nhập từng phần của đề cương.');
 if(text.includes('\n--- ENGTEST ---\n')){
   const parts=text.split('\n--- ENGTEST ---\n').map(t=>dcParse(t,manualKeys));
   return Object.fromEntries(['rows','notes','outside'].map(k=>[k,parts.flatMap(p=>p[k])]));
 }
 let s=text.replace(/\r\n?/g,'\n').replace(/\u00ad/g,'').replace(/[\t\u00a0 ]+/g,' ').replace(/[‐‑–]/g,'-')
   .replace(/^\s*\((?:NB|TH|VD|VDC)\)\s*/gmi,'').replace(/^\s*(?:Trang|Page)\s+\d+\s*(?:\/\s*\d+)?.*$/gmi,'')
   .replace(/(\S) +(?=(?:Question|Câu)\s*\d+\s*[:.)])/gi,'$1\n').trim();
 const km=s.match(/^(?:(?:bảng\s+)?đáp\s*án(?:\s+và\s+gợi\s+ý\s+chấm)?|answer\s*keys?|keys?|answers)[ \t]*[:.-]?[ \t]*(?=\d|$|[A-D]\s+[A-D]\b)/im);
 const keys={...dcKeyMap(km?s.slice(km.index+km[0].length):''),...dcKeyMap(manualKeys)};
 if(km)s=s.slice(0,km.index);
 let unit=0,grade=+(s.match(/(?:tiếng\s*anh|english|lớp|grade|khối)\s*(1[012]|[6-9])\b/i)?.[1]||0),current=null;
 const rows=[],notes=[],outside=[];
 function flush(){
   if(!current)return;
   const {no,u,g}=current;
   let chunk=current.body.join('\n').trim();current=null;
   const answer=chunk.match(/(?:^|\n|\s)(?:đáp\s*án|dap\s*an|answer|key|correct answer|ans\.?)(?:\s*[:=-]\s*|\s+(?=[ABCD]\s*$))([A-D])\b/i);
   if(answer)chunk=chunk.substring(0,answer.index);
   const lineKey=chunk.match(/\s*\[([A-D])\]\s*$/i);
   if(lineKey)chunk=chunk.substring(0,lineKey.index);
   const marks=[];
   for(const m of chunk.matchAll(/(?:^|\s)(\*|✓|✔)?\s*[\[(]?([ABCD])(?:\s*[.．):\]：]|(?=\s*[-–]\s))\s*(\*|✓|✔)?/g))if(m[2]===ABCD[marks.length])marks.push(m);
   const q=chunk.slice(0,marks[0]?.index??chunk.length).replace(/\s+/g,' ').trim();
   if(!marks.length&&dcSkill(q)){notes.push({no,u,g,q});return}
   let key=-1;
   const choices=Array.from({length:4},(_,i)=>{
     const m=marks[i];if(!m)return '';
     let val=chunk.slice(m.index+m[0].length,marks[i+1]?.index??chunk.length).trim();
     if(i===3)val=val.split(/\n(?:\s*(?:Part\s|Section\s|Read the |Choose |Write |Mark the |PHẦN |[IVX]+[.)]|-{3,}|THE END|[A-Z][ A-Z]{5,}))/)[0].trim();
     if(m[1]||m[3]||/[✓✔*]\s*$/.test(val))key=i;
     return val.replace(/[✓✔*]\s*$/,'').replace(/\s+/g,' ').trim();
   });
   const inline=(answer||lineKey)?.[1]?.toUpperCase();
   key=keys[no]??(inline?ABCD.indexOf(inline):key);
   if(!marks.length&&!q.includes('___')){outside.push(no);return}
   rows.push({no,g,u,q,choices,key});
 }
 for(const raw of s.split('\n')){
   let line=raw.trim();if(!line)continue;
   const head=line.match(/^(?:(?:English|Tiếng Anh|Lớp|Grade)\s*(1[012]|[6-9])\s*[-·:|,]*\s*)?(?:unit|bài)\s*(\d{1,2})\b\s*[:.·-]?\s*(.*)$/i);
   if(head){
     flush();unit=+head[2];if(head[1])grade=+head[1];line=head[3];
     if(!line)continue;
   }
   const m=line.match(/^(?:(?:question|câu|cau|q)\s*\.?\s*(\d{1,3})\b\s*[.):–-]?|\(?(\d{1,3})[.)：:-])\s*(.*)$/i);
   if(m){flush();current={no:+(m[1]||m[2]),u:unit,g:grade,body:[m[3]]};continue}
   if(current){current.body.push(line);continue}
   if(dcSkill(line))notes.push({no:notes.length+1,q:line,u:unit,g:grade});
 }
 flush();
 return {rows,notes,outside};
}
function dcError(r,c){
 if(r.g&&r.g!==c.g)return 'Tài liệu ghi lớp '+r.g+'.';
 if(!c.units.includes(r.u))return r.u?'Unit '+r.u+' ngoài phạm vi.':'Chọn Unit cho câu này.';
 if(!r.q.trim()||r.q.length>1500)return 'Cần câu hỏi độc lập, tối đa 1.500 ký tự.';
 if(r.q.split('**').length%2===0)return 'Kiểm tra cặp dấu ** trong câu hỏi.';
 if(r.kind==='like'&&dcNorm(r.q)===dcNorm(r.original))return 'Chọn chủ điểm hoặc viết câu mới.';
 if(!r.contextOK&&/(?:according to (?:the )?(?:passage|text|author)|(?:the |this )(?:passage|paragraph \d|text (?:above|below))|in line \d|in paragraph \d|the author|refers? to|what does .{1,25} refer to|^what is the (?:main|best title))/i.test(r.q))return 'Câu cần ngữ cảnh. Bổ sung nội dung trước khi dùng.';
 if(r.choices.length!==4||r.choices.some(x=>!x.trim()||x.length>420)||new Set(r.choices.map(x=>x.trim().toLowerCase())).size!==4)return 'Cần 4 phương án khác nhau, tối đa 420 ký tự mỗi phương án.';
 if(!Number.isInteger(r.key)||r.key<0||r.key>3)return 'Chưa có đáp án.';
 return '';
}
const dcSkills=[
 ['Quá khứ tiếp diễn',/qua khu tiep dien|past continuous|past progressive|(?:while|when).*(?:was|were) \w+ing/,['While @ ____ the slides, the lights went out.|was checking|checks|has checked|will check','@ ____ a report when the bell rang.|was writing|writes|is writing|will write','At this time yesterday, @ ____ our display.|was setting up|is setting up|has set up|will set up']],
 ['Hiện tại hoàn thành',/hien tai hoan thanh|present perfect|\b(?:since|so far|yet|ever|already|just|never|for \d+ years)\b.*\b(?:has|have)\b|\b(?:has|have) (?:been|done|made|written|seen|worked|finished|studied|joined|visited|taken|learnt|met|known|lived|read|collected|used)\b/,['@ ____ on this project since March.|has worked|works|is working|will work','So far, @ ____ three articles for the project.|has written|is writing|writes|will write','@ ____ a member of our team for two years and is still with us.|has been|was|is|will be']],
 ['Danh động từ',/danh dong tu|gerund|v[ -]?ing|enjoy(?:s|ed)? |avoid(?:s|ed)? |mind |suggest(?:s|ed)? |finish(?:es|ed)? |interested in |look forward to /,['@ enjoys ____ ideas with the group.|sharing|share|to share|shared','@ suggested ____ a short video.|making|to make|make|made','@ finished ____ the report before noon.|writing|write|to write|wrote','@ avoids ____ the same example twice.|using|to use|use|used']],
 ['Nguyên mẫu có to',/to[ -]?infinitive|nguyen mau co to|\b(?:want|hope|decide|plan|promise|agree|expect|would like)(?:s|d|ed)? /,['@ hopes ____ more about the topic.|to learn|learning|learn|learnt','@ agreed ____ the group on Friday.|to join|joining|join|joined','@ decided ____ the class a video.|to show|showing|show|showed','@ promised ____ a short report.|to write|writing|write|wrote']],
 ['Nguyên mẫu không to',/bare infinitive|nguyen mau khong|without to|\blets? (?:me|him|us|her|them)|made (?:me|him|us|her|them)/,['The teacher let @ ____ the first slide.|present|to present|presenting|presented','The teacher made @ ____ the title clearly.|write|writing|to write|wrote','Our classmates let @ ____ the topic.|choose|to choose|choosing|chose']],
 ['Câu bị động',/bi dong|passive voice|passive form|\b(?:was|is|were|are|be) (?:\w+ed|built|held|made|written|given|shown|taken|sent|sold|known)\b/,['The poster ____ by @ last night.|was designed|designed|is designing|has designed','The report will ____ by @ on Friday.|be presented|present|presented|be presenting','Two examples ____ by @ yesterday.|were added|added|are adding|have added']],
 ['Hiện tại tiếp diễn',/hien tai tiep dien|present continuous|present progressive|right now|at the moment|look!|listen!/,['Look! @ ____ our poster to a visitor.|is showing|shows|show|was showing','At the moment, @ ____ a new example.|is explaining|explains|explain|was explaining','Please be quiet. @ ____ a video right now.|is recording|records|record|recorded']],
 ['Quá khứ đơn',/qua khu don|past simple|simple past|yesterday|last (?:week|month|year|night|sunday)|\d+ days ago/,['@ ____ our exhibition yesterday.|visited|visits|will visit|has visited','@ ____ a photo of our poster last week.|took|takes|will take|has taken','Two days ago, @ ____ the first draft.|wrote|writes|has written|will write']],
 ['Hiện tại đơn',/hien tai don|present simple|simple present|usually|every (day|week|morning|monday|year)|often|always /,['@ usually ____ our group on Fridays.|joins|join|joining|to join','@ ____ our progress every day.|checks|check|checking|to check','How often ____ @ use the class library?|does|do|doing|to do']],
 ['Tương lai đơn và dự định',/tuong lai don|simple future|future simple|be going to|will (?:vs|and|or)|tomorrow/,['The phone is ringing. “I ____ it,” says @.|will answer|answering|answered|have answered','@ has already made a plan and is going ____ the project tomorrow.|to present|presenting|presented|presents','“I can’t carry these books.” “I ____ you,” says @.|will help|helping|helped|have helped']],
 ['Câu điều kiện',/dieu kien|conditional|\bif\b.*\b(?:will|would|can)\b/,['If @ finishes the report today, we ____ it tomorrow.|will present|presented|would present|have presented','If @ had more free time now, we ____ a longer video.|would make|will make|made|make','If @ brings the photos, I ____ them on the wall tomorrow.|will put|putting|would put|have put']],
 ['Mệnh đề quan hệ',/quan he|relative (?:clause|pronoun)|\bwho\b.*\bwhich\b|\bwhich\b.*\bwho\b/,['@ is the student ____ designed the poster.|who|which|where|whose','The photo ____ @ chose for the poster is beautiful.|which|who|where|whose','@ is the student ____ project won first prize.|whose|whom|which|where']],
 ['So sánh hơn',/so sanh hon|comparative| than /,['This report is ____ than the one @ wrote last month.|clearer|clearest|as clear|clear','Our poster is ____ than the one @ made last week.|more colourful|most colourful|colourful|as colourful','@ wants a room ____ than this one.|larger|largest|large|as large']],
 ['So sánh nhất',/so sanh nhat|superlative|the most /,['This is the ____ poster @ has ever seen.|best|better|well|good','@ prepared the ____ detailed report in the class.|most|more|much|many','@ gave the ____ talk of all.|shortest|shorter|short|as short']],
 ['Liên từ và câu ghép',/lien tu|cau ghep|compound sentence|conjunction|\bbut\b.*\b(?:so|and)\b/,['@ was tired, ____ she still finished the report.|but|so|because|or','@ was ill, ____ she stayed at home.|so|but|or|although','@ wanted a clear photo, ____ the camera was broken.|but|because|so|or']],
 ['Mạo từ',/mao tu|articles? (?:a |the )|indefinite article|\ba an the\b/,['@ needs ____ extra copy of the poster.|an|a|some|many','@ has ____ useful idea for the project.|a|an|many|some','@ is ____ active member of our group.|an|a|many|several']],
 ['Giới từ',/gioi tu|prepositions?|\b(in|at|on|of|by|to|for)\b (?:in|at|on|of|by|to|for) (?:in|at|on|of|by|to|for)\b/,['@ gave her talk ____ Monday morning.|on|at|in|to','@ is responsible ____ the class display.|for|of|at|in','The meeting starts ____ eight o’clock.|at|in|on|from']],
 ['Từ vựng trong Unit',/tu vung|vocabulary/,[]]
];
const dcSkill=line=>dcSkills.find(([name,re])=>re.test(dcFold(line)))?.[0]||'';
function dcVariant(g,u,skill,i){
 const arr=dcSkills.find(([k])=>k===skill)?.[2];
 if(!arr?.length||!topics[g][u-1])return null;
 const name=['Mai','Lan','Hoa','Linh','Lucy','Ella','Grace','Anna'][Math.floor(i/arr.length)%8];
 const [stem,...choices]=arr[i%arr.length].replaceAll('@',name).split('|');
 const title=unitTitle(g,u);
 const prefix=['Class project: “'+title+'”. ','Today’s lesson is about “'+title+'”. ','Our topic is “'+title+'”. '][i%3];
 return {q:prefix+stem,choices,key:0,u,g};
}
function dcUnitPool(g,u){
 const bank=[0,1].flatMap(t=>unitItems(g,u,t).map(x=>({q:x.q,choices:x.choices,key:x.choices.indexOf(x.answer),u,g,t})));
 if(g<10){
   for(const t of [0,1]){
     const [q,...choices]=juniorBank(g,u,t).at(-1);bank.push({q,choices,key:0,u,g,t});
   }
 }else{
   for(const [,raw] of unitLanguage[g].slice(2*u-2,2*u))for(const sentence of raw.split(/(?<=[.!?])\s+/)){
     for(const gap of sentence.matchAll(/\[([^\]]+)\]/g)){
       const q=sentence.replace(/\[([^\]]+)\]/g,(_,options,offset)=>offset===gap.index?'_______':options.split('/')[0]);
       bank.push({q,choices:gap[1].split('/'),key:0,u,g,t:1});
     }
   }
 }
 return bank.filter(x=>x.choices.length===4&&new Set(x.choices).size===4);
}
const dcDetect=r=>dcSkill([r.q,...(r.choices||[])].join(' '));
function dcSwitch(r,c,kind,rows){
 Object.assign(r,{kind,q:r.original,choices:r.initial.slice(),key:r.initialKey,contextOK:false});
 if(kind==='exact'||!c.units.includes(r.u))return;
 const blocked=new Set(rows.filter(x=>x!==r).flatMap(x=>[dcNorm(x.q),dcNorm(x.original)]));
 blocked.add(dcNorm(r.q));
 const pool=dcUnitPool(c.g,r.u),valid=x=>x&&!blocked.has(dcNorm(x.q));
 const word=r.initial[r.initialKey];
 let alt=pool.find(x=>word&&x.choices[x.key]===word&&valid(x)&&(!r.skill||dcDetect(x)===r.skill));
 if(!alt&&r.skill)alt=pool.find(x=>(r.skill==='Từ vựng trong Unit'?x.t===0:dcDetect(x)===r.skill)&&valid(x));
 if(!alt)for(let i=0;i<32;i++){
   const x=dcVariant(c.g,r.u,r.skill,i);if(valid(x)){alt=x;break}
 }
 if(!alt&&!r.note&&word){
   const other={Nam:'Minh',Mai:'Linh',Lan:'Hoa',Hoa:'Anna',John:'David',Tom:'Sam',Lucy:'Mai',Peter:'Ben',Minh:'Tom'};
   const q=r.original.replace(/\b(?:Nam|Mai|Lan|Hoa|John|Tom|Lucy|Peter|Minh)\b/g,s=>other[s]).replace(/last Sunday/gi,'last Saturday');
   if(valid({q}))alt={q,choices:r.initial,key:r.initialKey};
 }
 if(alt)Object.assign(r,{q:alt.q,choices:alt.choices.slice(),key:alt.key});
}
function dcBuildRows(parsed,c){
 const rows=[];
 function base(x,i,note=false){
   const like=note||c.mode==='like'||c.mode==='mix'&&i%2;
   const u=x.u||(c.units.length===1||like?c.units[i%c.units.length]:0);
   const choices=x.choices||['','','',''],key=x.key??-1;
   const r={...x,choices,key,u,original:x.q,initialKey:key,initial:choices.slice(),skill:dcDetect(x),kind:'exact',active:true,note,ref:x.no};
   if((r.g&&r.g!==c.g)||(r.u&&!c.units.includes(r.u)))r.active=false;
   if(like)r.kind='like';
   rows.push(r);
 }
 parsed.rows.forEach((r,i)=>base(r,i));
 if(c.mode!=='exact'&&parsed.notes.length){
   const cues=parsed.notes.filter(x=>dcSkill(x.q));
   if(cues.length){
     const n=parsed.rows.length?cues.length:Math.max(cues.length,dcTarget(c).count);
     for(let i=0;i<n;i++)base(cues[i%cues.length],i,true);
   }
 }
 if(rows.length>400)throw Error('Hãy chia đề cương thành các phần tối đa 400 câu.');
 for(const r of rows)if(r.active&&r.kind==='like')dcSwitch(r,c,'like',rows);
 return rows;
}
function dcInspect(c,rows){
 const used=new Set(),valid=[],errors=[],dupes=[];
 for(const [i,r] of rows.entries()){
   if(!r.active)continue;
   const k=dcNorm(r.q);
   if(dcError(r,c)){errors.push(i);continue}
   if(used.has(k)){dupes.push(i);continue}
   used.add(k);valid.push(r);
 }
 return {valid,errors,dupes};
}

