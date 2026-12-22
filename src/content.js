// Mini app uchun statik o'quv kontenti

// So'zlar bo'limi (flashcards)
export const WORDS = [
  ['acquire', "egallamoq, o'zlashtirmoq", 'It takes time to acquire a new language.', 'B2'],
  ['affordable', 'arzon, hamyonbop', 'Public transport should be affordable for everyone.', 'B1'],
  ['beneficial', 'foydali', 'Regular exercise is beneficial for your health.', 'B2'],
  ['challenging', 'qiyin, sinovli', 'My first job was really challenging.', 'B1'],
  ['commute', "ishga qatnamoq", 'I commute to work by metro every day.', 'B2'],
  ['convenient', 'qulay', 'Online shopping is very convenient.', 'B1'],
  ['crucial', 'juda muhim', 'Sleep is crucial for good memory.', 'B2'],
  ['diverse', "xilma-xil", 'Tashkent has a diverse food culture.', 'B2'],
  ['enhance', 'yaxshilamoq, oshirmoq', 'Reading can enhance your vocabulary.', 'C1'],
  ['essential', 'zarur, asosiy', 'Water is essential for life.', 'B1'],
  ['flexible', "moslashuvchan", 'I prefer a job with flexible hours.', 'B1'],
  ['generation', 'avlod', 'The younger generation uses technology more.', 'B1'],
  ['household', "uy xo'jaligi", 'Everyone in my household helps with cleaning.', 'B2'],
  ['inevitable', 'muqarrar', 'Change is inevitable in modern life.', 'C1'],
  ['influence', "ta'sir (qilmoq)", 'My father had a big influence on me.', 'B1'],
  ['investment', 'sarmoya', 'Education is the best investment.', 'B2'],
  ['isolated', 'yakkalangan', 'Some elderly people feel isolated.', 'B2'],
  ['lifestyle', 'turmush tarzi', 'A healthy lifestyle includes good food and sport.', 'B1'],
  ['memorable', 'unutilmas', 'It was a memorable trip to Samarkand.', 'B1'],
  ['motivated', "g'ayratli, motivatsiyali", 'I feel motivated when I see progress.', 'B1'],
  ['neighbourhood', 'mahalla, atrof', 'My neighbourhood is quiet and green.', 'B1'],
  ['obvious', 'aniq, ravshan', 'The answer seems obvious.', 'B1'],
  ['overwhelming', "haddan tashqari ko'p", 'The amount of homework was overwhelming.', 'C1'],
  ['perspective', "nuqtai nazar", 'Travel gives you a new perspective.', 'B2'],
  ['pollution', 'ifloslanish', 'Air pollution is a serious problem in big cities.', 'B1'],
  ['prioritise', "ustuvor qo'ymoq", 'I prioritise my studies over games.', 'C1'],
  ['reliable', 'ishonchli', 'My best friend is very reliable.', 'B1'],
  ['rewarding', 'qoniqarli, mukofotli', 'Teaching children is a rewarding job.', 'B2'],
  ['significant', 'sezilarli, muhim', 'There has been a significant change in my city.', 'B2'],
  ['sustainable', 'barqaror', 'We need more sustainable energy.', 'C1'],
  ['tend to', "odatda ... qilmoq", 'I tend to wake up early.', 'B2'],
  ['thrilled', "juda xursand", 'I was thrilled to get the scholarship.', 'B2'],
  ['valuable', 'qimmatli', 'Time with family is valuable.', 'B1'],
  ['vibrant', 'jonli, hayotga boy', 'Chorsu bazaar is a vibrant place.', 'C1'],
  ['widespread', 'keng tarqalgan', 'Smartphones are widespread among teenagers.', 'C1'],
  ['wholeheartedly', 'chin dildan', 'I wholeheartedly agree with this idea.', 'C1'],
  ['drawback', 'kamchilik', 'The main drawback is the high price.', 'B2'],
  ['outweigh', "ustun kelmoq", 'The benefits outweigh the drawbacks.', 'C1'],
  ['broaden', 'kengaytirmoq', 'Travelling broadens your mind.', 'B2'],
  ['cope with', 'uddalamoq, bardosh bermoq', 'How do you cope with stress?', 'B2'],
].map(([word, uz, example, level], i) => ({ id: `w${i + 1}`, word, uz, example, level }));

