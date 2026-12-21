const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const paths={
 squarePen:'M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7 M16 5l3 3 M10.5 16.5 7 17l.5-3.5L18 3a2.12 2.12 0 1 1 3 3z',
 folder:'M3 6a2 2 0 0 1 2-2h5l2.2 2.5H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 10h18',
 library:'M3 4v16M7 4v16M11 5v15M15 4l5 15M3 7h4M3 17h4',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9.1 9a3 3 0 1 1 4.2 2.7Q12 12.4 12 14m0 3h.01',
 down:'m6 9 6 6 6-6',save:'M4 3h12l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM7 3v6h9V3M7 21v-7h10v7',
 download:'M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
 file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 12h8m-8 4h6',
 printer:'M6 9V3h12v6m-12 9H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6z M18 11.5h.1',
 sliders:'M3 5h4m4 0h10M3 12h10m4 0h4M3 19h4m4 0h10M7 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 reset:'M3 4v6h6 M3 10a9 9 0 1 1 2 8',
 sparkles:'m10 3 1.7 6.2a2 2 0 0 0 1.4 1.4L19 12l-5.9 1.5a2 2 0 0 0-1.4 1.4L10 21l-1.7-6.1a2 2 0 0 0-1.4-1.4L1 12l5.9-1.4a2 2 0 0 0 1.4-1.4zM19 2v6m-3-3h6M20 17v4m-2-2h4',
 key:'M14.5 15a6.5 6.5 0 1 0-5.6-5.6L2 16.3V22h5v-3h3v-3h3l1.5-1M16 7a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',pen:'M3 21l1-5L16 4a2.83 2.83 0 1 1 4 4L8 20zM14 6l4 4',
 expand:'M3 9V4a1 1 0 0 1 1-1h5M15 3h5a1 1 0 0 1 1 1v5M21 15v5a1 1 0 0 1-1 1h-5M9 21H4a1 1 0 0 1-1-1v-5',
 collapse:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
 grammar:'M4 5h16M4 10h10M4 15h6M13 17l3 3 6-8',
 close:'m6 6 12 12M6 18 18 6',trash:'M3 6h18m-16 0 1 15h12l1-15M9 6V3h6v3m-5 4v7m4-7v7',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6', check:'m4 12 5 5L20 6',
 swap:'M3 6h13a4 4 0 0 1 4 4v2M3 6l4-4M3 6l4 4M21 18H8a4 4 0 0 1-4-4v-2M21 18l-4-4m4 4-4 4'
};
const svg=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[n]+'"/></svg>';
const icon=n=>'<i data-i="'+n+'">'+svg(n)+'</i>';
$$('[data-i]').forEach(el=>el.innerHTML=svg(el.dataset.i));
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const lines=s=>esc(s).replaceAll('\n','<br>');
const cats=['Từ vựng','Ngữ pháp','Đọc hiểu','Viết'];
const en=['VOCABULARY','GRAMMAR','READING','WRITING'];
const directives=['Choose the best answer A, B, C or D to complete each sentence.','Choose the correct answer A, B, C or D to complete each sentence.','Read the following passage and choose the best answer to each question.','Complete the following writing tasks as instructed.'];
const rom=['I','II','III','IV'];
const ABCD='ABCD',clone=o=>JSON.parse(JSON.stringify(o)),rand=arr=>{let a=[...arr];for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
let toastTimer;
function notify(msg){clearTimeout(toastTimer);$('#toast').textContent=msg;$('#toast').hidden=false;toastTimer=setTimeout(()=>$('#toast').hidden=true,3400)}
function get(k,f){try{return JSON.parse(localStorage.getItem('engtest:'+k))??f}catch{return f}}
function put(k,v){try{localStorage.setItem('engtest:'+k,JSON.stringify(v));return true}catch{notify('Không lưu được trên trình duyệt này. Hãy tải bản Word để giữ đề.');return false}}
let profile=get('profile',{name:'',school:''}),saved=get('saved',[]),custom=get('custom',[]);
const bank=()=>[...custom,...original];
const defaultExam=(g=10)=>({g,units:[g<10?7:4],mins:15,counts:[3,4,2,1],code:g<10?String(g*100+1):String(g*10+1),name:'',title:'',school:g<10&&/THPT/i.test(profile.school)?'':profile.school,qs:[],savedId:''});
let exam=prepareBankDraft(get('draft',null)),answerTab=false,zoom=100,submitting=null,filter={g:0,u:0,t:-1,search:'',user:false,page:1,kind:'all'};
const sum=arr=>arr.reduce((a,b)=>a+b,0),total=()=>sum(exam.counts);
const titleOf=e=>e.title||'ĐỀ KIỂM TRA '+e.mins+' PHÚT';
const scopeOf=e=>e.sample?sampleScope(e):e.outline?'Theo đề cương · '+dcNumber(dcTarget(e.outline).actual)+'% · '+unitList(e.units):e.byUnit?'Giữa kỳ II · '+unitList(e.units):e.mid?(oldPaper(e)?'Giữa kỳ II · Mẫu cũ':'Giữa kỳ II'):e.units.length===topics[e.g].length?'Tổng hợp '+e.units.length+' Unit':e.units.length===1?'Unit '+e.units[0]+': '+topics[e.g][e.units[0]-1]:'Units '+e.units.join(', ');
const autoName=e=>e.sample?sampleAutoName(e):e.outline?'Giữa kỳ II – Tiếng Anh '+e.g+' · '+scopeOf(e)+' · Mã '+e.code:e.byUnit?'Giữa kỳ II – Tiếng Anh '+e.g+' · '+unitList(e.units)+' · Mã '+e.code:e.mid?'Giữa kỳ II – Tiếng Anh '+e.g+' – Mã '+e.code:'Tiếng Anh '+e.g+' · '+scopeOf(e)+' · '+e.mins+' phút';
const match=(q,t)=>q.g===exam.g&&exam.units.includes(q.u)&&q.t===t;
const source=t=>bank().filter(q=>match(q,t)&&(t!==2||sourceLink(q.source?.url)));
const capacity=()=>cats.map((_,t)=>new Set([...source(t),...exam.qs.filter(q=>match(q,t))].map(q=>q.id)).size);
const distribution=n=>{
 const caps=capacity(),weights=[.3,.35,.2,.15],vals=[0,0,0,0];
 if(n===10&&caps.every((m,t)=>m>=[3,4,2,1][t]))return [3,4,2,1];
 for(let i=0;i<Math.min(n,sum(caps),80);i++){
  let priority=weights.map((w,j)=>vals[j]>=caps[j]?-Infinity:w*n-vals[j]);
  vals[priority.indexOf(Math.max(...priority))]++;
 }
 return vals;
};
function variant(q,initial=false,pos=0){
 let result=clone(q);
 if(q.choices.length){
  if(initial){
   let offset=[1,2,0,3,2,0,1,3,0,2][pos%10],list=q.choices.slice(1);
   list.splice(offset,0,q.answer);result.choices=list;
  }else result.choices=rand(q.choices);
 }
 return result
}
function regenerate(mode='preserve'){
 let out=[];
 const initial=mode==='initial',uOrder=initial?exam.units:rand(exam.units);
 cats.forEach((cat,t)=>{
  const keep=mode==='preserve'?exam.qs.filter(q=>match(q,t)).slice(0,exam.counts[t]):[];
  let need=exam.counts[t]-keep.length;
  const available=source(t).filter(q=>!keep.some(k=>k.id===q.id));
  const units=[...uOrder.slice(out.length%uOrder.length),...uOrder.slice(0,out.length%uOrder.length)];
  const pools=units.map(u=>{const pool=available.filter(q=>q.u===u);return initial?pool:rand(pool)});
  let rounds=0;
  while(need>0&&pools.some(p=>p.length)){
   const p=pools[rounds++%pools.length];
   const amount=t===2?Math.min(need,4,p.length):Math.min(1,p.length);
   p.splice(0,amount).forEach(q=>{keep.push(variant(q,initial,out.length+keep.length));need--});
  }
  if(t===2)keep.sort((a,b)=>a.u-b.u||a.passage.localeCompare(b.passage));
  out.push(...keep);
 });
 exam.qs=out;syncCounts();
}
function syncCounts(){exam.counts=cats.map((_,t)=>exam.qs.filter(q=>q.t===t).length)}
if(!exam?.qs?.length){exam=defaultExam();regenerate('initial')}
function selectControl(id,array,current,iconName,label){
 return '<div class="withicon">'+(iconName?icon(iconName):'')+'<select id="'+id+'" aria-label="'+label+'">'+array.map(([v,name])=>'<option value="'+v+'" '+(v==current?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select></div>'
}
function badge(t){return '<span class="category t'+t+'">'+(t?icon(['','grammar','book','pen'][t]):'<i>Aa</i>')+cats[t]+'</span>'}
function fields(){
 const mins=[15,20,30,45,60,90,120],nums=[5,10,15,20,25,30,35,40,45,50,60,80],caps=capacity();
 if(!mins.includes(exam.mins))mins.push(exam.mins);
 if(!nums.includes(total()))nums.push(total());
 $('#fields').innerHTML=`
  <div class="field"><div class="label">Khối lớp</div>${gradePicker(exam.g,false)}</div>
  <div class="field"><div class="label">Phạm vi kiến thức</div>
   <button class="unit-btn" data-do="units" title="${esc(scopeOf(exam))}">${icon('book')}<span>${esc(scopeOf(exam))}</span>${icon('down')}</button>
  </div>
  <div class="split">
   <div><label class="label" for="minutes">Thời gian</label>${selectControl('minutes',[...mins.sort((a,b)=>a-b).map(n=>[n,n+' phút']),['other','Tùy chỉnh…']],exam.mins,'time','Thời gian')}</div>
   <div><label class="label" for="count">Số câu hỏi</label>${selectControl('count',[...nums.sort((a,b)=>a-b).map(n=>[n,n+' câu']),['other','Tùy chỉnh…']],total(),'list','Số câu hỏi')}</div>
  </div>
  <div class="field-head"><strong>Cấu trúc đề</strong><span class="pill">${total()} câu</span></div>
  <div class="distribution">${exam.counts.map((n,t)=>n?'<span class="t'+t+'" style="flex:'+n+'" title="'+cats[t]+': '+n+'"></span>':'').join('')}</div>
  ${exam.counts.map((n,t)=>`<div class="structure-row">${badge(t)}<div class="stepper"><button data-do="dec" data-v="${t}" aria-label="Giảm câu ${cats[t]}" ${!n||total()<=1?'disabled':''}>${icon('minus')}</button><output>${n}</output><button data-do="inc" data-v="${t}" aria-label="Tăng câu ${cats[t]}" title="${n>=caps[t]?'Chọn thêm Unit để có thêm câu':'Tăng số câu'}">${icon('plus')}</button></div></div>`).join('')}`
}
function sections(e){
 let last='',pos=0;
 return cats.map((c,t)=>{
  const qs=e.qs.filter(q=>q.t===t).map(q=>{
    const passage=q.passage&&last!==q.passage?q.passage:'';
    last=q.passage;return {q,n:++pos,passage};
  });
  return qs.length?{qs,t}:null;
 }).filter(Boolean).map(({qs,t},i)=>({title:rom[i]+'. '+en[t],t,qs,dir:directives[t]}));
}
function header(e,show=false){
 return `<div class="paperHead" data-do="headerEdit" role="button" tabindex="0" title="Sửa thông tin đề">
  ${e.school?'<div class="school">'+esc(e.school)+'</div>':''}
  <div class="examtitle">${show?'ĐÁP ÁN':esc(titleOf(e))}</div>
  <div class="subject">Môn: Tiếng Anh – Lớp ${e.g}</div>
  <div class="topic">${esc(scopeOf(e))}${e.title||show?' · '+e.mins+' phút':''}</div>
  <div class="code">Mã đề: <b>${esc(e.code)}</b></div>
  ${show?'':'<div class="student"><span>Họ và tên:</span><span>Lớp:</span></div>'}
  <span class="paper-edit">${icon('pen')}</span>
 </div>`;
}
const letter=q=>ABCD[q.choices.indexOf(q.answer)];
function paper(e,show=false,print=false){
 let html=header(e,show);
 for(const s of sections(e)){
  html+='<div class="part"><h3>'+s.title+'</h3><div class="instructions">'+(show?(s.t===3?'Đáp án gợi ý':''):s.dir)+'</div></div>';
  if(show&&s.t!==3)html+='<div class="anskey">'+s.qs.map(({q,n})=>'<div>'+n+'. <b>'+letter(q)+'</b></div>').join('')+'</div>';
  for(let {q,n,passage} of s.qs){
   if(!show&&passage)html+='<p class="passage">'+lines(passage)+'</p>'+creditHTML(q);
   const len=Math.max(0,...q.choices.map(a=>a.length));
   const cols=len>36?'one':len>14?'two':'';
   const text=show?(q.choices.length?letter(q)+'. '+esc(q.answer):lines(q.answer)):lines(q.q);
   html+=`<div class="question" data-do="edit" data-v="${n-1}" tabindex="0" role="button" title="Chỉnh sửa hoặc đổi câu hỏi"><b>Question ${n}.</b> ${text}<span class="paper-edit">${icon('pen')}</span>
   ${show?'':q.choices.length?'<div class="opts '+cols+'">'+q.choices.map((a,i)=>'<div><b>'+ABCD[i]+'.</b> '+esc(a)+'</div>').join('')+'</div>':'<div class="ansline"></div>'+(q.q.startsWith('Write two')?'<div class="ansline"></div>':'')}</div>`
  }
 }
 return html+'<div class="ending">— THE END —</div>'+(print||show?'':'<div class="addrow"><button data-do="addToExam">'+icon('plus')+'Thêm câu hỏi</button></div>')
}
function applyZoom(){
 $('#percent').textContent=zoom+'%';
 $('#paper').style.zoom=zoom/100;
 $('#paper').style.width='100%';
 $('#paper').style.minWidth=zoom>100?Math.max(300,$('#canvas').clientWidth-70)+'px':'';
 $('[data-do=smaller]').disabled=zoom<=60;$('[data-do=larger]').disabled=zoom>=160
}
function render(top=false){
 setupTemplate();if(isMid()&&!exam.sample)put('lastMidGrade',exam.g);else if(!isMid())put('draft'+exam.g,exam);put('lastMode',exam.sample?'sample':isMid()?'mid':'regular');put(midStorage(exam),exam);
 if(isMid())midFields();else fields();
 const showWork=exam.sample&&(sampleWorkOpen||!sampleValid(exam));
 if($('#workTabBtn'))$('#workTabBtn').hidden=!exam.sample;
 if($('#sampleWork'))$('#sampleWork').hidden=!showWork;
 $('#canvas').hidden=showWork;
 if(showWork){renderSampleWork();}
 else{
  $('#paper').innerHTML=(exam.sample&&!sampleValid(exam))||(exam.byUnit&&!exam.units.length)?'':isMid()?midPaper(exam,answerTab):paper(exam,answerTab);
  if(isMid()&&answerTab&&(!exam.sample||sampleValid(exam)))$('#paper').insertAdjacentHTML('afterbegin','<div class="key-note">Đáp án đúng được tô vàng.<button data-do="jump" data-v="7">'+(exam.sample?'Xem bảng đáp án':'Xem gợi ý chấm')+'</button></div>');
 }
 $('[data-do=exam]').setAttribute('aria-selected',String(!showWork&&!answerTab));
 $('[data-do=key]').setAttribute('aria-selected',String(!showWork&&answerTab));
 if($('#workTabBtn'))$('#workTabBtn').setAttribute('aria-selected',String(showWork));
 if(top){if(showWork&&$('#sampleWork'))$('#sampleWork').scrollTo(0,0);else $('#canvas').scrollTo(0,0)}
 if(!showWork)applyZoom();
}
function renderPaperOnly(){
 put(midStorage(exam),exam);
 const showWork=exam.sample&&(sampleWorkOpen||!sampleValid(exam));
 if(!showWork){
  $('#paper').innerHTML=(exam.sample&&!sampleValid(exam))||(exam.byUnit&&!exam.units.length)?'':isMid()?midPaper(exam,answerTab):paper(exam,answerTab);
  if(isMid()&&answerTab&&(!exam.sample||sampleValid(exam)))$('#paper').insertAdjacentHTML('afterbegin','<div class="key-note">Đáp án đúng được tô vàng.<button data-do="jump" data-v="7">'+(exam.sample?'Xem bảng đáp án':'Xem gợi ý chấm')+'</button></div>');
  applyZoom();
 }
 const isDoc=!!exam.sample?.docMode;
 $('#builder h1').textContent=exam.sample?(isDoc?'Văn bản hành chính · A4':(exam.subject?'Văn phòng A4 · '+exam.subject:'Văn phòng A4 · Đa môn')):isMid()?'Tiếng Anh '+exam.g+' · Giữa kỳ II':'Tiếng Anh '+exam.g+' · Đề tùy chỉnh';
 const badgeEl=$('#docBadge');
 if(badgeEl){
  const empty=exam.sample?!sampleValid(exam):exam.byUnit&&!exam.units.length;
  badgeEl.hidden=empty||(!isDoc&&!exam.qs?.length);
  if(!badgeEl.hidden)badgeEl.textContent=isDoc?('Văn bản A4 · '+exam.blocks.length+' mục'):((exam.sample&&exam.subject?exam.subject+' · ':'')+exam.qs.length+' câu · '+exam.mins+' phút · Mã '+exam.code);
 }
}
function updateProfile(){
 let full=profile.name.trim().split(/\s+/);$('#initials').textContent=profile.name?(full.length>1?full.at(-2)[0]+full.at(-1)[0]:full[0].slice(0,2)).toUpperCase():'VP'
}
function modal(title,body,submit,callback,extra='',wide=false){
 const d=$('#modal');$('#form').innerHTML='<div class="modal-header"><h2>'+esc(title)+'</h2><button type="button" class="ico" aria-label="Đóng" data-do="close">'+icon('close')+'</button></div><div class="modal-body">'+body+'<p role="alert" id="error"></p></div><div class="form-actions">'+extra+'<span style="flex:1"></span><button type="button" class="btn" data-do="close">'+(submit?'Hủy':'Đóng')+'</button>'+(submit?'<button type="submit" class="btn primary">'+esc(submit)+'</button>':'')+'</div>';
 d.className=wide?'wide':'';submitting=callback;
 if(!d.open)d.showModal();$('#form .modal-body').scrollTop=0;
}
function input(label,name,val='',opts='',long=false){
 return '<label>'+esc(label)+(long?'<textarea class="control" name="'+name+'" '+opts+'>'+esc(val)+'</textarea>':'<input class="control" name="'+name+'" value="'+esc(val)+'" '+opts+'>')+'</label>'
}
$('#form').onsubmit=event=>{
 event.preventDefault();const fn=submitting;
 const data=new FormData(event.target),result=fn?fn(Object.fromEntries(data),data):null;
 if(typeof result==='string'&&result){$('#error').textContent=result;$('#error').scrollIntoView({block:'nearest'});return}
 if(result!==false&&fn===submitting)$('#modal').close();
};
$('#modal').addEventListener('click',ev=>{if(ev.target===$('#modal'))$('#modal').close()});
function confirmAction(title,detail,submit,fn){modal(title,'<p>'+esc(detail)+'</p>',submit,fn)}
function scopePicker(grade=exam.g,chosen=exam.units,required=0,part=-1){
 const options=topics[grade].map((s,i)=>'<label><input type="checkbox" name="unit" value="'+(i+1)+'" '+(chosen.includes(i+1)?'checked':'')+'> Unit '+(i+1)+': '+esc(s)+'</label>').join('');
 modal('Phạm vi kiến thức','<p class="muted">Tiếng Anh '+grade+' · Global Success'+(required?' · Cần đủ '+required+' câu'+(part>=0?' '+cats[part]:''):'')+'</p><div class="chiprow">'+['Tất cả','Unit 1 – '+topics[grade].length/2,'Unit '+(1+topics[grade].length/2)+' – '+topics[grade].length,'Bỏ chọn',...(grade<10?['Giữa kỳ II · Unit 7 – 9']:[])].map((s,i)=>'<button type="button" data-do="range" data-v="'+i+'">'+s+'</button>').join('')+'</div><div class="checks">'+options+'</div><p class="muted" id="summary"></p>','Áp dụng',(_,data)=>{
   const us=data.getAll('unit').map(Number);
   if(!us.length)return 'Hãy chọn ít nhất một Unit.';
   const pool=bank().filter(q=>q.g===grade&&us.includes(q.u)&&(part<0||q.t===part));
   if(pool.length<required)return 'Phạm vi này chỉ có '+pool.length+' câu phù hợp. Hãy chọn thêm Unit.';
   const different=exam.units.join(',')!==us.join(',');
   exam.g=grade;exam.units=us;
   let cap=capacity(),old=total();
   if(part>=0)exam.counts[part]=required;
   const target=part<0&&required?required:total();
   if(part<0&&required||exam.counts.some((n,t)=>n>cap[t]))exam.counts=distribution(target);
   const edited=exam.qs.filter(q=>q.edited&&us.includes(q.u));
   if(different)exam.qs=edited;
   regenerate();answerTab=false;render(true);
   if(total()<old)notify('Đã điều chỉnh về '+total()+' câu theo số câu có sẵn.');
 });
 updateSummary();
}
function updateSummary(){
 const us=$$('input[name=unit]:checked').map(el=>+el.value);
 $('#summary').textContent='Đã chọn '+us.length+' Unit · '+bank().filter(q=>q.g===exam.g&&us.includes(q.u)).length+' câu có sẵn'
}
function changeTotal(n){
 if(n>sum(capacity())){fields();scopePicker(exam.g,exam.units,n);return}
 exam.counts=distribution(n);regenerate();render()
}
document.addEventListener('change',ev=>{
 let el=ev.target;
 if(el.name==='unit')updateSummary();
 if(el.id==='count'||el.id==='minutes'){
 const time=el.id==='minutes',apply=n=>{if(time){exam.mins=n;render()}else changeTotal(n)};
 if(el.value==='other'){
   fields();modal(time?'Thời gian làm bài':'Số câu hỏi',input(time?'Số phút (1–240)':'Tổng số câu (1–80)','n',time?exam.mins:total(),'type="number" min="1" max="'+(time?240:80)+'" required autofocus'),'Áp dụng',v=>apply(+v.n))
 }else apply(+el.value);
 }
});
function changeGrade(g){
 if(g===exam.g)return;
 if(!midGrades.includes(g))return;
 if((g<10)!==(exam.g<10)){
  exam.units=[g<10?7:4];exam.school=defaultExam(g).school;
 }
 exam.g=g;exam.qs=[];exam.units=exam.units.filter(u=>u<=topics[g].length);
 exam.savedId='';exam.name='';exam.code=defaultExam(g).code;
 const len=Math.ceil(total()/(g<10?15:20));
 for(let n=1;exam.units.length<len&&n<=topics[g].length;n++)if(!exam.units.includes(n))exam.units.push(n);
 exam.units.sort((a,b)=>a-b);
 if(exam.counts.some((n,t)=>n>capacity()[t]))exam.counts=distribution(total());
 regenerate('new');answerTab=false;render(true)
}
function generate(){
 exam.code=String((parseInt(exam.code,10)||100)%999+1).padStart(3,'0');exam.savedId='';exam.name='';
 regenerate('new');answerTab=false;render(true);
 if(innerWidth<920)$('#preview').scrollIntoView({behavior:'smooth',block:'start'});
 notify('Đã tạo đề mới · Mã đề '+exam.code)
}
function showSave(){
 modal('Lưu vào kho đề thi',input('Tên đề thi','name',exam.name||autoName(exam),'required maxlength="180" autofocus')+'<p class="muted">Đề và đáp án được lưu trên trình duyệt của thiết bị này.</p>',exam.savedId?'Cập nhật':'Lưu đề',v=>{
  if(!v.name.trim())return 'Nhập tên đề thi.';
  const item=clone({...exam,name:v.name.trim(),savedId:exam.savedId||uid(),updated:Date.now()});
  if(!put('saved',[item,...saved.filter(e=>e.savedId!==item.savedId)]))return 'Không thể lưu. Hãy tải đề về máy.';
  saved=get('saved',[]);exam=item;render();notify('Đã lưu vào Kho đề thi.');
 },exam.savedId?'<button class="subtle" type="button" data-do="duplicate">Lưu bản sao</button>':'')
}
function editHeader(){
 modal('Thông tin đề thi',input('Tên trường','school',exam.school,'maxlength="100" placeholder="Nhập tên trường (không bắt buộc)"')+input('Tiêu đề','title',exam.title,'maxlength="120" placeholder="'+esc(titleOf({...exam,title:''}))+'"')+'<div class="split">'+input('Mã đề','code',exam.code,'maxlength="6" pattern="[a-zA-Z0-9-]+" required')+input('Thời gian (phút)','mins',exam.mins,'type="number" min="1" max="240" required')+'</div>','Áp dụng',v=>{
  Object.assign(exam,{school:v.school.trim(),title:v.title.trim(),code:v.code,mins:+v.mins});render()
 })
}
function profileDialog(){
 modal('Thông tin đơn vị & Người soạn',input('Họ và tên','name',profile.name,'maxlength="60" placeholder="Nhập họ và tên"') + input('Tên cơ quan / Trường học','school',profile.school,'maxlength="100" placeholder="Nhập tên cơ quan hoặc trường học"') + '<p class="muted">Tên đơn vị được in tự động ở đầu trang A4. Dữ liệu chỉ lưu cục bộ trên trình duyệt này.</p>','Lưu thông tin',v=>{profile={name:v.name.trim(),school:v.school.trim()};put('profile',profile);if(!isMid()||profile.school)exam.school=profile.school;updateProfile();render();notify('Đã lưu thông tin đơn vị.')},'<button type="button" class="subtle" data-do="openBackup">'+icon('save')+'Sao lưu / Khôi phục (.json)</button>')
}
function editor(q,where,index=-1){
 const inBank=where==='bank',fresh=index===-1,writing=q.t===3;
 let body='<div class="row-main">'+badge(q.t)+'<span class="muted">Lớp '+q.g+' · Unit '+q.u+'</span></div>';
 if(q.t===2)body+=input('Đoạn văn','passage',q.passage,'required rows="4" maxlength="6000"',true)+creditFields(q,fresh);
 body+=input('Câu hỏi','q',q.q,'required rows="3" maxlength="2000"',true);
 if(writing)body+=input('Đáp án gợi ý','answer',q.answer,'required rows="3" maxlength="3000"',true);
 else body+='<div class="label">Các lựa chọn · Chọn đáp án đúng</div><div class="option-grid">'+q.choices.map((c,k)=>'<div class="opt-edit"><label><input type="radio" value="'+k+'" name="answer" required '+(q.answer===c&&c?'checked':'')+'> '+ABCD[k]+'</label><input class="control" aria-label="Phương án '+ABCD[k]+'" name="opt'+k+'" value="'+esc(c)+'" maxlength="500" required></div>').join('')+'</div>';
 if(!inBank)body+='<label class="checkline"><input type="checkbox" name="addBank" '+(fresh?'checked':'')+'> Lưu thêm vào ngân hàng câu hỏi</label>';
 let extra=!inBank&&!fresh?'<button type="button" class="ico danger" aria-label="Xóa câu hỏi" data-do="remove" data-v="'+index+'" title="Xóa câu hỏi" '+(total()===1?'disabled':'')+'>'+icon('trash')+'</button><button type="button" class="subtle" data-do="replace" data-v="'+index+'">'+icon('swap')+'Đổi câu</button>':'';
 modal(fresh?'Thêm câu hỏi':inBank?'Chỉnh sửa câu hỏi':'Chỉnh sửa câu '+(index+1),body,fresh?'Thêm câu':'Lưu thay đổi',v=>{
  const choices=q.choices.map((c,k)=>v['opt'+k].trim()),answer=writing?v.answer.trim():choices[+v.answer];
  if(!inBank&&exam.qs.some((item,j)=>j!==index&&item.q===v.q.trim()&&item.passage===(v.passage||'').trim()))return 'Câu hỏi này đã có trong đề.';
  if(!v.q.trim()||!answer||choices.some(a=>!a)||q.t===2&&!v.passage.trim())return 'Vui lòng điền đầy đủ nội dung.';
  if(new Set(choices.map(s=>s.toLowerCase())).size!==choices.length)return 'Các phương án phải khác nhau.';
  const result={...q,choices,answer,q:v.q.trim(),passage:(v.passage||'').trim(),edited:true};
  if(q.t===2){const credit=editCredit(v);if(typeof credit==='string')return credit;result.source=credit}
  if(inBank||v.addBank){
   const item={...result,id:inBank&&!fresh?result.id:uid(),user:true};
   if(bank().some(x=>x.id!==item.id&&x.g===item.g&&x.u===item.u&&x.q===item.q&&x.passage===item.passage&&x.answer===item.answer))return 'Câu này đã có trong ngân hàng. Hãy thay đổi nội dung hoặc bỏ chọn lưu thêm.';
   if(!put('custom',[item,...custom.filter(x=>x.id!==item.id)]))return 'Không lưu được câu hỏi.';
   custom=get('custom',[]);result.id=item.id
  }
  if(inBank){filter={g:q.g,u:q.u,t:q.t,user:true,page:1,search:''};library();notify('Đã lưu vào ngân hàng câu hỏi.')}
  else if(fresh){insertQuestion(result)}
  else{
   if(q.t===2)exam.qs.forEach(k=>{if(k.t===2&&k.passage===q.passage){k.passage=result.passage;k.source=clone(result.source)}});
   exam.qs[index]=result;render();notify('Đã cập nhật câu '+(index+1)+'.')
  }
 },extra,true);
}
function addQuestion(inBank){
 if(!inBank&&total()>=80)return notify('Mỗi đề tối đa 80 câu.');
 let g=inBank?(filter.g||exam.g):exam.g,us=inBank?topics[g].map((s,i)=>i+1):exam.units;
 modal('Thêm câu hỏi','<div class="label">Khối lớp</div>'+selectControl('newGrade',(inBank?midGrades:[g]).map(n=>[n,'Lớp '+n]),g,'','Khối lớp')+'<div class="label">Unit</div><div id="newUnits">'+selectControl('newUnit',us.map(n=>[n,'Unit '+n+': '+topics[g][n-1]]),inBank?filter.u||1:exam.units[0],'','Unit')+'</div><div class="label">Dạng câu hỏi</div>'+selectControl('newCat',cats.map((c,i)=>[i,c]),inBank&&filter.t>=0?filter.t:0,'','Dạng câu hỏi'),'Tiếp tục',()=>{
   let t=+$('#newCat').value,u=+$('#newUnit').value;
   editor({id:uid(),t,g,u,q:'',passage:'',answer:'',choices:t===3?[]:['','','','']},inBank?'bank':'exam')
 });
 $('#newGrade').onchange=ev=>{g=+ev.target.value;$('#newUnits').innerHTML=selectControl('newUnit',topics[g].map((s,i)=>[i+1,'Unit '+(i+1)+': '+s]),1,'','Unit')}
}
function insertQuestion(q){
 if(total()>=80)return notify('Mỗi đề tối đa 80 câu.');
 if(!exam.units.includes(q.u))exam.units.push(q.u);exam.units.sort((a,b)=>a-b);
 exam.qs.push(clone(q));exam.qs.sort((a,b)=>a.t-b.t||(a.t===2?a.passage.localeCompare(b.passage):0));
 syncCounts();answerTab=false;render();notify('Đã thêm vào đề đang soạn · '+total()+' câu.')
}
function replacePicker(i){
 const q=exam.qs[i],pool=source(q.t).filter(item=>!exam.qs.some(k=>k.id===item.id||k.q===item.q&&k.passage===item.passage));
 if(!pool.length){modal('Đổi câu hỏi','<p>Đã dùng hết câu '+cats[q.t]+' trong các Unit đã chọn. Hãy chọn thêm Unit hoặc chỉnh sửa trực tiếp.</p>');return}
 modal('Chọn câu thay thế','<p class="muted">'+cats[q.t]+' · '+pool.length+' câu có sẵn</p><div class="replacement">'+pool.map((item,j)=>'<button type="button" data-choice="'+j+'"><span class="pill">Unit '+item.u+'</span><span>'+lines(item.q)+(item.passage?'<br><small>'+esc(item.passage.slice(0,90))+'…</small>':'')+'</span></button>').join('')+'</div>',null,null,'',true);
 $$('[data-choice]').forEach(b=>b.onclick=()=>{exam.qs[i]=variant(pool[+b.dataset.choice]);if(q.t===2)exam.qs.sort((a,b)=>a.t-b.t||(a.t===2?a.passage.localeCompare(b.passage):0));$('#modal').close();render();notify('Đã thay câu hỏi.')})
}
const isOfficeHash=()=>location.hash==='#van-phong'||location.hash==='#de-mau';
const route=()=>location.hash==='#mon-hoc'?'subjects':location.hash==='#kho-de'?'saved':location.hash==='#cau-hoi'?'bank':'builder';
function renderSubjectsPage(){
 const upcoming=[
  {name:'Toán học',sub:'TOÁN HỌC',desc:'Đại số, Giải tích, Hình học · Trắc nghiệm 4 phương án, Đúng/Sai & Tự luận.'},
  {name:'Vật lý',sub:'VẬT LÝ',desc:'Cơ học, Điện học, Quang học, Hạt nhân · Hỗ trợ đơn vị đo và công thức.'},
  {name:'Hóa học',sub:'HÓA HỌC',desc:'Hóa vô cơ, hữu cơ, phương trình phản ứng và bài tập trắc nghiệm.'},
  {name:'Ngữ văn',sub:'NGỮ VĂN',desc:'Đọc hiểu ngữ liệu, Nghị luận xã hội, Nghị luận văn học & trình bày văn bản A4.'},
  {name:'Lịch sử & Địa lý',sub:'LỊCH SỬ',desc:'Tư liệu lịch sử, địa lý tự nhiên – kinh tế xã hội & kiểm tra định kỳ.'},
  {name:'KHTN · Sinh · Tin học',sub:'KHOA HỌC TỰ NHIÊN',desc:'Khoa học tự nhiên THCS, Sinh học, Tin học và Công nghệ THPT.'}
 ];
 $('#subjectsPage').innerHTML=`
  <div class="subhub-head">
   <div>
    <span class="subhub-eyebrow">${icon('book')}HỆ SINH THÁI MÔN HỌC MỞ RỘNG</span>
    <h1>Kho môn học &amp; Ngân hàng chuyên biệt</h1>
    <p class="muted">Nền tảng chính <b>Văn phòng A4</b> dùng chung cho mọi cơ quan và mọi môn học. Bên dưới là các học phần ngân hàng câu hỏi chuyên sâu theo từng môn — <b>Tiếng Anh 6–12</b> đã sẵn sàng, các môn còn lại sẽ được bổ sung theo từng phiên bản.</p>
   </div>
   <button class="btn primary" data-do="sample">${icon('file')}Về Văn phòng A4</button>
  </div>

  <div class="subhub-ready card">
   <div class="subhub-ready-top">
    <div>
     <span class="subhub-badge ready">${icon('check')}Đã sẵn sàng · 7 khối lớp (6–12)</span>
     <h2>Tiếng Anh 6–12 · Global Success</h2>
     <p class="muted">Đầy đủ bộ đề soạn sẵn, tạo đề tự động theo Unit, bám sát đề cương ôn tập và ngân hàng câu hỏi kèm đọc hiểu có trích nguồn.</p>
    </div>
   </div>
   <div class="subhub-actions">
    <button class="btn primary" data-do="openEngMode" data-v="scoped">${icon('book')}Soạn theo Unit</button>
    <button class="btn" data-do="openEngMode" data-v="outline">${icon('file')}Tạo theo đề cương</button>
    <button class="btn" data-do="openEngMode" data-v="mid">${icon('list')}Đề giữa kỳ soạn sẵn</button>
    <a class="btn" href="#cau-hoi">${icon('library')}Ngân hàng câu Tiếng Anh</a>
   </div>
  </div>

  <div class="subhub-section-title">
   <h3>Các môn học sẽ bổ sung ngân hàng câu hỏi sau</h3>
   <span class="muted">Hiện tại vẫn có thể trộn đề &amp; trình bày A4 ngay bằng file tải lên</span>
  </div>
  <div class="subhub-grid">
   ${upcoming.map(m=>`
    <article class="card subhub-card">
     <div class="subhub-card-top">
      <h4>${esc(m.name)}</h4>
      <span class="subhub-badge soon">Sắp bổ sung</span>
     </div>
     <p class="muted">${esc(m.desc)}</p>
     <button class="btn sm" data-do="openSubjectOffice" data-v="${esc(m.sub)}">${icon('swap')}Dùng ngay với Văn phòng A4</button>
    </article>`).join('')}
  </div>`;
}
function navigate(){
 if(showOriginalSource())return;
 const page=route();
 $('#builder').hidden=page!=='builder';
 $('#library').hidden=page!=='saved'&&page!=='bank';
 if($('#subjectsPage'))$('#subjectsPage').hidden=page!=='subjects';
 if($('#builderActions'))$('#builderActions').hidden=page!=='builder';
 document.body.classList.remove('expanded');$('#fullbtn').innerHTML=icon('expand');$('#fullbtn').title='Toàn màn hình';$('#fullbtn').setAttribute('aria-label','Toàn màn hình');$('#modal').close();closeExport();
 if(page==='builder'){
  const grade=linkedGrade();
  if(isOfficeHash()&&!exam.sample){exam=readSampleDraft();answerTab=false;zoom=100}
  else if(location.hash==='#tao-de'&&exam.sample){templateMode(true,lastMidGrade(),false,true)}
  else if(grade&&(!isMid()||exam.sample||exam.g!==grade))templateMode(true,grade);
  render();
 }else if(page==='subjects'){renderSubjectsPage()}
 else if(page==='bank'){bankMode(isMid()||pendingPart!==null)}
 else{filter={g:0,u:0,t:-1,search:'',user:false,page:1,kind:'all'};library()}
 const activeTab=page==='saved'?'kho-de':(page==='subjects'||page==='bank'||!exam.sample)?'mon-hoc':'van-phong';
 $$('nav a').forEach(a=>{const active=a.dataset.page===activeTab;a.classList.toggle('current',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 window.scrollTo(0,0);
 if(location.hash==='#de-cuong')openOutline();
}
function library(){
 const isBank=route()==='bank';let g=filter.g;if(isBank&&filter.mid)return midLibrary();
 if(!isBank){
  $('#library').innerHTML='<div class="titlebar"><h1>Kho tài liệu &amp; Đề đã lưu</h1><button class="btn primary" data-do="sample">'+icon('file')+'Mở Văn phòng A4</button></div><div class="card libcard"><div class="filters"><div class="withicon">'+icon('search')+'<input class="control" id="search" placeholder="Tìm văn bản, môn học, mã đề…" aria-label="Tìm kiếm" value="'+esc(filter.search)+'"></div>'+selectControl('filterKind',[['all','Tất cả tài liệu'],['office','Văn phòng A4 & Đa môn'],['english','Môn Tiếng Anh 6–12']],filter.kind||'all','','Loại tài liệu')+'</div><div id="results"></div></div>';
  $('#search').oninput=ev=>{filter.search=ev.target.value;filter.page=1;rowsView()};
  $('#filterKind').onchange=ev=>{filter.kind=ev.target.value;filter.page=1;rowsView()};
  rowsView();
  return;
 }
 $('#library').innerHTML='<div class="titlebar"><h1>Ngân hàng câu hỏi · Tiếng Anh 6–12</h1><div class="flex" style="gap:8px"><a class="btn" href="#mon-hoc">'+icon('book')+'Kho môn học</a><button class="btn primary" data-do="addBank">'+icon('plus')+'Thêm câu hỏi</button></div></div><div class="card libcard">'+bankTabs(false)+'<div class="filters"><div class="withicon">'+icon('search')+'<input class="control" id="search" placeholder="Tìm câu hỏi…" aria-label="Tìm kiếm" value="'+esc(filter.search)+'"></div>'+selectControl('filterGrade',[[0,'Tất cả lớp'],...midGrades.map(n=>[n,'Lớp '+n])],g,'','Khối lớp')+selectControl('filterUnit',[[0,'Tất cả Unit'],...topics[g||6].map((_,i)=>[i+1,'Unit '+(i+1)+(g?': '+topics[g][i]:'')])],filter.u,'','Unit')+selectControl('filterType',[[-1,'Tất cả dạng'],...cats.map((c,i)=>[i,c])],filter.t,'','Loại')+'<label class="checkline"><input id="filterMine" type="checkbox" '+(filter.user?'checked':'')+'> Câu của tôi</label></div><div id="results"></div></div>';
 $('#search').oninput=ev=>{filter.search=ev.target.value;filter.page=1;rowsView()};
 $('#filterGrade').onchange=ev=>{filter.g=+ev.target.value;filter.u=0;filter.page=1;library()};
 $('#filterUnit').onchange=ev=>{filter.u=+ev.target.value;filter.page=1;rowsView()};
 $('#filterType').onchange=ev=>{filter.t=+ev.target.value;filter.page=1;rowsView()};$('#filterMine').onchange=ev=>{filter.user=ev.target.checked;filter.page=1;rowsView()};
 rowsView()
}
function rowsView(){
 if(filter.mid&&route()==='bank')return midRows();
 const isBank=route()==='bank',query=filter.search.trim().toLowerCase();
 const arr=(isBank?bank():saved).filter(s=>{
  if(isBank)return (!filter.g||s.g===filter.g)&&(!filter.u||filter.u===s.u)&&(!filter.user||s.user)&&(filter.t<0||s.t===filter.t)&&[s.q,s.passage,s.source?.name,topics[s.g][s.u-1],...s.choices].join(' ').toLowerCase().includes(query);
  const kindOk=filter.kind==='all'||(filter.kind==='office'?!!s.sample:!s.sample);
  return kindOk&&(s.name+' '+s.code+' '+(s.subject||'')+' '+scopeOf(s)).toLowerCase().includes(query);
 });
 const pages=Math.ceil(arr.length/12);filter.page=Math.max(1,Math.min(filter.page,pages));
 let html='<div class="meta">'+arr.length+(isBank?' câu hỏi · Tiếng Anh Global Success':' tài liệu đã lưu trên trình duyệt này')+'</div>';
 if(isBank&&isMid())html+='<div class="bank-mode">Đang dùng mẫu giữa kỳ II. Để thêm câu lẻ, hãy chọn <button data-do="freeMode">Tùy chỉnh theo Unit</button>.</div>';
 if(!arr.length)html+='<div class="empty">'+icon(isBank?'library':'folder')+'<h2>'+(isBank||saved.length?'Không tìm thấy kết quả':'Chưa có tài liệu đã lưu')+'</h2><p>'+(isBank||saved.length?'Thử thay đổi bộ lọc hoặc từ khóa.':'Khi soạn văn bản hoặc trộn đề, bấm “Lưu” để xem lại nhanh tại đây.')+'</p></div>';
 for(const item of arr.slice(12*(filter.page-1),12*filter.page)){
  const k=item.id||item.savedId;
  const act=(id,n,label,cls='')=>'<button data-do="'+id+'" data-v="'+k+'" class="'+(label?'btn sm':'ico')+' '+cls+'" title="'+(label||'Xóa')+'" aria-label="'+(label||'Xóa')+'">'+icon(n)+label+'</button>';
  if(isBank){
    const exists=!isMid()&&exam.qs.some(q=>q.id===k||q.q===item.q&&q.passage===item.passage&&q.answer===item.answer);
    html+='<div class="result"><div class="row-main"><div class="flex">'+badge(item.t)+'<span class="muted">Lớp '+item.g+' · Unit '+item.u+'</span></div><div class="flex">'+(item.user?act('deleteBank','trash','','danger')+act('editBank','pen','Sửa'):'')+(exists?'<span class="pill">Đã có trong đề</span>':(isMid()?'':act('use','plus','Thêm vào đề')))+'</div></div><p>'+lines(item.q)+'</p><details><summary>Xem chi tiết và đáp án</summary>'+(item.passage?'<p>'+lines(item.passage)+'</p>'+creditHTML(item):'')+(item.choices.length?'<div class="answers">'+item.choices.map((c,j)=>'<span class="'+(c===item.answer?'correct':'')+'">'+ABCD[j]+'. '+esc(c)+'</span>').join('')+'</div>':'<p class="correct">'+lines(item.answer)+'</p>')+'</details></div>'
  }else{
   const metaLine=item.sample?.docMode
    ? 'Văn bản A4 · '+item.blocks.length+' mục · '+new Date(item.updated).toLocaleDateString('vi-VN')
    : (item.sample?esc(item.subject||'Đa môn'):'Tiếng Anh '+item.g)+' · '+esc(scopeOf(item))+' · '+item.qs.length+(item.mid&&!item.sample&&(!item.outline||dcMixed(item))?' câu + đoạn văn · ':' câu · ')+item.mins+' phút · Mã '+esc(item.code)+' · '+new Date(item.updated).toLocaleDateString('vi-VN');
   html+='<div class="result row-main"><div><h3>'+esc(item.name)+'</h3><p class="muted">'+metaLine+'</p></div><div class="flex">'+act('open','folder','Mở lại')+act('deleteSaved','trash','','danger')+'</div></div>'
  }
 }
 if(pages>1)html+='<div class="pages"><button class="btn sm" data-do="prev" '+(filter.page===1?'disabled':'')+'>Trước</button> Trang '+filter.page+' / '+pages+' <button class="btn sm" data-do="next" '+(filter.page===pages?'disabled':'')+'>Sau</button></div>';
 $('#results').innerHTML=html;
}
function closeExport(){$('#exportList').hidden=true;$('[data-do=export]').setAttribute('aria-expanded','false')}
function printExam(quick){
 const show=quick&&answerTab;
 $('#printout').innerHTML=paper(exam,show,true)+(!quick&&$('#withKey').checked?'<div class="breakpage">'+paper(exam,true,true)+'</div>':'');
 const old=document.title;document.title='De-tieng-Anh-'+exam.g+'-'+exam.code+(show?'-dap-an':'');window.print();document.title=old;
}
function help(){
 modal('Hướng dẫn tạo đề','<ol class="guide"><li>Chọn lớp, một hoặc nhiều Unit của Global Success, thời gian và số câu. Đề cập nhật ngay sau khi chọn.</li><li>Dùng nút cộng, trừ để đổi số câu từng phần. <b>Tạo đề mới</b> sẽ thay bộ câu hỏi, đảo phương án và tăng mã đề. Hãy lưu các câu đã chỉnh trước khi tạo đề khác.</li><li>Bấm vào tiêu đề để sửa thông tin đề. Bấm vào một câu để sửa, đổi hoặc xóa. Có thể thêm câu từ Ngân hàng câu hỏi.</li><li>Chọn <b>Đáp án</b> để kiểm tra. Phần viết có đáp án gợi ý. Nên rà soát đề trước khi sử dụng.</li><li>Chọn <b>Xuất đề</b> để tải Word hoặc in trên giấy A4. Chọn “Lưu dưới dạng PDF” trong hộp thoại in nếu muốn lưu PDF. Có thể kèm trang đáp án riêng.</li><li>Đề và câu tự soạn được lưu trong trình duyệt hiện tại. Tải Word để có bản sao dùng trên máy khác.</li></ol>',null,null,'',true)
}
function guardDraft(fn){
 if(isMid()?exam.edited&&!saved.some(item=>item.mid&&JSON.stringify(item.blocks)===JSON.stringify(exam.blocks)):exam.qs.some(q=>q.edited)&&!saved.some(item=>JSON.stringify(item.qs)===JSON.stringify(exam.qs)))confirmAction('Thay nội dung đề?','Đề có câu bạn đã chỉnh và chưa lưu vào kho. Tiếp tục sẽ thay nội dung đang soạn.','Tiếp tục',fn);
 else fn()
}
function handle(action,v,b){
 if(action==='outline'){openOutline();return}
 if(action==='openBackup'){$('#modal').close();sampleToolsDialog(3);return}
 if(action==='sample'){exam=readSampleDraft();answerTab=false;sampleWorkOpen=!sampleValid(exam);zoom=100;history.replaceState(null,'','#van-phong');navigate();return}
 if(action==='openEngMode'){
  if(v==='outline'){templateMode(true,lastMidGrade(),false,true);history.replaceState(null,'','#tao-de');navigate();openOutline();return}
  templateMode(true,lastMidGrade(),false,v==='scoped');
  history.replaceState(null,'',midHash(exam.g));navigate();return;
 }
 if(action==='openSubjectOffice'){
  exam=readSampleDraft();
  const sub=String(v||'TOÁN HỌC').trim();
  exam.subject=sub;
  if(exam.sample){
   exam.sample.docMode=false;
   const L=sampleLayout(exam),isEn=isEnglishSubject(sub);
   L.qPrefix=isEn?'Question':'Câu';L.endMark=isEn?'— THE END —':'— HẾT —';
   exam.sample.layout=L;
  }
  sampleOfficeMode='mix';sampleInspTab=0;sampleWorkOpen=!sampleValid(exam);answerTab=false;zoom=100;
  history.replaceState(null,'','#van-phong');navigate();
  notify('Đã mở Văn phòng A4 cho môn '+sub+'.');
  return;
 }
 let i=Number(v);
 if(isMid()&&midHandle(action,i,v))return;
 switch(action){
 case 'bankMid':bankMode(true);break;
 case 'bankUnit':bankMode(false);break;
 case 'usePart':usePart(v);break;
 case 'grade':if(i!==exam.g)guardDraft(()=>changeGrade(i));break;
 case 'units':scopePicker();break;
 case 'range':$$('[name=unit]').forEach(el=>el.checked=i===0||i===1&&+el.value<=topics[exam.g].length/2||i===2&&+el.value>topics[exam.g].length/2||i===4&&+el.value>=7&&+el.value<=9);updateSummary();break;
 case 'inc':case 'dec':{
   if(action==='inc'&&total()>=80)return notify('Mỗi đề tối đa 80 câu.');
   if(action==='inc'&&exam.counts[i]>=capacity()[i])return scopePicker(exam.g,exam.units,exam.counts[i]+1,i);
   if(action==='dec'&&(!exam.counts[i]||total()===1))return;
   exam.counts[i]+=action==='inc'?1:-1;regenerate();render();break;
 }
 case 'reset':confirmAction('Đặt lại cấu hình?','Đề đang soạn sẽ trở về mẫu ban đầu. Các đề đã lưu trong kho vẫn được giữ.','Đặt lại',()=>{exam=defaultExam(exam.g);regenerate('initial');answerTab=false;zoom=100;render(true)});break;
 case 'generate':guardDraft(generate);break;
 case 'exam':case 'key':if(exam.sample){if(!sampleValid(exam))return notify('Hãy nhập đề hoặc bấm “Thử đề Đa môn” ở bên dưới trước.');sampleWorkOpen=false;}answerTab=action==='key';render(true);break;
 case 'smaller':case 'larger':case 'normal':zoom=action==='normal'?100:Math.min(160,Math.max(60,zoom+(action==='larger'?10:-10)));applyZoom();break;
 case 'full':{let full=document.body.classList.toggle('expanded');b.innerHTML=icon(full?'collapse':'expand');b.title=full?'Thoát toàn màn hình':'Toàn màn hình';b.setAttribute('aria-label',b.title);applyZoom();break}
 case 'headerEdit':editHeader();break;
 case 'edit':editor(exam.qs[i],'exam',i);break;
 case 'replace':replacePicker(i);break;
 case 'remove':confirmAction('Xóa câu '+(i+1)+'?','Câu này sẽ được gỡ khỏi đề đang soạn.','Xóa câu',()=>{exam.qs.splice(i,1);syncCounts();render()});break;
 case 'addToExam':addQuestion(false);break;
 case 'save':
  if(exam.sample){
   const item=clone({...exam,name:exam.name||autoName(exam),savedId:exam.savedId||uid(),updated:Date.now()});
   if(!put('saved',[item,...saved.filter(e=>e.savedId!==item.savedId)]))return notify('Không thể lưu. Hãy tải đề về máy.');
   saved=get('saved',[]);exam=item;renderPaperOnly();notify('Đã lưu “'+item.name+'” vào Kho đề thi.');
   break;
  }
  showSave();break;
 case 'duplicate':{let n=$('[name=name]').value.trim();if(!n){$('#error').textContent='Nhập tên đề thi.';break}const prev=exam.savedId;exam.savedId='';$('#form').requestSubmit();if($('#modal').open)exam.savedId=prev;break}
 case 'export':{let el=$('#exportList');el.hidden=!el.hidden;b.setAttribute('aria-expanded',String(!el.hidden));break}
 case 'docx':downloadDoc(exam,$('#withKey').checked);notify('Đã tạo tệp Word cho mã đề '+exam.code+'.');break;
 case 'print':case 'quickprint':printExam(action==='quickprint');break;
 case 'help':help();break;
 case 'profile':profileDialog();break;
 case 'close':$('#modal').close();break;
 case 'freeMode':templateMode(false,filter.g||exam.g);render(true);rowsView();notify('Đã chuyển sang đề tùy chỉnh.');break;
 case 'builder':location.hash='tao-de';break;
 case 'prev':case 'next':filter.page+=action==='prev'?-1:1;rowsView();window.scrollTo(0,0);break;
 case 'open':guardDraft(()=>{exam=clone(saved.find(e=>e.savedId===v));answerTab=false;render(true);location.hash=exam.sample?'#van-phong':isMid()?midHash(exam.g):'tao-de'});break;
 case 'deleteSaved':confirmAction('Xóa đề đã lưu?','Đề sẽ bị xóa khỏi kho trên trình duyệt này.','Xóa đề',()=>{saved=saved.filter(e=>e.savedId!==v);put('saved',saved);if(exam.savedId===v){exam.savedId='';put(midStorage(exam),exam)}
   for(const k of ['draft',sampleDraftKey,...midGrades.map(g=>scopedDraft(g)),...midGrades.map(g=>midDraftKey(g)),...[10,11,12].map(g=>midDraftKey(g,true)),...midGrades.map(g=>'draft'+g)]){const draft=get(k,null);if(draft?.savedId===v)put(k,{...draft,savedId:''})}rowsView()});break;
 case 'addBank':addQuestion(true);break;
 case 'editBank':editor(custom.find(q=>q.id===v),'bank',0);break;
 case 'deleteBank':confirmAction('Xóa câu hỏi?','Các đề đang dùng câu này vẫn được giữ nguyên.','Xóa câu',()=>{custom=custom.filter(q=>q.id!==v);put('custom',custom);rowsView()});break;
 case 'use':{if(isMid())return notify('Mẫu giữa kỳ có cấu trúc cố định. Chọn “Tùy chỉnh theo Unit” để thêm câu lẻ.');let q=bank().find(x=>x.id===v);
   if(q.g!==exam.g)return notify('Đề hiện tại là lớp '+exam.g+'. Hãy chọn lớp '+q.g+' ở trang Tạo đề thi trước.');
   insertQuestion(q);rowsView();break}
 }
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-do]');
 if(!ev.target.closest('.exporter')||b&&b.dataset.do!=='export')closeExport();
 if(b&&!b.disabled)handle(b.dataset.do,b.dataset.v,b);
});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'&&!$('#modal').open){if(!$('#exportList').hidden)closeExport();else if(document.body.classList.contains('expanded'))$('#fullbtn').click()}
 if((ev.key==='Enter'||ev.key===' ')&&ev.target.matches('[role=button][data-do]')){ev.preventDefault();ev.target.click()}
});
window.addEventListener('resize',applyZoom);window.addEventListener('hashchange',navigate);
bindMid();updateProfile();navigate();
