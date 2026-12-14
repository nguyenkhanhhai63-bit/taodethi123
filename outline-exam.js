const dcMixed=e=>e.outline?.format==='standard';
const dcNames=e=>e.g>=10?['Kiến thức ngôn ngữ','Thông báo','Đọc điền từ','Đọc hiểu 1','Đọc hiểu 2','Sắp xếp câu','Viết đoạn văn']:['Kiến thức ngôn ngữ','Ngữ pháp','Đọc điền từ','Đọc hiểu','Sắp xếp câu','Viết câu','Viết đoạn văn'];
const dcRange=b=>b.items.length>1?b.items[0].n+'–'+b.items.at(-1).n:b.items.length?String(b.items[0].n):'';
const dcFrom=q=>q.dcKind==='exact'?'Đề cương':q.dcKind==='like'?'Cùng dạng':'';
function dcValid(e){
 if(!e?.outline||e.blocks?.length!==7||e.units.join()!==validUnits(e.g,e.units).join()||!e.units.length)return false;
 const c=e.outline,t=dcTarget(c),qs=e.blocks.slice(0,6).flatMap(b=>b.items);
 if(t.error||qs.length!==t.total||c.g!==e.g||c.units.join()!==e.units.join())return false;
 const tagged=qs.filter(q=>q.dcKind);
 if(tagged.length!==t.count||new Set(tagged.map(q=>dcNorm(q.q))).size!==t.count)return false;
 if(!qs.every((q,i)=>q.n===i+1&&q.g===e.g&&e.units.includes(q.u)&&q.answer&&(i>=t.capacity?!q.choices.length:q.choices.length===4&&q.choices.includes(q.answer)&&new Set(q.choices).size===4)))return false;
 const coverage=new Set(qs.map(q=>q.u));
 if(dcMixed(e))coverage.add(e.blocks[6].u);
 return e.units.every(u=>coverage.has(u))&&(!dcMixed(e)||e.units.includes(e.blocks[6].u));
}
function dcSummary(e){
 const t=dcTarget(e.outline);
 return t.count+' / '+t.total+' câu · '+dcNumber(t.count*.25)+' / 10 điểm · '+dcNumber(t.actual)+'% theo '+(t.points?'điểm':'số câu');
}
function dcTakeBank(c,n,needed,exclude,mix){
 const chosen=[],pool={},fallback={};
 for(const u of c.units){
   pool[u]=mix(dcUnitPool(c.g,u));
   fallback[u]=[];
   if(c.format==='mc'&&c.g<10){
     const src=unitItems(c.g,u,3).flatMap(q=>q.answer.split(/(?<=[.!?])\s+/));
     for(const sentence of src){
       const words=sentence.replace(/[.!?]$/,'').split(' ');
       if(words.length<4)continue;
       const opts=[words,[words[0],words[2],words[1],...words.slice(3)],[words[0],...words.slice(3),words[1],words[2]],[words[0],...words.slice(1).reverse()]].map(a=>a.join(' ')+'.');
       if(new Set(opts).size!==4)continue;
       fallback[u].push({g:c.g,u,key:0,q:'Put in order: '+mix(words).join(' / '),choices:opts});
     }
   }
   const patterns=c.g<8?[8,6,9,7,12,16,15,13,14]:[1,7,5,2,3,11,12,4,8,16,14,10,9,6,0,15];
   for(let j=0;j<2;j++)for(const [idx,k] of patterns.entries())fallback[u].unshift(dcVariant(c.g,u,dcSkills[k][0],idx+j*3+3));
 }
 function take(u){
   while(pool[u].length||fallback[u].length){
     const r=pool[u].pop()||fallback[u].pop(),key=dcNorm(r.q);
     if(!exclude.has(key)){chosen.push(r);exclude.add(key);return true}
   }
   return false;
 }
 for(const u of needed)if(!take(u))throw Error('Unit '+u+' chưa đủ câu khác đề cương. Hãy điều chỉnh phạm vi.');
 while(chosen.length<n){
   const prev=chosen.length;
   for(const u of mix(c.units)){if(chosen.length>=n)break;take(u)}
   if(prev===chosen.length)throw Error('Chưa đủ câu khác nhau trong các Unit đã chọn. Hãy thêm Unit, tăng tỷ lệ đề cương hoặc dùng mẫu 28 câu.');
 }
 return chosen;
}
function dcGenerate(config,ready,previous,cycle=0){
 const c=clone(config),g=c.g,senior=g>=10,standard=c.format==='standard',target=dcTarget(c),{count,capacity}=target;
 if(target.error)throw Error(target.error);
 if(!c.units.length)throw Error('Chọn Unit trước khi tạo đề.');
 const usable=dcInspect(c,ready).valid;
 if(usable.length<count)throw Error('Còn thiếu '+(count-usable.length)+' câu hợp lệ trong đề cương.');
 const mix=keyedShuffle((Date.now()^((cycle+1)*10877))>>>0);
 const scope=makeUnitMid(g,c.units,cycle,previous),bs=scope.blocks;
 const mixed=mix(usable),selected=[],has=new Set();
 for(const r of mixed)if(!has.has(r.u)&&selected.length<count){selected.push(r);has.add(r.u)}
 for(const r of mixed)if(selected.length<count&&!selected.includes(r))selected.push(r);
 const blacklist=new Set(ready.flatMap(r=>[dcNorm(r.original),dcNorm(r.q)]).filter(Boolean));
 const mcEnd=senior?5:4;
 const groups=bs.map((b,p)=>{
   if(p>mcEnd||!senior&&p<2)return [];
   const entries=b.items.filter(q=>{
     if(q.q)return !blacklist.has(dcNorm(q.q));
     const sentence=b.text.split(/(?<=[.!?])\s+/).find(s=>s.includes('('+q.n+')'))||'';
     return !blacklist.has(dcNorm(sentence.replace(/\(\d+\)\s*_+/g,'___')));
   });
   return p===mcEnd?entries:mix(entries);
 });
 const fixed=standard?[bs[6].u,...(!senior?bs[5].items.map(q=>q.u):[])]:[];
 const avail=capacity-count;
 const open=()=>c.units.filter(u=>!has.has(u)&&!fixed.includes(u));
 if(open().length>avail)throw Error('Tỷ lệ này không còn đủ chỗ cho mọi Unit. Chọn thêm câu đề cương ở các Unit còn thiếu hoặc giảm tỷ lệ.');
 let budget=avail;
 const kept=bs.map(()=>[]);
 const take=(p,q)=>{
   if(!q||!budget||kept[p].includes(q))return;
   kept[p].push(q);has.add(q.u);budget--;
 };
 const priority=senior?[2,3,4,0,1,5]:[2,3,4];
 for(const u of open())for(const p of priority){
   const q=groups[p].find(x=>x.u===u);
   if(q){take(p,q);break}
 }
 const extraUnits=open();
 const reserve=Math.max(extraUnits.length,senior?0:Math.min(budget,Math.max(0,10-count)));
 const order=senior?[2,3,4,0,1,5,5,2,3,4,0,1,2,3,4,0,1,2,3,4,0,1,2,3,4,0,1,4]:[2,3,4,4,2,3,2,3,2,3,2,3,3,3];
 for(const p of order)if(budget>reserve)take(p,groups[p].find(q=>!kept[p].includes(q)));
 const supplement=dcTakeBank(c,budget,extraUnits,blacklist,mix);
 const plain=mix([...selected,...supplement]).map((r,i)=>({
   q:r.q.trim(),choices:r.choices.slice(),answer:r.choices[r.key],standalone:true,prefix:'',g,u:r.u,
   junior:!senior,focus:senior,level:(senior?focusLevels:midLevels)[i%28],
   ...(r.kind?{dcKind:r.kind,ref:r.ref,skill:r.skill,dcId:usable.indexOf(r)}:{}),
 }));
 const slots=mix(Array.from({length:capacity},(_,i)=>i%4));
 let sequence=0;
 function number(q){
   q.n=++sequence;
   if(q.choices.length){
     const opts=mix(q.choices.filter(s=>s!==q.answer));opts.splice(slots[q.n-1],0,q.answer);q.choices=opts;
   }
   return q;
 }
 for(let p=0;p<6;p++){
   const b=bs[p];
   const chosen=standard&&!senior&&p===5?b.items:b.items.filter(q=>kept[p].includes(q));
   const base=p===0?plain.map(number):[];
   chosen.forEach(q=>{q.ordering=p===mcEnd;q.standalone=!!q.q});
   if(p<3&&b.text&&chosen.length){
     const old=b.items;
     b.text=b.text.replace(/\((\d+)\)\s*_+/g,(_,n)=>{
       const q=old.find(x=>x.n===+n),j=chosen.indexOf(q);
       if(!q)throw Error('Có lỗi đánh số chỗ trống. Hãy tạo lại đề.');
       return j>=0?'('+(sequence+j+1)+') _______':q.answer;
     });
   }
   if(!chosen.length){b.title='';b.text='';delete b.source}
   b.items=[...base,...chosen.map(number)];
   b.us=[...new Set(b.items.map(x=>x.u))];
   if(b.us.length)b.u=b.us[0];
 }
 if(!standard)bs[6]={items:[],us:[],g};
 scope.outline={...c,rows:clone(usable)};
 loadMid(scope,bs);
 if(!dcValid(scope))throw Error('Đề chưa đủ số câu hoặc chưa có đủ Unit. Hãy kiểm tra lại lựa chọn.');
 return scope;
}
function dcReport(e){
 const lines=['Đề cương · '+dcSummary(e)];
 for(const k of ['exact','like']){
   const refs=e.qs.filter(q=>q.dcKind===k).map(q=>q.n+(q.dcEdited?'*':''));
   if(refs.length)lines.push((k==='exact'?'Giữ nguyên':'Cùng dạng')+' · Câu '+refs.join(', '));
 }
 if(e.qs.some(q=>q.dcEdited))lines.push('* Giáo viên đã chỉnh sửa sau khi tạo đề.');
 return lines;
}
function dcPages(e,key){
 const t=dcTarget(e.outline),s=e.g>=10,b=e.blocks,mixed=dcMixed(e),order=s?5:4;
 if(!dcValid(e))throw Error('Kiểm tra lại số câu từ đề cương trước khi xuất.');
 const pages=[[]];let pg=pages[0],left=43;
 const add=(kind,text='',props={})=>pg.push({kind,text,...props});
 const next=()=>{pg=[];pages.push(pg);left=50};
 const widths=[25,33,41,50,50,83,78,18,33,33,50,56,25,33,25,28,50,50,50,50,50,50,50,50,50,50,28,28,56,56,56,44,92,72,67,67,72,61,56,72,72,33,39,72,61,89,72,72,56,72,67,56,61,72,72,94,72,72,61,33,28,33,47,50,33,44,50,44,50,44,33,50,50,28,28,50,28,78,50,50,50,50,33,39,28,50,50,72,50,50,44,48,20,48,54];
 function wrap(txt,width=3940){
   let lines=0;
   for(const line of String(txt).split('\n')){
     let used=0;lines++;
     for(const word of line.split(/\s+/)){
       const size=Array.from(word).reduce((n,x)=>n+(widths[x.charCodeAt(0)-32]||51),0);
       if(used&&used+size>width){lines++;used=0}
       used+=size+25;
       if(used>width+25){lines+=Math.floor((used-26)/width);used%=width}
     }
   }
   return lines;
 }
 const reserve=n=>{if(left<n&&pg.length)next();left-=n};
 function cost(q){
   const cols=midColumns(q),inline=!q.q&&q.n<=15&&cols>1,w=(inline?3240:4020)/cols;
   let lines=inline?0:q.ordering?1+wrap(q.q):wrap(midLabel(e,q)+'  '+q.q,3890);
   for(let j=0;j<q.choices.length;j+=cols)lines+=Math.max(...q.choices.slice(j,j+cols).map(v=>wrap('D. '+v,w)));
   return lines+(q.n>=25?.5:inline?.16:.32);
 }
 function items(arr,p){
   for(const [i,item] of arr.entries()){
     reserve(cost(item));add('q','',{item,section:i===0?p:undefined});
   }
 }
 add('head');add('ident','Họ và tên: ....................................................................................       Lớp: .........................');
 const plain=b[0].items.filter(q=>q.standalone);
 const lang=b[0].items.length+b[1].items.length,reads=b.slice(2,order).reduce((a,x)=>a+x.items.length,0);
 const pts=n=>' ('+(n/4)+' points)';
 add('major','I. KNOWLEDGE OF LANGUAGE'+pts(lang));
 add('dir','Choose the best answer A, B, C or D for each question.');
 left-=3;items(plain,0);
 let major=1,readingNo=0;
 for(let p=0;p<=order;p++){
   const block=b[p],qs=p===0?block.items.filter(q=>!q.standalone):block.items;
   if(!qs.length)continue;
   let h='',dir='';
   if(p<2)dir='Read the '+(p===0?'advertisement':'announcement')+' and choose the best option for each numbered blank.';
   else if(p<order){
     if(!readingNo)h=rom[major++]+'. READING'+pts(reads);
     dir='Passage '+(++readingNo)+'. '+(p===2?'Choose the best option for each numbered blank.':'Read the passage and choose the best answer to each question.');
   }else{
     h=rom[major++]+'. SENTENCE ORDERING'+pts(qs.length);
     dir='Choose the correct order of the sentences to form a complete text or conversation.';
   }
   const height=(h?2:0)+wrap(dir)+1+(block.title?1.6:0)+(block.text?wrap(block.text)+1:0)+(block.source?wrap(block.source.url)+1:0);
   const whole=height+qs.reduce((a,q)=>a+cost(q),0);
   if(left<Math.min(whole,50)&&(p===order||left<height+cost(qs[0])+(qs[1]?cost(qs[1]):0)||whole<21))next();
   left-=height;
   if(h)add('major',h);
   add('dir',dir,{section:p});
   if(block.title)add('center',block.title,{block:p});
   if(block.text)add('text',block.text,{block:p});
   if(block.source)add('source','',{block:p});
   items(qs,p);
 }
 if(mixed){
   const essay=b[6];
   if(left<(s?35:46))next();
   add('major',rom[major++]+'. WRITING ('+(s?3:4)+' points)',{essay:true});
   if(!s){
     add('dir','Complete each task to make a correct sentence. (2 points)',{section:5});
     b[5].items.forEach(item=>add('q','',{item}));
   }
   add('dir','Write a paragraph of '+writingSize(e.g)+' words about '+(essay.benefits?'the benefits of ':'')+essay.topic+'. Give specific examples. You may use the ideas below.'+(s?'':' (2 points)'),{section:6,essay:true});
   add('ideas');add('lines');
 }
 if(key){
   next();add('keytitle','ĐÁP ÁN VÀ GỢI Ý CHẤM');
   add('center','TIẾNG ANH '+e.g+' – GIỮA KỲ II – MÃ ĐỀ '+e.code);
   add('note','Global Success · '+unitList(e.units));
   add('sub','Trắc nghiệm ('+dcNumber(t.capacity/4)+' điểm) · Mỗi câu đúng 0,25 điểm');
   add('keytable');
   for(const line of dcReport(e))add('bold',line);
   if(!s&&mixed){
     add('sub','Viết câu (2 điểm) · Mỗi câu đúng 0,5 điểm');
     e.qs.slice(24).forEach(q=>add('solution',q.answer,{n:q.n}));
   }
   if(mixed){
     const essay=b[6];
     add('sub','Viết đoạn văn · Unit '+essay.u+' ('+(s?3:2)+' điểm)');
     add('rubric',(s?'1,0':'0,5')+' điểm · Nội dung đúng chủ đề, có chi tiết cụ thể.');
     if(s)add('rubric','0,5 điểm · Dùng ví dụ phù hợp để minh họa.');
     add('rubric','0,5 điểm · Bố cục rõ ràng, đủ '+writingSize(e.g)+' từ.');
     add('rubric','0,5 điểm · Từ vựng phù hợp.');
     add('rubric','0,5 điểm · Ngữ pháp, chính tả và dấu câu chính xác.');
     add('sub','Đoạn văn tham khảo ('+wordCount(essay.model)+' từ)');
     add('model',essay.model);
   }
 }
 return pages;
}
