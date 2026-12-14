// The four target words in a row form a small, topic-specific vocabulary set.
const juniorDetails={};
function unitBank(g,source){
 const units=source.trim().split(/\n\s*\n/).map(block=>block.split('\n'));
 juniorDetails[g]=units;
 topics[g]=[];
 units.forEach(([topic,vocab,grammar,,writing],i)=>{
  const u=i+1;
  topics[g].push(topic);
  let ordinal=0;
  const add=(t,q,choices,answer,passage='',source=null)=>original.push({id:g+'-'+u+'-'+ordinal++,g,u,t,q,choices,answer,passage,...(source?{source}:{})});
  const words=vocab.split('|').map(s=>s.match(/\[([^\]]+)\]/)[1]);
  for(const [t,line] of [vocab,grammar].entries()){
   for(const s of line.split('|')){
    const [key,...opts]=s.match(/\[([^\]]+)\]/)[1].split('/');
    add(t,s.replace(/\[.*?\]/,'_______'),[key,...(t?opts:words.filter(w=>w!==key))],key);
   }
  }
  readingTasks(g,u,add);
  const [phrase,prompt,answer,topicPrompt,model]=writing.split('|');
  const parts=phrase.split('/');
  const order=parts.length===3?[2,0,1]:[2,1,3,0];
  add(3,'Put the phrases in the correct order.\n'+order.map(i=>parts[i]).join(' / '),[],parts.join(' ')+'.');
  add(3,prompt,[],answer);
  add(3,'Write two sentences about '+topicPrompt+'.',[],model);
 });
}
unitBank(6,`
My New School
I draw straight lines with a [ruler].|We wear the same [uniform] to school.|I carry books in my [schoolbag].|Our English [teacher] explains new words.
Lan [walks/walk/walking/to walk] to school every day.|[Do/Does/Is/Are] you like maths?|Tom [does not/do not/is not/are not] play chess.|I am [never/any/every/much] late for class.
On Monday|Linh|the school office|get a timetable|A teacher showed her the map on the back.|She found her classroom easily.|help a new friend
We/often read/in the library|Make this negative. I like art.|I do not like art.|your school day|I start school at seven. I have lunch at home.

My House
We keep milk cold in the [fridge].|I sleep in a soft [bed].|There is a hot [shower] in the bathroom.|I can see my face in the [mirror].
The clock is [on/between/into/through] the wall above the TV.|This is [Mai’s/Mai/She/They] room.|There [are/is/has/be] two chairs in here.|My desk is next [to/at/on/in] the window.
Last night|Tuan|a furniture shop|choose a desk|He found a small desk with three drawers.|It fitted under his window.|buy a reading lamp
My shoes/are/under the bed|Use “has”. There are two floors in my house.|My house has two floors.|your bedroom|My room is small. My desk is next to the bed.

My Friends
She smells flowers with her [nose].|He has brown [eyes] and can see very well.|I wear a hat on my [head].|I wave to my friends with my [hand].
My friends [are playing/play/plays/played] outside right now.|Look! Lan [is smiling/smiles/smile/was smiled].|[Is/Are/Do/Does] your brother sleeping now?|Mai [has/have/is/are] long hair.
Yesterday|Ha|the playground|meet a new classmate|The two girls played a guessing game.|They became friends.|invite her friend home
They/are drawing/a picture now|Make this a question. He is reading.|Is he reading?|your best friend|My friend is kind. She helps me with maths.

My Neighbourhood
People buy medicine at the [pharmacy].|We watch new films at the [cinema].|We send letters at the [post office].|There is a train at the [station].
This street is [wider/wide/widest/more wide] than ours.|The park is [quieter/quiet/quietly/quietest] than the market.|Turn left [at/through/between/to] the lights.|The bus is [more expensive/expensiver/most expensive/expensive] than the tram.
On Friday|Son|the town square|draw a street map|A shopkeeper showed him a new road.|His map had a useful shortcut.|give copies to his neighbours
Our street/is quieter/than theirs|Use “than”. Your bag is smaller than mine.|My bag is bigger than your bag.|the street where you live|My street is quiet. There are trees on both sides.

Natural Wonders of Viet Nam
Water falls over rocks at a [waterfall].|Sand covers this dry [desert].|Water surrounds the [island] on all sides.|We climbed to the top of a tall [mountain].
How [much/many/few/several] water do we need?|We must [take/takes/taking/took] a map.|There are [many/much/a little/any of] rocks here.|You [must not/must/are/have] drop litter. It is against the rules.
Last summer|Nga|a cave|see the rocks inside|A guide used a light to show her a rock like a lion.|She got a great photo.|draw the rock for her class
We/must keep/the beach clean|Use “must not”. Do not pick flowers here.|You must not pick flowers here.|a beautiful place in Viet Nam|I like Ha Long Bay. It has many islands.

Our Tet Holiday
Grandma puts lucky money in a red [envelope].|The peach tree has pink [flowers].|We light up the sky with [fireworks].|I send a New Year [wish] to my friends.
Children should [help/helps/helping/helped] their parents.|Do we have [any/much/a/an] oranges?|There is [some/many/a few/an] tea in the pot.|You [shouldn’t/should to/not should/doesn’t] break things at Tet.
Before Tet|Vy|the flower market|choose a tree|She chose a small tree with many flowers.|Her living room looked lovely.|take a family photo
We/visit our cousins/at Tet|Give advice with “should”. Be kind to others.|You should be kind to others.|your family at Tet|We clean our home. My parents make cakes.

Television
A [cartoon] shows funny drawings that move.|Change the [channel] to watch another station.|The [viewer] is a person watching TV.|Use the [remote control] to turn the sound down from your chair.
[When/Where/Who/Why] is the show on? At six.|I like it [because/so/but/or] it is funny.|[Who/What time/When/How long] hosts the show? Mr Brown.|I was tired, [so/because/or/if] I went to bed.
On Sunday|Nam|a TV studio|join a quiz show|He answered eight questions correctly.|He won a new backpack.|give it to his sister
My sister/watches cartoons/after school|Join with “but”. I like films. My brother likes sports.|I like films, but my brother likes sports.|a TV show|I watch Wild Birds on Saturdays. It is about birds in Asia.

Sports and Games
A tennis player hits a ball with a [racket].|Swimmers wear [goggles] to protect their eyes.|The winning team got a gold [medal].|Our [coach] teaches us to play well.
We [won/win/wins/winning] the match yesterday.|[Don’t/Doesn’t/Not/Aren’t] push other players.|Did you [see/saw/seen/sees] the race?|I [was/were/am/be] at the gym last night.
Last week|An|the sports centre|learn to swim|The teacher helped her move her arms.|She swam across the pool.|practise every Saturday
They/played tennis/yesterday|Use the past simple. I run in the park. (yesterday)|I ran in the park yesterday.|a sport you play|I play football. I practise with my brother.

Cities of the World
We crossed the river on a [bridge].|A [postcard] has a picture and space for a message.|We saw old paintings at an art [gallery].|The tall clock [tower] has a bell at the top.
That is [our/ours/us/we] hotel.|The red suitcase is [mine/me/my/I].|This city is famous for [its/it/it’s/ours] parks.|Is this ticket [yours/your/you/yourself]?
In July|Lan|an old city|visit a clock tower|She climbed a hundred steps.|She could see the whole city.|write about the visit
These tickets/are/not ours|Use a possessive pronoun. This is her map.|This map is hers.|a city you like|I like Da Nang. Its bridges are beautiful.

Our Houses in the Future
A [robot] can do jobs for us.|An [appliance] is a machine used in the home.|A [solar panel] uses sunlight to produce electricity.|An [island] is a place with water all around it.
My house will [have/has/had/having] a lift.|We [might/might to/mights/might be to] live on the moon one day.|[Will/Do/Are/Does] you have a garden in the future?|It [won’t/isn’t/doesn’t/not] be cheap next year.
On Tuesday|Long|a model home|see a smart kitchen|He spoke to a machine and it made soup.|He had a warm lunch.|design a future kitchen
A robot/will clean/my room|Make this negative. Our house will use gas.|Our house will not use gas.|your future home|I will live near the sea. My house will have a roof garden.

Our Greener World
Put rubbish in the [bin].|We use both sides of each sheet of [paper].|A reusable [bag] can hold your shopping.|Trees help keep the [air] clean.
If you [use/uses/will use/using] less water, you will save money.|I have [a/an/some/many] cloth bag.|Please turn off [the/an/some of/many] light in this room.|We will recycle it if we [can/are/do/have] find a collection point.
In May|Phuc|a recycling centre|learn about old paper|He watched workers make new notebooks from it.|He understood how recycling works.|collect used paper at school
We/will save water/if we turn off the tap|Join with “if”. Reuse bags. You will save money.|If you reuse bags, you will save money.|a green habit|I take a bottle to school. I use it again every day.

Robots
A robot that helps sick people works in a [hospital].|A school robot teaches [lessons].|A home robot cleans the [floor].|A robot on a farm can pick [fruit].
This is the [fastest/faster/fast/more fast] robot here.|Which robot is the [most useful/usefuller/more useful/useful] of all?|My robot can [dance/dances/dancing/danced].|It is the smallest robot [in/than/to/from] our school.
On Saturday|My|a robot fair|test a cleaning robot|She gave it a very dirty table.|The table was clean in one minute.|build a simple robot
This robot/is the tallest/in the room|Use “best”. No robot in the club is better than Max.|Max is the best robot in the club.|a robot you would like|My robot can cook. It can also wash dishes.
`);
unitBank(7,`
Hobbies
We use a [camera] to take photos.|My stamp [collection] has fifty stamps.|I water the flowers in my [garden].|I use a small [brush] to paint models.
Hoa [collects/collect/collecting/collected to] dolls every summer.|My friends [enjoy/enjoys/enjoying/is enjoying] chess.|[Does/Do/Is/Has] he like fishing?|I love [making/makes/made/make] paper flowers.
Last weekend|Quang|a model shop|find a small motor|He put a motor in his model boat.|The boat moved across the pond.|build a larger boat
My father/enjoys collecting/old coins|Use “interested”. I like making models.|I am interested in making models.|your favourite hobby|I take photos of birds. I go to the park on Sundays.

Healthy Living
A painful tooth gives you a [toothache].|A red painful area after too much sun is called [sunburn].|You clean your teeth with a [toothbrush].|Most people need several hours of [sleep] at night.
[Eat/Eats/Eating/Ate] plenty of vegetables.|My brother and I [walk/walks/walking/to walk] every day.|My sister [drinks/drink/drinking/to drink] water after a run.|You should [rest/resting/rested/rests] when tired.
On Wednesday|Linh|the school kitchen|learn to make a salad|She mixed carrots with cucumber and lemon juice.|Her family liked the new dish.|try another recipe
Regular walks/keep us/active|Give advice with “should”. Get enough sleep.|You should get enough sleep.|a healthy daily habit|I walk to school. It helps me feel awake.

Community Service
A [volunteer] works without pay.|We gave old books to a local [charity].|We collected [litter] from the pavement.|We took warm food to people at a homeless [shelter].
They [planted/plant/plants/planting] trees last spring.|[Did/Do/Are/Have] you help yesterday?|We did not [need/needed/needing/needs] money.|Mai [gave/give/given/gives] away her toys last week.
In August|Nam|a nursing home|read stories to older people|He chose two funny stories about cats.|Several listeners asked for more.|visit with his classmates
We/cleaned the park/last Friday|Make a question. They painted the wall.|Did they paint the wall?|a way to help others|We collect old clothes. We give them to a local charity.

Music and Arts
A [painter] makes pictures with paint.|You play the [violin] with a bow.|An [audience] watches a performance.|A [portrait] shows a person’s face.
Her work is different [from/to the/as/than] mine.|This song is as old [as/than/like/so] that one.|He looks [like/as to/than/from] his brother.|The show was not [as/more/too/very] long as I expected.
Last month|Nga|an art gallery|study portraits|An artist showed her how to draw eyes.|Her next portrait looked more natural.|draw her grandfather
This painting/looks like/a photograph|Use “as”. My song is shorter than yours.|My song is not as long as yours.|a musician you like|My aunt plays the guitar. Her music makes me happy.

Food and Drink
We add [sugar] to make tea sweeter.|A [bowl] can hold a serving of soup.|A [recipe] tells you how to prepare a dish.|A [chef] cooks in a restaurant kitchen.
How [many/much/any/little] eggs are left?|There is [some/many/a few/an] rice on the plate.|We do not have [any/a/an/many] milk.|How [much/many/few/an] flour do you need?
On Friday|Minh|a cooking class|make noodle soup|He learnt to add herbs just before serving.|The soup smelled wonderful.|cook for his friends
We/need some/flour and eggs|Ask about quantity. We need three onions.|How many onions do we need?|your usual breakfast|I eat bread with an egg. I also have a glass of milk.

A Visit to a School
Students borrow books from the [library].|We do experiments in the science [lab].|We eat lunch in the [canteen].|Our school [gate] is the entrance to the yard.
Our visit starts [at/on/in/to] nine.|We have art [on/at/in/to] Mondays.|The school opened [in/at/on/by the] 2010.|There is a notice [on/into/between/through] the wall above the door.
In March|Vy|a secondary school|watch a science lesson|A teacher showed her a model volcano.|She became interested in science.|join a science club
The lesson/starts at/eight o’clock|Ask about time. The club meets at five.|What time does the club meet?|a school facility|Our library has a reading corner. I use it after lunch.

Traffic
A [helmet] protects your head.|People on foot use a zebra [crossing].|Cars stop at a red [light].|A [pedestrian] travels on foot.
How [far/many/much/old] is it to the station?|You should [wait/waits/waiting/waited] here.|[It/They/There/These] is five kilometres to town.|I go to school [on/by/with/at] foot.
Yesterday|Phuong|the bus station|check a new route|She compared the bus timetable with her class schedule.|She found a bus before her first lesson.|try the route on Monday
Cyclists/should follow/the traffic rules|Use “shouldn’t”. It is a bad idea to cycle too fast.|You shouldn’t cycle too fast.|a journey to school|I travel by bus. The journey takes twenty minutes.

Films
A [comedy] makes people laugh.|An [actor] plays a role in a film.|The [plot] is the story of a film.|A [review] gives an opinion about a film.
[Although/Despite/But/Because of] it rained, we went out.|It was late. [However/Although/Because/Despite], we stayed.|I was [bored/boring/bore/bores] by the film.|The ending was [surprising/surprised/surprise/surprises] for us all.
Last night|Binh|a cinema|see a film about a musician|The main character learnt to play the piano without a teacher.|The story inspired him to practise.|play in a school concert
Although it was late/we watched/the whole film|Use “but”. Although I was tired, I enjoyed the show.|I was tired, but I enjoyed the show.|a film you remember|I saw a film about a bear. The bear learnt to dance.

Festivals Around the World
A [parade] moves along a street.|An actor wears a [costume] to look like a king.|A paper [lantern] gives light.|A [feast] is a large special meal.
[Did/Do/Are/Have] you attend last year?|[Does/Do/Is/Has] the parade start here?|[Are/Do/Have/Did] they dancing now?|Was the festival busy? Yes, [it was/it is/it did/it does].
In autumn|Trang|a village fair|enter a lantern contest|She made a fish from thin strips of bamboo.|The judges gave her second prize.|teach younger children
They/celebrate the festival/every spring|Make a yes or no question. She wears a costume.|Does she wear a costume?|a celebration you know|Children carry lanterns. Families share mooncakes.

Energy Sources
Sunlight gives us solar [energy].|A wind [turbine] has large turning blades.|Black [coal] is a fuel from the ground.|We turn off the [lights] when a room is bright enough.
Look! They [are installing/install/installs/installed] new panels now.|My father [is checking/checks/check/checking] the meter at the moment.|[Are/Do/Is/Does] you saving electricity now?|The machine [is not working/does not working/not is working/is work] at present.
On Tuesday|Thao|a solar farm|learn about clean power|A worker explained how the panels work.|She finished her energy poster.|present it at school
Our town/is using/more wind power|Make this negative. They are wasting water.|They are not wasting water.|how you save energy|I use daylight to read. I switch off unused fans.

Travelling in the Future
A [pilot] flies a plane.|A [passenger] pays to travel on a bus.|A driverless [car] can travel along a road on its own.|A [battery] stores electrical energy.
We will [travel/travels/travelled/travelling] faster.|That blue car is [theirs/their/them/they].|Is the bike [yours/you/your/yous]?|People [won’t/aren’t/don’t/not] need tickets in the future, I think.
Last Saturday|Duc|a transport show|test an electric bicycle|A guide let him ride around a short track.|He discovered how quiet the ride was.|compare two electric models
That flying car/will be/ours|Use a possessive pronoun. That is my scooter.|That scooter is mine.|future transport|Buses will run on electricity. Some will have no drivers.

English-speaking Countries
A [castle] is a large old building with strong walls.|An [accent] is a way of pronouncing words.|The [capital] is the main city of a country’s government.|A [flag] often shows a country’s colours.
We saw [an/a/many/some] old castle.|He visited [the/a/an/several] UK last year.|Dublin is [a/an/many/few] city in Ireland.|This is [the/a/an/some] tallest tower in town.
Last summer|Tan|a language camp|practise speaking English|He shared a room with a student from Canada.|He learnt several new expressions.|write to his roommate
We/visited an island/last year|Use the correct article. We saw (a or an) Australian bird.|We saw an Australian bird.|a place you want to visit|I want to visit London. I would like to see the River Thames.
`);
unitBank(8,`
Leisure Time
Making scarves with two needles is called [knitting].|A paper bird can be a piece of [origami].|A board with 64 squares is used for [chess].|Riding a bicycle for fun is called [cycling].
I enjoy [reading/read/reads/was reading] comics.|She is keen [on/in/at/for] gardening.|They are fond [of/with/on/at] puzzles.|Would you like [to join/joining/joined/joins] us?
On Sunday|Khanh|a craft workshop|learn to fold paper|An instructor demonstrated each step slowly.|He made three paper cranes.|decorate his room with them
My cousins/enjoy playing/board games|Use “keen”. Hoa likes painting.|Hoa is keen on painting.|an activity that helps you relax|I go cycling after school. The cool air helps me relax.

Life in the Countryside
Farmers gather ripe crops at [harvest] time.|A person who grows crops is a [farmer].|A water [buffalo] is a large farm animal with horns.|A rice [field] is a piece of land for growing rice.
She runs [faster/fastest/more fast/fast] than me.|He works [harder/hardest/more hard/hard] than before.|Lan rides [more carefully/careful/carefully/most careful] than Nam.|We woke up [earlier/early/earliest/more early] than usual.
Last summer|Lan|a farm|help with the harvest|Her aunt showed her how to cut rice.|She filled her first basket before lunch.|return during the next holiday
Farmers/work harder/during the harvest|Use “more slowly”. A car moves faster than a cart.|A cart moves more slowly than a car.|a day in the countryside|I fed chickens in the morning. Later I helped my aunt pick fruit.

Teenagers
A school [club] brings students with similar interests together.|Exam [pressure] can make people worry.|A class [forum] is an online place for discussion.|A login [password] should be kept private.
I was tired, [so/because/if/although] I rested.|She wanted to join, [but/so/because/or] she was too busy.|Study now, [or/so/for/although] you may fail.|We help each other [and/despite/because of/during] share our notes.
On Tuesday|Kien|a school meeting|discuss study stress|Several students suggested a homework calendar.|The class agreed on a new timetable.|check whether it helps
We/share our notes/after class|Join with “so”. Nam forgot his book. I shared mine.|Nam forgot his book, so I shared mine.|one problem teenagers face|Exams can cause stress. A realistic plan can help students relax.

Ethnic Groups of Viet Nam
A traditional [costume] is clothing for a special occasion.|A wooden [stilt] supports a raised house.|A weaving [loom] helps people make cloth.|A musical [instrument] produces sounds for a performance.
How [many/much/little/any] houses can you see?|[Where/Who/When/Why] is the village? Near the river.|Is there [any/many/a few/an] rice left?|[Did/Does/Was/Are] they visit the museum yesterday?
In April|Hanh|a culture centre|watch a weaving lesson|A craft worker invited her to try the loom.|She completed a small piece of cloth.|make a display about weaving
The visitors/asked about/the local music|Ask about place. They met in the village hall.|Where did they meet?|a craft you want to learn|I want to learn weaving. I would like to make a small bag.

Our Customs and Traditions
A family [reunion] brings relatives together.|A wedding [ceremony] marks a marriage.|A local [custom] is a usual way of doing something.|A host gives a guest a warm [welcome].
We had [a/an/many/few] family meal.|She brought [an/a/many/few] umbrella.|The guests took [off/into/over/between] their shoes before entering.|This is [the/an/a/many] first time I have tried this dish.
At Tet|Binh|his grandparents’ home|attend a family reunion|His grandfather told stories about past celebrations.|He discovered the history of a family dish.|write down the recipe
Guests/often bring/small gifts|Use “traditional”. Our family usually meets at Tet.|It is traditional for our family to meet at Tet.|a custom in your family|We eat together on Sundays. Everyone helps prepare lunch.

Lifestyles
A morning [routine] is a set of regular activities.|A local [dish] is food prepared in a particular way.|A friendly [greeting] can start a conversation.|A daily [commute] is a journey to and from work.
If it rains, we [will stay/stayed/would have stayed/staying] inside.|Unless you [hurry/will hurry/hurried/hurrying], you will be late.|I will call if I [need/will need/needed/needing] help.|She [will travel/travelling/travelled/to travel] next month, I think.
Last Friday|My Linh|a language café|meet an exchange student|They compared the times of their daily meals.|She learnt about a different breakfast tradition.|exchange recipes online
If you visit us/we will cook/a local dish|Use “unless”. If you do not hurry, you will miss the train.|Unless you hurry, you will miss the train.|a typical weekend|I help my family on Saturday. On Sunday I meet friends at the park.

Environmental Protection
The natural home of an animal is its [habitat].|Smoke can cause air [pollution].|Old paper goes into the recycling [bin].|A cloth [bag] can replace a plastic carrier.
Turn off the light [before/during/despite/because of] you leave.|We sorted cans [while/during/despite/because of] Mai counted bottles.|I will call as soon as I [arrive/will arrive/arrived/arriving].|We waited [until/during/despite/because of] the rain stopped.
In May|An|a riverside park|count plastic bags|She checked the same area after a clean-up.|The number of bags fell by half.|repeat the count in June
We/wash bottles/before we reuse them|Join with “after”. We sorted the paper. Then we weighed it.|We weighed the paper after we sorted it.|a way to reduce waste|I use a lunch box. I wash it and use it again.

Shopping
The [cashier] takes payment at the till.|A [receipt] shows what you paid.|A [discount] reduces the price.|A [customer] buys goods from a shop.
According to the timetable, the bus [leaves/leave/leaving/to leave] at six.|I [never/not/no/every] buy things I do not need.|She [is often/often are/often being/often] at the market on Sundays.|The sale [ends/end/ending/to end] tomorrow.
Yesterday|Oanh|a bookshop|compare dictionary prices|She checked the number of entries in each book.|She found an inexpensive dictionary with examples.|use it in English class
My brother/rarely orders/clothes online|Use “never”. I do not shop on Sundays at all.|I never shop on Sundays.|your shopping habits|I make a list before shopping. I compare prices before paying.

Natural Disasters
A long period without rain is a [drought].|A sudden shaking of the ground is an [earthquake].|Water covering dry land is a [flood].|A mass of earth moving down a slope is a [landslide].
I [was reading/read now/reads/am reading] at eight last night.|They [were sleeping/was sleeping/are sleeping/sleeps] when it happened.|While I [was cooking/am cooking/cook/cooks], the phone rang.|What [were/was/do/are] you doing at ten yesterday?
Last month|Hai|a local archive|study a historic flood|He found photographs of the same road in two different years.|The pictures showed how far the water spread.|interview older neighbours
The rain/was falling/at midnight|Use “when”. I was sleeping at the time the phone rang.|I was sleeping when the phone rang.|a storm you remember|The wind was blowing hard. The school closed early that afternoon.

Communication in the Future
A video [call] lets people see each other live.|An email [attachment] is a file sent with a message.|A voice [message] can be played later.|A touch [screen] responds to your finger.
The blue phone is [mine/my/me/I].|Our class meets [at/in/on/by the] noon.|The meeting is [on/in/at/to] Monday.|These are our tablets. Where are [yours/your/you/yourself]?
On Thursday|Chi|a technology fair|try a translation device|It turned her spoken words into text in another language.|An overseas visitor understood her question.|test it with longer sentences
That tablet/is not/yours|Use a possessive pronoun. This is their headset.|This headset is theirs.|future communication|We may use live translation. It could help us talk to new friends.

Science and Technology
A [scientist] studies the natural world.|A [microscope] makes tiny objects look larger.|A laboratory [experiment] tests an idea.|A useful new device can be an [invention].
He said he [was/is being now/be/has being] tired that day.|She told me she [could/can to/could to/can able] swim.|Nam said he [would/will to/would to/is going] return the next day.|He [told/said/talked/spoke] us that the test was over.
In June|Son|a science museum|test a small robot|He changed its instructions twice.|The robot finally followed a curved line.|enter a school competition
She said/the robot/was ready|Report this. “I am busy,” Lan said.|Lan said that she was busy.|a useful invention|A washing machine saves time. We use ours twice a week.

Life on Other Planets
A [planet] moves around a star.|An [astronaut] travels in space.|A [telescope] helps people see distant stars.|A [spaceship] carries people through space.
He asked where I [lived/did I live/do I live/living].|She asked me what I [wanted/did I want/wanting/to want].|They asked how [I travelled/did I travel/do I travel/I travelling].|He asked me [why/that/what/which] I was late.
Last night|Mai|an observatory|look at the Moon|A guide adjusted the telescope for her.|She saw details of several craters.|sketch the Moon at home
He asked me/where I/was going|Report this. “Where do you live?” he asked me.|He asked me where I lived.|an imaginary planet|My planet has two moons. Its people live under water.
`);
unitBank(9,`
Local Community
A [potter] specialises in making bowls from clay.|A [carpenter] makes furniture from wood.|A [neighbour] lives next door.|A [souvenir] reminds you of a place you visited.
Can you show me how [to get/getting/got/gets] there?|My aunt passed her skills [down/away/over/into] to me.|I wonder where [to buy/buying/bought/buys] local pottery.|We get [on/over/out/away] well with our neighbours.
On Monday|Duy|a pottery village|learn how bowls are made|A potter helped him shape a piece of clay.|His first bowl survived the drying process.|paint a pattern on it
We need/to find out/where to go|Use “how to”. I do not know how I can make a bowl.|I do not know how to make a bowl.|a craft in your area|Local families make baskets. They sell them at the weekend market.

City Life
A railway under a city is a [metro].|Cars stuck in long lines form a traffic [jam].|A person who travels to work daily is a [commuter].|A tall building with many floors is a [skyscraper].
The earlier we leave, the [less/least/little/few] traffic we meet.|The city is becoming [more and more/most and most/many and many/much and much] crowded.|We ran [out of/down/behind/above] petrol.|The closer we live, the [shorter/shortest/short/more short] the journey is.
Last Wednesday|Mai|the new metro station|time the journey to school|She compared the trip with her usual bus ride.|The train saved her fifteen minutes.|buy a monthly pass
The more we walk/the less/we spend on fares|Use “the more”. As the city grows, more people move in.|The larger the city grows, the more people move in.|a change in your city|A metro line opened last month. My journey is much shorter now.

Healthy Living for Teens
A regular [schedule] helps organise your day.|A balanced [diet] includes a variety of foods.|A short [break] is a pause between tasks.|A [priority] is something that needs attention first.
If you feel tired, you should [rest/rests/resting/rested].|You can join us if you [finish/will finish/finished/finishing] early.|Unless you [plan/plans/planning/will plan], you may waste time.|You [must/must to/must be to/must have to] submit your work today.
On Sunday|Ly|a youth workshop|learn about time management|She divided a large task into smaller steps.|She finished her report before the deadline.|use the same method for revision
If we plan ahead/we can avoid/last-minute stress|Use “unless”. If you do not rest, you may feel tired.|Unless you rest, you may feel tired.|how you balance study and leisure|I plan my work each morning. I keep an hour free for exercise.

Remembering the Past
A [monument] honours a person or event.|An old handwritten [diary] records daily events.|A family [tradition] passes from one generation to another.|A stone [bridge] links the two river banks.
I wish I [knew/know/will know/knowing] more about our history.|She [was reading/reads/is reading/read now] when I arrived.|We wish we [could/can to/will to/may to] go back in time.|What [were/was/are/do] they doing at noon yesterday?
Last spring|Nhi|a village museum|look for old photographs|She recognised her grandmother in a school picture.|The family received a copy of the photograph.|ask about the other children
I wish/I had/more time|Rewrite with “wish”. I cannot read this diary.|I wish I could read this diary.|a family memory|My grandfather told us stories by the fire. I still remember his voice.

Our Experiences
A long walk in the hills is a [hike].|A [tent] gives campers a place to sleep.|A useful [skill] is an ability you learn.|An exciting and unusual experience is an [adventure].
I [have never visited/am never visiting/had never visit/has never visited] this place before.|Has she ever [ridden/rode/ride/riding] a horse?|We have lived here [since/for/among/at] 2020.|He has worked here [for/since/from/at] two years.
In July|Minh|an outdoor camp|learn to read a compass|The instructor let him lead the last part of a walk.|His group reached the campsite before dark.|practise on a longer route
My sister/has never/travelled alone|Use “since”. We moved here in 2021 and still live here.|We have lived here since 2021.|an experience you remember|I have tried sailing once. It was harder than I expected.

Vietnamese Lifestyles Then and Now
Several generations can live in an extended [family].|A change in daily habits is a change in [lifestyle].|A washing machine is a household [appliance].|Work done regularly at home is a household [chore].
She decided [to study/studying/studies/studied] abroad.|He avoids [wasting/waste/to waste/wasted] food.|We agreed [to share/sharing/shared/shares] the work.|I miss [playing/play/to play/played] in the courtyard.
Last Friday|Binh|his aunt’s house|record stories about old kitchens|His aunt showed him a hand-operated rice mill.|He understood how long cooking once took.|compare old and modern tools
Many people/prefer using/modern appliances|Use “enjoy”. She likes cooking for her family.|She enjoys cooking for her family.|one change in family life|My grandmother washed clothes by hand. We use a washing machine now.

Natural Wonders of the World
A [cave] is a large natural underground space.|A [waterfall] carries water over a steep drop.|A high steep rock face is a [cliff].|A [valley] is low land between hills.
He asked [whether/that/what/which] the path was open or not.|She asked if I [could/can to/could to/will to] swim.|They asked whether [I knew/did I know/do I know/I knowing] the way.|He asked me if I [had visited/did I visit/had I visited/having visited] the cave before.
At dawn|Thuy|a mountain valley|photograph the morning mist|A guide suggested waiting until the sun reached the river.|Her picture showed a band of golden light.|display it at school
The ranger/asked whether/we were ready|Report this. “Are you tired?” she asked me.|She asked me if I was tired.|a natural wonder|The cave has an underground river. Visitors can explore it by boat.

Tourism
A travel [itinerary] lists the stops on a journey.|A [guide] shows visitors around.|A [destination] is the place someone travels to.|A [reservation] holds a hotel room for a guest.
The woman [who/which/whose/where] met us is a guide.|The hotel [which/who/whose/where] we booked is full.|I met a man [whose/who/which/where] son runs a tour company.|The map [that/who/where/whose] shows the port is missing.
Last winter|Trang|an island village|try a community tour|Her host taught her to prepare a local breakfast.|She learnt a recipe without using a book.|cook the dish for her family
This is/the village/which we visited|Join with “who”. The man was helpful. He sold us tickets.|The man who sold us tickets was helpful.|a trip you would recommend|Take a boat to the island. Local guides can show you the fishing village.

World Englishes
A regional [accent] affects pronunciation.|A bilingual [dictionary] gives meanings in another language.|A [translation] expresses a text in a different language.|The [spelling] of a word is the order of its letters.
The speaker [who/which/where/whose] came yesterday lives in India.|A term [that/who/where/whose] means little to me may be common elsewhere.|I have a friend [whose/which/who/where] first language is English.|This is the book [which/who/where/whose] I use daily.
On Saturday|Tuan|a conversation club|hear different English accents|He listened to a story told by three speakers.|He noticed several differences in pronunciation.|record his own version
I like stories/that use/everyday English|Join with “whose”. I know a student. Her father is a translator.|I know a student whose father is a translator.|one reason to learn English|I use English to follow science videos. It helps me discover new ideas.

Planet Earth
A thick layer of ice moving slowly downhill is a [glacier].|The [atmosphere] is the layer of gases around Earth.|A large area of salt water is an [ocean].|A dry region with little rain is a [desert].
Earth moves around [the/a/an/many] sun.|Water covers most [of/for/by/under] our planet.|This is [an/a/many/few] unusual rock.|The river is [longer/longest/long/most long] than that one.
In May|Linh|an Earth science exhibition|study changes in sea ice|She compared satellite images from different years.|She identified an area where ice had disappeared.|create a timeline for her class
The oceans/cover much/of our planet|Use “than”. Lake A is not as deep as Lake B.|Lake B is deeper than Lake A.|a feature of Earth|The oceans cover most of Earth. They are home to many species.

Electronic Devices
A [charger] supplies power to a battery.|A [keyboard] has keys for typing.|A [microphone] records sound.|A [screen] displays text and pictures.
This is the tablet [that/who/whose/where] I borrowed.|The device needs [charging/charge/charged/charges] before use.|I use my laptop [to write/write/wrote/writes] reports.|The girl [whose/who/which/where] phone rang apologised.
Yesterday|Phat|a repair café|find out why his tablet was slow|A volunteer helped him remove unused applications.|The tablet worked more smoothly.|organise his files every month
I use/my tablet/to read books|Use “which”. I bought a camera. It fits in my pocket.|I bought a camera which fits in my pocket.|a device you use for study|My tablet holds my textbooks. I use it to make notes in class.

Career Choices
A person who designs buildings is an [architect].|A [journalist] collects news for readers.|A [mechanic] repairs cars.|A [translator] works with texts in different languages.
I hope [to become/becoming/becomes/became] a nurse.|She enjoys [working/work/to work/worked] with people.|They advised me [to apply/applying/applied/applies] early.|He is interested [in/at/on/under] engineering.
Last week|Hoa|a careers fair|compare training courses|Two former students explained their daily work.|She chose a course that includes practical training.|apply for a summer placement
My cousin/wants to become/an engineer|Use “interested”. I would like to learn about design.|I am interested in learning about design.|a possible career|I would like to be an architect. I enjoy planning useful spaces.
`);
