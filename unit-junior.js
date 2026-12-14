// Additional vocabulary and grammar for small scopes. Other exercises come from the Unit bank.
const juniorExtra = `
We do experiments in the science [lab].|Mia [does not/do not/is not/are not] walk to school.
We cook our meals in the [kitchen].|There [is/are/am/be] a picture on the wall.
A person who shares things is [generous].|My two friends [are playing/plays/is playing/play yesterday] chess now.
You can borrow a book from the [library].|Our road is [wider/wide/widest/more wide] than this one.
A person who shows tourists around is a [guide].|You must [follow/followed/following/follows] the signs here.
Children sometimes get lucky [money] at Tet.|We [should/should to/are should/shoulds] visit our grandparents.
A person who asks questions on a quiz show is the [host].|[Why/When/Which/Who] do you watch it? Because it makes me laugh.
The final [score] was two goals to one.|We [did not/do not/are not/does not] play in the match yesterday.
We bought a [map] to find our way around the city.|This guidebook belongs to us. It is [ours/our/us/we].
A smart [fridge] will keep our food cold.|Our future home might [have/has/having/had] a swimming pool.
We turn off the tap to save [water].|If she walks to school, she [will use/using/use/will uses] less fuel.
A cleaning [robot] does jobs for us at home.|This is the [smallest/smaller/small/more small] robot of all.
I need coloured [paper] to fold a bird.|My cousin [collects/collect/collecting/to collect] stamps every summer.
Brushing after meals helps protect our [teeth].|My brother [goes/go/going/to go] for a walk every evening.
The club collects warm [clothes] for children to wear.|We [gave/give/are giving/gives] away twenty books last week.
A person who writes songs is a [composer].|His music is different [from/at/of/for] mine.
Add a little [salt] to make the soup less bland.|How [much/many/a/an] rice is left?
The students play football on the sports [field].|The book festival takes place [in/on/at/to] October.
Please use the [pavement] when you walk beside a busy road.|You should [wear/wearing/wore/wears] bright clothes at night.
The [director] told the actors how to play the scene.|The story was so [exciting/excited/excite/excitement] that we watched it twice.
We watched colourful [fireworks] light up the sky.|[Were/Was/Did/Do] the streets crowded during the festival?
A solar [panel] changes sunlight into electricity.|Listen! The machine [is making/make/has make/are making] a strange noise.
Passengers will travel by underground [train] to avoid busy roads.|That electric bike belongs to them. It is [theirs/their/them/they].
New Zealand is home to a bird called the [kiwi].|We saw [a/an/many/much] beautiful lake in Scotland.
I use a camera for my hobby of [photography].|My sister dislikes [waiting/wait/waits/waited] for her turn in games.
Villagers use a [tractor] to pull heavy farming equipment.|My aunt works [faster/fast/fastest/more fast] than I do.
A school [counsellor] can listen to students’ worries.|I needed advice, [so/but/because/although] I spoke to a teacher.
A [festival] is a special event with music and celebrations.|How [many/much/long/often] ethnic groups are there in Viet Nam?
A small [gift] is something you give to a host.|We visit relatives at [the/an/a lot of/many] beginning of the year.
Some families eat rice with a pair of [chopsticks].|If our guests arrive early, we [will eat/ate/eats/eating] together.
We protect wild animals by keeping the [forest] full of trees.|Wait here until the recycling truck [comes/will come/coming/come].
I keep a shopping [list] so I remember what to buy.|The shop [opens/open/opening/has open] at eight every morning.
Heavy rain and strong winds hit the town during the [storm].|They [were walking/was walking/are walking/walks] home when the rain began.
A wireless [headset] lets me hear the call without holding a phone.|This password belongs to me. It is [mine/my/me/I].
A small [battery] supplies power to this toy car.|He said that his robot [was/is be/were/has be] ready the day before.
Scientists study the Sun and other [stars] in space.|She asked me where the astronauts [lived/do they live/did live they/are they living].
A local [artisan] makes beautiful objects by hand.|The visitor asked how [to reach/reach/reaching/reaches] the craft village.
The city has a large underground car [park] for drivers.|The earlier we leave, [the sooner/sooner/soon/soonest] we will arrive.
Teenagers can share their worries to reduce [stress].|If you plan your day, you [can find/found/can finding/finds] time to relax.
Our local [museum] displays tools from a century ago.|I wish I [could/can/am able/will] meet the people in this old photo.
A [compass] helped us find north on the trip.|We [have camped/camp/are camping/has camped] here twice so far.
Many modern homes have a washing [machine] to save time.|My father prefers [cooking/cook/cooks/cooked] at home.
The river flows between the two sides of a deep [canyon].|The ranger asked [if/what/whose/that] the visitors needed a map.
Our [accommodation] includes a room for two guests.|The town [which/who/whose/when] we visited has a local guide service.
A new [word] is an addition to your vocabulary.|The teacher [whose/which/whom/where] accent we heard comes from Canada.
Most of the planet’s surface is covered by [water].|The Pacific is [larger/largest/large/more large] than the Atlantic.
I use a [mouse] to move the pointer on a computer.|The watch [which/who/whose/where] I bought counts my steps.
A [nurse] helps care for patients in a hospital.|He plans [to study/study/studying/studied] engineering.
`.trim().split('\n').map(line=>line.split('|'));
const juniorModels={};
juniorModels[6]=`
My first lesson is English. I like reading short stories with a friend. At break time, we play in the school yard. After lunch I do my homework and get ready for the next day.
A little lamp stands on it. I keep my books on a shelf above the desk. My favourite thing is a picture of the sea. It is the first thing I see every morning.
Her name is An and she has long black hair. At break time, we often sit under a tree and tell funny stories. I like being with her because she always listens to me.
There is a small bakery near my house. I walk there with my father on Sundays to buy bread. In the evening my friends and I ride our bikes along the street.
I take a boat with my family to see the tall rocks in the blue water. Some look like animals. I want to draw a picture of the bay for my friends at school.
I help my sister put flowers in the living room. On the first morning, we visit our grandparents and wish them a happy new year. My favourite part is our big family lunch.
-
-
-
I will grow tomatoes there with my sister. A small robot will water them in the morning. In the evening we will sit on the roof and watch the boats on the water.
There is a tap near the library. When my bottle is empty, I fill it there. I do not buy drinks in plastic bottles now. This habit saves me money and makes less rubbish.
It has two long arms and small wheels. After dinner, it will clean the kitchen and put the cups away. My parents and I will have more time to play games together.
`.trim().split('\n');
juniorModels[7]=`
I usually arrive early because the park is quiet then. I wait near a tree with my camera and try not to move. Last week I took a picture of a tiny bird feeding its babies. I keep my best photos in a book and write the date under each one.
My friend meets me outside our house at half past six. We walk through the park because there is less traffic there. We talk about our favourite subjects on the way. The walk takes about fifteen minutes. By the time I reach the classroom, I am ready for my first lesson.
Every month, my sister and I ask our neighbours for shirts and coats they no longer wear. We wash the clothes and put them in boxes by size. Last winter, a family near our school received some warm coats. I was glad that our old things were useful to someone else.
She learnt to play when she was twelve. Now she writes short songs about our town and performs them at family parties. My favourite song is about a fishing boat coming home. I often sing it with her. She has promised to teach me the first few notes during the holidays.
My father makes breakfast before he goes to work. On busy mornings I help him put the bread on the table. I sometimes add a few slices of tomato to my egg. We usually eat at half past six. I like having breakfast together because we can talk about our plans for the day.
Two soft chairs stand beside a big window. I sit there with my best friend and we take turns reading a story aloud. On Fridays, the librarian puts new books on a low shelf. I always check it before I go home. This quiet corner is my favourite place at school.
-
-
-
Before leaving my room, I check the lights too. At weekends, my family dries our clothes outside when the sun is out. We have put a small reminder beside the front door. It helps the last person who leaves remember to turn things off. These simple habits also help us spend less money on electricity.
I think passengers will use a phone to choose a stop and pay for their journey. A screen inside each bus will show the next street. I hope the buses will be quiet and easy for older people to use. If they come often enough, more families may leave their cars at home.
My first stop will be Tower Bridge. I want to look down through its glass floor and take photos of the boats. Then I would like to travel on a red bus and visit a museum. I will send my grandmother a postcard because she loves reading stories about England.
`.trim().split('\n');
juniorModels[8]=`
I spend most of my school day sitting at a desk, so it feels good to move. My cousin often joins me at the end of our street. We follow a quiet path beside the river and stop to watch the boats. We never race each other. Instead, we talk about things that happened during the day. By the time I arrive home, I feel ready to start my homework.
She showed me how to choose the ripe oranges without hurting the branches. We carried the fruit to the house in two large baskets. After lunch, I sat under a tree and watched my cousins fly a kite. The wind was strong enough to lift it above the roof. I was tired when we returned to the city, but I wanted to spend another weekend on the farm.
When I have several tests in one week, I sometimes spend more time worrying than studying. Last month, my teacher advised me to write down each task and divide it into smaller parts. Now I work on one part at a time and take short breaks. I also leave one evening free for my favourite sport. My timetable is easier to follow and I feel much calmer before important tests.
Last summer I watched a craft worker make a colourful pattern with red and white threads. Her hands moved quickly, but she stopped to explain the first few steps to me. I would like to join her workshop during my next holiday. First, I will practise making straight edges on a small piece of cloth. When I can do that, I hope to make a present for my mother.
My father buys vegetables at the market while my brother and I clean the dining table. Our grandparents often bring a dish from their village. Once we sit down, we put our phones away and talk about the week. I especially enjoy hearing about my grandfather’s garden. Even when we are busy, we try to keep this custom because it gives every member of our family time to listen to one another.
My first job on Saturday is to water the plants. Then I go to the market with my mother and carry the shopping home. In the afternoon, I usually have time to read or finish my homework. My friends bring a ball to the park the next morning. We play until lunchtime and sometimes buy a cold drink together. It is a good balance between work and fun.
-
-
-
My cousin lives abroad, and sometimes we have trouble finding the right words during a call. In the future, a small screen might show a translation as each person speaks. We could tell stories in our own languages and still understand each other. I would like to be able to check any word that seems unusual. Even with this technology, I will continue learning other languages because I enjoy speaking them.
Before we had it, my parents spent a long time washing clothes by hand. Now we sort the clothes, choose a programme and let the machine do most of the work. I still help by hanging the clean clothes outside. We wait until we have enough for a full load, so we do not waste water. This invention gives our family more time for other activities at the end of a busy day.
Their homes look like large bubbles and have clear walls. Children travel to school in small underwater buses. They learn to grow food in gardens near the surface, where there is plenty of light. At night, the two moons make silver patterns on the water. If I could visit this planet, I would ask a student to show me the gardens and explain how the bubbles stay full of air.
`.trim().split('\n');
juniorModels[9]=`
My neighbour learnt the craft from her father and now teaches young people in her yard. I once joined a group there and tried to make a small basket. The hardest part was keeping the bottom flat while I worked on the sides. My neighbour showed me how to hold the strips in place with one hand. I left with an uneven basket that I still use for fruit. I hope more students will try this craft because watching someone work is very different from making an object yourself.
I used to spend nearly an hour on a crowded bus, especially on rainy mornings. The new station is ten minutes from my home on foot, and the train stops near my school. I can now leave home later and still arrive in time for the first lesson. The trains are sometimes crowded, but at least I know how long the journey will take. I hope the city will improve the paths around the station so that more people can walk there comfortably, even on dark winter mornings.
I used to begin with whatever seemed easiest and leave difficult tasks until late at night. Now I choose the most important piece of work first and put my phone in another room. After school, I check how much I have finished before going out for a run. Running helps me forget about marks for a while. When I get back, I can often solve a problem that seemed impossible earlier. My routine changes during exams, but I always try to leave some time for myself every day.
One winter evening, the lights went out just as we were getting ready for dinner. Instead of looking for our phones, we sat in a circle and listened to a story about his first day at school. He had walked several kilometres with a neighbour and carried all his books in a cloth bag. My younger sister asked so many questions that the story lasted until the lights came back on. Last year, I recorded him telling it again so that our younger cousins could hear it too.
At the beginning of the lesson, our instructor explained how the wind moved the boat. I thought I understood until it was my turn to change direction. I pulled a rope too quickly and the boat turned away from the mark we were trying to reach. My partner reminded me to watch the sail. On our second attempt, we passed the mark without any trouble. I was proud of that small success because it taught me to pay attention to what was happening around me instead of simply following instructions from memory.
When she was young, she sometimes spent a whole morning doing the family washing. She carried buckets of water into the yard and rubbed each shirt with soap. Today, it takes us only a few minutes to put everything into the machine and choose a programme. We can do other jobs while the machine runs. However, one part of the routine is still the same. On sunny days, we hang the clothes outside together and talk about what has happened during the week. I enjoy that time with her.
-
-
-
Sea plants and animals depend on one another in ways that we cannot always see from the shore. For example, tiny organisms provide food for small fish, which are then eaten by larger animals. The oceans are important to people too. In my town, many families earn a living by fishing or taking visitors out in boats. I once joined a group that collected litter on our beach. Finding so many small pieces of plastic made me think more carefully about the things I throw away at home.
I organise the notes in a separate folder for each subject so that I can find them quickly before a test. When I read an English story, I can check an unfamiliar word without carrying a heavy dictionary. The tablet is also useful when our group works on a presentation because we can comment on the same document. There is one disadvantage. Messages from friends can interrupt my work. I usually turn off notifications until I finish a task, which makes it much easier to concentrate on my lessons.
Last summer, my uncle wanted to turn a small room into a study. I measured the walls and drew three possible arrangements for the furniture. He chose the one that put his desk near the window because he liked working in natural light. That experience showed me how important it is to listen to the person who will use a room. To prepare for this career, I plan to improve my drawing and maths skills. I would also like to spend a day at a local design office.
`.trim().split('\n');
