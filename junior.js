// Lower-secondary tasks. Grade.Unit pairs select the cloze and full reading, respectively.
// Every cloze marks its intended answer first. Store a reproducible permutation
// so saved paper codes, the bank preview and individual Word files agree.
const juniorPools={};
const writingLimits={6:[40,60],7:[60,80],8:[80,100],9:[100,120]};
const writingRange=g=>writingLimits[g]||[150,180];
const writingSize=g=>writingRange(g).join('–');
const studentPages=g=>g<10?3:4;
const gradeGroups=[[6,7,8,9],[10,11,12]];
function gradePicker(g,mid){
 return '<div class="grade-picker'+(mid?' mid-grade':'')+'" role="group" aria-label="Khối lớp">'+gradeGroups.map((grades,i)=>
  '<div class="grade-row"><span>'+(i?'THPT':'THCS')+'</span>'+grades.map(v=>'<button data-do="'+(mid?'midGrade':'grade')+'" data-v="'+v+'" class="'+(g===v?'selected':'')+'" aria-pressed="'+(g===v)+'">Lớp '+v+'</button>').join('')+'</div>').join('')+'</div>';
}
function ideaTitle(g,k){return g<10?(k==='pros'?'Key details':'Your ideas'):k.toUpperCase()}
function juniorMid(g,source){
 const pool=Array.from({length:7},()=>[]);
 source.trim().split(/\n\s*\n/).forEach((form,k)=>{
  let state=5851+g*97+k*313;
  function mix(values){
   const a=values.slice();
   for(let i=a.length-1;i>0;i--){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    const j=Math.floor((state/4294967296)*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
   }
   return a;
  }
  const keys=mix(Array.from({length:24},(_,j)=>j%4));
  let n=0;
  function mc(options,stem){
   const pos=keys[n++],choices=mix(options.slice(1));
   choices.splice(pos,0,options[0]);
   return ['ABCD'[pos],...(stem?[stem]:[]),...choices];
  }
  const lines=form.trim().split('\n').map(t=>t.trim());
  for(let i=0;i<2;i++){
   const [label,s]=lines.shift().split('~'),items=[];
   const text=s.replace(/\[([^\]]+)\]/g,(_,group)=>{
    items.push(mc(group.split('|')));
    return '('+n+') _______';
   });
   pool[i].push({label,title:i?label:'',text,items});
  }
  const [gapId,readingId]=lines.shift().split('|');
  const [cg,cu]=gapId.split('.'),[rg,ru]=readingId.split('.');
  const [title,raw,url]=unitCloze[cg][cu-1],gaps=[];
  const text=gapText(raw,cu,(_,stem,opts)=>{gaps.push(mc(opts));return {n}});
  pool[2].push({label:title,title,text,items:gaps,source:externalSource(url)});
  const reading=unitReading(rg,ru);
  const questions=reading.data.map(([q,...opts])=>mc(opts,q));
  pool[3].push({label:reading.title,title:reading.title.toUpperCase(),text:reading.text,items:questions,source:reading.source});
  const orders=lines.splice(0,2).map(line=>{
   const [name,...parts]=line.split('|');
   const seq=parts.map((_,i)=>'abcde'[i]);
   const code=v=>v.join('-');
   let key;
   do{key=mix(seq)}while(code(key)===code(seq));
   const opts=new Set([code(key)]);
   while(opts.size<4)opts.add(code(mix(seq)));
   const stem=seq.map(c=>c+'. '+parts[key.indexOf(c)]).join('\n');
   return {name,item:mc([...opts],stem)};
  });
  pool[4].push({label:orders.map(o=>o.name).join(' · '),items:orders.map(o=>o.item)});
  const items=lines.splice(0,4).map(line=>{
   const [q,prefix,end]=line.split('|');return [q,prefix+' '+end,prefix];
  });
  pool[5].push({label:items.slice(0,2).map(x=>x[2]+' …').join(' · '),items});
  const [topic,a,b,c,d]=lines.shift().split('|');
  pool[6].push({topic,pros:[a,b],cons:[c,d],model:lines.shift()});
 });
 juniorPools[g]=pool;
}
