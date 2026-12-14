// Unit-based midterms use their own drafts. Legacy papers remain reproducible.
const scopedDraft=g=>'midUnits.v1.'+g;
const unitTitle=(g,u)=>topics[g][u-1];
const unitList=us=>'Unit '+us.join(', ');
const scopedNames=g=>g>=10?['Quảng cáo','Thông báo','Đọc điền từ','Đọc hiểu 1','Đọc hiểu 2','Sắp xếp câu','Viết đoạn văn']:['Từ vựng','Ngữ pháp','Đọc điền từ','Đọc hiểu','Sắp xếp câu','Viết câu','Viết đoạn văn'];
const unitRanges=g=>g>=10?focusRanges:['1–5','6–10','11–15','16–22','23–24','25–28',writingSize(g)+' từ'];
const unitIndices=(g,n)=>g>=10?[1,6,11,16,21,27,29][n]:midStart[n];
const validUnits=(g,us)=>[...new Set(Array.isArray(us)?us.filter(u=>Number.isInteger(u)&&u>=1&&u<=topics[g].length):[])].sort((a,b)=>a-b);
const scopedTopic=(g,u)=>'Unit '+u+' · '+unitTitle(g,u);
const unitItems=(g,u,t)=>original.filter(q=>q.g===g&&q.u===u&&q.t===t);
function blankMid(g){
 const school=profile.school&&!new RegExp(g<10?'THPT':'THCS','i').test(profile.school)?profile.school:(g<10?'TRƯỜNG THCS ':'TRƯỜNG THPT ')+'........................................';
 return {mid:true,byUnit:true,g,units:[],blocks:[],qs:[],mins:45,year:'2026-2027',focus:g>=10,code:String(g*100+1),name:'',savedId:'',school,title:'ĐỀ KIỂM TRA GIỮA KỲ II',edited:false,levels:true,cycle:0};
}
function inScope(e){
 if(e?.outline)return dcValid(e);
 if(!e?.byUnit||!topics[e.g]||!e.units?.length||e.blocks?.length!==7)return false;
 if(validUnits(e.g,e.units).join()!==e.units.join())return false;
 const ids=[];
 for(let p=0;p<7;p++){
  const b=e.blocks[p];
  if(!b||b.g!==e.g||!b.us?.length||b.us.some(u=>!e.units.includes(u)))return false;
  if(p===6){ids.push(b.u);continue}
  if(b.items?.length!==unitIndices(e.g,p+1)-unitIndices(e.g,p))return false;
  for(const [j,q] of b.items.entries()){
   if(q.n!==unitIndices(e.g,p)+j||q.g!==e.g||!b.us.includes(q.u))return false;
   ids.push(q.u);
  }
 }
 // A replacement must preserve topic variety and the Grade 10 template.
 const reading=e.blocks.slice(2,e.g>=10?5:4).map(b=>b.u);
 if(new Set(reading).size<Math.min(e.units.length,reading.length))return false;
 if(e.g===10&&e.units.includes(5)){
   if(e.blocks[6].u!==5)return false;
   if(e.units.includes(4)&&(reading[0]!==4||reading[1]!==5))return false;
   if(e.units.join()==='1,2,3,4,5'&&(e.blocks[0].us.join()!=='4,5'||e.blocks[1].us.join()!=='1,2,3'))return false;
 }
 return ids.every(u=>e.units.includes(u))&&e.units.every(u=>ids.includes(u));
}
function readUnitDraft(g){
 const e=get(scopedDraft(g),null);
 if(e?.g===g&&inScope(e))return prepareReadings(e);
 if(e?.g===g&&e.byUnit&&e.blocks?.length===0&&!e.units.length)return e;
 return blankMid(g);
}
function keyedShuffle(seed){
 let v=seed>>>0;
 return values=>{
   let a=values.slice();
   for(let i=a.length-1;i>0;i--){
     v=(Math.imul(v,1664525)+1013904223)>>>0;
     const j=Math.floor((v/4294967296)*(i+1));
     [a[i],a[j]]=[a[j],a[i]];
   }
   return a;
 };
}
// Only imported passages with a clear curricular match appear in these lists.
const featureRefs={10:{3:[4,2],5:[3,1],9:[4,1]},11:{6:[4,2],10:[4,1]},12:{2:[4,2],8:[4,1]}};
function featureText(g,u,k){
 const row=unitFeatures[g]?.[u];
 if(row){const [title,text,url,data]=row;return {title,text:text.replaceAll('^','\n'),source:externalSource(url),data}}
 let [p,id]=featureRefs[g][u];
 if(g===10&&u===5)id=[1,2,3,4,5][k%5];
 const b=focusPools[g][p][id];
 return {title:b.title,text:b.text,source:{...b.source},data:b.items.slice(0,5).map(([key,q,...choices])=>{
   const [correct]=choices.splice(ABCD.indexOf(key),1);return [q,correct,...choices]
 })};
}
function juniorBank(g,u,t){
 const list=unitItems(g,u,t).map(q=>[q.q,q.answer,...q.choices.filter(c=>c!==q.answer)]);
 const line=juniorExtra[(g-6)*12+u-1][t];
 const opts=line.match(/\[([^\]]+)\]/)[1].split('/');
 if(!t)opts.push(...list.map(q=>q[1]).filter(v=>v!==opts[0]).slice(0,3));
 list.push([line.replace(/\[.*?\]/,'_______'),...opts]);return list;
}
function orderedItem(sentences,mix,salute=false){
 const letters='abcde'.slice(0,sentences.length).split('');
 let key=mix(letters);
 if(key.join('')===letters.join(''))key.push(key.shift());
 const keys=new Set([key.join('-')]);
 while(keys.size<4)keys.add(mix(letters).join('-'));
 const text=letters.map(c=>c+'. '+sentences[key.indexOf(c)]).join('\n');
 return [salute?'Dear Alex,\n'+text+'\nBest wishes,\nSam':text,[...keys]];
}
function orderTask(g,u,part,variation,mix){
 const senior=g>=10;
 const task=senior?rows[(g-10)*10+u-1][11]:juniorDetails[g][u-1][3].split('|')[3];
 const idea=senior?'a project to '+task:'a chance to '+task;
 const letter=['I am writing to invite you to join me next week.','Our class has '+idea+'.','For this activity, we need someone to take photos.','Since you have a new camera, could you do that job?','Please let me know by Friday so I can give your name to the teacher.'];
 const plan=['Our group has '+idea+'.','First, we will find out what materials we need.','Second, we will use that list to work out a budget.','Once the budget is ready, we will ask the school to approve it.','Finally, we can begin the work with the school’s support.'];
 const meeting=['Lan: Have you heard about the session on “'+unitTitle(g,u)+'”?','Dan: No. What are we going to do there?','Lan: We are going to '+task+'. Can you join us on Friday?','Dan: Yes, but I need to know where to meet you.','Lan: I’ll be at the front gate at three.'];
 const offer=['I have some good news about our plan to '+task+'.','Our teacher has agreed to give us a room for it.','The room is upstairs, next to the library.','Could you meet me there on Monday to get it ready?','If Monday is difficult for you, please suggest another day.'];
 const help=['Ben: I missed the talk on “'+unitTitle(g,u)+'” yesterday. Can I borrow your notes?','Mai: Of course. Do you want the short version or the full one?','Ben: The full one, please. How can I get it?','Mai: Give me your email address and I’ll send it tonight.'];
 const other=variation%2?meeting:plan;
 return orderedItem(senior?(part?other:variation%2?offer:letter):(part?help:(variation%2?meeting:plan).slice(0,4)),mix,senior&&!part);
}
function assignedUnits(g,units,iteration){
 const order=units.slice(),n=order.length;
 const at=j=>order[(j+iteration)%n];
 const result=[];
 if(g===10&&order.join()==='1,2,3,4,5')return [[4,4,5,5,5],[1,2,2,3,3],[4],[5],[iteration%3+1],[4,5],[5]];
 if(g===10&&n<=5&&order.includes(4)&&order.includes(5)){
   const others=order.filter(u=>u!==4&&u!==5);
   const third=others.length?others[iteration%others.length]:at(0);
   const spare=others.filter(u=>u!==third);
   return [[4],[5],[4],[5],[third],[spare[0]||at(0),spare[1]||at(1)],[5]];
 }
 if(g<10){
   let i=0;
   for(let p=0;p<7;p++){
     const length=[5,5,1,1,2,4,1][p];
     result[p]=Array.from({length},()=>at(i++));
   }
 }else{
   // The three readings use separate Unit topics whenever three or more are selected.
   let read=[at(0),at(1),at(2)];
   if(g===10&&order.includes(4)&&order.includes(5)){
     const extra=order.filter(u=>u!==4&&u!==5);
     read=[4,5,extra.length?extra[iteration%extra.length]:at(0)];
   }
   const writing=g===10&&order.includes(5)?5:at(3);
   const rest=Array.from({length:n},(_,i)=>at(i)).filter(u=>!read.includes(u)&&u!==writing);
   let i=0;
   const fill=()=>rest.shift()??at(i++);
   result[2]=[read[0]];result[3]=[read[1]];result[4]=[read[2]];result[6]=[writing];
   result[0]=[fill()];result[1]=[fill()];result[5]=[fill(),fill()];
   if(rest.length)result[1].push(...rest);
 }
 return result;
}
function makeScopedBlock(g,p,us,version,seed,slots){
 const start=unitIndices(g,p),senior=g>=10,mix=keyedShuffle(seed+10607*p),u=us[0];
 const block={g,u,us:[...new Set(us)],alt:version,items:[],text:'',title:''};
 function add(id,stem,options,open=false){
   const n=start+block.items.length,answer=options[0],choices=open?[]:mix(options.slice(1));
   if(!open)choices.splice(slots[n-1],0,answer);
   const item={n,g,u:id,q:stem,answer,choices,level:(senior?focusLevels:midLevels)[n-1],focus:senior,junior:!senior,standalone:!senior&&n<=10,prefix:''};
   block.items.push(item);return item;
 }
 if(!senior&&p<=1){
   const used={};
   us.forEach(id=>{
     if(!used[id])used[id]=mix(juniorBank(g,id,p));
     const [q,...opts]=used[id].pop();add(id,q,opts)
   });
 }else if(p<=1){
   if(g===10&&us.join()===(p===0?'4,4,5,5,5':'1,2,2,3,3')){
     const [title,raw]=combinedTen[version%combinedTen.length][p];
     block.title=title;
     block.text=gapText(raw,u,(_,stem,opts)=>add(us[block.items.length],stem,opts));
   }else if(us.length===1){
     const [title,raw]=unitLanguage[g][2*(u-1)+p];
     block.title=title;block.text=gapText(raw,u,add);
   }else{
     block.title='School Bulletin · Five Events';
     block.text=Array.from({length:5},(_,j)=>{
       const id=us[j%us.length],[title,raw]=unitLanguage[g][2*(id-1)+p];
       const sentence=raw.split(/(?<=[.!?])\s+/).find(t=>t.includes('[')&&!block.items.some(a=>a.sample===t))||raw.split(/(?<=[.!?])\s+/).filter(t=>t.includes('[')).at(-1);
       const out=title+' – '+gapText(sentence,id,add,0);
       block.items.at(-1).sample=sentence;return out;
     }).join('\n');
   }
 }else if(p===2){
   if(g===10&&u===4&&version%7<6&&focusPools[10][2][version%7].source.url!==unitFeatures[10][4][2]){
     const b=focusPools[10][2][version%7];
     block.title=b.title;block.text=b.text;block.source={...b.source};
     for(const [key,...opts] of b.items){const [a]=opts.splice(ABCD.indexOf(key),1);add(u,'',[a,...opts])}
   }else{
     const [title,text,url]=unitCloze[g][u-1];
     block.title=title;block.text=gapText(text,u,add);block.source=externalSource(url);
   }
 }else if(p===3||senior&&p===4){
   const {title,text,source,data}=senior&&p===3?featureText(g,u,version):unitReading(g,u);
   Object.assign(block,{title,text,source});
   for(const [q,...opts] of data)add(u,q,opts);
 }else if(p===(senior?5:4)){
   us.forEach((id,j)=>add(id,...orderTask(g,id,j,version,mix)));
   block.dialogue=!!(version%2);
 }else if(p===5){
   us.forEach((id,j)=>{
     if(j<2){
       const x=unitItems(g,id,3)[j];add(id,x.q,[x.answer],true);
     }else{
       const a=unitItems(g,id,3)[2].answer.split(/(?<=[.!?])\s+/)[j-2];
       const words=a.replace(/[.!?]$/,'').split(' ');
       const cue=mix(words);
       if(cue.join(' ')===words.join(' '))cue.push(cue.shift());
       add(id,'Arrange the words. '+cue.join(' / '),[a],true);
     }
   });
 }else Object.assign(block,unitWriting(g,u,version));
 return block;
}
function makeUnitMid(g,selection,cycle=0,prev=null){
 const units=validUnits(g,selection);
 if(!units.length)throw Error('Chọn ít nhất một Unit cho lớp '+g+'.');
 const seed=units.reduce((n,u)=>(Math.imul(n,31)+u)>>>0,107*g+cycle*7919);
 const slots=keyedShuffle(seed)(Array.from({length:g>=10?28:24},(_,j)=>j%4));
 const e=blankMid(g);e.units=units;e.cycle=cycle;
 if(prev?.g===g){
   for(const prop of ['year','title','school','levels','mins','code'])e[prop]=prev[prop];
   if(prev.qs?.length)e.code=String((parseInt(prev.code,10)||g*100) % 9999+1).padStart(3,'0');
 }
 const us=assignedUnits(g,units,cycle);
 loadMid(e,us.map((part,p)=>makeScopedBlock(g,p,part,cycle,seed,slots)));
 if(!inScope(e))throw Error('Chưa đủ nội dung cho phạm vi đã chọn.');
 return e;
}
function unitWriting(g,u,k){
 if(g===10&&u===5){
   return {...clone(focusPools[10][6][k%6]),benefits:true};
 }
 if(g<10){
   const map={6:{7:[0,5],8:[1,3],9:[2,4]},7:{7:[0,4],8:[1,5],9:[2,3]},8:{7:[0,4],8:[1],9:[2]},9:{7:[0],8:[1,3,4],9:[2,5]}};
   const ids=map[g][u];
   if(ids)return clone(juniorPools[g][6][ids[k%ids.length]]);
   const [,,,topic,example]=juniorDetails[g][u-1][4].split('|');
   const model=example+' '+juniorModels[g][u-1];
   return {topic,pros:['What can you tell the reader about the topic?','What details can you add?'],cons:['Can you give an example?', 'How do you feel about it?'],model};
 }
 const pool={10:{8:[0,1,2,5],7:[3]},11:{6:[4],7:[3],8:[1,2]},12:{6:[0],7:[1,3,5],8:[2]}};
 const ids=pool[g][u];
 if(ids){
   const x=clone(midOptions[g][6][ids[k%ids.length]]);
   x.topic='the pros and cons of '+x.topic;x.discussion=true;return x
 }
 const task=rows[(g-10)*10+u-1][11];
 let model=projectEssay[''+g+u];
 const ending=['I would test this idea on a small scale before making a longer commitment.','After the first month, I would ask everyone involved to describe one thing that worked well and one thing that still needed attention.','I would compare their answers with my original aim and use the results to plan the next stage.','A short record of the difficulties we met would also be useful to anyone who wanted to try a similar project.','For me, success would mean seeing someone use what they had learnt without waiting for a reminder.','That would make the time and effort worthwhile.'];
 for(const line of ending)if(wordCount(model)<150)model+=' '+line;
 return {topic:'a project to '+task,pros:['What is your aim?','Which steps would you take?'],cons:['Describe a possible difficulty.','How would you measure success?'],model};
}
function unitHeading(e,side){
 if(e.byUnit&&e.blocks[6].discussion)return side==='pros'?'Pros':'Cons';
 if(!e.byUnit||e.blocks[6].benefits)return ideaHeading(e.g,side,e.focus);
 return side==='pros'?'Content':'Details';
}
function unitPages(e,key){
 if(!inScope(e))throw Error('Kiểm tra lại phạm vi Unit trước khi xuất đề.');
 const s=e.g>=10,essay=e.blocks[6],pages=Array.from({length:studentPages(e.g)},()=>[]);
 let pg=pages[0];
 const add=(kind,text='',data={})=>pg.push({kind,text,...data});
 const part=(i,dir)=>{
   const b=e.blocks[i];
   add('dir',dir,{section:i});
   if(b.title)add('center',b.title,{block:i});
   if(b.text)add('text',b.text,{block:i});
   if(b.source)add('source','',{block:i});
   b.items.forEach(item=>add('q','',{item}));
 };
 add('head');
 add('ident','Họ và tên: ..........................................................................................       Lớp: .........................');
 add('major','I. KNOWLEDGE OF LANGUAGE (2.5 points)');
 part(0,s?'Read the advertisement. Choose the best answer for each numbered blank.':'Choose the best word to complete each sentence.');
 part(1,s?'Read the '+(e.blocks[1].title.includes('Five Events')?'announcements':'announcement')+'. Choose A, B, C or D for each gap.':'Choose the correct answer to complete each sentence.');
 if(s)pg=pages[1];
 add('major',s?'II. READING (4 points)':'II. READING (3 points)');
 part(2,'Passage 1. Choose the best option for each numbered blank.');
 if(!s)pg=pages[1];
 part(3,'Passage 2. Read the passage and choose the best answer to each question.');
 if(s){
   pg=pages[2];add('heading','II. READING (continued)');
   part(4,'Passage 3. Read the passage and choose the best answer to each question.');
   pg=pages[3];
 }
 add('major','III. SENTENCE ORDERING (0.5 points)');
 part(s?5:4,s?'Put the sentences in order to form a letter in Question 27 and a '+(e.blocks[5].dialogue?'conversation':'paragraph')+' in Question 28.':'Choose the correct order to form a short text or conversation.');
 if(!s)pg=pages[2];
 add('major','IV. WRITING ('+(s?3:4)+' points)',{essay:true});
 if(!s)part(5,'Complete each task to make a correct sentence. (2 points)');
 add('dir','Write a paragraph of '+writingSize(e.g)+' words about '+(essay.benefits?'the benefits of ':'')+essay.topic+'. '+(essay.benefits?'Explain at least two benefits and support them with specific examples.':'Use the ideas below to help you.')+(s?'':' (2 points)'),{section:6,essay:true});
 add('ideas');add('lines');
 if(key){
   pg=[];pages.push(pg);
   add('keytitle','ĐÁP ÁN VÀ GỢI Ý CHẤM');
   add('center','TIẾNG ANH '+e.g+' – GIỮA KỲ II – MÃ ĐỀ '+e.code);
   add('note','Global Success · '+unitList(e.units));
   add('sub','I–III. Trắc nghiệm ('+(s?7:6)+' điểm) · Mỗi câu đúng 0,25 điểm');
   add('keytable');
   if(!s){
     add('sub','IV. Viết câu (2 điểm) · Mỗi câu đúng 0,5 điểm');
     e.qs.slice(24).forEach(q=>add('solution',q.answer,{n:q.n}));
   }else{
     add('sub','Phạm vi theo Unit');
     for(const [i,name] of ['Kiến thức ngôn ngữ','Đọc hiểu','Sắp xếp câu'].entries()){
       const from=[0,2,5][i],end=[2,5,6][i];
       add('rubric',name+' · '+e.blocks.slice(from,end).map((b,k)=>b.us.length===1?focusRanges[from+k]+' (Unit '+b.u+')':b.items.map(q=>q.n+'–U'+q.u).join(', ')).join(', '));
     }
   }
   add('sub','Viết đoạn văn · Unit '+essay.u+' ('+(s?3:2)+' điểm)');
   add('rubric',(s?'1,0':'0,5')+' điểm · '+(essay.benefits?'Giải thích ít nhất hai lợi ích của phát minh đã cho.':'Đúng chủ đề, đủ ý và có chi tiết cụ thể.'));
   if(s)add('rubric','0,5 điểm · Dùng ví dụ phù hợp để minh họa.');
   add('rubric','0,5 điểm · Bố cục mạch lạc, đủ '+writingSize(e.g)+' từ.');
   add('rubric','0,5 điểm · Dùng từ vựng phù hợp với chủ đề.');
   add('rubric','0,5 điểm · Dùng đúng ngữ pháp, chính tả và dấu câu.');
   add('sub','Đoạn văn tham khảo ('+wordCount(essay.model)+' từ)');
   add('model',essay.model);
 }
 return pages;
}