// Speaking lug'at: bog'lovchilar va mavzu iboralari
export const PHRASES = [
  {
    title: "Fikr bildirish (Opinion)",
    items: ['In my opinion, ...', 'Personally, I believe that ...', 'From my point of view, ...', "I'd say that ...", 'As far as I am concerned, ...'],
  },
  {
    title: "Vaqt yutish (Buying time)",
    items: ["That's an interesting question.", "Let me think about it for a second.", "I've never really thought about it, but ...", "Well, it depends on ..."],
  },
  {
    title: "Qo'shimcha (Adding ideas)",
    items: ['Moreover, ...', 'On top of that, ...', 'Not only that, but ...', 'Another point is that ...', 'Apart from this, ...'],
  },
  {
    title: 'Qarama-qarshi (Contrast)',
    items: ['However, ...', 'On the other hand, ...', 'Although ..., ...', 'Even though ..., ...', 'That said, ...'],
  },
  {
    title: 'Misol keltirish (Examples)',
    items: ['For example, ...', 'For instance, ...', 'A good example of this is ...', 'Take ... for example.', 'such as ...'],
  },
  {
    title: 'Sabab va natija (Cause & effect)',
    items: ['This is because ...', 'As a result, ...', 'That is why ...', 'Due to ..., ...', 'This leads to ...'],
  },
  {
    title: 'Xulosa (Concluding)',
    items: ['All in all, ...', 'To sum up, ...', 'Overall, I think ...', "So that's why I ...", 'In a nutshell, ...'],
  },
  {
    title: 'Mavzu: Ta\'lim (Education)',
    items: ['to broaden my horizons', 'to get a well-paid job', 'hands-on experience', 'to keep up with the latest trends', 'lifelong learning'],
  },
  {
    title: 'Mavzu: Texnologiya (Technology)',
    items: ['to be glued to the screen', 'cutting-edge technology', 'to stay connected', 'a double-edged sword', 'to make life easier'],
  },
  {
    title: 'Mavzu: Shahar (City life)',
    items: ['hustle and bustle', 'traffic jams', 'a vibrant nightlife', 'green spaces', 'the cost of living'],
  },
];

// Speaking darslari: CEFR 1.1–3 va IELTS 1–3 qoliplari
export const LESSONS = [
  {
    id: 'cefr-11', tag: 'CEFR 1.1', title: 'Shaxsiy savollar (30 soniya)',
    tips: ["Javobni 2–3 gap bilan kengaytiring", "Doim 'because' bilan sabab ayting", "30 soniyani to'liq ishlating"],
    template: ['Direct answer: Yes, I really enjoy ...', 'Reason: ... because ...', 'Example: For example, last week I ...'],
  },
  {
    id: 'cefr-12', tag: 'CEFR 1.2', title: 'Rasmlarni solishtirish (45 soniya)',
    tips: ["O'xshashlikdan boshlang, keyin farqlarga o'ting", "Comparative shakllarni ishlating: bigger, more comfortable", "Oxirida o'z tanlovingizni ayting"],
    template: ['Both pictures show ...', 'In the first picture ..., whereas in the second one ...', 'The main difference is that ...', 'Personally, I would prefer ... because ...'],
  },
  {
    id: 'cefr-2', tag: 'CEFR Part 2', title: "Monolog (1 daqiqa tayyorgarlik, 2 daqiqa nutq)",
    tips: ["Har bir savolga taxminan 40 soniya ajrating", "Tayyorgarlikda faqat kalit so'zlarni yozing", "O'tgan zamonlarni to'g'ri ishlating"],
    template: ["I'd like to talk about ...", 'First of all, ...', 'What I remember most is ...', 'It changed my life because ...', 'To sum up, ...'],
  },
  {
    id: 'cefr-3', tag: 'CEFR Part 3', title: 'Munozara (For & Against)',
    tips: ["Ikkala tomonni ham muhokama qiling", "Har bir fikrga misol keltiring", "Xulosada o'z pozitsiyangizni aniq ayting"],
    template: ['This is a controversial topic.', 'On the one hand, supporters argue that ...', 'On the other hand, opponents believe ...', 'Having considered both sides, I think ...'],
  },
  {
    id: 'ielts-1', tag: 'IELTS Part 1', title: 'Intervyu (4–5 daqiqa)',
    tips: ["Javob: 2–4 gap, juda qisqa emas", "Savoldagi so'zlarni takrorlamang — sinonim ishlating", "Tabiiy va do'stona ohangda gapiring"],
    template: ['Answer + Reason + Example/Detail', 'Well, to be honest, I ...', 'The main reason is that ...', 'For instance, ...'],
  },
  {
    id: 'ielts-2', tag: 'IELTS Part 2', title: 'Cue card (2 daqiqa)',
    tips: ["Kartadagi barcha bandlarga javob bering", "Hikoyani tasvirlang: his-tuyg'ular, detallar", "To'xtab qolsangiz — tafsilot qo'shing"],
    template: ["I'm going to talk about ...", 'It happened about ... ago when ...', 'What made it special was ...', 'Looking back, I feel ...'],
  },
  {
    id: 'ielts-3', tag: 'IELTS Part 3', title: 'Muhokama (4–5 daqiqa)',
    tips: ["Umumlashtiring: people, society, the government", "Sabab va natijani tushuntiring", "Kelajak haqida taxmin qiling: it's likely that ..."],
    template: ['I think there are several reasons for this.', 'Firstly, ... Secondly, ...', 'This is particularly true for ...', 'In the future, it is likely that ...'],
  },
];

