// Each section has its own queue. The draft stores these queues alongside its passages.
function currentSet(e){
 const first=e.blocks[0].alt;
 return e.blocks.every(b=>b.alt===first)?first:-1;
}
function nextSections(e){
 const options=paperPool(e.g,oldPaper(e));
 if(!e.deck){
  // Previous versions supported only two sets. Start existing mixed drafts with the new material.
  const legacy=oldPaper(e)&&e.cycle>0;
  e.deck=options.map((pool,i)=>{
   const indices=pool.map((_,k)=>k);
   return {rest:indices.filter(k=>legacy?k>=2:k!==e.blocks[i].alt),recent:[e.blocks[i].alt],mixed:legacy};
  });
 }
 return options.map((pool,i)=>{
  const d=e.deck[i],last=e.blocks[i].alt;
  d.rest=d.rest.filter(k=>k!==last);
  if(!d.rest.length){
   d.mixed=true;
   d.rest=rand(pool.map((_,k)=>k));
   const first=d.rest.findIndex(k=>!d.recent.includes(k)&&k!==last);
   if(first>0)[d.rest[0],d.rest[first]]=[d.rest[first],d.rest[0]];
  }
  const next=d.rest.shift();
  d.recent=[last,next];
  return midSection(e.g,i,next,d.mixed,oldPaper(e));
 });
}
function changePart(e,p,k){
 const old=e.blocks[p].alt;
 e.blocks[p]=midSection(e.g,p,k,false,oldPaper(e));
 if(e.deck){
  const d=e.deck[p];d.rest=d.rest.filter(j=>j!==k);d.recent=[old,k];
 }
 e.edited=true;
 loadMid(e,e.blocks);
}
const baseNames={
10:[['Chess for Everyone','The Cycling Team'],[],['Our First Video · A Volleyball Net','Online Interview · A Poem'],['Passive voice · Comparisons · Relative clauses','Passive voice · Which · Superlatives']],
11:[['A Reading Lamp','School Radio'],[],['Monthly Expenses · Old Photographs','Bus Routes · A Bakery Visit'],['Cleft sentences · Infinitives · Perfect forms','Emphasis · Infinitives · Perfect forms']],
12:[['Checking a Transcript','Sorting Bird Photos'],[],['Digital Tutors · Bird Survey','Library Figures · River Sounds'],['Causative verbs · So and such · Conditionals','Causative verbs · Results · Inversion']]
};
function partLabel(g,p,k){
 const a=paperPool(g,oldView(g))[p][k];
 if(p===3&&!a.label)return a.title.toLowerCase().replace(/(^| )[a-z]/g,t=>t.toUpperCase());
 return a.label||a.title||a.topic||baseNames[g][({0:0,4:2,5:3})[p]]?.[k]||partNames(g,oldView(g))[p];
}
function pickSet(){
 const g=exam.g;
 const rows=paperPool(g,oldView(g))[0].map((_,k)=>{
  const chosen=currentSet(exam)===k&&(!exam.focus||exam.blocks.slice(2,5).every(b=>b.source?.url))&&!exam.edited&&exam.code===String(+midCode(g,oldView(g))+k)&&!exam.deck?.some(d=>d.mixed);
  return '<button type="button" data-do="useSet" data-v="'+k+'" '+(chosen?'disabled':'')+'><span class="pill">Bộ '+(k+1)+'</span><span><b>'+esc(partLabel(g,3,k))+'</b><br><small>Viết về '+esc(partLabel(g,6,k))+'</small></span>'+(chosen?icon('check'):'')+'</button>';
 }).join('');
 modal('Chọn bộ đề lớp '+g,'<p class="muted">Mỗi bộ gồm 28 câu và một bài viết. Chọn bộ khác để thay toàn bộ nội dung, hoặc chọn từng phần trong ngân hàng.</p><div class="replacement form-list">'+rows+'</div>',null,null,'<button type="button" class="subtle" data-do="openParts" data-v="-1">'+icon('library')+'Chọn từng phần</button>',true)
}
function useSet(k){
 const g=exam.g;
 if(!paperPool(g,oldView(g))[0][k])return;
 guardDraft(()=>{
  const {school,year,title,mins,levels}=exam;
  exam={...newMid(g,k,oldView(g)),school,year,title,mins,levels,code:String(Number(midCode(g,oldView(g)))+k)};
  answerTab=false;$('#modal').close();render(true);notify('Đã mở bộ '+(k+1)+' · Mã '+exam.code);
  if(innerWidth<=920)$('#preview').scrollIntoView({behavior:'smooth'});
 })
}
function blockDetails(g,p,k){
 const b=midSection(g,p,k,false,oldView(g));
 if(p===6)return '<div class="bank-ideas">'+['pros','cons'].map(side=>'<div><b>'+ideaHeading(g,side,g>=10&&!oldView(g))+'</b>'+b[side].map(t=>'<p>– '+esc(t)+'</p>').join('')+'</div>').join('')+'</div><p><b>Bài mẫu · '+wordCount(b.model)+' từ</b></p><p>'+lines(b.model)+'</p>';
 return (b.text?'<p class="bank-passage">'+midText(b.text)+'</p>'+(b.source?creditHTML(b):''):'')+b.items.map(q=>'<div class="bank-question"><b>'+q.n+'. ('+q.level+')</b> '+(g>=10&&!oldView(g)&&q.n<=10?focusSkills[q.n-1]:midText(q.q))+(q.choices.length?'<div class="answers">'+q.choices.map((c,j)=>'<span class="'+(q.answer===c?'correct':'')+'">'+ABCD[j]+'. '+esc(c)+'</span>').join('')+'</div>':'<p class="correct">'+esc(q.answer)+'</p>')+'</div>').join('');
}
function partCard(g,p,k,active){
 const b=paperPool(g,oldView(g))[p][k],label=partLabel(g,p,k),used=active?.blocks[p].alt===k;
 const original=used&&midSection(g,p,k,false,oldView(g));
 const same=used&&(p===6?['topic','pros','cons','model']:['title','text','items','source']).every(name=>JSON.stringify(active.blocks[p][name])===JSON.stringify(original[name]));
 const hint=b.text||b.items?.[0]?.[p===5&&(g<10||oldView(g))?0:1]||b.pros?.[0]||'';
 const body=hint.replaceAll('**','').replaceAll('\n',' ');
 const text=body.length>123?body.slice(0,120).replace(/\s+\S*$/,'')+'…':body;
 return '<div class="result part-card"><div class="row-main"><div><span class="part-category">'+partNames(g,oldView(g))[p]+' · Bộ '+(k+1)+'</span><h3>'+esc(label)+'</h3></div>'+(same?'<span class="pill">Đang dùng</span>':'<button type="button" class="btn sm" data-do="usePart" data-v="'+g+'-'+p+'-'+k+'">'+icon('swap')+(used?'Khôi phục phần này':'Dùng phần này')+'</button>')+'</div><p class="muted">'+esc(text)+'</p><details><summary>'+(p===6?'Xem gợi ý và bài mẫu':'Xem câu hỏi và đáp án')+'</summary>'+blockDetails(g,p,k)+'</details></div>';
}
function partPicker(p){
 const g=exam.g;
 modal(partNames(g,oldView(g))[p]+' · Lớp '+g,'<div class="part-picker">'+paperPool(g,oldView(g))[p].map((_,k)=>partCard(g,p,k,exam)).join('')+'</div>',null,null,'',true)
}
function usePart(value){
 if(exam.sample)return notify("Đang dùng chế độ file đề mẫu. Chọn mẫu Giữa kỳ II để ghép phần từ ngân hàng.");
 if(exam.byUnit)return notify("Chỉ thay phần trong các Unit đang chọn.");
 const [g,p,k]=value.split('-').map(Number);
 if(!midGrades.includes(g)||!paperPool(g,oldView(g))?.[p]?.[k])return;
 const inBank=route()==='bank';
 const next=isMid()&&exam.g===g?exam:prepareReadings(get(midDraftKey(g,oldView(g)),null))||newMid(g,0,oldView(g));
 confirmAction('Thay phần “'+partNames(g,oldView(g))[p]+'”?','Dùng “'+partLabel(g,p,k)+'” trong đề lớp '+g+'. Các phần khác và các bản đã lưu trong kho vẫn được giữ.','Thay phần này',()=>{
  exam=next;changePart(exam,p,k);answerTab=false;
  if(inBank){history.pushState(null,'',midHash(g));navigate()}
  else render();
  jumpPart(p);notify('Đã thay phần '+partNames(g,oldView(g))[p].toLowerCase()+' · Lớp '+g)
 });
}
let pendingPart=null;
function openParts(p){
 $('#modal').close();pendingPart=p;location.hash='cau-hoi';
}
function bankTabs(mid){
 return '<div class="bank-tabs"><button data-do="bankMid" aria-pressed="'+mid+'">Giữa kỳ II</button><button data-do="bankUnit" aria-pressed="'+(!mid)+'">Theo Unit</button></div>';
}
function bankMode(mid){
 filter={g:exam.g,u:0,t:-1,user:false,search:'',page:1,mid,part:mid?(pendingPart??-1):-1,set:-1};
 pendingPart=null;library()
}
function midLibrary(){
 if(exam.byUnit)return unitMidLibrary();
 const g=filter.g;
 $('#library').innerHTML='<div class="titlebar"><h1>Ngân hàng câu hỏi</h1><button class="btn" data-do="builder">'+icon('squarePen')+'Soạn đề thi</button></div><div class="card libcard">'+bankTabs(true)+'<div class="filters mid-filters"><div class="withicon">'+icon('search')+'<input class="control" id="search" placeholder="Tìm bài đọc, câu hỏi, chủ đề…" aria-label="Tìm trong đề giữa kỳ" value="'+esc(filter.search)+'"></div>'+selectControl('bankGrade',midGrades.map(v=>[v,'Lớp '+v]),g,'','Khối lớp')+selectControl('bankPart',[[-1,'Tất cả các phần'],...partNames(g,oldView(g)).map((n,p)=>[p,n])],filter.part,'','Phần thi')+selectControl('bankSet',[[-1,'Tất cả bộ đề'],...paperPool(g,oldView(g))[0].map((_,n)=>[n,'Bộ '+(n+1)])],filter.set,'','Bộ đề')+'</div><div id="results"></div></div>';
 for(const [id,key] of [['bankGrade','g'],['bankPart','part'],['bankSet','set']])$('#'+id).onchange=ev=>{filter[key]=+ev.target.value;filter.page=1;if(key==='g'){filter.part=-1;midLibrary()}else midRows()};
 $('#search').oninput=ev=>{filter.search=ev.target.value;filter.page=1;midRows()};
 midRows();
}
function midRows(){
 if(exam.byUnit)return unitMidLibrary();
 const g=filter.g,arr=[],normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
 const query=normalize(filter.search.trim());
 paperPool(g,oldView(g)).forEach((pool,p)=>pool.forEach((b,k)=>{
  const searchable=[partLabel(g,p,k),partNames(g,oldView(g))[p],b.theme,b.text,b.source?.name,b.source?.url,...(p<2&&g>=10&&!oldView(g)?focusSkills.slice(p*5,p*5+5):[]),...(b.items||[]).flat(),...(b.pros||[]),...(b.cons||[]),b.model].join(' ');
  if((filter.part<0||p===filter.part)&&(filter.set<0||k===filter.set)&&normalize(searchable).includes(query))arr.push({p,k});
 }));
 const active=isMid()&&exam.g===g?exam:prepareReadings(get(midDraftKey(g,oldView(g)),null))||newMid(g,0,oldView(g));
 const pages=Math.ceil(arr.length/12);filter.page=Math.max(1,Math.min(filter.page,pages));
 let html='<div class="meta">Lớp '+g+' · '+arr.length+' phần · '+arr.reduce((n,x)=>n+(paperPool(g,oldView(g))[x.p][x.k].items?.length||0),0)+' câu · '+arr.filter(x=>x.p===6).length+' bài viết</div>';
 if(!arr.length)html+='<div class="empty">'+icon('search')+'<h2>Không tìm thấy nội dung</h2><p>Thử từ khóa khác hoặc đổi bộ lọc.</p></div>';
 html+=arr.slice((filter.page-1)*12,filter.page*12).map(({p,k})=>partCard(g,p,k,active)).join('');
 if(pages>1)html+='<div class="pages"><button class="btn sm" data-do="prev" '+(filter.page===1?'disabled':'')+'>Trước</button> Trang '+filter.page+' / '+pages+' <button class="btn sm" data-do="next" '+(filter.page===pages?'disabled':'')+'>Sau</button></div>';
 $('#results').innerHTML=html;
}

