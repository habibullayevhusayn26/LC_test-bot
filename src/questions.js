// Speaking savollar bazasi: IELTS (Part 1–3) va CEFR (1.1, 1.2, Part 2, Part 3)
// Har bir savol: { id, exam, part, level, text, cue?, prep?, time? }

const ielts1 = [
  'What do you like most about the place where you live?',
  'Do you work or are you a student?',
  'What do you enjoy most about your studies?',
  'How do you usually spend your weekends?',
  'Do you prefer mornings or evenings? Why?',
  'What kind of music do you like?',
  'How often do you use your mobile phone?',
  'Do you like cooking? Why or why not?',
  'What is your favourite season of the year?',
  'Do you enjoy reading books?',
  'How do you usually travel to school or work?',
  'Do you like spending time outdoors?',
  'What did you do on your last birthday?',
  'Do you prefer to study alone or with other people?',
  'How important is sport in your life?',
  'Do you like watching films? What kind?',
  'Is your hometown a good place for young people?',
  'What do you usually have for breakfast?',
  'Do you often go shopping?',
  'How much time do you spend on social media?',
  'Do you like the weather in your country?',
  'Have you ever learned to play a musical instrument?',
  'Do you prefer to live in a house or a flat?',
  'What do you do to relax after a busy day?',
  'Do you like taking photos?',
  'How often do you meet your friends?',
  'Is there anything you would like to change about your neighbourhood?',
  'Do you prefer handwriting or typing?',
  'What kind of clothes do you like to wear?',
  'Do you think you will keep learning English in the future?',
  'Do you like visiting museums?',
  'How do you remember important dates?',
  'Do you enjoy spending time with your family?',
  'What was your favourite subject at school?',
  'Do you like animals? Do you have a pet?',
  'How has your town changed in recent years?',
  'Do you prefer tea or coffee?',
  'Do you like to plan things in advance?',
  'What makes a good weekend for you?',
  'Do you ever cook for other people?',
];

const ielts2 = [
  ['Describe a person who has influenced you a lot.', ['who this person is', 'how you know them', 'what they did', 'and explain why they influenced you']],
  ['Describe a place you visited that you really enjoyed.', ['where it is', 'when you went there', 'what you did there', 'and explain why you enjoyed it']],
  ['Describe a skill you would like to learn.', ['what the skill is', 'why you want to learn it', 'how you would learn it', 'and explain how it would help you']],
  ['Describe a book you read recently.', ['what the book is', 'what it is about', 'why you chose it', 'and explain what you learned from it']],
  ['Describe a time when you helped someone.', ['who you helped', 'what the problem was', 'how you helped', 'and explain how you felt about it']],
  ['Describe a memorable journey you have taken.', ['where you went', 'who you went with', 'what happened', 'and explain why it was memorable']],
  ['Describe a piece of technology you use every day.', ['what it is', 'when you got it', 'how you use it', 'and explain why it is important to you']],
  ['Describe a goal you want to achieve in the future.', ['what the goal is', 'when you set it', 'what you are doing to achieve it', 'and explain why it matters to you']],
  ['Describe a celebration you attended.', ['what it was', 'where it took place', 'who was there', 'and explain how you felt']],
  ['Describe a teacher who you remember well.', ['who the teacher was', 'what subject they taught', 'what they were like', 'and explain why you remember them']],
  ['Describe a time when you were very busy.', ['when it was', 'why you were busy', 'what you had to do', 'and explain how you managed it']],
  ['Describe a film that made you think.', ['what the film is', 'when you watched it', 'what it is about', 'and explain why it made you think']],
  ['Describe a time you made an important decision.', ['what the decision was', 'when you made it', 'what options you had', 'and explain why you chose it']],
  ['Describe a park or garden you like to visit.', ['where it is', 'what it looks like', 'what people do there', 'and explain why you like it']],
  ['Describe a time you learned something new from the internet.', ['what you learned', 'where you found it', 'how you used it', 'and explain why it was useful']],
  ['Describe a traditional food from your country.', ['what it is', 'how it is made', 'when people eat it', 'and explain why it is special']],
  ['Describe a sport or activity you enjoy.', ['what it is', 'when you started', 'how often you do it', 'and explain why you enjoy it']],
  ['Describe a friend you have known for a long time.', ['who the friend is', 'how you met', 'what you do together', 'and explain why your friendship has lasted']],
  ['Describe a time you were proud of yourself.', ['when it was', 'what you did', 'who was with you', 'and explain why you felt proud']],
  ['Describe a city you would like to live in.', ['which city it is', 'what you know about it', 'what you would do there', 'and explain why you want to live there']],
];

