function unitScopeView(e){
 const count=e.units.length,g=e.g;
 const actions=$('[data-do=save]').parentElement;
 actions.hidden=!count;
 $('#unitBoard').hidden=!!count;
 $('#preview').classList.toggle('scope-open',!count);
 if(count)return;
 $('#unitBoard').innerHTML='<div class="subject-mark">'+icon('book')+' Global Success &nbsp; / &nbsp; Lớp '+g+'</div><h2>Chọn Unit cho đề giữa kỳ II</h2><p>Chọn một hoặc nhiều bài. Web sẽ nhớ phạm vi riêng của lớp '+g+' trên trình duyệt này.</p>'+scopeGrid(g,validUnits(g,e.pending))+'<div class="scope-footer"><span class="unit-count" aria-live="polite"></span><button class="btn primary" data-do="applyMidUnits" disabled>'+icon('sparkles')+'Tạo đề giữa kỳ</button></div>';
}
function scopeGrid(g,chosen){
 let rows=topics[g].map((s,i)=>'<label class="unit-tile"><input type="checkbox" name="midUnit" value="'+(i+1)+'" '+(chosen.includes(i+1)?'checked':'')+'><span><b>Unit '+(i+1)+'</b><span>'+esc(s)+'</span></span></label>');
 return '<div class="unit-choose"><div class="unit-picks"><strong>Phạm vi kiến thức</strong><button type="button" class="subtle" data-do="markUnits" data-v="1">Chọn tất cả</button><button type="button" class="subtle" data-do="markUnits" data-v="0">Bỏ chọn</button></div><div class="unit-tiles">'+rows.join('')+'</div></div>';
}
const activeScope=()=>$('#modal').open?$('#form'):$('#unitBoard');
function pendingUnits(){return [...activeScope().querySelectorAll('[name=midUnit]:checked')].map(el=>Number(el.value))}
function scopeUpdate(){
 const us=pendingUnits(),board=activeScope(),ok=us.length>0;
 board.querySelector('.unit-count').textContent='Đã chọn '+us.length+' / '+topics[exam.g].length+' Unit';
 board.querySelector('[data-do=applyMidUnits],button[type=submit]').disabled=!ok;
 if(board.id!=='unitBoard')return;
 if(exam.pending?.join()!==us.join()){exam.pending=us;put(scopedDraft(exam.g),exam)}
 $('#currentUnits').textContent=ok?unitList(us):'Chưa chọn Unit';
 $('#currentUnits').title=ok?unitList(us):'Chọn Unit bên cạnh';
 $('.generate').disabled=!ok;
}
function chooseScope(){
 if(!exam.units.length){
   $('#unitBoard').scrollIntoView({behavior:'smooth',block:'nearest'});
   $('#unitBoard input').focus({preventScroll:true});return;
 }
 modal('Chọn Unit · Lớp '+exam.g,'<p class="muted">Đề và đáp án sẽ được tạo lại khi đổi phạm vi. Các đề trong kho vẫn được giữ.</p>'+scopeGrid(exam.g,exam.units)+'<div class="unit-count" aria-live="polite"></div>','Áp dụng',()=>{
   const us=pendingUnits();
   if(!us.length)return 'Hãy chọn ít nhất một Unit.';
   if(us.join()!==exam.units.join())useScope(us);
 },'',true);
 scopeUpdate()
}
function useScope(us){
 if(!us.length){notify('Hãy chọn ít nhất một Unit.');return}
 guardDraft(()=>{
   exam=makeUnitMid(exam.g,us,0,exam);answerTab=false;zoom=100;render(true);
   if(innerWidth<=920)$('#preview').scrollIntoView({behavior:'smooth'});
   notify('Đã tạo đề lớp '+exam.g+' · '+unitList(exam.units))
 })
}
function scopeField(e){
 const text=e.units.length?unitList(e.units):'Chưa chọn Unit';
 return '<div class="unit-field"><div class="label">Phạm vi giữa kỳ</div><button class="unit-btn" data-do="midUnits" aria-label="Chọn Unit lớp '+e.g+'">'+icon('book')+'<span id="currentUnits" title="'+text+'">'+text+'</span>'+icon('pen')+'</button></div>'+dcButton()+'<button class="dc-launch" data-do="sample">'+icon('swap')+'Tạo đề từ file đề mẫu'+icon('plus')+'</button>';
}
function emptyUnitFields(){
 $('#fields').innerHTML=gradePicker(exam.g,true)+scopeField(exam)+
 '<div class="split"><div><div class="label">Thời gian</div><button class="unit-btn" data-do="headerEdit">'+icon('time')+'<span>'+exam.mins+' phút</span>'+icon('down')+'</button></div>'+
 '<div><div class="label">Mã đề</div><button class="unit-btn" data-do="headerEdit"><span>'+esc(exam.code)+'</span>'+icon('pen')+'</button></div></div>'+
 '<button data-do="headerEdit" class="school-name">'+icon('book')+'<span>'+esc(exam.school||'Thêm tên trường')+'</span>'+icon('pen')+'</button>'+
 '<div class="field-head"><strong>Cấu trúc đề</strong><span class="pill">28 câu + bài viết</span></div><div class="unit-outline">'+scopedNames(exam.g).map((s,i)=>'<div><span>'+s+'</span><small>'+unitRanges(exam.g)[i]+'</small></div>').join('')+'</div>';
 scopeUpdate();
}
function describeScope(){
 const e=exam;
 const rows=scopedNames(e.g).map((name,p)=>{
   const b=e.blocks[p];
   const tag=b.items.length?b.us.map(u=>'<p><strong>'+esc(scopedTopic(e.g,u))+'</strong><br>Câu '+b.items.filter(q=>q.u===u).map(q=>q.n).join(', ')+'</p>').join(''):'<p><strong>'+esc(scopedTopic(e.g,b.u))+'</strong><br>'+esc(b.topic)+'</p>';
   return '<section class="map-row"><div>'+esc(name)+'</div><div>'+tag+(b.source?creditHTML(b):'')+'</div></section>';
 }).join('');
 modal('Phạm vi đề · Lớp '+e.g,'<p class="muted">Global Success · '+unitList(e.units)+' · Mã '+esc(e.code)+'</p>'+rows+'<p class="muted">Nội dung soạn theo từng Unit. Nếu sửa thủ công, hãy kiểm tra lại phạm vi trước khi xuất đề.</p>',null,null,'<button class="subtle" type="button" data-do="midUnits">Đổi Unit</button>',true);
}
function scopedReplace(p){
 const e=exam,prev=e.blocks[p],g=e.g;
 const seed=Date.now()>>>0;
 const slots=e.qs.map(q=>Math.max(0,q.choices.indexOf(q.answer)));
 const count=prev.items.length;
 const options=[];
 const shift=prev.alt+1;
 for(const id of [null,...e.units]){
   const us=id===null?(g<10&&(p<2||p===4||p===5)||g>=10&&(p===5||p<=1&&prev.us.length>1)?prev.items.map(q=>q.u):prev.us):Array.from({length:g<10&&(p<2||p===4||p===5)||g>=10&&p===5?count:1},()=>id);
   const b=makeScopedBlock(g,p,us,shift,seed+options.length,slots);
   const copy=e.blocks.slice();copy[p]=b;
   if(!inScope({...e,blocks:copy}))continue;
   const same=JSON.stringify([b.text,b.topic,b.items.map(q=>[q.q,q.answer])])===JSON.stringify([prev.text,prev.topic,prev.items.map(q=>[q.q,q.answer])]);
   if(same&&!prev.edited||options.some(v=>v.us.join()===b.us.join()&&v.text===b.text&&v.topic===b.topic))continue;
   options.push(b);
 }
 const choices=options.map((b,i)=>'<button type="button" data-replace-unit="'+i+'"><span class="pill">'+unitList(b.us)+'</span><span>'+esc(b.title||b.topic||b.items[0].q.slice(0,95))+'</span></button>').join('');
 modal(scopedNames(g)[p]+' · Lớp '+g,'<p class="muted">Chỉ dùng '+unitList(e.units)+'. Mỗi Unit đã chọn cần có mặt trong đề.</p>'+(choices?'<div class="replacement">'+choices+'</div>':'<p>Chưa có bài khác phù hợp trong phạm vi này. Bạn có thể sửa trực tiếp hoặc chọn thêm Unit.</p>'),null,null,'<button class="subtle" type="button" data-do="midUnits">Đổi Unit</button>');
 for(const btn of $$('[data-replace-unit]'))btn.onclick=()=>{
   const updated=e.blocks.slice();updated[p]=options[+btn.dataset.replaceUnit];
   if(inScope({...e,blocks:updated})){
     loadMid(e,updated);e.edited=true;$('#modal').close();render();jumpPart(p);notify('Đã đổi phần '+scopedNames(g)[p].toLowerCase())
   }
 };
}
function scopedAction(action,i){
 if(exam.outline&&dcAction(action,i))return true;
 const e=exam;
 if(action==='scopeBuilder'&&midGrades.includes(i)){if(i!==exam.g)templateMode(true,i,false,true);location.hash=midHash(i);return true}
 if(action==='midUnits'){chooseScope();return true}
 if(action==='markUnits'){for(const el of activeScope().querySelectorAll('[name=midUnit]'))el.checked=!!i;scopeUpdate();return true}
 if(action==='applyMidUnits'){useScope(pendingUnits());return true}
 if(action==='midGrade'){
   if(i!==e.g&&midGrades.includes(i)){
     templateMode(true,i,false,true);history.replaceState(null,'',midHash(i));render(true);
   }
   return true;
 }
 if(action==='reset'){
   confirmAction('Đặt lại lớp '+e.g+'?','Xóa lựa chọn Unit và nội dung đang soạn của lớp này. Đề đã lưu và các lớp khác vẫn được giữ.','Đặt lại',()=>{exam=blankMid(e.g);answerTab=false;zoom=100;render(true)});return true;
 }
 if(action==='help'){
   modal('Giữa kỳ II theo Unit','<ol class="guide"><li>Chọn lớp và đánh dấu từng Unit đã học. Mỗi lớp giữ một bản nháp riêng trên trình duyệt này.</li><li>Tạo đề rồi bấm <b>Phạm vi từng câu</b> để xem Unit tương ứng.</li><li>Đổi phần hoặc tạo đề khác trong phạm vi đang chọn. Nếu chỉ có một bài phù hợp, nội dung đó sẽ được dùng lại.</li><li>Bấm vào bài đọc để sửa nội dung và nguồn. Bản giáo viên có đáp án, Unit và bài viết mẫu.</li></ol>');return true
 }
 if(action==='generate'){
   if(!e.units.length)useScope(pendingUnits());
   else guardDraft(()=>{
     exam=makeUnitMid(e.g,e.units,(e.cycle||0)+1,e);answerTab=false;render(true);notify('Đề mới · Mã '+exam.code+' · '+unitList(exam.units));
     if(innerWidth<=920)$('#preview').scrollIntoView({behavior:'smooth'});
   });
   return true
 }
 if(['export','save','midDownload','midPrint','quickprint','midShuffle','key','midReplace','focusInfo'].includes(action)&&!inScope(e)){notify('Hãy chọn Unit và tạo đề trước.');return true}
 if(action==='focusInfo'){describeScope();return true}
 if(action==='midReplace'){scopedReplace(i);return true}
 return false
}
function showOriginalSource(){
 const match=location.hash.match(/^#bai-doc-(\d+)-(\d+)$/);
 const g=Number(match?.[1]),u=Number(match?.[2]);
 const view=$('#sourcePage');
 view.hidden=!match||!midGrades.includes(g)||!validUnits(g,[u]).length;
 if(view.hidden)return false;
 $('#builder').hidden=true;$('#library').hidden=true;$('#modal').close();
 view.innerHTML='<div class="card unit-original"><a href="'+midHash(g)+'">'+icon('book')+' EngTest · Tiếng Anh '+g+'</a><p>'+esc(scopedTopic(g,u))+'</p><h1>Bài đọc của đề cũ</h1><article lang="en"></article><small>Bản lưu của đề cũ do EngTest biên soạn. Đề mới sử dụng bài đọc có nguồn bên ngoài.</small></div>';
 const article=view.querySelector('article');
 fetch('legacy-passages.json').then(r=>r.json()).then(all=>{
   const b=all[g+'-'+u];
   article.previousElementSibling.textContent=b.title;
   article.innerHTML=lines(b.text.replace('\n','\n\n'));
 }).catch(()=>{article.textContent='Chưa tải được bản lưu. Vui lòng thử lại.'});
 window.scrollTo(0,0);return true;
}
document.addEventListener('change',ev=>{if(ev.target.name==='midUnit')scopeUpdate()});

// Bank navigation must not allow a legacy form to inject a block into a Unit selection.
function unitMidLibrary(){
 const g=filter.g,e=g===exam.g?exam:readUnitDraft(g);
 const has=inScope(e),us=has?e.units:[];
 if(!us.includes(filter.u))filter.u=0;
 $('#library').innerHTML='<div class="titlebar"><h1>Ngân hàng câu hỏi</h1><button class="btn" data-do="scopeBuilder" data-v="'+g+'">'+icon('squarePen')+(has?'Soạn đề thi':'Chọn Unit')+'</button></div><div class="card libcard">'+bankTabs(true)+'<div class="filters mid-filters">'+selectControl('bankGrade',midGrades.map(v=>[v,'Lớp '+v]),g,'','Khối lớp')+(has?selectControl('selectedScope',[[0,'Tất cả Unit đã chọn'],...us.map(u=>[u,scopedTopic(g,u)])],filter.u,'','Unit'):'')+'</div><div id="results"></div></div>';
 $('#bankGrade').onchange=ev=>{filter.g=+ev.target.value;filter.u=0;unitMidLibrary()};
 if(!has){$('#results').innerHTML='<div class="empty">'+icon('book')+'<h2>Chưa chọn Unit cho lớp '+g+'</h2><p>Chọn Unit trước để xem nội dung giữa kỳ phù hợp.</p><button class="btn" data-do="scopeBuilder" data-v="'+g+'">Chọn Unit</button></div>';return}
 $('#selectedScope').onchange=ev=>{filter.u=+ev.target.value;unitMidLibrary()};
 const sectionNames=e.outline?dcNames(e):scopedNames(g);
 const heading='<div class="meta">Giữa kỳ II · Lớp '+g+' · '+unitList(us)+' · Mã '+esc(e.code)+'</div>';
 $('#results').innerHTML=heading+e.blocks.map((b,p)=>{
   if(!b.us.length||filter.u&&!b.us.includes(filter.u))return '';
   const questions=b.items.filter(q=>!filter.u||q.u===filter.u).map(q=>'<div class="bank-question"><span class="pill">Unit '+q.u+'</span> <b>Câu '+q.n+'</b> '+midText(q.q)+'<p class="correct">'+(q.choices.length?letter(q)+'. ':'')+esc(q.answer)+'</p></div>').join('');
   return '<div class="result part-card"><span class="part-category">'+unitList(b.us)+'</span><h3>'+esc(sectionNames[p])+(b.title?' · '+esc(b.title):'')+'</h3>'+(b.text?'<p class="bank-passage">'+midText(b.text)+'</p>':'')+(b.source?creditHTML(b):'')+(p===6?'<p>'+esc(b.topic)+'</p>':'')+'<details><summary>'+(p===6?'Xem bài mẫu':'Xem câu hỏi và đáp án')+'</summary>'+(p===6?esc(b.model):questions)+'</details></div>'
 }).join('');
}

