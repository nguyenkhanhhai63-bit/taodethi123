const dcButton=()=>'<button class="dc-launch" data-do="outline">'+icon('file')+'Tạo đề theo đề cương'+icon('plus')+'</button>';
const dcOpts=(pairs,current)=>pairs.map(([v,label])=>'<option value="'+esc(v)+'"'+(String(v)===String(current)?' selected':'')+'>'+esc(label)+'</option>').join('');
const dcModes=[['exact','Giữ nguyên câu, đảo đáp án'],['like','Câu tương tự, cùng kiến thức'],['mix','Chọn cách dùng từng câu']];
const dcUnitOpts=(c,u)=>dcOpts([[0,'Chọn Unit'],...c.units.map(k=>[k,'Unit '+k+' · '+unitTitle(c.g,k)])],u);
const dcStep=num=>'<div class="dc-steps">'+['Phạm vi','Nhập đề cương','Duyệt câu'].map((label,i)=>'<span class="'+(i+1===num?'now':i+1<num?'done':'')+'"><b>'+(i+1<num?icon('check'):i+1)+'</b>'+label+'</span>').join('')+'</div>';
const dcBack='<button class="subtle" type="button" id="dcBack">Quay lại</button>';
const dcField=(name,title,pairs,current)=>'<label>'+title+'<select class="control" id="'+name+'">'+dcOpts(pairs,current)+'</select></label>';
function dcDemo(c){
 const skills=c.g<=7?[8,6,7,16,9,12,15,13]:[1,0,2,3,8,5,9,4,14,6,10,16,12,11];
 const list=[],keys=[];
 for(let i=0;i<Math.max(12,dcTarget(c).count);i++){
   const u=c.units[i%c.units.length],skill=dcSkills[skills[i%skills.length]][0],a=dcVariant(c.g,u,skill,Math.floor(i/skills.length));
   const options=keyedShuffle(110+i)(a.choices);
   keys.push((i+1)+'.'+ABCD[options.indexOf(a.choices[0])]);
   list.push('Unit '+u+'\n'+(i+1)+'. '+a.q+'\n'+options.map((opt,k)=>ABCD[k]+'. '+opt).join('    '));
 }
 return list.join('\n\n')+'\n\nĐáp án\n'+keys.join('  ');
}
function dcPlan(c){
 const t=dcTarget(c);
 if(t.error)return '<div class="dc-warning">'+t.error+'</div>';
 const pct=t.rounded?'Thực tế '+dcNumber(t.actual)+'%':'Đúng '+dcNumber(c.percent)+'%';
 return '<div class="dc-preview"><div><strong>'+t.count+' câu từ đề cương</strong><span>'+(t.total-t.count)+' câu theo Unit'+(c.format==='standard'?' + bài viết':'')+'</span></div><div class="dc-meter"><i style="width:'+t.actual+'%"></i></div><div><b>'+pct+'</b><span>'+dcNumber(t.count*.25)+' / 10 điểm</span></div></div>';
}
function openOutline(){
 const {rows,...config}=exam.outline||{};
 const c=exam.outline?clone(config):{g:exam.g,units:exam.byUnit?validUnits(exam.g,exam.units.length?exam.units:exam.pending):[],format:'standard',basis:'points',percent:30,round:'near',mode:'exact'};
 if(location.hash==='#de-cuong')history.replaceState(null,'',exam.mid?midHash(exam.g):'#tao-de');
 dcSetup({c,raw:'',keys:'',rows:rows?clone(rows):[],reuse:!!rows,files:[],filter:'all'});
}
function dcSetup(state){
 const c=state.c;
 const body=dcStep(1)+'<div class="dc-grid dc-groups">'+dcField('dcGrade','Khối lớp',midGrades.map(g=>[g,'Lớp '+g]),c.g)+
 dcField('dcFormat','Cấu trúc đề',[['standard','28 câu + bài viết'],['mc','40 câu trắc nghiệm']],c.format)+'</div>'+
 '<div id="dcScope"></div><div class="dc-grid dc-metrics">'+
 '<label>Tỷ lệ đề cương (%)<input class="control" id="dcPercent" type="number" min="0.1" step="0.1" max="100" value="'+c.percent+'" required></label>'+
 dcField('dcBasis','Tính theo',[['points','Điểm trên thang 10'],['count','Số câu đánh số']],c.basis)+
 dcField('dcRound','Làm tròn',[['near','Gần nhất'],['up','Lên (ít nhất)']],c.round)+'</div>'+
 '<div id="dcPlan" aria-live="polite"></div><div class="dc-grid dc-use">'+dcField('dcMode','Cách lấy câu',dcModes,c.mode)+'<p id="dcHint"></p></div>';
 modal('Tạo đề theo đề cương',body,'Tiếp tục',()=>{
   read();
   if(!c.units.length)return 'Bạn cần chọn ít nhất một Unit.';
   if(dcTarget(c).error)return dcTarget(c).error;
   if(state.reuse){
     if(c.g!==exam.g){state.reuse=false;state.rows=[]}
     else for(const r of state.rows){
       r.active=c.units.includes(r.u);
       if(c.mode!=='mix'&&c.mode!==r.kind)dcSwitch(r,c,c.mode,state.rows);
     }
   }
   dcImport(state);return false;
 },'',true);$('#modal').classList.add('dc-dialog');
 function read(){
   Object.assign(c,{format:$('#dcFormat').value,percent:+$('#dcPercent').value,basis:$('#dcBasis').value,round:$('#dcRound').value,mode:$('#dcMode').value,units:$$('#dcScope input:checked').map(el=>+el.value)});
   $('#dcPlan').innerHTML=dcPlan(c);
   $('#dcHint').textContent=c.mode==='exact'?'Dùng câu trắc nghiệm A–D có đáp án. Bạn có thể bổ sung đáp án ở bước duyệt.':c.mode==='like'?'Gợi ý từ mẫu ngữ pháp và ngân hàng theo Unit. Duyệt lại trước khi dùng.':'Chọn giữ nguyên hay thay bằng câu cùng dạng ở bước duyệt.';
   $('#dcSelected').textContent=c.units.length+' / '+topics[c.g].length+' Unit';
   $('#dcRound').disabled=Number.isInteger(c.percent*(c.format==='standard'&&c.basis==='count'?28:40)/100);
 }
 function draw(){
   $('#dcScope').innerHTML='<div class="dc-row"><b id="dcSelected"></b><button type="button" class="subtle" id="dcAllUnits">Chọn tất cả</button><button type="button" class="subtle" id="dcClearUnits">Bỏ chọn</button></div><div class="dc-units">'+topics[c.g].map((x,i)=>'<label><input type="checkbox" value="'+(i+1)+'" '+(c.units.includes(i+1)?'checked':'')+'><span><b>Unit '+(i+1)+'</b> '+esc(x)+'</span></label>').join('')+'</div>';
   for(const id of ['dcAllUnits','dcClearUnits'])$('#'+id).onclick=()=>{$$('#dcScope input').forEach(x=>x.checked=id==='dcAllUnits');read()};
   read();
 }
 $('#dcGrade').onchange=()=>{
   c.g=+$('#dcGrade').value;
   const prev=readUnitDraft(c.g);
   c.units=prev.units.length?prev.units:validUnits(c.g,prev.pending);draw()
 };
 draw();$('#form .modal-body').oninput=read;
}
function dcImport(state){
 const c=state.c,t=dcTarget(c);
 const use=state.reuse?'<div class="dc-stored"><span>Có <b>'+state.rows.length+' câu đã duyệt</b> trong đề này.</span><button class="subtle" id="dcReplaceSource" type="button">Nhập đề cương khác</button></div>':'';
 const body=dcStep(2)+'<div class="dc-row dc-scope"><b>Lớp '+c.g+' · '+unitList(c.units)+'</b><span>Cần '+t.count+' câu · '+dcNumber(t.actual)+'%</span></div>'+use+
 '<section id="dcSource" '+(state.reuse?'hidden':'')+'>'+
 '<div id="dcDrop" class="dc-drop"><input hidden type="file" id="dcFiles" multiple accept=".doc,.docx,.pdf,.png,.jpg,.jpeg,.webp,.bmp,.txt"><button type="button" id="dcBrowse" class="btn">'+icon('folder')+'Chọn tệp</button><div><b>Hoặc kéo thả đề cương vào đây</b><p>Word, PDF, ảnh, TXT · Tối đa 25 MB mỗi tệp</p></div></div>'+
 '<p class="dc-status" id="dcProgress" role="status">'+esc(state.files.join(' · '))+'</p>'+
 '<div class="dc-row"><label for="dcRaw">Nội dung đề cương</label><button type="button" id="dcExample" class="subtle">Thử ví dụ</button><button type="button" id="dcClear" class="subtle">Xóa</button></div>'+
 '<textarea id="dcRaw" class="control" rows="7" maxlength="550000" spellcheck="false" placeholder="Dán câu hỏi vào đây hoặc chọn tệp ở trên.&#10;Unit '+c.units[0]+'&#10;1. Lan ____ here since Monday.&#10;A. works   B. has worked   C. is working   D. work&#10;Đáp án: 1.B">'+esc(state.raw)+'</textarea>'+
 '<label class="dc-option">Bảng đáp án bổ sung <span>(nếu có)</span><input class="control" id="dcKeys" placeholder="1.B   2.A   3.D   4.C" value="'+esc(state.keys)+'" maxlength="5000"></label>'+
 '<p class="dc-muted">'+(c.mode==='exact'?'Đánh số từng câu, ghi đủ A, B, C, D. Đặt dấu * trước phương án đúng hoặc dùng bảng đáp án.':'Có thể nhập điểm ngữ pháp trên từng dòng, ví dụ “Hiện tại hoàn thành” và “Danh động từ”.')+' Kiểm tra lại chữ đọc từ ảnh và các câu phụ thuộc vào đoạn văn.</p></section>'+
 '<div class="dc-private">'+icon('check')+'Tệp được xử lý trên thiết bị này. Chỉ câu đã duyệt được lưu cùng đề.</div>';
 modal('Nhập đề cương',body,'Duyệt câu',()=>{
   if(ctx.busy)return 'Đang đọc tệp. Vui lòng chờ hoàn tất.';
   record();
   if(!state.reuse){
     if(!state.raw.trim())return 'Hãy nhập tệp hoặc dán nội dung đề cương.';
     try{
       const hash=JSON.stringify([c,state.raw,state.keys]);
       if(hash!==state.lastParse){
         const src=dcParse(state.raw,state.keys),parsed=dcBuildRows(src,c);
         if(!parsed.length)return src.notes.length?'Tài liệu có chủ điểm ngữ pháp. Quay lại và chọn “Câu tương tự, cùng kiến thức” hoặc nhập câu A–D.':'Chưa nhận diện được câu hỏi. Kiểm tra số thứ tự, các lựa chọn A–D hoặc bấm “Thử ví dụ” để xem mẫu.';
         state.rows=parsed;state.lastParse=hash;state.omitted=src.outside.length+(c.mode==='exact'?src.notes.length:0);
       }
     }catch(err){return err.message}
   }
   state.filter='all';dcReview(state);return false;
 },dcBack,true);$('#modal').classList.add('dc-dialog');
 const raw=$('#dcRaw'),keys=$('#dcKeys'),progress=$('#dcProgress'),drop=$('#dcDrop'),browse=$('#dcBrowse');
 const ctx={cancelled:false,busy:false};
 const record=()=>{state.raw=raw.value;state.keys=keys.value};
 const clean=()=>{ctx.cancelled=true;ctx.worker?.terminate()};
 $('#modal').addEventListener('close',clean,{once:true});
 $('#dcBack').onclick=()=>{record();clean();dcSetup(state)};
 if(state.reuse)$('#dcReplaceSource').onclick=()=>{state.reuse=false;state.lastParse=null;dcImport(state)};
 browse.onclick=()=>$('#dcFiles').click();
 $('#dcExample').onclick=()=>{
   if(raw.value.trim()&&!window.confirm('Thay nội dung đang nhập bằng ví dụ?'))return;
   raw.value=dcDemo(c);keys.value='';progress.textContent='Ví dụ minh họa · Lớp '+c.g;state.files=[];state.scanned=false;raw.scrollTop=0;record();
 };
 $('#dcClear').onclick=()=>{raw.value='';keys.value='';state.files=[];state.scanned=false;progress.textContent='';record();raw.focus()};
 const read=async files=>{
   if(!files.length||ctx.busy)return;
   ctx.busy=true;progress.classList.remove('bad');
   const buttons=[browse,$('#dcExample'),$('#dcClear'),$('#form [type=submit]')];
   buttons.forEach(el=>el.disabled=true);raw.readOnly=true;
   const errors=[];
   for(const [idx,file] of [...files].entries()){
     if(ctx.cancelled)break;
     ctx.report=msg=>progress.textContent=(idx+1)+'/'+files.length+' · '+file.name+' · '+msg;
     ctx.report('Đang đọc…');
     try{
       const text=(await outlineFiles.extract(file,ctx)).trim();if(ctx.cancelled)break;
       if(!text)throw Error('Không thấy chữ. Thử ảnh rõ hơn hoặc dán nội dung.');
       if(text.length+raw.value.length>549990)throw Error('Nội dung quá dài. Hãy chia nhỏ đề cương.');
       const hasTable=/^(?:(?:bảng\s+)?đáp\s*án|answer\s*keys?|keys?|answers)[ \t]*[:.-]?\s*(?=\d|[A-D]\s+[A-D]\b)/im.test(raw.value);
       raw.value=(raw.value.trim()+(hasTable?'\n\n--- ENGTEST ---\n\n':'\n\n')+text).trim();
       state.scanned ||= ctx.ocr;state.files.push(file.name);record();
     }catch(e){errors.push(file.name+' · '+(e.name==='PasswordException'?'PDF có mật khẩu. Hãy mở khóa trước khi nhập.':e.message||'Không đọc được tệp. Hãy dán nội dung.'))}
   }
   if(ctx.worker){ctx.worker.terminate();ctx.worker=null}
   if(ctx.cancelled)return;
   buttons.forEach(el=>el.disabled=false);ctx.busy=false;raw.readOnly=false;
   progress.textContent=[...state.files,...errors,...(state.scanned?['Đã đọc chữ từ ảnh. Hãy kiểm tra khoảng trắng và đáp án.']:[])].join(' · ');progress.classList.toggle('bad',errors.length>0);
   $('#dcFiles').value='';raw.scrollTop=0;
 };
 $('#dcFiles').onchange=ev=>read(ev.target.files);
 drop.ondragover=ev=>{ev.preventDefault();drop.classList.add('over')};
 drop.ondragleave=()=>drop.classList.remove('over');
 drop.ondrop=ev=>{ev.preventDefault();drop.classList.remove('over');read(ev.dataTransfer.files)};
 raw.onpaste=ev=>{if(ev.clipboardData.files.length){ev.preventDefault();read(ev.clipboardData.files)}};
}


