export type ArticleStatus = 'published' | 'forthcoming';

export interface Article {
  id: string;
  word: string;
  meta: string;
  title: string;
  description: string;
  plate: string;
  thumb: string;
  status: ArticleStatus;
  category?: string;
  date?: string;
  body?: string[];
}

export const articles: Article[] = [
  {
    id: 'uniuyo',
    word: 'UNIUYO',
    meta: 'Essay / 001',
    title: 'Education Should Translate to Something Tangible',
    description:
      'What a university owes the families who place their faith and savings in it.',
    plate: 'linear-gradient(160deg,#e9e2d6,#aebfca)',
    thumb: 'linear-gradient(160deg,#8a6a4f,#222)',
    status: 'published',
    category: 'Education',
    date: 'Dec 2026',
    body: [
      'I am speaking for myself, from the situation I am finding myself in.',
      'We have lecturers doing more of threatening than teaching. More of warning us about failure than explaining, or expressing the practical use case of what we are studying. They make it more about the first class, more about the degree. From my observations, they do not really care about what you will become. They teach you to teach others.',
      'Look at the number of graduates in Computer Science. What have they built, in the state or in the school itself? I know of Acadeva, full of bugs. But the lecturers teaching us, what have they built?',
      'What are the practical aspects of set theory, polynomials, real numbers, complex numbers, sequence and series, or trigonometry in present-day Nigeria? Almost every faculty at 100 level offers MTH 111. How is it peculiar to each niche, and how practical is it for each of them?',
      'I am not saying mathematics is useless. Set theory sits inside databases. Complex numbers sit inside signal processing. Trigonometry sits inside graphics and engineering. But nobody shows us that. The knowledge is delivered dead, as symbols to memorise for an exam, then threatened over. A tool nobody teaches you to use is not education. It is decoration.',
      'There was an instance where it was made compulsory for us to buy a lab coat, in a lab that is not up to standard. Funny thing was, we were asked to plot a graph. But they needed that money badly. How will you wear a lab coat to test Hooke\u2019s law? Why is it compulsory, especially for most of us who will not serve in that field? As a software engineer, how is it consequential to coding, to building software applications? Outdated curriculums, outdated rituals.',
      'There are many instances where students study courses not consequential in bettering their lives in any way, and they are threatened about failing them. Lecturers do not take time in lecturing. They are like, most of it was supposed to be taught in high school. Just a detour. The majority of what is being taught cannot be translated to something tangible.',
      'How many engineers do we pump out yearly? Can they produce their own car, like Chinese engineers developing cars? Nah. What about phones? Nah. Blenders? Microwaves? Nah. What about other niches?',
      'Are we taught to teach others? Taught to serve, or taught to produce? Or taught to fulfil all righteousness by the school and lecturers, who should feel guilty for it?',
      'A university is supposed to upgrade you: educationally, mentally, environmentally, socially. Your experience of life should be upgraded. Access to infrastructure and facilities should be available to the poor man\u2019s child and the rich man\u2019s child alike, because the government cannot create that environment in the nation, or even in our communities. School should be the last resort. Down here, everyone wants their kid to be in the university. There is a reason they want that.',
      'There are roles and professions you cannot practise properly unless a school accredits or certifies you. But there are also some you can do without it, especially in this AI era. Whether you need a school or not to function professionally, the fact that you are in school should provide you with everything needed to succeed in life. It might not be monetary. The mental models, the facilities, the enabling environment, the infrastructure, the economic empowerment, the tools. It should upgrade your whole experience.',
      'Families have put so much faith in it. But for me, I believe it has perpetually not proven itself worthy, from my own experience.',
      'Universities should be earmarked with excellence, especially federal ones. But the private ones are doing better. I do not even want to talk about other sectors right now, because it is terrible and horrible.',
      'Education should translate to something tangible.',
    ],
  },
  {
    id: 'building-in-public',
    word: 'Building',
    meta: 'Notes / 002',
    title: 'Notes on Building in Public',
    description:
      'Systems, bottlenecks and the discipline of shipping small. Forthcoming.',
    plate: 'linear-gradient(160deg,#f4f3ee,#cfcfc8)',
    thumb: 'linear-gradient(160deg,#555,#111)',
    status: 'forthcoming',
  },
  {
    id: 'bottleneck-first',
    word: 'Systems',
    meta: 'Notes / 003',
    title: 'Find the Bottleneck First',
    description:
      'How I look at a business before I build anything for it. Forthcoming.',
    plate: 'linear-gradient(160deg,#eef0e6,#b7c4a8)',
    thumb: 'linear-gradient(160deg,#26313a,#7d8b74)',
    status: 'forthcoming',
  },
  {
    id: 'phone-is-king',
    word: 'Voice',
    meta: 'Field / 004',
    title: 'The Phone Is Still King',
    description:
      'Why voice agents matter for businesses that live on calls. Forthcoming.',
    plate: 'linear-gradient(160deg,#f0eee8,#b9c2c7)',
    thumb: 'repeating-linear-gradient(90deg,#111 0 2px,#ddd 2px 14px)',
    status: 'forthcoming',
  },
  {
    id: 'itam-market-days',
    word: 'Market',
    meta: 'Field / 005',
    title: 'Itam Market Days',
    description:
      'A small tool, a real market, and what people actually needed. Forthcoming.',
    plate: 'linear-gradient(160deg,#e8e4da,#c9b99b)',
    thumb: 'linear-gradient(160deg,#3d4a52,#111)',
    status: 'forthcoming',
  },
];
