// Client-side import. Never execute embedded content or follow document links.
const outlineFiles=(()=>{
 const fail=m=>{throw Error(m)};
 const buf=(a,i,n)=>i<0||n<0||i+n>a.length?fail('Tệp thiếu dữ liệu. Hãy dùng DOCX hoặc PDF.'):a.subarray(i,i+n);
 const view=a=>new DataView(a.buffer,a.byteOffset,a.byteLength);
 const decode=(a,e='utf-8')=>new TextDecoder(e).decode(a);
 async function docx(a){
   const v=view(a),s=i=>v.getUint16(i,true),l=i=>v.getUint32(i,true);
   let end=a.length-22;
   while(end>=0&&end>=a.length-65557&&l(end)!==0x06054b50)end--;
   if(end<0||l(end)!==0x06054b50)fail('Không mở được DOCX. Hãy lưu lại file không có mật khẩu.');
   let pos=l(end+16);
   for(let i=0;i<s(end+10);i++){
     if(l(pos)!==0x02014b50)break;
     if(decode(buf(a,pos+46,s(pos+28)))==='word/document.xml'){
       const local=l(pos+42);
       if(s(pos+8)&1||l(pos+24)>12582912||![0,8].includes(s(pos+10)))fail('Word bị khoá hoặc quá lớn. Hãy xuất sang PDF.');
       let raw=buf(a,local+30+s(local+26)+s(local+28),l(pos+20));
       if(s(pos+10)===8){
         const reader=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
         let n=0,parts=[];
         while(true){
           const {done,value}=await reader.read();if(done)break;
           n+=value.length;if(n>12582912){await reader.cancel();fail('Hãy chia nhỏ tài liệu.')}
           parts.push(value);
         }
         raw=new Uint8Array(await new Blob(parts).arrayBuffer());
       }
       const xml=decode(raw);if(/<!DOCTYPE/i.test(xml))fail('Cấu trúc Word không được hỗ trợ.');
       const doc=new DOMParser().parseFromString(xml,'application/xml');
       const tags=(t,k)=>Array.from(t.getElementsByTagNameNS('*',k));
       let auto=0;
       return tags(doc,'p').map(p=>{
         let line='';
         for(const r of tags(p,'r')){
           let txt=Array.from(r.children,x=>x.localName==='t'?x.textContent:x.localName==='br'?'\n':x.localName==='tab'?' ':'').join('');
           const isRed=tags(r,'color').some(x=>{
             const c=(x.getAttribute('w:val')||'').trim();
             if(!/^[0-9a-f]{6}$/i.test(c))return false;
             const rr=parseInt(c.slice(0,2),16),gg=parseInt(c.slice(2,4),16),bb=parseInt(c.slice(4,6),16);
             return rr>=140&&gg<=85&&bb<=85;
           });
           const mark=isRed||['highlight','u'].some(tag=>tags(r,tag).some(x=>!['none','0','false'].includes(x.getAttribute('w:val'))));
           if(mark&&/^\s*[A-D](?:[.)：:]|\s*$)/.test(txt)&&!/\*\s*$/.test(line))txt=txt.replace(/[A-D]/,'*$&');
           line+=txt;
         }
         if(tags(p,'numPr').length&&line.trim()&&!/^\s*(?:[A-D]|\d+)[.:)]/.test(line))line=(++auto)+'. '+line;
         return line.trim();
       }).filter(Boolean).join('\n');
     }
     pos+=46+s(pos+28)+s(pos+30)+s(pos+32);
   }
   fail('Không tìm thấy văn bản Word. Nếu là bản quét, hãy nhập ảnh hoặc PDF.');
 }
 // Word 97–2003 binary documents, only decode text pieces.
 function doc(a){
   const d=view(a),u=i=>d.getUint32(i,true),word=i=>d.getUint16(i,true);
   if(a.length<512||u(0)!==0xe011cfd0)fail('Định dạng DOC này chưa hỗ trợ. Hãy lưu lại dưới dạng DOCX hoặc PDF.');
   const sector=2**word(30),mini=2**word(32);
   if(![512,4096].includes(sector)||mini!==64)fail('Không đọc được cấu trúc DOC.');
   const block=i=>buf(a,(i+1)*sector,sector);
   const numbers=b=>{const v=view(b);return Array.from({length:b.length/4},(_,i)=>v.getUint32(i*4,true))};
   const fat=numbers(buf(a,76,436)).slice(0,u(44)).filter(i=>i<0xfffffffa).flatMap(i=>numbers(block(i)));
   const chain=(i,table=fat,read=block,cap=a.length)=>{
     const seen=new Set(),out=[];let n=0;
     while(i<table.length&&i<0xfffffffa&&!seen.has(i)&&n<cap){
       seen.add(i);const b=read(i);out.push(b);n+=b.length;i=table[i];
     }
     const data=new Uint8Array(n);let p=0;for(const b of out){data.set(b,p);p+=b.length}
     return data.subarray(0,cap);
   };
   const dir=chain(u(48)),dv=view(dir),entries=new Map();
   for(let p=0;p+128<=dir.length;p+=128){
     const n=dv.getUint16(p+64,true);
     if(n>2&&n<=64)entries.set(decode(buf(dir,p,n-2),'utf-16le'),[dv.getUint32(p+116,true),dv.getUint32(p+120,true)]);
   }
   function stream(name){
     const entry=entries.get(name);if(!entry)fail('DOC được bảo vệ hoặc thiếu văn bản. Hãy xuất file DOCX.');
     const [start,len]=entry;
     if(len>=u(56)||name==='Root Entry')return chain(start,fat,block,len);
     const pack=stream('Root Entry');
     return chain(start,numbers(chain(u(60))),i=>buf(pack,i*mini,mini),len);
   }
   const w=stream('WordDocument'),f=view(w),flags=f.getUint16(10,true);
   if(flags&0x100)fail('Hãy bỏ mật khẩu trước khi nhập.');
   const tbl=stream(flags&0x200?'1Table':'0Table'),v=view(tbl);
   let p=f.getUint32(418,true),text='';
   while(tbl[p]===1)p+=3+v.getUint16(p+1,true);
   if(tbl[p]!==2)fail('Không tách được DOC. Hãy lưu lại sang DOCX hoặc PDF.');
   const count=(v.getUint32(p+1,true)-4)/12;p+=5;
   if(!Number.isInteger(count)||count>50000)fail('Tài liệu DOC quá phức tạp.');
   for(let i=0;i<count;i++){
     const start=v.getUint32(p+i*4,true),end=v.getUint32(p+i*4+4,true);
     const address=v.getUint32(p+(count+1)*4+i*8+2,true),compact=!!(address&0x40000000);
     text+=decode(buf(w,(address&0x3fffffff)/(compact?2:1),(end-start)*(compact?1:2)),compact?'windows-1252':'utf-16le');
     if(text.length>500000)fail('Hãy chia nhỏ nội dung tài liệu.');
   }
   return text.replace(/[\r\u0007\u000b\u000c]/g,'\n').replace(/\u0013[^\u0014\u0015]*[\u0014\u0015]/g,'').replace(/[\x00-\x08\x0e-\x1f]/g,'');
 }
 function linesFromPdf(items){
   const rows=[];
   for(const t of items){
     if(!t.str?.trim())continue;
     const [,,,h,x,y]=t.transform,row=rows.slice(-6).find(r=>Math.abs(y-r.y)<Math.max(2,Math.abs(h)*.28));
     const entry={x,str:t.str,width:t.width,h:Math.abs(h)};
     if(row)row.parts.push(entry);else rows.push({y,parts:[entry]});
   }
   return rows.sort((a,b)=>b.y-a.y).map(r=>r.parts.sort((a,b)=>a.x-b.x).map((t,i,list)=>((i&&t.x>list[i-1].x+list[i-1].width+Math.max(.5,t.h*.1))?' ':'')+t.str).join('')).join('\n');
 }
 // A scan can merge "to help" into one word. Only split at a measured
 // word-sized gap, so genuine words like "today" stay intact.
 function scanText(data){
   const lines=data.blocks?.flatMap(b=>b.paragraphs.flatMap(p=>p.lines));
   if(!lines?.length)return data.text;
   return lines.map(line=>{
     let text=line.text.trim(),pos=0;
     for(const w of line.words||[]){
       const word=w.text.trim(),index=text.indexOf(word,pos);
       if(index<0)continue;
       pos=index+word.length;
       const match=word.match(/^((?:[ABCD][.):-])?(?:to|is|was|are|were|has|have|had|be|been|will|would|should|can|could|must|may|might|do|does|did|not))([a-z]{2,})$/i);
       if(!match||!w.symbols?.length)continue;
       const symbols=w.symbols.filter(s=>s.text.trim()),at=match[1].length;
       if(symbols.map(s=>s.text).join('')!==word||!symbols[at])continue;
       const gap=symbols[at].bbox.x0-symbols[at-1].bbox.x1;
       if(gap<Math.max(3,(w.bbox.y1-w.bbox.y0)*.28))continue;
       text=text.slice(0,index+at)+' '+text.slice(index+at);pos++;
     }
     return text;
   }).join('\n');
 }
 async function recognize(canvas,ctx){
   ctx.ocr=true;
   if(!ctx.worker){
     ctx.report('Đang mở bộ nhận dạng tiếng Anh…');
     if(!window.Tesseract)await new Promise((ok,bad)=>{
       const script=document.createElement('script');script.src='reader/tesseract.min.js';
       script.onload=ok;script.onerror=()=>bad(Error('Không tải được bộ nhận dạng ảnh.'));document.head.append(script)
     });
     const path=new URL('reader/',location.href).href;
     ctx.worker=await window.Tesseract.createWorker('eng',1,{
       workerPath:path+'worker.min.js',workerBlobURL:false,corePath:path+'tesseract-core-lstm.js',langPath:path.slice(0,-1),
       logger:event=>{if(event.status==='recognizing text')ctx.report('Đọc chữ trên ảnh · '+Math.round(event.progress*100)+'%')},errorHandler:()=>{}
     });
     await ctx.worker.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});
   }
   return scanText((await ctx.worker.recognize(canvas,{},{text:true,blocks:true})).data);
 }
 async function pdf(data,ctx){
   const lib=await import('./reader/pdf.min.mjs');
   lib.GlobalWorkerOptions.workerSrc=new URL('reader/pdf.worker.min.mjs',location.href).href;
   const job=lib.getDocument({data,isEvalSupported:false,useSystemFonts:true,wasmUrl:new URL('reader/wasm/',location.href).href});
   let pages=[];
   try{
     const doc=await job.promise;
     if(doc.numPages>60)fail('Hãy chia PDF thành các phần tối đa 60 trang.');
     for(let i=1;i<=doc.numPages&&!ctx.cancelled;i++){
       ctx.report('Trang '+i+' / '+doc.numPages);
       const page=await doc.getPage(i);
       let text=linesFromPdf((await page.getTextContent()).items);
       if(text.replace(/\s/g,'').length<32){
         const dim=page.getViewport({scale:1}),vp=page.getViewport({scale:Math.min(3,2550/Math.max(dim.height,dim.width))});
         const canvas=document.createElement('canvas');canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);
         await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
         text=await recognize(canvas,ctx);canvas.width=0;
       }
       pages.push(text);page.cleanup();
     }
   }finally{await job.destroy()}
   return pages.join('\n');
 }
 async function extract(file,ctx){
   if(file.size>25*1024*1024)fail('Mỗi tệp tối đa 25 MB. Hãy chia nhỏ tài liệu.');
   const ext=file.name.toLowerCase().split('.').pop();
   if(['jpg','jpeg','png','webp','bmp'].includes(ext)){
     const img=await createImageBitmap(file),canvas=document.createElement('canvas');
     const scale=Math.min(2,2700/Math.max(img.width,img.height));
     canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
     const c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);c.drawImage(img,0,0,canvas.width,canvas.height);img.close();
     return recognize(canvas,ctx);
   }
   const a=new Uint8Array(await file.arrayBuffer());
   if(ext==='docx'||ext==='doc'&&a[0]===80)return docx(a);
   if(ext==='doc')return doc(a);
   if(ext==='pdf')return pdf(a,ctx);
   if(ext==='txt')return decode(a);
   fail('Hãy dùng Word, PDF, ảnh hoặc TXT.');
 }
 return {extract,doc,docx,linesFromPdf};
})();

