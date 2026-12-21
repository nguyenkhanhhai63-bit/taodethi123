// Credits travel with the passage through selection, editing, shuffling and export.
const archivedCredit={name:'Archived exercise without an external source',url:'',adapted:false};
const teacherCredit={name:'Teacher-provided text',url:'',adapted:false};
function sourceLink(value){
 const url=String(value||'').trim();
 const parts=url.match(/^https?:\/\/([a-z\d-]+(?:\.[a-z\d-]+)*\.[a-z]{2,})(?::\d{1,5})?(?:[/?#][^\s<>"\\]*)?$/i);
 if(!parts)return '';
 const host=parts[1].toLowerCase().replace(/^www\./,'');
 if(host===String(location.hostname||'').toLowerCase().replace(/^www\./,'')||/(^|\.)(chatgpt\.site|localhost)$/.test(host)||/#bai-doc-/i.test(url))return '';
 return url;
}
function externalSource(value){
 const url=sourceLink(value);
 if(!url)throw Error('Bài đọc còn thiếu đường dẫn đến bài gốc.');
 return {name:url.split('/')[2].replace(/^www\./,''),url,adapted:true};
}
function readingCredit(block){
 const c=block.source,url=sourceLink(c?.url),name=c?.name?.trim()||'';
 if(!url&&(!name||/^EngTest\b/i.test(name)||c?.url))return block.user?teacherCredit:archivedCredit;
 return {name,url,adapted:!!c.adapted};
}
function creditLead(c){return c.adapted?'(Adapted from ':'(Source: '}
function creditHTML(block){
 const c=readingCredit(block),label='<i>'+esc(c.url||c.name)+'</i>';
 const linked=c.url?'<a target="_blank" rel="noopener noreferrer" href="'+esc(c.url)+'" title="Mở bài gốc'+(c.name?' · '+esc(c.name):'')+'">'+label+'</a>':label;
 return '<div class="reading-source">'+creditLead(c)+linked+')</div>';
}
function creditFields(block,fresh=false){
 const c=fresh?{name:'',url:'',adapted:true}:readingCredit(block);
 return '<div class="source-editor"><label>Cách ghi nguồn<select class="control" name="creditType"><option value="adapted"'+(c.adapted?' selected':'')+'>Adapted from · Biên soạn lại</option><option value="original"'+(!c.adapted?' selected':'')+'>Source · Nguồn trực tiếp</option></select></label>'+
 input('Tên nguồn (nếu có)','creditName',c.name,'maxlength="95" placeholder="UNESCO"')+'</div>'+
 input('Đường dẫn bài gốc','creditURL',c.url,'type="url" required maxlength="1200" placeholder="https://…"')+
 '<p class="muted">Dán liên kết đến bài gốc trên trang bên ngoài. Chọn “Adapted from” nếu đã rút gọn hoặc diễn đạt lại nội dung.</p>';
}
function editCredit(v){
 const name=v.creditName.trim(),url=v.creditURL.trim();
 if(!sourceLink(url))return 'Vui lòng nhập đường dẫn http hoặc https đến bài gốc bên ngoài EngTest.';
 return {name,url,adapted:v.creditType==='adapted'};
}
function wordCredit(block,urls,run){
 const c=readingCredit(block);
 let label=run(c.url||c.name,true);
 if(c.url){
   const id=urls.push(c.url)+1; // rId1 belongs to the footer.
   label='<w:hyperlink r:id="rId'+id+'">'+label+'</w:hyperlink>';
 }
 return run(creditLead(c),false)+label+run(')',false);
}
// Replace a matched exercise as one unit, including its questions and key.
// An edited or saved paper must remain recoverable without changing its text.
function keepSlot(item,stem,correct,others){
 const at=Math.max(0,item.choices.indexOf(item.answer));
 const choices=others.slice();
 choices.splice(at,0,correct);
 Object.assign(item,{q:stem,answer:correct,choices});
}
function prepareBankDraft(e){
 if(!e||e.mid||e.savedId||e.edited)return e;
 for(const q of e.qs||[]){
   if(q.t!==2||q.edited||q.user||sourceLink(q.source?.url)||textId(q.passage)!==priorBank[q.g]?.[q.u-1])continue;
   const replacement=original.find(x=>x.id===q.id&&x.t===2);
   if(!replacement||e.qs.some(x=>x.passage===q.passage&&x.edited))continue;
   q.passage=replacement.passage;q.source={...replacement.source};
   keepSlot(q,replacement.q,replacement.answer,replacement.choices.slice(1));
 }
 return e;
}
function prepareReadings(e){
 if(!e?.mid||e.sample||e.blocks?.length!==7)return e;
 if(e.savedId||e.edited)return loadMid(e,e.blocks);
 for(const p of e.focus?[2,3,4]:[2,3]){
   const b=e.blocks[p];
   if(!b?.text||b.edited||!b.items?.length)continue;
   const hash=textId(b.text),k=b.alt;
   if(e.byUnit){
     if(p===(e.focus?4:3)&&hash===priorUnit[e.g]?.[b.u-1]){
       const r=unitReading(e.g,b.u);
       if(b.items.length>r.data.length)continue;
       Object.assign(b,{title:r.title,text:r.text,source:r.source});
       b.items.forEach((q,i)=>{const [stem,correct,...opts]=r.data[i];keepSlot(q,stem,correct,opts)});
     }else if(p===2&&priorCloze[e.g+'.'+b.u]===hash&&!e.outline){
       const fresh=makeScopedBlock(e.g,p,[b.u],k,0,e.qs.map(q=>q.choices.indexOf(q.answer)));
       e.blocks[p]=fresh;
     }else if(b.source?.url&&replacedLinks[b.source.url]){
       b.source=externalSource(replacedLinks[b.source.url]);
     }
     continue;
   }
   const known=e.focus?previousReadings.has(hash)||hash===priorMoon:priorSet[e.g]?.[p-2]?.[k]===hash;
   const pool=paperPool(e.g,oldPaper(e))[p]?.[k];
   if(!pool)continue;
   if(!known){
     if(!b.source&&b.text===pool.text)b.source={...pool.source};
     continue;
   }
   const fresh=midSection(e.g,p,k,false,oldPaper(e));
   if(fresh.items.length!==b.items.length)continue;
   fresh.items.forEach((q,i)=>{
     const prev=b.items[i],from=q.choices.indexOf(q.answer),to=prev.choices.indexOf(prev.answer);
     if(to>=0&&from>=0)[q.choices[to],q.choices[from]]=[q.choices[from],q.choices[to]];
   });
   e.blocks[p]=fresh;
 }
 return loadMid(e,e.blocks);
}
const textId=text=>Array.from(text||'').reduce((h,c)=>Math.imul(h^c.codePointAt(0),16777619)>>>0,2166136261);

const previousReadings=new Set([647960531,2811010719,2265131679,3007465989,2378038735,2748666873,217421006,2405477458,2935497483,3830094657,2881902621,536074193,4029341790,638032631,3751595547,90335818,2159589218,4015755613,3003775473,412205419,4044764291,2714677379,2240925552,2213646021,2224542788,1732129214,3391752372,1198927834,3906128924,2149520314,848220742,902384062,1157131771,1210894756,2661195604,3505951644,669015729,1860011608,3587646584,2197038214,3619454102,2683463833,940549661,3845070111,2295650836,2944101335,580296807,1266136793,2881090262,2363299338,878737576,2033114786,150936292,2123534702]);

// Fingerprints of the retired exercises, indexed by grade and Unit or paper number.
const priorBank={"6":[1573479949,1927794234,3662583299,2475916217,1132931829,1129644749,382791931,2285733680,3479596800,611963012,279510643,3423978941],"7":[3549333010,4215927923,2416210141,1477979045,1945764299,2310866617,3680428519,3114649942,1490049512,3042091110,1327309643,1334929754],"8":[48328524,1565954944,4211489449,1522512630,1358463860,453959374,3263846082,2254673855,4114354214,8967890,2231127516,609243559],"9":[1458524876,96915141,494010154,1634941011,2668244433,1346950411,3501035040,1785032856,2232223492,1422657062,743050383,3639087883],"10":[1410020787,2927150862,1255810293,3444908530,3165597564,1534627646,2130354007,3093104231,2125779733,2531315414],"11":[1238613867,249975879,2096009305,1669733302,578984509,2597372435,65531327,1389205900,4272118960,2957669909],"12":[1957665228,1219971736,3611578617,741064202,3155758077,2635728176,3056611256,4247734183,4005419563,2632997560]};
const priorUnit={"6":[4168476254,547734679,953105375,391726360,3311361403,200555388,1393717815,487575026,3231668600,4093551114,2952977373,293264292],"7":[2363044219,964523065,1763314583,4129854121,1848750954,3937574052,2639371566,1544312000,2753289916,1061660017,2197164980,3020558624],"8":[766310345,1220359947,3843527840,4119004422,3073362156,1556816142,3184925068,2957040482,4114159410,3743775058,1601987727,2869666357],"9":[3266931245,116630946,511502705,2666835587,3857085432,2386861121,3752953165,2670695416,2743030435,2243985547,3431989390,1361049690],"10":[3424446079,4022201958,1845608946,3120314979,3098220494,1837493226,1331127492,2076948141,1897636655,4224655590],"11":[332055996,4171916261,533295624,2815426427,2860932735,845520733,2113081545,1567628068,894915742,1900428951],"12":[635536600,1344423708,2873507817,684508450,1198261687,699249301,1708429159,4086764291,4076302384,1602859256]};
const priorSet={"6":[[3491849231,371568820,3084789853,927632987,2124575517,1514315306],[936575289,2381777406,1714198334,3471921839,3424813693,2816095272]],"7":[[3992418199,777322522,1185880768,1933624041,1564439961,388224981],[1040913223,2157141398,4037056534,3012035894,707404817,1513415707]],"8":[[3683842864,2542845529,1474500106,158584732,614738269,1486348581],[3942151560,49248533,2200586286,153596395,1946727825,3363262984]],"9":[[1678423158,4053185963,1617756832,1540176241,3391955234,2916042526],[1273679748,1425016475,2620628781,2060581203,1047415854,3295245998]],"10":[[3623699696,971837733,3408618482,4036299618,304005725,201673886],[2265131679,2748666873,2935497483,536074193,3751595547,4015755613]],"11":[[314968613,3795214437,2657481176,46305680,2912366354,1253214840],[4044764291,2213646021,3391752372,2149520314,1157131771,3505951644]],"12":[[1115422228,1163671121,3610239843,4180439393,2562056977,1082550253],[3587646584,2683463833,2295650836,1266136793,878737576,2123534702]]};
const priorMoon=2886947482;
const priorCloze={"6.8":2536801240,"7.6":880517874,"8.1":3348821024,"11.4":4260636206};
const replacedLinks={"https://whc.unesco.org/en/list/672":"https://vietnam.travel/things-to-do/what-to-do-in-ha-long-bay/","https://www.esa.int/kids/en/learn/Technology/Useful_space/Satellite_navigation":"https://www.gps.gov/gps","https://whc.unesco.org/en/list/678":"https://vietnam.travel/place-to-go/north-central-coast/hue/","https://whc.unesco.org/en/list/948/":"https://vietnam.travel/things-to-do/historic-hoi-an-melting-pot-of-cultures/","https://openknowledge.worldbank.org/bitstream/handle/10986/34218/Primer-for-Cool-Cities-Reducing-Excessive-Urban-Heat-With-a-Focus-on-Passive-Measures.pdf#page=78":"https://documents1.worldbank.org/curated/en/605601595393390081/pdf/Primer-for-Cool-Cities-Reducing-Excessive-Urban-Heat-with-a-Focus-on-Passive-Measures.pdf#page=78"};