function dcReview(state){
 const {c,rows}=state,t=dcTarget(c);
 const extra=state.omitted?'<p class="dc-warning">Đã bỏ qua '+state.omitted+' dòng thiếu phương án hoặc không phải câu trắc nghiệm. Quay lại để sửa nếu cần.</p>':'';
 const body=dcStep(3)+(state.scanned?'<p class="dc-warning">Chữ đọc từ ảnh có thể bị dính hoặc thiếu ký tự. Kiểm tra từng phương án và đáp án trước khi tạo đề.</p>':'')+
 '<div class="dc-bar"><div id="dcCount" aria-live="polite"></div><div class="dc-row"><label for="dcFilter">Hiện</label><select id="dcFilter" class="control">'+dcOpts([['all','Tất cả ('+rows.length+')'],['repair','Cần kiểm tra'],['ok','Đủ dữ liệu'],['off','Đã bỏ chọn']],state.filter)+'</select><button type="button" id="dcSelect" class="subtle">Chọn đủ dữ liệu</button><button type="button" id="dcNone" class="subtle">Bỏ chọn</button></div></div>'+
 '<div class="dc-row" id="dcBulk"><span>Gán các câu chưa có Unit</span><select class="control" id="dcBulkUnit" aria-label="Unit cho câu chưa phân loại">'+dcUnitOpts(c,0)+'</select></div>'+
 extra+'<p class="dc-muted">Kiểm tra nội dung, Unit và đáp án. Khi dư câu, web sẽ chọn ngẫu nhiên trong số đã duyệt. Câu trùng hoặc thiếu dữ liệu sẽ được bỏ qua.</p><div id="dcRows"></div>';
 modal('Duyệt câu · Lớp '+c.g,body,'Tạo đề',()=>{
   if(dcInspect(c,rows).valid.length<t.count)return 'Chưa đủ câu. Hãy sửa câu được đánh dấu hoặc nhập thêm.';
   try{
     const prev=exam.g===c.g&&exam.byUnit?exam:readUnitDraft(c.g);
     const next=dcGenerate(c,rows,prev,0);
     const apply=()=>{
       exam=next;history.replaceState(null,'',midHash(c.g));answerTab=false;zoom=100;render(true);
       notify('Đã tạo đề · '+t.count+' câu từ đề cương · '+dcNumber(t.actual)+'%');
       if(innerWidth<=920)$('#preview').scrollIntoView({behavior:'smooth'});
     };
     if(prev.edited&&!saved.some(x=>x.mid&&JSON.stringify(x.blocks)===JSON.stringify(prev.blocks))){
       confirmAction('Thay nội dung đang soạn?', 'Lớp '+c.g+' có chỉnh sửa chưa lưu vào kho. Tạo đề này sẽ thay bản nháp đang có.','Tạo đề',apply);return false
     }
     apply();
   }catch(err){return err.message}
 },dcBack,true);$('#modal').classList.add('dc-dialog');
 $('#dcBack').onclick=()=>dcImport(state);
 function inspect(){
   const {valid,errors,dupes}=dcInspect(c,rows),short=t.count-valid.length;
   $('#dcCount').innerHTML='<b>'+valid.length+' / '+t.count+' câu hợp lệ</b><span class="'+(short>0?'bad':'')+'">'+(short>0?'Thiếu '+short+' câu':'Sẽ lấy '+t.count+' câu')+' · '+dcNumber(t.actual)+'% theo '+(t.points?'điểm':'số câu')+'</span>';
   const keys=new Set(errors.concat(dupes));
   $('#dcBulk').hidden=!rows.some(r=>!r.u&&(!r.g||r.g===c.g));
   $('#dcFilter').options[1].textContent='Cần kiểm tra ('+keys.size+')';
   $('#dcFilter').options[2].textContent='Đủ dữ liệu ('+valid.length+')';
   $('#form [type=submit]').disabled=short>0;
   for(const el of $$('#dcRows .dc-entry')){
     const i=+el.dataset.index,r=rows[i],error=dcError(r,c)||(dupes.includes(i)?'Trùng câu đã chọn.':'');
     el.classList.toggle('invalid',r.active&&!!error);el.classList.toggle('skip',!r.active);
     el.querySelector('.dc-message').textContent=error||('Đáp án '+ABCD[r.key]+(r.kind==='like'?' · Cùng dạng':' · Giữ nguyên'));
     el.querySelector('.dc-stem').textContent=r.q||'Thiếu câu dẫn';
   }
   return keys;
 }
 function card(r,i){
   const wrongUnit=r.u&&!c.units.includes(r.u),wrongGrade=r.g&&r.g!==c.g;
   const blocked=!!(wrongUnit||wrongGrade);
   return '<article class="dc-entry" data-index="'+i+'"><div class="dc-entry-top">'+
    '<label><input type="checkbox" data-k="active" '+(r.active?'checked ':'')+(blocked?'disabled':'')+'> '+(r.note?'Mục ':'Câu ')+r.ref+'</label>'+
    (blocked?'<b class="bad">'+(wrongGrade?'Lớp '+r.g:'Unit '+r.u)+'</b>':'<select aria-label="Unit câu '+r.ref+'" class="control" data-k="u">'+dcUnitOpts(c,r.u)+'</select>')+
    '<select aria-label="Đáp án câu '+r.ref+'" class="control" data-k="key" '+(blocked?'disabled':'')+'>'+dcOpts([[-1,'Đáp án'],...Array.from(ABCD,(a,k)=>[k,'Đáp án '+a])],r.key)+'</select></div>'+
    '<div class="dc-stem" lang="en"></div><div class="dc-choice-list">'+r.choices.map((x,j)=>'<button type="button" data-answer="'+j+'" aria-pressed="'+(r.key===j)+'" '+(blocked?'disabled':'')+'><b>'+ABCD[j]+'.</b> <span>'+esc(x||'…')+'</span></button>').join('')+'</div>'+
    '<div class="dc-entry-foot"><span class="dc-message"></span>'+(blocked?'':'<button class="subtle" type="button" data-toggle="1">'+icon('pen')+'Sửa câu</button>')+'</div>'+
    (!blocked&&c.mode==='mix'&&!r.note?'<div class="dc-kind"><button type="button" data-style="exact" aria-pressed="'+(r.kind==='exact')+'">Giữ nguyên</button><button type="button" data-style="like" aria-pressed="'+(r.kind==='like')+'">Cùng dạng</button></div>':'')+
    (r.kind==='like'&&!blocked?'<div class="dc-origin"><small>Gốc · '+esc(r.original)+'</small><div>'+dcField('dc'+i+'skill','Chủ điểm',[['','Chọn chủ điểm'],...dcSkills.map(([k])=>[k,k])],r.skill)+'<button class="subtle" type="button" data-style="like">Đổi gợi ý</button></div></div>':'')+
    '<div class="dc-edit" hidden><label>Câu hỏi<textarea class="control" data-k="q" maxlength="1500" rows="2">'+esc(r.q)+'</textarea></label><div class="dc-grid">'+r.choices.map((v,k)=>'<label>'+ABCD[k]+'<input class="control" data-opt="'+k+'" value="'+esc(v)+'" maxlength="420"></label>').join('')+'</div>'+
    (dcError({...r,contextOK:false},c).includes('ngữ cảnh')?'<label><input type="checkbox" data-k="contextOK" '+(r.contextOK?'checked':'')+'> Câu đã đủ ngữ cảnh để đứng độc lập</label>':'')+'</div></article>';
 }
 function draw(){
   const issues=inspect();
   const markup=rows.map((r,i)=>state.filter==='all'||state.filter==='off'&&!r.active||state.filter==='repair'&&issues.has(i)||state.filter==='ok'&&r.active&&!issues.has(i)?card(r,i):'').join('');
   $('#dcRows').innerHTML=markup||'<p class="dc-muted">Không có câu trong bộ lọc này.</p>';inspect();
 }
 $('#dcBulkUnit').onchange=ev=>{
   const u=+ev.target.value;if(!u)return;
   for(const r of rows)if(!r.u&&(!r.g||r.g===c.g))r.u=u;
   draw();
 };
 $('#dcFilter').onchange=ev=>{state.filter=ev.target.value;draw();$('#form .modal-body').scrollTop=0};
 $('#dcNone').onclick=()=>{rows.forEach(r=>r.active=false);draw()};
 $('#dcSelect').onclick=()=>{rows.forEach(r=>r.active=!dcError(r,c));draw()};
 const entry=el=>el.closest('.dc-entry');
 function answer(article,r){
   article.querySelector('[data-k=key]').value=r.key;
   for(const el of article.querySelectorAll('[data-answer]'))el.setAttribute('aria-pressed',String(+el.dataset.answer===r.key));
   if(r.kind==='exact')r.initialKey=r.key;
 }
 $('#dcRows').oninput=ev=>{
   const el=ev.target,article=entry(el),i=+article.dataset.index,r=rows[i],k=el.dataset.k;
   if(el.dataset.opt!==undefined){
     const j=+el.dataset.opt;r.choices[j]=el.value;article.querySelectorAll('[data-answer] span')[j].textContent=el.value;
     if(r.kind==='exact')r.initial[j]=el.value;
   }else if(k==='q'){r.q=el.value;if(r.kind==='exact')r.original=r.q}
   else if(k==='u'){
     r.u=+el.value;
     if(r.kind==='like'&&r.u){dcSwitch(r,c,'like',rows);article.outerHTML=card(r,i)}
   }else if(k==='key'){r.key=+el.value;answer(article,r)}
   else if(k)r[k]=el.checked;
   else if(el.id.endsWith('skill'))r.skill=el.value;
   inspect();
 };
 $('#dcRows').onclick=ev=>{
   const btn=ev.target.closest('button');if(!btn)return;
   const a=entry(btn),i=+a.dataset.index,r=rows[i];
   if(btn.dataset.toggle){
     const el=a.querySelector('.dc-edit');el.hidden=!el.hidden;
     btn.innerHTML=el.hidden?icon('pen')+'Sửa câu':'Xong';
     if(!el.hidden)el.querySelector('textarea').focus()
   }else if(btn.dataset.answer!==undefined){
     r.key=+btn.dataset.answer;answer(a,r);
   }else if(btn.dataset.style){
     dcSwitch(r,c,btn.dataset.style,[...rows,{q:r.q}]);a.outerHTML=card(r,i);
   }
   inspect();
 };
 draw();
}
function dcFields(e){
 const t=dcTarget(e.outline),names=dcNames(e);
 const sections=e.blocks.map((b,i)=>!b.us.length?'':'<div class="section-entry"><button class="section-jump" data-do="jump" data-v="'+i+'"><span>'+esc(names[i])+'</span><small>'+(dcRange(b)||writingSize(e.g)+' từ')+'</small></button></div>').join('');
 $('#fields').innerHTML=gradePicker(e.g,true)+
 '<button class="dc-current" data-do="outline"><span>'+icon('file')+'Đề cương · '+dcNumber(t.actual)+'% '+icon('pen')+'</span><strong>'+t.count+' / '+t.total+' câu · '+dcNumber(t.count/4)+' điểm</strong><small>'+unitList(e.units)+'</small></button>'+
 '<div class="mid-config"><div class="split"><div><div class="label">Thời gian</div><button class="unit-btn" data-do="headerEdit">'+icon('time')+e.mins+' phút</button></div><div><div class="label">Mã đề</div><button class="unit-btn" data-do="headerEdit">'+esc(e.code)+icon('pen')+'</button></div></div>'+
 '<button data-do="headerEdit" class="school-name">'+icon('book')+'<span>'+esc(e.school||'Thêm tên trường')+'</span>'+icon('pen')+'</button>'+
 '<div class="field-head"><strong>Cấu trúc đề</strong><button class="pick-set" data-do="focusInfo">Nguồn từng câu '+icon('help')+'</button></div><div class="section-list">'+sections+'</div>'+
 '<label class="checkline mid-check"><input id="midLevels" type="checkbox" '+(e.levels?'checked':'')+'>Hiện mức độ câu hỏi</label><button class="remix" data-do="midShuffle">'+icon('swap')+'Đảo đáp án, giữ câu hỏi</button><button class="subtle dc-remove" data-do="dcLeave">Tạo lại đề chỉ theo Unit</button></div>';
}
function dcMap(e){
 const rows=e.qs.map(q=>{
   const r=e.outline.rows[q.dcId];
   return '<div class="dc-map"><span>Câu '+q.n+'</span><b>Unit '+q.u+'</b><span>'+(q.dcKind?'<b class="dc-tag">'+dcFrom(q)+' · '+q.ref+(q.dcEdited?'*':'')+'</b>':'Ngân hàng')+'</span>'+(r?'<div>'+esc(r.original)+'</div>':'')+'</div>';
 }).join('');
 modal('Nguồn từng câu · Lớp '+e.g,'<p class="dc-summary">'+dcSummary(e)+'</p><p class="dc-muted">Số sau nhãn là số câu hoặc mục trong đề cương. Dấu * cho biết câu đã được chỉnh sau khi tạo đề.</p>'+rows+(dcMixed(e)?'<p class="dc-muted">Bài viết · '+esc(scopedTopic(e.g,e.blocks[6].u))+'</p>':''),null,null,'<button type="button" class="subtle" data-do="outline">Sửa đề cương</button>',true);
}
function dcEditText(i){
 const b=exam.blocks[i];if(!b?.text)return;
 const gaps=b.items.filter(x=>!x.q).map(q=>q.n);
 modal('Sửa nội dung · '+dcNames(exam)[i],input('Tiêu đề','title',b.title,'required maxlength="140"')+input('Nội dung','text',b.text,'required rows="10" maxlength="5300"',true)+(gaps.length?'<p class="dc-muted">Giữ nguyên các chỗ trống số '+gaps.join(', ')+'.</p>':'')+(b.source?creditFields(b):''),'Lưu thay đổi',v=>{
   if(!v.title.trim()||!v.text.trim())return 'Nhập đủ tiêu đề và nội dung.';
   if([...v.text.matchAll(/\((\d+)\)\s*_+/g)].map(m=>+m[1]).join()!==gaps.join())return 'Kiểm tra lại số thứ tự chỗ trống.';
   if(b.source){const credit=editCredit(v);if(typeof credit==='string')return credit;b.source=credit}
   b.title=v.title.trim();b.text=v.text.trim();exam.edited=true;render()
 },'',true);
}
function dcLeave(){
 if(!exam.outline)return;$('#templateSelect').value='outline';
 confirmAction('Tạo lại đề theo Unit?', 'Đề đang soạn sẽ được thay bằng đề cùng Unit. Các đề đã lưu trong kho vẫn được giữ.', 'Tạo lại đề',()=>{
   exam=makeUnitMid(exam.g,exam.units,0,exam);answerTab=false;render(true)
 });
}
function dcAction(action,i){
 const e=exam;
 if(action==='dcLeave'){dcLeave();return true}
 if(action==='midUnits'){openOutline();return true}
 if(action==='focusInfo'){dcMap(e);return true}
 if(action==='generate'){
   guardDraft(()=>{
     try{
       const {rows,...c}=e.outline;
       exam=dcGenerate(c,rows,e,e.cycle+1);answerTab=false;render(true);
       if(innerWidth<=920)$('#preview').scrollIntoView({behavior:'smooth'});
       notify('Mã '+exam.code+' · '+dcSummary(exam));
     }catch(error){notify(error.message)}
   });
   return true
 }
 if(action==='help'){
   modal('Giữa kỳ II theo đề cương','<ol class="guide"><li>Bấm ô Đề cương để đổi phạm vi hoặc tỷ lệ. Tệp gốc được đọc cục bộ.</li><li>Chế độ giữ nguyên dùng câu A–D hoàn chỉnh. Chế độ cùng dạng gợi ý từ các mẫu ngữ pháp hoặc câu trong Unit. Kiểm tra từng gợi ý trước khi dùng.</li><li>Mỗi câu trắc nghiệm có giá trị 0,25 điểm. Tỷ lệ theo số câu bỏ qua bài viết đoạn văn. Tỷ lệ theo điểm tính trên thang 10.</li><li>Nguồn từng câu cho biết câu gốc và Unit. Bản giáo viên liệt kê riêng số câu lấy từ đề cương. Đề học sinh ẩn thông tin này.</li><li>Tạo đề mới chọn lại từ các câu đã duyệt. Chọn đảo đáp án để giữ nội dung đang có.</li></ol>');return true
 }
 return false;
}
