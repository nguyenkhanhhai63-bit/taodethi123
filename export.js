// WordprocessingML export, kept client-side so drafts never leave the browser.
function storedZip(files){
 const encode=s=>new TextEncoder().encode(s);
 const num=(n,l)=>Uint8Array.from({length:l},(_,k)=>(n>>>(8*k))&255);
 const short=n=>num(n,2),long=n=>num(n,4);
 const join=(...arrays)=>{
   let bytes=new Uint8Array(arrays.reduce((l,a)=>l+a.length,0)),o=0;
   for(const arr of arrays){bytes.set(arr,o);o+=arr.length}return bytes;
 };
 function crc32(bytes){
   let n=0xffffffff;
   for(let v of bytes){n^=v;for(let b=0;b<8;b++)n=(n>>>1)^((n&1)?0xedb88320:0)}
   return (n^0xffffffff)>>>0;
 }
 let blocks=[],central=[],offset=0;
 for(const [path,xml] of Object.entries(files)){
   const name=encode(path),data=xml instanceof Uint8Array?xml:encode(xml);
   const fields=join(short(20),short(2048),short(0),short(0),short(33),long(crc32(data)),long(data.length),long(data.length),short(name.length),short(0));
   const block=join(long(0x04034b50),fields,name,data);
   blocks.push(block);
   central.push(join(long(0x02014b50),short(20),fields,short(0),short(0),short(0),long(0),long(offset),name));
   offset+=block.length;
 }
 let table=join(...central);
 return join(...blocks,table,long(0x06054b50),short(0),short(0),short(blocks.length),short(blocks.length),long(table.length),long(offset),short(0))
}
function makeDocument(e,withKey=false){
 if(e.mid)return midDoc(e,withKey);
 const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const pack='http://schemas.openxmlformats.org/package/2006/relationships';
 const clean=s=>esc(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'');
 const run=(s,b=false,i=false,size=24)=>'<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>'+(b?'<w:b/>':'')+(i?'<w:i/>':'')+'<w:sz w:val="'+size+'"/></w:rPr><w:t xml:space="preserve">'+clean(s).replaceAll('\n','</w:t><w:br/><w:t xml:space="preserve">')+'</w:t></w:r>';
 const tab='<w:r><w:tab/></w:r>';
 function para(s,{before=0,after=32,align='left',keep=false,page=false,tabs=[],line=246,border=false}={}){
   return '<w:p><w:pPr>'+(keep?'<w:keepNext/>':'')+'<w:keepLines/>'+(page?'<w:pageBreakBefore/>':'')+(border?'<w:pBdr><w:bottom w:val="single" w:sz="5" w:space="4" w:color="777777"/></w:pBdr>':'')+(tabs.length?'<w:tabs>'+tabs.map(n=>'<w:tab w:val="left" w:pos="'+n+'"/>').join('')+'</w:tabs>':'')+'<w:spacing w:before="'+before+'" w:after="'+after+'" w:line="'+line+'" w:lineRule="auto"/><w:jc w:val="'+align+'"/></w:pPr>'+s+'</w:p>'
 }
 const urls=[];
 let body='';
 const add=(s,cfg)=>body+=para(s,cfg);
 function heading(key){
   if(e.school)add(run(e.school,true,false,23),{keep:true,page:key});
   add(run(key?'ĐÁP ÁN':titleOf(e),true,false,29),{align:'center',keep:true,page:key&&!e.school});
   add(run('Môn: Tiếng Anh – Lớp '+e.g,true, false,25),{align:'center',keep:true});
   add(run(scopeOf(e)+(e.title||key?' · '+e.mins+' phút':''),false,true),{align:'center',keep:true});
   add((key?'':run('Họ và tên: ...........................................................    Lớp: ............')+tab)+run('Mã đề: '+e.code,true),{align:key?'center':'left',tabs:[7900],before:70,after:110,keep:true,border:true});
 }
 heading(false);
 for(const s of sections(e)){
   add(run(s.title,true),{before:90,keep:true});add(run(s.dir,false,true),{keep:true});
   for(const {q,n,passage} of s.qs){
     if(passage){
       add(run(passage),{align:'both',keep:true,before:60,after:10});
       add(wordCredit(q,urls,(s,italic)=>run(s,false,italic,22)),{align:'right',keep:true,after:35});
     }
     add(run('Question '+n+'. ',true)+run(q.q),{before:60,keep:true});
     if(!q.choices.length){
       let lines=q.q.startsWith('Write two')?2:1;
       for(let l=0;l<lines;l++)add(run('.'.repeat(108)),{before:65,keep:l<lines-1});
     }else{
       let max=Math.max(...q.choices.map(c=>c.length)),perLine=max<=14?4:max<=34?2:1;
       for(let i=0;i<4;i+=perLine){
         const choices=q.choices.slice(i,i+perLine).map((v,k)=>run(ABCD[i+k]+'. ',true)+run(v)).join(tab);
         add(choices,{tabs:perLine===4?[2500,5000,7500]:perLine===2?[5000]:[],keep:i+perLine<4});
       }
     }
   }
 }
 add(run('— THE END —',true,false,22),{align:'center',before:100});
 if(withKey){
   heading(true);
   for(const s of sections(e)){
     add(run(s.title+(s.t===3?' – Đáp án gợi ý':''),true),{before:170,after:70,keep:true});
     for(const {q,n} of s.qs)add(run(n+'. '+(q.choices.length?letter(q)+'. ':''),true)+run(q.answer),{after:55});
   }
 }
 body+='<w:sectPr><w:footerReference w:type="default" r:id="rId1"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="850" w:right="965" w:bottom="850" w:left="965" w:header="370" w:footer="390" w:gutter="0"/></w:sectPr>';
 return wordPackage(body,para(run('Mã đề '+e.code+'   ·   Trang ',false,false,20)+'<w:fldSimple w:instr="PAGE"/><w:r><w:t>/</w:t></w:r><w:fldSimple w:instr="NUMPAGES"/>',{align:'right'}),xml,ns,rel,pack,urls);
}
function wordPackage(body,foot,xml,ns,rel,pack,urls=[],head='',media=null){
 const links=urls.map((url,i)=>'<Relationship Id="rId'+(i+2)+'" Type="'+rel+'/hyperlink" Target="'+esc(url)+'" TargetMode="External"/>').join('');
 const headOverride=head?'<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>':'';
 const headRel=head?'<Relationship Id="rIdH1" Type="'+rel+'/header" Target="header1.xml"/>':'';
 const imgDefault=media?'<Default Extension="png" ContentType="image/png"/>':'';
 const imgRel=media?'<Relationship Id="rIdImg1" Type="'+rel+'/image" Target="media/logo.png"/>':'';
 const imgNs=media?' xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"':'';
 const pkg={
   '[Content_Types].xml':xml+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+imgDefault+'<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'+headOverride+'</Types>',
   '_rels/.rels':xml+'<Relationships xmlns="'+pack+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="word/document.xml"/></Relationships>',
   'word/_rels/document.xml.rels':xml+'<Relationships xmlns="'+pack+'"><Relationship Id="rId1" Type="'+rel+'/footer" Target="footer1.xml"/>'+headRel+imgRel+links+'</Relationships>',
   'word/footer1.xml':xml+'<w:ftr xmlns:w="'+ns+'">'+foot+'</w:ftr>',
   'word/document.xml':xml+'<w:document xmlns:w="'+ns+'" xmlns:r="'+rel+'"'+imgNs+'><w:body>'+body+'</w:body></w:document>'
 };
 if(head)pkg['word/header1.xml']=xml+'<w:hdr xmlns:w="'+ns+'">'+head+'</w:hdr>';
 if(media)pkg['word/media/logo.png']=media;
 return storedZip(pkg)
}
function downloadDoc(e,key){
 const blob=new Blob([makeDocument(e,key)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
 const slug=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'');
 const subTag=e.sample&&e.subject?slug(e.subject)+'-':'';
 let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=e.sample?.docMode?('Van-ban-'+(slug(e.title)||'A4')+'.docx'):e.sample?('De-'+subTag+'Ma-'+e.code+(key?'-Giao-vien':'-Hoc-sinh')+'.docx'):e.mid?('E'+e.g+'-Giua-Ky-II-'+e.code+(key?'-Giao-vien':'-Hoc-sinh')+'.docx'):'De-tieng-Anh-'+e.g+'-'+e.code+(key?'-kem-dap-an':'')+'.docx';
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
