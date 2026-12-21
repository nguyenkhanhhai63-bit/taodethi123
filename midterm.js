const midGrades=gradeGroups.flat();
const midHash=g=>'#giua-ky-2-lop-'+g;
const linkedGrade=()=>midGrades.find(g=>location.hash===midHash(g));
const lastMidGrade=()=>midGrades.find(g=>g===get('lastMidGrade',11))||11;
// Keep the original Grade 11 storage key so existing drafts remain available.
const midDraftKey=(g,old=false)=>g>=10&&!old?'focusDraft'+g:g===11?'midDraft':'midDraft'+g;
const midStorage=e=>e?.sample?sampleDraftKey:e?.byUnit?scopedDraft(e.g):e?.mid?midDraftKey(e.g,oldPaper(e)):'draft';
const isMid=()=>exam?.mid===true;
function templateMode(mid,grade=lastMidGrade(),old=false,byUnit=mid&&!old){
 if(mid&&byUnit){exam=readUnitDraft(grade);answerTab=false;zoom=100;return}
 old=grade>=10&&old;
 const next=get(mid?midDraftKey(grade,old):'draft'+grade,null)||(!mid&&get('draft',null));
 if(mid)exam=next?.mid&&next.g===grade&&next.blocks?.length===7?prepareReadings(next):newMid(grade,0,old);
 else if(next?.qs?.length&&!next.mid&&next.g===grade)exam=prepareBankDraft(next);
 else {exam=defaultExam(grade);regenerate('initial')}
 answerTab=false;zoom=100;
}
function syncTemplateSelect(){
 const select=$('#templateSelect');
 select.querySelector('option[hidden]')?.remove();
 // Label a reopened paper without offering its format for new exams.
 let val='mid';
 if(!isMid()||oldPaper(exam)){
   const current=new Option(isMid()?'Đề THPT phiên bản trước':'Đề tùy chỉnh','current');
   current.hidden=current.disabled=true;
   select.add(current);
   val='current';
 }else val=exam.sample?'sample':exam.outline?'outline':exam.byUnit?'scoped':'mid';
 select.value=val;
 $$('.mode-pills [data-mode]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.mode===val)));
}
function setupTemplate(){
 const on=isMid();
 syncTemplateSelect();
 const empty=exam.sample?!sampleValid(exam):exam.byUnit&&!exam.units.length;
 const isDoc=!!exam.sample?.docMode;
 $('#unitBoard').hidden=true;
 $('#unitBoard').innerHTML='';
 $('#preview').classList.remove('scope-open');
 $('[data-do=save]').parentElement.hidden=false;
 $('.generate').disabled=false;
 if(exam.sample)sampleEmptyView(exam);
 else if(exam.byUnit)unitScopeView(exam);
 if($('#officeModes'))$('#officeModes').hidden=!exam.sample;
 if($('#engModes'))$('#engModes').hidden=!!exam.sample;
 if(exam.sample)$$('[data-omode]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.omode===sampleOfficeMode)));
 $('.generate').innerHTML=icon(isDoc?'download':'sparkles')+(exam.sample?(empty?'Phân tích & Trình bày A4':(isDoc?'Tải Word chuẩn A4 (.docx)':'Tạo đề mới (Đảo mã)')):(empty?'Tạo đề giữa kỳ':'Tạo đề mới'));
 $('#setup').classList.toggle('mid-controls',on);
 $('#paper').classList.toggle('mid-paper',on);
 $('#exportList').classList.toggle('mid-exports',on);
 $('#builder h1').textContent=exam.sample?(isDoc?'Văn bản hành chính · A4':(exam.subject?'Văn phòng A4 · '+exam.subject:'Văn phòng A4 · Đa môn')):on?'Tiếng Anh '+exam.g+' · Giữa kỳ II':'Tiếng Anh '+exam.g+' · Đề tùy chỉnh';
 if($('#setupTitle'))$('#setupTitle').textContent=exam.sample?'Điều khiển Văn phòng':'Cấu hình Tiếng Anh';
 if($('#shareOfficeBtn'))$('#shareOfficeBtn').hidden=!exam.sample;
 if($('#examTabBtn span'))$('#examTabBtn span').textContent=isDoc?'Văn bản A4':'Đề thi';
 if($('#keyTabBtn'))$('#keyTabBtn').hidden=isDoc;
 const badgeEl=$('#docBadge');
 if(badgeEl){
  badgeEl.hidden=empty||(!isDoc&&!exam.qs?.length);
  if(!badgeEl.hidden)badgeEl.textContent=isDoc?('Văn bản A4 · '+exam.blocks.length+' mục'):((exam.sample&&exam.subject?exam.subject+' · ':'')+exam.qs.length+' câu · '+exam.mins+' phút · Mã '+exam.code);
 }
 if(route()==='builder'){
  const activeTab=exam.sample?'van-phong':'mon-hoc';
  $$('nav a').forEach(a=>{const active=a.dataset.page===activeTab;a.classList.toggle('current',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 }
 $('#exportList [data-do=docx]').hidden=on;
 $('#exportList [data-do=print]').hidden=on;
 $('#exportList label').hidden=on;
 $('#midDownloads').hidden=!on;
 if($('#dlStaffBox'))$('#dlStaffBox').hidden=isDoc;
 if($('#dlGroupStu'))$('#dlGroupStu').textContent=isDoc?'Xuất văn bản A4':'Bản học sinh';
 if($('#dlStuWord'))$('#dlStuWord').textContent=isDoc?'Tải Word chuẩn A4 (.docx)':'Tải Word học sinh (.docx)';
 if($('#dlStuPrint'))$('#dlStuPrint').textContent=isDoc?'In / Lưu PDF A4':'In / Lưu PDF học sinh';
 $('#sampleBatchDl').hidden=!(exam.sample&&!empty&&!isDoc);
 if(on&&!empty)prepareReadings(exam);
}
function setControls(set){return `${exam.focus?'<button class="focus-info" data-do="focusInfo" title="Xem trọng tâm ngữ pháp và thang điểm">Trọng tâm đề '+icon('help')+'</button>':'<strong>Cấu trúc đề</strong>'}<button class="pick-set" title="Chọn bộ đề" data-do="pickSet">${set<0?'Đề phối hợp':'Bộ '+(set+1)+' / '+paperPool(exam.g,oldPaper(exam))[0].length} ${icon('down')}</button>`}
function midFields(){
 if(exam.sample){sampleFields(exam);return}
 if(exam.outline){dcFields(exam);return}
 if(exam.byUnit&&!exam.units.length){emptyUnitFields();return}
 const labels=exam.focus?focusRanges:['1–5','6–10','11–15','16–22','23–24','25–28',writingSize(exam.g)+' từ'];
 const sections=(exam.byUnit?scopedNames(exam.g):partNames(exam.g,oldPaper(exam))).map((n,i)=>'<div class="section-entry"><button data-do="jump" data-v="'+i+'" class="section-jump"><span>'+n+'</span><small>'+labels[i]+'</small></button><button class="swap-part" data-do="midReplace" data-v="'+i+'" title="Đổi phần '+n+'" aria-label="Đổi phần '+n+'">'+icon('swap')+'</button></div>').join('');
 const set=exam.byUnit?0:currentSet(exam);
 const count=code=>exam.qs.filter(q=>q.level===code).length;
 $('#fields').innerHTML=`${gradePicker(exam.g,true)}${exam.byUnit?scopeField(exam):''}
 <div class="mid-config"><div class="split">
 <div><div class="label">Thời gian</div><button class="unit-btn" data-do="headerEdit">${icon('time')}<span>${exam.mins} phút</span>${icon('down')}</button></div>
 <div><div class="label">Mã đề</div><button class="unit-btn" data-do="headerEdit"><span>${esc(exam.code)}</span>${icon('pen')}</button></div>
 </div><button data-do="headerEdit" class="school-name" title="Sửa thông tin đầu đề">${icon('book')}<span>${esc(exam.school||'Thêm tên trường')}</span>${icon('pen')}</button>
 <div class="field-head">${exam.byUnit?'<strong>Cấu trúc đề</strong><button data-do="focusInfo" class="pick-set">Phạm vi từng câu '+icon('help')+'</button>':setControls(set)}</div>
 <div class="section-list">${sections}</div>
 <label class="checkline mid-check"><input id="midLevels" type="checkbox" ${exam.levels?'checked':''}>Hiện mức độ câu hỏi</label>
 <div class="level-summary" title="Nhận biết, thông hiểu, vận dụng">${['NB','TH','VD'].map((code,i)=>'<span class="t'+i+'">'+code+' · '+count(code)+'</span>').join('')}</div>
 <button class="remix" data-do="midShuffle">${icon('swap')}Đảo đáp án, giữ câu hỏi</button></div>`
}
const midText=s=>lines(s).replace(/\*\*([^*]+)\*\*/g,'<b><u>$1</u></b>').replace(/(\(\d+\)) *_+/g,'<b>$1&nbsp;_______</b>').replace(/\bNOT\b/g,'<b>NOT</b>');
function midPaper(e,key,printing=false){
 const parts=midPages(e,key),L=e.sample?sampleLayout(e):null;
 const studentPageCount=parts.length-(key?1:0)-(L?.answerSheet&&e.qs.some(q=>q.choices.length)?1:0);
 function edit(action,i,desc){return printing?'':' data-do="'+action+'" data-v="'+i+'" tabindex="0" role="button" title="'+desc+'"'}
 const out=parts.map((page,index)=>{
   let body='',isSpecialPage=false;
   for(const node of page){
     const {text,kind,item:q,block,section}=node;
     if(kind==='answersheet'||kind==='keytitle')isSpecialPage=true;
     const anchor=section!==undefined?' data-section="'+section+'"':'';
     const para=(cls,content,attr='')=>'<div class="mt-'+cls+'"'+anchor+attr+'>'+content+'</div>';
     switch(kind){
       case 'head':{
         const schoolTxt=(L?.dept?'<div>'+esc(L.dept)+'</div>':'')+'<b>'+esc(e.school)+'</b>';
         const leftCell=L?.logoData?'<div class="mt-head-logo"><img src="'+L.logoData+'" alt=""><div>'+schoolTxt+'</div></div>':schoolTxt;
         if(e.sample?.docMode){
           const topRow=L?.headerStyle==='official'
            ? '<table><tbody><tr><td>'+leftCell+'</td><td><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br><span class="sm-motto">Độc lập - Tự do - Hạnh phúc</span></td></tr></tbody></table>'
            : (e.school||L?.dept||L?.logoData?'<div class="sm-doc-org">'+leftCell+'</div>':'');
           body+=para('head mt-head-official',topRow+'<div class="sm-exam-banner sm-doc-banner"><b>'+esc(e.title||'VĂN BẢN HÀNH CHÍNH')+'</b>'+(e.year?'<span><i>'+esc(e.year)+'</i></span>':'')+'</div>',edit('headerEdit',0,'Sửa thông tin đầu trang'));
         }else if(L?.headerStyle==='official'){
           body+=para('head mt-head-official','<table><tbody><tr><td>'+leftCell+'</td><td><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br><span class="sm-motto">Độc lập - Tự do - Hạnh phúc</span></td></tr></tbody></table><div class="sm-exam-banner"><b>'+esc(e.title)+(e.year?' · NĂM HỌC '+esc(e.year):'')+'</b><span><b>MÔN:</b> '+esc(e.subject||'TIẾNG ANH '+e.g)+' &nbsp;·&nbsp; <b>MÃ ĐỀ: '+esc(e.code)+'</b> &nbsp;·&nbsp; <i>Thời gian: '+e.mins+' phút</i></span></div>',edit('headerEdit',0,'Chỉnh sửa thông tin đề'));
         }else{
           body+=para('head','<table><tbody><tr><td>'+leftCell+'</td><td><b>'+esc(e.title)+'<br>NĂM HỌC '+esc(e.year)+'</b></td></tr><tr><td>Đề kiểm tra có '+Math.max(1,studentPageCount)+' trang</td><td><b>MÔN:</b> '+esc(e.sample&&e.subject?e.subject:'TIẾNG ANH '+e.g)+' &nbsp; <b>MÃ ĐỀ: '+esc(e.code)+'</b><br><i>Thời gian: '+e.mins+' phút (không kể thời gian giao đề)</i></td></tr></tbody></table>',edit('headerEdit',0,'Chỉnh sửa thông tin đề'));
         }
         break;
       }
       case 'scorebox':body+='<div class="sm-scorebox"><table><tbody><tr><td><b>Điểm</b></td><td><b>Lời phê của giáo viên</b></td></tr></tbody></table></div>';break;
       case 'endmark':body+='<div class="sm-endmark">'+esc(text)+'</div>';break;
       case 'signbox':{
         const cnt=L?.signBox==='3col'?3:2;
         const titles=(L?.signTitles||['Người ra đề','Tổ trưởng chuyên môn','Ban Giám hiệu duyệt']).slice(0,cnt);
         body+='<div class="sm-signbox"><table><tbody><tr>'+titles.map(t=>'<td><b>'+esc(t)+'</b><small>(Ký và ghi rõ họ tên)</small></td>').join('')+'</tr></tbody></table></div>';
         break;
       }
       case 'answersheet':body+=sampleAnswerSheetHtml(e);break;
       case 'text':body+=para('text',text.split('\n').map(s=>'<p>'+midText(s)+'</p>').join(''),edit('midBlock',block,'Sửa bài đọc hoặc đổi cả nhóm câu'));break;
       case 'center':body+=para(kind,esc(text),block!==undefined?edit('midBlock',block,'Sửa bài đọc'):'');break;
       case 'source':body+=creditHTML(e.blocks[block]);break;
       case 'q':{
         let html='<b class="mt-label">'+midLabel(e,q)+'</b> ';
         if(e.outline||e.sample?q.ordering:(q.focus?q.n>=27:q.n===23||q.n===24))html+='<div>'+midText(q.q).replace(/(<br>)([a-f]\. )/g,'$1<b>$2</b>')+'</div>';
         else if(q.q)html+=midText(q.q);
         if(key&&q.dcKind&&!printing)html+=' <span class="dc-tag">'+dcFrom(q)+' · '+q.ref+(q.dcEdited?'*':'')+'</span>';
         if(key&&e.sample&&!printing&&q.origN)html+=' <span class="sm-tag-ref">Gốc: Câu '+q.origN+(q.origLetter?' ('+q.origLetter+')':'')+'</span>';
         if(!q.choices.length)html+='<div class="mt-answer">→ '+esc(q.prefix)+'<span></span></div>';
         else{
           const cols=midColumns(q,e);
           html+='<div class="mt-choices col'+cols+'">'+q.choices.map((s,i)=>'<div><span'+(key&&q.answer&&q.answer===s?' class="mt-right"':'')+'><b>'+ABCD[i]+'.</b> '+esc(s)+'</span></div>').join('')+'</div>'
         }
         body+=para('q'+(!q.standalone&&!q.q&&!L?.twoCol&&(q.sample||q.n<(q.junior||q.focus?16:11))&&midColumns(q,e)>1?' mt-inline':'')+(!q.choices.length?' mt-rewrite':''),html,edit('midQ',q.n,'Chỉnh sửa câu '+q.n));
         break
       }
       case 'ideas':body+=para('ideas','<table><tbody><tr>'+['pros','cons'].map(k=>'<td><b>'+unitHeading(e,k)+':</b>'+e.blocks[6][k].map(s=>'<p>– '+esc(s)+'</p>').join('')+'</td>').join('')+'</tr></tbody></table>',edit('midEssay',6,'Chỉnh sửa chủ đề và gợi ý'));break;
       case 'lines':body+=para('lines','<div></div>'.repeat(e.g<10?16:e.focus?18:19));break;
       case 'keytable':body+=para('table','<table><tbody>'+midKeyRows(e).map(row=>'<tr>'+row.map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('')+'</tbody></table>');break;
       case 'solution':body+=para(kind,'<b>'+node.n+'.</b> '+lines(text),edit('midQ',node.n,'Chỉnh sửa đáp án'));break;
       case 'rubric':body+=para(kind,'– '+esc(text));break;
       case 'model':body+=para(kind,lines(text),edit('midEssay',6,'Sửa bài viết mẫu'));break;
       default:body+=para(kind,esc(text),node.essay?edit('midEssay',6,'Sửa bài viết'):section!==undefined&&(e.sample||section<5)?edit('midBlock',section,'Sửa bài đọc'):'')
     }
   }
   let pageHead='',watermark='',footHtml='',extraCls='',extraStyle='',bodyCls='mt-body';
   if(L){
     if(L.twoCol&&!isSpecialPage)bodyCls+=' sm-two-col';
     if(L.watermark)watermark='<div class="sm-watermark" aria-hidden="true"><span>'+esc(L.watermark)+'</span></div>';
     if(L.headerText||L.headerLine)pageHead='<div class="sm-page-head'+(L.headerLine?' has-line':'')+'"><span>'+esc(L.headerText||'')+'</span></div>';
     const pNum=samplePageNumLabel(e,index+1,parts.length,key),fTxt=L.footerText||'';
     const lineCls=L.footerLine?(L.footerLineStyle==='double'?' sm-foot-double':L.footerLineStyle==='dashed'?' sm-foot-dashed':' sm-foot-line'):'';
     if(pNum||fTxt||L.footerLine){
       if(fTxt&&pNum)footHtml='<div class="mt-foot sm-foot-flex'+lineCls+'"><span>'+esc(fTxt)+'</span><span>'+esc(pNum)+'</span></div>';
       else footHtml='<div class="mt-foot sm-align-'+L.footerAlign+lineCls+'">'+esc(fTxt||pNum)+'</div>';
     }
     if(L.pageBorder==='single')extraCls+=' sm-border-single';
     else if(L.pageBorder==='double')extraCls+=' sm-border-double';
     if(L.marginPreset==='official')extraCls+=' sm-m-official';
     else if(L.marginPreset==='wide')extraCls+=' sm-m-wide';
     const lh=L.lineSpace==='tight'?1.12:L.lineSpace==='loose'?1.38:1.22;
     const fs=printing?L.fontSize+'pt':(L.fontSize/12).toFixed(3)+'em';
     const ff=L.fontFamily==='Times New Roman'?'"Times New Roman",Times,serif':L.fontFamily==='Cambria'?'Cambria,Georgia,serif':L.fontFamily+',Arial,sans-serif';
     extraStyle=' style="font-family:'+ff+';font-size:'+fs+';line-height:'+lh+'"';
   }else{
     footHtml='<div class="mt-foot">Trang '+(index+1)+'/'+parts.length+' - Mã đề thi '+esc(e.code)+(key?' - Giáo viên':'')+'</div>';
   }
   return '<section class="mt-page '+(e.outline||e.sample?'dc-page ':'')+'mt-page-'+(index+1)+(e.g<10?' mt-junior':e.focus?' mt-focus':'')+extraCls+'"'+extraStyle+'>'+watermark+pageHead+'<div class="'+bodyCls+'">'+body+'</div>'+footHtml+'</section>';
 }).join('');
 return out;
}
function midHeader(){
 modal(exam.sample?'Thông tin đề mẫu':'Thông tin đề giữa kỳ',input('Tên trường','school',exam.school,'maxlength="90"')+input('Tiêu đề','title',exam.title,'required maxlength="80"')+(exam.sample?input('Môn / Lớp','subject',exam.subject||('TIẾNG ANH '+exam.g),'required maxlength="60"'):'')+input('Năm học','year',exam.year,'required maxlength="20"')+'<div class="split">'+input('Mã đề','code',exam.code,'required maxlength="6" pattern="[A-Za-z0-9-]+"')+input('Thời gian (phút)','mins',exam.mins,'type="number" min="1" max="240" required')+'</div>','Áp dụng',v=>{
  if(!v.title.trim()||!v.year.trim())return 'Nhập tiêu đề và năm học.';
  Object.assign(exam,{school:v.school.trim(),title:v.title.trim(),year:v.year.trim(),code:v.code,mins:+v.mins,...(exam.sample&&v.subject?{subject:v.subject.trim()}:{})});render()
 })
}
function jumpPart(i){
 const dest=i===7?$('#paper .mt-page:last-child'):$('#paper [data-section="'+i+'"]');
 if(dest){
  const scroll=$('#canvas');
  if(scroll.scrollHeight>scroll.clientHeight+2){
   if(innerWidth<=920)$('#preview').scrollIntoView({block:'start'});
   scroll.scrollTo({top:scroll.scrollTop+dest.getBoundingClientRect().top-scroll.getBoundingClientRect().top-20,behavior:'smooth'});
  }else{
   dest.scrollIntoView({behavior:'smooth',block:'start'});
  }
 }
}
function midQuestion(n){
 const item=exam.qs[n-1],open=!item.choices.length,letters=exam.outline?!!item.ordering:exam.focus?n>=27:n===23||n===24;
 let s=exam.byUnit?'<p class="mid-excerpt">'+esc(scopedTopic(exam.g,item.u))+'</p>':'';
 s+=(exam.focus&&!exam.byUnit&&n<=10?'<p class="mid-excerpt">'+focusSkills[n-1]+'</p>':'')+'<div class="label">Mức độ</div>'+selectControl('editLevel',[['NB','Nhận biết (NB)'],['TH','Thông hiểu (TH)'],['VD','Vận dụng (VD)']],item.level,'','Mức độ câu hỏi');
 if(n<=15&&!item.standalone||exam.outline&&!item.q){
  let idx=exam.outline?exam.blocks.findIndex(b=>b.items.includes(item)):Math.floor((n-1)/5);
  let snippet=exam.blocks[idx].text.split(/(?<=[.!?])\s+/).find(t=>t.includes('('+n+')'));
  s+='<p class="mid-excerpt">'+midText(snippet||'')+'</p>'
 }else s+=input(letters?'Các câu cần sắp xếp':'Câu hỏi','q',item.q,'required rows="'+(letters?9:3)+'" maxlength="1800"',true);
 if(open)s+=input('Cụm từ cho sẵn ở dòng trả lời','prefix',item.prefix,'maxlength="90"')+input('Đáp án gợi ý','answer',item.answer,'required rows="2" maxlength="650"',true);
 else s+='<div class="label">Chọn phương án đúng</div><div class="option-grid mid-options">'+item.choices.map((v,i)=>'<div class="opt-edit"><label><input type="radio" value="'+i+'" name="answer" required '+(item.answer===v?'checked':'')+'> '+ABCD[i]+'</label><input class="control" aria-label="Đáp án '+ABCD[i]+'" name="opt'+i+'" value="'+esc(v)+'" maxlength="420" required></div>').join('')+'</div>';
 const alt=!exam.outline&&n<=15&&!item.standalone?'<button type="button" data-do="midBlock" data-v="'+Math.floor((n-1)/5)+'" class="subtle">Sửa bài đọc</button>':'';
 modal('Chỉnh sửa câu '+n,s,'Lưu thay đổi',v=>{
  const choices=item.choices.map((_,k)=>v['opt'+k].trim());
  if(choices.some(a=>!a)||new Set(choices.map(a=>a.toLowerCase())).size!==choices.length)return 'Nhập đủ bốn phương án khác nhau.';
  if((item.standalone||!exam.outline&&n>15)&&!v.q.trim()||open&&!v.answer.trim())return 'Không để trống câu hỏi hoặc đáp án.';
  if(v.q&&v.q.split('**').length%2===0)return 'Dùng đủ cặp ** để đánh dấu chữ gạch chân.';
  if(exam.outline&&v.q&&exam.qs.some(q=>q!==item&&dcNorm(q.q)===dcNorm(v.q)))return 'Đã có câu này trong đề.';
  if(item.dcKind&&(item.q!==v.q.trim()||item.choices.join()!==choices.join()||choices[+v.answer]!==item.answer))item.dcEdited=true;
  Object.assign(item,{level:$('#editLevel').value,choices,answer:open?v.answer.trim():choices[+v.answer]});
  if(v.q!==undefined)item.q=v.q.trim();if(open)item.prefix=v.prefix.trim();
  exam.edited=true;render();notify('Đã lưu câu '+n+'.')
 },alt,true)
}
function midReading(i){
 if(exam.outline){dcEditText(i);return}
 const x=exam.blocks[i],range=exam.focus?focusRanges[i]:i<3?(i*5+1)+'–'+(i*5+5):'16–22';
 const credit=i===2||i===3||i===4&&exam.focus;
 const body=(i!==0||exam.focus?input('Tiêu đề','title',x.title,'required maxlength="110"'):'')+input('Nội dung','text',x.text,'required rows="13" maxlength="5300"',true)+'<p class="muted">'+(i<3?'Giữ đủ số thứ tự của chỗ trống, ví dụ ('+(i*5+1)+') _______.':'Dùng **hai dấu sao** để in đậm và gạch chân từ hoặc câu được hỏi.')+' Sau khi sửa, hãy kiểm tra lại câu '+range+'.</p>'+(credit?creditFields(x):'');
 modal('Bài đọc · Câu '+range,body,'Lưu thay đổi',v=>{
  let txt=v.text.trim();
  if(!txt||(i>0||exam.focus)&&!v.title.trim())return 'Hãy nhập đầy đủ nội dung.';
  if(i<3){
   const numbers=Array.from(txt.matchAll(/\((\d+)\)\s*_+/g),m=>+m[1]);
   if(numbers.length!==5||numbers.some((n,j)=>n!==5*i+j+1))return 'Cần đủ 5 chỗ trống đánh số '+range+', theo đúng thứ tự.';
  }
  if(txt.split('**').length%2===0)return 'Kiểm tra các cặp ** đánh dấu gạch chân.';
  if(credit){const source=editCredit(v);if(typeof source==='string')return source;x.source=source}
  x.text=txt.replace(/\((\d+)\)\s*_+/g,'($1) _______');if(i||exam.focus)x.title=v.title.trim();exam.edited=true;render()
 },'<button type="button" class="subtle" data-do="midReplace" data-v="'+i+'">Đổi bài và câu hỏi</button>',true)
}
function midEssay(){
 const x=exam.blocks[6],g=exam.g,[low,high]=writingRange(g);
 modal('Viết đoạn văn',input(exam.byUnit&&!x.benefits?'Chủ đề sau “about”':exam.focus?'Tên phát minh sau “the benefits of”':g<10?'Chủ đề sau “about”':'Chủ đề sau “the pros and cons of”','topic',x.topic,'required maxlength="200"')+['pros','cons'].map(k=>input(unitHeading(exam,k)+' · Mỗi ý một dòng',k,x[k].join('\n'),'required rows="4" maxlength="1000"',true)).join('')+input('Đoạn văn mẫu ('+writingSize(g)+' từ)','model',x.model,'required rows="6" maxlength="2600"',true)+'<p id="wordCount" class="muted">'+wordCount(x.model)+' từ</p>','Lưu thay đổi',v=>{
  const wc=wordCount(v.model);if(wc<low||wc>high)return 'Đoạn văn mẫu cần '+writingSize(g)+' từ. Hiện có '+wc+' từ.';
  if(Object.values(v).some(s=>!s.trim()))return 'Vui lòng nhập đủ các mục.';
  x.topic=v.topic.trim().replace(/\.$/,'');x.pros=v.pros.split('\n').map(s=>s.trim()).filter(Boolean);x.cons=v.cons.split('\n').map(s=>s.trim()).filter(Boolean);x.model=v.model.trim();exam.edited=true;render()
 },'<button type="button" class="subtle" data-do="midReplace" data-v="6">Đổi chủ đề</button>',true);
 $('[name=model]').oninput=evt=>$('#wordCount').textContent=wordCount(evt.target.value)+' từ'
}
function remixMid(onlyOrder){
 if(onlyOrder){
  exam.qs.filter(q=>q.choices.length).forEach(q=>{let opts=rand(q.choices);if(opts.indexOf(q.answer)===q.choices.indexOf(q.answer))opts.push(opts.shift());q.choices=opts});
 }else{
  const next=nextSections(exam);
  exam.cycle=(exam.cycle||0)+1;
  loadMid(exam,next);exam.edited=false;
 }
 exam.code=String((parseInt(exam.code,10)||Number(midCode(exam.g,oldPaper(exam))))%(exam.focus?9999:999)+1).padStart(3,'0');exam.savedId='';exam.name='';
 answerTab=false;render(true);if(innerWidth<=920)$('#preview').scrollIntoView({behavior:'smooth'});
 notify((onlyOrder?'Đã đảo phương án':'Đã tạo đề giữa kỳ II')+' · Mã '+exam.code)
}
function midPrint(key){
 $('#printout').innerHTML=midPaper(exam,key,true);
 const old=document.title;document.title=exam.sample?.docMode?('Van-ban-A4'):exam.sample?('De-mau-'+exam.code+(key?'-Giao-vien':'-Hoc-sinh')):'E'+exam.g+'-Giua-Ky-II-'+exam.code+(key?'-Giao-vien':'-Hoc-sinh');window.print();document.title=old;
}
function midHelp(){
 modal('Mẫu giữa kỳ II lớp '+exam.g,'<ol class="guide"><li>Chọn THCS (lớp 6–9) hoặc THPT (lớp 10–12). Mỗi lớp có sáu bộ bài và bản nháp riêng trên trình duyệt này.</li><li>Chọn phần bên trái để đến bài đọc, câu hỏi hoặc đoạn văn. Bấm vào nội dung trên đề để chỉnh sửa.</li><li>'+(exam.focus?'Đề gồm 10 câu ngữ pháp, 16 câu đọc hiểu, 2 câu sắp xếp và bài viết về lợi ích của một phát minh. Độ dài ':'Đề gồm 24 câu trắc nghiệm, 4 câu viết lại và 1 bài viết ')+writingSize(exam.g)+' từ. Có thể ẩn nhãn nhận biết (NB), thông hiểu (TH), vận dụng (VD).</li><li><b>Tạo đề mới</b> ưu tiên nội dung chưa dùng trong lượt hiện tại. Sau khi hết sáu bộ, hệ thống phối lại các phần theo thứ tự mới. Dùng nút đổi cạnh từng phần để xem và chọn bài khác. Muốn giữ nguyên nội dung, dùng <b>Đảo đáp án, giữ câu hỏi</b>. Cả hai thao tác đều tạo mã đề mới.</li><li>Chọn <b>Đáp án</b> để xem đáp án tô vàng. Trang cuối có gợi ý chấm và bài viết mẫu.</li><li>Khi xuất, chọn đúng bản học sinh hoặc giáo viên. Kiểm tra phân trang sau khi sửa nội dung dài.</li></ol>',null,null,'',true)
}
function midHandle(action,i,rawVal){
 if(exam.sample&&sampleHandle(action,i,rawVal))return true;
 if(exam.byUnit&&scopedAction(action,i))return true;
 switch(action){
  case 'midGrade':
   if(i!==exam.g&&midGrades.includes(i)){
    templateMode(true,i,oldPaper(exam),false);
    history.replaceState(null,'',midHash(i));render(true);
   }
   break;
  case 'focusInfo':focusInfo();break;
  case 'jump':jumpPart(i);break;
  case 'midQ':midQuestion(i);break;
  case 'midBlock':midReading(i);break;
  case 'midEssay':midEssay();break;
  case 'midReplace':partPicker(i);break;
  case 'pickSet':pickSet();break;
  case 'useSet':useSet(i);break;
  case 'openParts':openParts(i);break;
  case 'midShuffle':remixMid(true);break;
  case 'headerEdit':midHeader();break;
  case 'reset':confirmAction('Đặt lại đề giữa kỳ II?','Khôi phục đề lớp '+exam.g+' mã '+midCode(exam.g,oldPaper(exam))+' theo mẫu. Các đề đã lưu trong kho vẫn được giữ.','Đặt lại',()=>{exam=newMid(exam.g,0,oldPaper(exam));answerTab=false;zoom=100;render(true)});break;
  case 'generate':guardDraft(()=>remixMid(false));break;
  case 'midDownload':downloadDoc(exam,!!i);notify(i?'Đã tạo bản giáo viên kèm đáp án.':'Đã tạo bản học sinh, không kèm đáp án.');break;
  case 'midPrint':midPrint(!!i);break;
  case 'quickprint':midPrint(answerTab);break;
  case 'help':midHelp();break;
  default:return false
 }
 return true;
}
function bindMid(){
 function switchMode(mode){
   if(mode==='sample'){
    exam=readSampleDraft();answerTab=false;zoom=100;
    history.replaceState(null,'','#van-phong');render(true);
    return;
   }
   if(mode==='outline'){syncTemplateSelect();openOutline();return}
   if(mode==='scoped'&&exam.outline){dcLeave();return}
   templateMode(true,exam.g,false,mode==='scoped');
   history.replaceState(null,'',midHash(exam.g));render(true);
 }
 $('#templateSelect').onchange=ev=>switchMode(ev.target.value);
 $$('#engModes [data-mode]').forEach(btn=>btn.onclick=()=>switchMode(btn.dataset.mode));
 $$('#officeModes [data-omode]').forEach(btn=>btn.onclick=()=>setSampleOfficeMode(btn.dataset.omode));
 document.addEventListener('change',ev=>{if(ev.target.id==='midLevels'){exam.levels=ev.target.checked;render()}});
 if(location.hash==='#van-phong'||location.hash==='#de-mau'||(!location.hash&&get('lastMode','sample')==='sample')){exam=readSampleDraft();answerTab=false;zoom=100}
 else if(linkedGrade()||get('lastMode','sample')==='mid'||!exam)templateMode(true,linkedGrade()||lastMidGrade())
}