// Namuna javoblar (B1/6, B2/7, C1/8)
export const SAMPLES = [
  {
    question: 'What do you like most about the place where you live?',
    answers: [
      { band: 'B1 / 6.0', text: "I live in Chilonzor. I like it because it is quiet and there are many shops near my house. Also, the metro is close, so it is easy to go to the city centre." },
      { band: 'B2 / 7.0', text: "What I like most about my neighbourhood is how convenient it is. Everything I need, from supermarkets to a gym, is within walking distance, and the metro station is just five minutes away, so commuting is really easy." },
      { band: 'C1 / 8.0', text: "Honestly, it's the sense of community. Although Chilonzor is quite densely populated, people still know each other by name, and there's this vibrant atmosphere in the evenings when families come out to the park. On top of that, it's incredibly well connected, which saves me a lot of time." },
    ],
  },
  {
    question: 'Do you prefer to study alone or with other people?',
    answers: [
      { band: 'B1 / 6.0', text: "I prefer to study alone because it is quiet and I can concentrate. When I study with friends, we usually talk about other things." },
      { band: 'B2 / 7.0', text: "It depends on the subject, but generally I prefer studying alone. I find it easier to focus, and I can go at my own pace. However, for speaking practice, studying with a partner is definitely more effective." },
      { band: 'C1 / 8.0', text: "I'd say I'm more of a solo learner. I tend to absorb information better when there are no distractions. That said, I've realised that group study has its merits, especially for language learning, because you get instant feedback and you're exposed to different perspectives." },
    ],
  },
  {
    question: 'Why do some people prefer to live in big cities?',
    answers: [
      { band: 'B1 / 6.0', text: "Many people like big cities because there are more jobs and better universities. Also, there are many places for entertainment like cinemas and restaurants." },
      { band: 'B2 / 7.0', text: "I think the main reason is career opportunities. Big cities attract large companies, so salaries tend to be higher. Moreover, cities offer better healthcare and education, which is important for families with children." },
      { band: 'C1 / 8.0', text: "There are several factors at play. First and foremost, cities are economic hubs, so ambitious young people move there to climb the career ladder. Beyond that, urban life offers a level of convenience and diversity that rural areas simply can't match, although this often comes at the cost of higher living expenses and stress." },
    ],
  },
  {
    question: 'Describe a person who has influenced you a lot.',
    answers: [
      { band: 'B1 / 6.0', text: "I want to talk about my English teacher. Her name is Malika. She taught me for two years. She was very kind and patient. She helped me to love English. Now I want to be a teacher too because of her." },
      { band: 'B2 / 7.0', text: "I'd like to talk about my grandfather, who has had a huge influence on my life. He was a doctor for over forty years, and he always told me that hard work and honesty are the keys to success. When I was a child, I spent every summer with him, and he taught me to read before I went to school. He passed away two years ago, but I still follow his advice." },
      { band: 'C1 / 8.0', text: "The person who has shaped me the most is undoubtedly my older sister. She was the first in our family to study abroad, and watching her overcome countless obstacles, from financial difficulties to homesickness, really opened my eyes to what perseverance looks like. What struck me most was that she never complained; she simply found solutions. Thanks to her, I've learnt to treat setbacks as stepping stones rather than dead ends." },
    ],
  },
];

// Talaffuz mashqi
export const PRONUNCIATION = [
  { sound: '/θ/ – th (jarangsiz)', tip: "Tilni tishlar orasiga qo'ying va havo chiqaring. 's' yoki 't' emas!", words: ['think', 'three', 'thank', 'month', 'healthy', 'birthday'], pairs: [['think', 'sink'], ['three', 'tree']] },
  { sound: '/ð/ – th (jarangli)', tip: "Xuddi /θ/ kabi, lekin ovoz bilan. 'd' emas!", words: ['this', 'that', 'mother', 'weather', 'together', 'brother'], pairs: [['they', 'day'], ['then', 'den']] },
  { sound: '/w/ va /v/', tip: "/w/ – lablar dumaloq, tishlar tegmaydi. /v/ – yuqori tishlar pastki labga tegadi.", words: ['water', 'very', 'west', 'vest', 'wine', 'vine'], pairs: [['west', 'vest'], ['wine', 'vine']] },
  { sound: '/ɪ/ va /iː/', tip: "Qisqa 'i' (ship) va cho'ziq 'ii' (sheep) farqiga e'tibor bering.", words: ['ship', 'sheep', 'live', 'leave', 'fill', 'feel'], pairs: [['ship', 'sheep'], ['live', 'leave']] },
  { sound: "-ed oxiri", tip: "/t/: worked, /d/: played, /ɪd/: wanted (faqat t/d dan keyin).", words: ['worked', 'played', 'wanted', 'watched', 'needed', 'cleaned'], pairs: [['worked', 'wanted'], ['played', 'needed']] },
  { sound: "So'z urg'usi (Word stress)", tip: "Katta harf – urg'uli bo'g'in: PHOtograph, phoTOgraphy, photoGRAphic.", words: ['photograph', 'photography', 'economy', 'economic', 'develop', 'comfortable'], pairs: [['PREsent (n)', 'preSENT (v)'], ['REcord (n)', 'reCORD (v)']] },
];

// IELTS band -> CEFR moslik
export function bandToCefr(band) {
  if (band >= 8) return 'C2';
  if (band >= 7) return 'C1';
  if (band >= 5.5) return 'B2';
  if (band >= 4) return 'B1';
  if (band >= 3) return 'A2';
  return 'A1';
}