const ielts3 = [
  'Why do some people prefer to live in big cities?',
  'How has technology changed the way people communicate?',
  'Should governments spend more money on public transport?',
  'What are the advantages of learning a foreign language at an early age?',
  'Do you think online learning will replace traditional schools?',
  'Why do young people often want to work abroad?',
  'How can people protect the environment in their daily lives?',
  'Is it better to have one career for life or to change jobs often?',
  'What qualities make a good leader?',
  'How important is it for children to play sports?',
  'Why do people enjoy travelling to other countries?',
  'Should famous people be role models for young people?',
  'How will the way we work change in the next twenty years?',
  'What are the effects of advertising on children?',
  'Is it important to preserve old buildings?',
  'Why is reading less popular among teenagers today?',
  'Do you think people are happier now than in the past?',
  'What can be done to reduce traffic in cities?',
  'How do families in your country differ from families in the past?',
  'Should university education be free for everyone?',
  'What makes a good teacher in your opinion?',
  'Is social media more harmful or helpful for society?',
  'Why do some people find it difficult to save money?',
  'How can cities become better places for older people?',
  'Should children be allowed to use smartphones at school?',
];

const cefr11 = [
  'Tell me about your family.',
  'What do you usually do in your free time?',
  'Describe your best friend.',
  'What is your favourite food and why?',
  'What do you do every morning?',
  'Tell me about your school or university.',
  'What is the weather like in your city today?',
  'Where would you like to go on holiday?',
  'What did you do last weekend?',
  'Describe your home.',
  'What kind of films do you like?',
  'What do you like about your city?',
  'How do you usually celebrate holidays?',
  'What sports do you like?',
  'What is your dream job?',
  'Do you like shopping? Why?',
  'What languages can you speak?',
  'What is your favourite day of the week?',
  'How do you use the internet every day?',
  'What are your plans for next year?',
  'Who is your favourite teacher?',
  'Do you prefer the city or the countryside?',
  'What do you do to stay healthy?',
  'What is your favourite place in your town?',
  'What makes you happy?',
];

const cefr12 = [
  'Compare studying at home and studying in a library. Which do you prefer and why?',
  'Compare living in a village and living in a big city.',
  'Compare travelling by train and travelling by plane.',
  'Compare shopping online and shopping in a store.',
  'Compare reading a printed book and an e-book.',
  'Compare working in a team and working alone.',
  'Compare eating at home and eating in a restaurant.',
  'Compare summer holidays and winter holidays.',
  'Compare watching films at home and at the cinema.',
  'Compare learning with a teacher and learning online.',
  'Compare a big family and a small family.',
  'Compare playing team sports and individual sports.',
  'Compare old people\'s and young people\'s free time activities.',
  'Compare having a pet cat and a pet dog.',
  'Compare living alone and living with friends.',
];

const cefr2 = [
  ['Talk about a time when you learned something important.', ['What did you learn?', 'Who helped you?', 'How has it changed your life?']],
  ['Talk about a person you admire.', ['Who is this person?', 'What have they achieved?', 'Why do you admire them?']],
  ['Talk about your favourite holiday experience.', ['Where did you go?', 'What did you do?', 'Why was it special?']],
  ['Talk about an important invention.', ['What is it?', 'How does it help people?', 'What would life be like without it?']],
  ['Talk about a difficult situation you faced.', ['What happened?', 'How did you deal with it?', 'What did you learn from it?']],
  ['Talk about a hobby you have.', ['How did you start it?', 'How much time do you spend on it?', 'Would you recommend it to others?']],
  ['Talk about a place in your country tourists should visit.', ['Where is it?', 'What can tourists see there?', 'Why should they visit it?']],
  ['Talk about your future plans.', ['What do you want to do?', 'Why did you choose this?', 'What steps are you taking?']],
  ['Talk about a book or film that impressed you.', ['What is it about?', 'Why did it impress you?', 'Who would you recommend it to?']],
  ['Talk about the role of technology in your life.', ['Which devices do you use?', 'How do they help you?', 'Are there any disadvantages?']],
  ['Talk about a tradition in your family.', ['What is the tradition?', 'When does it happen?', 'Why is it important?']],
  ['Talk about a time you worked in a team.', ['What was the task?', 'What was your role?', 'Was the team successful?']],
  ['Talk about a change you would like to make in your city.', ['What would you change?', 'Why is it needed?', 'How would it help people?']],
  ['Talk about a successful person you know.', ['Who is this person?', 'How did they become successful?', 'What can others learn from them?']],
  ['Talk about the best gift you have received.', ['What was it?', 'Who gave it to you?', 'Why was it special?']],
];

