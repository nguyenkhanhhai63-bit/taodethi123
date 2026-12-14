// The former THPT layout has seven questions where the current layout has six.
// Keep its numbering and answer positions when generating a replacement.
const legacySeventh={
 10:[
  ['Where did Holonyak study for his doctorate?','The University of Illinois','A traffic control centre','A recording studio','A lighting factory'],
  ['When did this spacewalk take place?','In October 2019','In April 2017','In March 2019','In August 2020'],
  ['How far did Tau walk to have lunch?','Fifteen kilometres','Five kilometres','One kilometre','Fifty kilometres'],
  ['What might the volunteer improve?','A community newsletter','A train timetable','A driving licence','A building plan'],
  ['How does a young oyster move at first?','It swims freely.','It walks along the shore.','It flies over the water.','It rolls down the beach.'],
  ['Where can visitors learn about Dao customs?','Nam Dam','Lai Chau City','Sin Suoi Ho','Ha Noi']
 ],
 11:[
  ['What can researchers measure in a wood sample?','Ring width and density','Rainfall in litres','The depth of nearby rivers','The distance between trees'],
  ['Where did the craft develop?','Bắc Ninh','Hà Giang','Huế','Hà Nội'],
  ['Who covers an apprentice’s tuition?','An employer or the government','Classmates','A family member','The apprentice alone'],
  ['What can students do with extra portions?','Freeze them for later.','Use them to pay rent.','Add soap to them.','Return them to the shop.'],
  ['Which potential food donor is mentioned?','A farmer','A librarian','A film director','A bank manager'],
  ['Where does the mother move before digging?','Above the high tide line','To a deep pool','Under a fishing boat','Onto a floating log']
 ],
 12:[
  ['What skill does the last sentence stress alongside clear speech?','Careful listening','Fast typing','Public speaking','Creative writing'],
  ['When did the rover make this selection?','May 2022','July 2019','June 2021','September 2023'],
  ['Which institution is named in the first sentence?','Stanford','Oxford','Cambridge','Yale'],
  ['Which change can stress the coral?','A shift in water temperature','A change of shape in a tree','A longer day on land','A change in the colour of sand'],
  ['What may help someone gain a qualification?','Taking a course','Changing office hours','Moving a desk','Buying a new computer'],
  ['What can give an entry some background?','A description of earlier learning','A list of exam dates','A copy of a timetable','A form for a new course']
 ]
};
for(const g of [10,11,12]){
 for(let k=0;k<6;k++){
  const forms=midOptions[g];
  function item(part,i,stem,options){
   const key=forms[part][k].items[i][0], [answer,...choices]=options;
   choices.splice('ABCD'.indexOf(key),0,answer);
   return [key,...(stem?[stem]:[]),...choices];
  }
  const [title,raw,url]=unitCloze[g][4+(k+1)%6],items=[];
  const text=gapText(raw,0,(_,stem,opts)=>{
    items.push(item(2,items.length,stem,opts));
    return {n:10+items.length};
  });
  forms[2][k]={title,label:title,text,items,source:externalSource(url)};
  const b=unitReading(g,5+k);
  const questions=[...b.data,legacySeventh[g][k]].map(([q,...opts],i)=>item(3,i,q,opts));
  forms[3][k]={title:b.title,label:b.title,text:b.text,items:questions,source:b.source};
 }
}