const cefr3 = [
  ['Social media does more harm than good.', ['It spreads false information', 'It reduces face-to-face communication', 'It can cause addiction'], ['It connects people around the world', 'It helps small businesses', 'It is a fast source of news']],
  ['Students should wear school uniforms.', ['Uniforms create equality', 'They save time in the morning', 'They build school spirit'], ['They limit self-expression', 'They can be expensive', 'They are uncomfortable']],
  ['Homework should be banned.', ['Students need time to rest', 'It causes stress', 'Families have less time together'], ['It helps students practise', 'It builds discipline', 'Teachers can check progress']],
  ['Online education is better than classroom education.', ['It is flexible', 'It is cheaper', 'Students learn at their own pace'], ['There is less interaction', 'It requires self-discipline', 'Internet problems interrupt lessons']],
  ['Children should start learning a foreign language at primary school.', ['Young children learn faster', 'Better pronunciation', 'More career opportunities'], ['They may confuse languages', 'Too much pressure', 'Native language should come first']],
  ['Zoos should be closed.', ['Animals suffer in cages', 'They lose natural behaviour', 'Documentaries can educate people'], ['Zoos protect endangered species', 'They educate children', 'They support research']],
  ['Public transport should be free.', ['Less traffic and pollution', 'Helps people with low income', 'Encourages travel'], ['High cost for the government', 'Overcrowding', 'Lower service quality']],
  ['Working from home is better than working in an office.', ['No commuting time', 'More flexibility', 'Fewer distractions from colleagues'], ['Feeling of isolation', 'Harder teamwork', 'Work-life balance suffers']],
  ['Fast food should be banned near schools.', ['Protects children\'s health', 'Reduces obesity', 'Encourages healthy habits'], ['Limits freedom of choice', 'Businesses lose money', 'Education is more effective than bans']],
  ['Tourism is good for local communities.', ['Creates jobs', 'Develops infrastructure', 'Promotes local culture'], ['Raises prices', 'Damages the environment', 'Overcrowding']],
  ['Video games are harmful for teenagers.', ['They can be addictive', 'Some are violent', 'They reduce physical activity'], ['They develop problem-solving', 'They improve teamwork', 'They are a way to relax']],
  ['Everyone should go to university.', ['Better job opportunities', 'Develops critical thinking', 'Wider social network'], ['Expensive', 'Not every job needs a degree', 'Practical skills matter more']],
];

const ieltsLevel = (i) => ['B1', 'B2', 'C1'][i % 3];

export const QUESTIONS = [
  ...ielts1.map((text, i) => ({ id: `i1-${i + 1}`, exam: 'IELTS', part: '1', level: ieltsLevel(i), text, prep: 0, time: 45 })),
  ...ielts2.map(([text, cue], i) => ({ id: `i2-${i + 1}`, exam: 'IELTS', part: '2', level: ieltsLevel(i + 1), text, cue, prep: 60, time: 120 })),
  ...ielts3.map((text, i) => ({ id: `i3-${i + 1}`, exam: 'IELTS', part: '3', level: ['B2', 'C1'][i % 2], text, prep: 0, time: 90 })),
  ...cefr11.map((text, i) => ({ id: `c11-${i + 1}`, exam: 'CEFR', part: '1.1', level: ['A2', 'B1'][i % 2], text, prep: 5, time: 30 })),
  ...cefr12.map((text, i) => ({ id: `c12-${i + 1}`, exam: 'CEFR', part: '1.2', level: 'B1', text, prep: 10, time: 45 })),
  ...cefr2.map(([text, cue], i) => ({ id: `c2-${i + 1}`, exam: 'CEFR', part: '2', level: 'B2', text, cue, prep: 60, time: 120 })),
  ...cefr3.map(([text, forList, against], i) => ({
    id: `c3-${i + 1}`, exam: 'CEFR', part: '3', level: 'C1', text,
    cue: [...forList.map((s) => `FOR: ${s}`), ...against.map((s) => `AGAINST: ${s}`)],
    prep: 60, time: 120,
  })),
];

export const EXAM_FORMATS = {
  IELTS: [
    { part: '1', title: 'IELTS Part 1', count: 4, prep: 0, time: 45 },
    { part: '2', title: 'IELTS Part 2', count: 1, prep: 60, time: 120 },
    { part: '3', title: 'IELTS Part 3', count: 3, prep: 0, time: 90 },
  ],
  CEFR: [
    { part: '1.1', title: 'CEFR 1.1', count: 3, prep: 5, time: 30 },
    { part: '1.2', title: 'CEFR 1.2', count: 2, prep: 10, time: 45 },
    { part: '2', title: 'CEFR Part 2', count: 1, prep: 60, time: 120 },
    { part: '3', title: 'CEFR Part 3', count: 1, prep: 60, time: 120 },
  ],
};

export const byId = (id) => QUESTIONS.find((q) => q.id === id);

export function pick(filter = {}, n = 1, rng = Math.random) {
  const pool = QUESTIONS.filter((q) => (!filter.exam || q.exam === filter.exam) && (!filter.part || q.part === filter.part));
  const copy = [...pool];
  const out = [];
  while (copy.length && out.length < n) out.push(copy.splice(Math.floor(rng() * copy.length), 1)[0]);
  return out;
}

// Kunlik savollar: har kuni hamma uchun bir xil 6 ta savol
export function dailySet(date = new Date()) {
  const key = date.toISOString().slice(0, 10);
  let seed = [...key].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const rng = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  return [
    ...pick({ exam: 'IELTS', part: '1' }, 2, rng),
    ...pick({ exam: 'CEFR', part: '1.1' }, 1, rng),
    ...pick({ exam: 'CEFR', part: '1.2' }, 1, rng),
    ...pick({ exam: 'IELTS', part: '3' }, 2, rng),
  ];
}
