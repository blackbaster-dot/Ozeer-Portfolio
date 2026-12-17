/* Project data for the case study pages.
   DRAFT copy written from the Dribbble shot titles — replace with the real story, team, dates and numbers.
   Story structure follows: scenario → problem / what I did / outcome → context + stats → approach → turning point → where it landed. */
window.PROJECTS = [
  {
    slug: 'vidro', no: '01', cat: 'Mobile', field: 'Hospitality',
    name: 'Vidro Restaurant App',
    title: ['A loyalty app', 'guests actually', 'open'],
    sub: 'Turning a forgettable stamp card into tiers, rewards and deals that give regulars a reason to come back.',
    facts: ['Product Designer', 'Team size —', 'Duration —', 'Year —'],
    img: '../assets/dribbble/vidro-restaurant.gif',
    dribbble: 'https://dribbble.com/shots/23476608-Vidro-Restaurant-App',
    scenario: 'A regular finishes lunch, pays, and leaves. Nothing tells them they were one visit away from a free dessert.',
    tldr: {
      problem: 'Regulars had no visible reason to choose Vidro over the place next door.',
      did: 'Designed loyalty tiers, a rewards wallet and a deals feed, with motion for every earning moment.',
      outcome: 'A loyalty flow where progress is always visible. Add the real result here.'
    },
    context: 'Restaurant loyalty usually lives in a card or a points number nobody checks. Vidro wanted something guests would open between meals, not only at the till.',
    stats: [['—', 'Add a real metric'], ['—', 'Add a real metric'], ['3', 'Loyalty tiers'], ['—', 'Add a real metric']],
    approach: [
      ['Make progress visible', 'Tiers show how close you are to the next reward, so every order feels like a step forward.', '20% 25%', 2],
      ['Rewards over points', 'Guests see the dish or deal they earn, not an abstract balance.', '80% 40%', 2.2],
      ['Deals in context', 'Offers surface around meal times and the branch you visit most.', '50% 80%', 1.6]
    ],
    turning: 'Points meant nothing to guests. A free dessert did.',
    landed: {
      changed: 'Progress, rewards and deals now live on one screen instead of three.',
      differently: 'Test reward names with real guests before locking the tier structure.',
      learned: 'People chase what they can picture. Show the reward, not the maths.'
    }
  },
  {
    slug: 'ai-seo', no: '02', cat: 'Web', field: 'AI · Marketing',
    name: 'AI Generative SEO',
    title: ['One workspace', 'from keyword', 'to ranking'],
    sub: 'An AI writing tool that plans, drafts and scores SEO content in one place, with the writer still in control.',
    facts: ['Product Designer', 'Team size —', 'Duration —', 'Year —'],
    img: '../assets/dribbble/ai-seo.webp',
    dribbble: 'https://dribbble.com/shots/27283295-AI-Generative-SEO-Web-App',
    scenario: 'A content writer has a keyword tool, a doc and an SEO checklist open in three tabs, and still misses the brief.',
    tldr: {
      problem: 'Writers switched between three tools and lost context at every step.',
      did: 'Designed one canvas for brief, outline, draft and live SEO score, with inline AI suggestions.',
      outcome: 'A single flow from keyword to publish. Add the real result here.'
    },
    context: 'AI can write a draft in seconds. The hard part is keeping it on brief and on strategy, and knowing when it is good enough to publish.',
    stats: [['3 → 1', 'Tools merged into one'], ['—', 'Add a real metric'], ['—', 'Add a real metric'], ['—', 'Add a real metric']],
    approach: [
      ['One canvas', 'Brief, outline, draft and score sit side by side, so nobody loses context.', '25% 30%', 2],
      ['AI as a co-writer', 'Suggestions arrive inline and are easy to accept, edit or ignore.', '75% 45%', 2.2],
      ['Score as you type', 'SEO health updates live, turning a checklist into feedback.', '55% 75%', 1.6]
    ],
    turning: 'Writers did not want AI to write for them. They wanted it to keep them on brief.',
    landed: {
      changed: 'Planning, writing and scoring happen in one place.',
      differently: 'Bring the score panel in earlier, at the outline stage.',
      learned: 'AI features earn trust when they are easy to ignore.'
    }
  },
  {
    slug: 'travel', no: '03', cat: 'Mobile', field: 'Travel',
    name: 'Wireflow: Travel Booking',
    title: ['Search to seat,', 'with no', 'detours'],
    sub: 'Mapping a flight booking journey screen by screen, so the team agreed on every step before any visuals.',
    facts: ['Product Designer', 'Team size —', 'Duration —', 'Year —'],
    img: '../assets/dribbble/wireflow-travel.webp',
    dribbble: 'https://dribbble.com/shots/24921821-Wireflow-Travel-Booking-App',
    scenario: 'A traveller enters the same dates for the third time, hits a dead end, and books on another app.',
    tldr: {
      problem: 'The booking journey had dead ends and repeated inputs nobody could see in isolated screens.',
      did: 'Mapped the whole journey as one wireflow and cut every repeated question.',
      outcome: 'One shared map the team could build from. Add the real result here.'
    },
    context: 'Flight booking is a chain of small decisions. One weak link, like a lost filter or a reset date, and the whole chain breaks.',
    stats: [['—', 'Screens mapped'], ['—', 'Add a real metric'], ['—', 'Add a real metric'], ['—', 'Add a real metric']],
    approach: [
      ['Map the whole journey', 'Every screen and decision point laid out as one wireflow.', '20% 30%', 1.8],
      ['Cut repeated inputs', 'Dates, travellers and preferences carry forward instead of being asked twice.', '70% 35%', 2.2],
      ['Results you can scan', 'Price, time and stops ranked so the right flight stands out fast.', '50% 80%', 1.6]
    ],
    turning: 'The problems were not on any one screen. They were in the gaps between them.',
    landed: {
      changed: 'The team built from one agreed map instead of separate screens.',
      differently: 'Bring engineers into the wireflow review from day one.',
      learned: 'A flow is only as good as its weakest hand-off.'
    }
  },
  {
    slug: 'cloud', no: '04', cat: 'Web', field: 'AI · Developer tools',
    name: 'AI Cloud Deployment',
    title: ['Making “fast”', 'something you', 'can see'],
    sub: 'A light-beam landing page for a platform that deploys AI apps to the cloud.',
    facts: ['Product Designer', 'Team size —', 'Duration —', 'Year —'],
    img: '../assets/dribbble/cloud-deploy.webp',
    dribbble: 'https://dribbble.com/shots/26241568-AI-Powered-Cloud-Deployment-Platform-Light-Beam-Trend',
    scenario: 'A developer opens five deployment platforms in five tabs. They all say “fast”. They all look the same.',
    tldr: {
      problem: 'Every competitor promised speed with the same words and the same visuals.',
      did: 'Built the page around one visual idea, a beam of light, with short developer-first copy.',
      outcome: 'A landing page that shows speed instead of saying it. Add the real result here.'
    },
    context: 'Developers skim. If the value is not clear in the first screen, the tab is closed.',
    stats: [['1', 'Visual idea'], ['—', 'Add a real metric'], ['—', 'Add a real metric'], ['—', 'Add a real metric']],
    approach: [
      ['One visual idea', 'A beam of light carries the eye from headline to call to action.', '50% 30%', 1.8],
      ['Developer-first copy', 'Short claims, real commands, no fluff.', '25% 60%', 2.2],
      ['Proof above the fold', 'Trust signals and the main action sit where the eye lands.', '75% 75%', 1.6]
    ],
    turning: 'Saying “fast” did nothing. Showing motion did.',
    landed: {
      changed: 'The hero tells the story without needing the copy.',
      differently: 'Test the page with developers, not only stakeholders.',
      learned: 'One strong idea beats five feature blocks.'
    }
  },
  {
    slug: 'functions', no: '05', cat: 'Branding', field: 'Identity',
    name: 'Functions',
    title: ['A mark built', 'from the code', 'it runs'],
    sub: 'Logo and identity for a cloud functions product, drawn on one strict geometric grid.',
    facts: ['Brand Designer', 'Team size —', 'Duration —', 'Year —'],
    img: '../assets/dribbble/functions-brand.webp',
    dribbble: 'https://dribbble.com/shots/22054190-Functions-logo-branding',
    scenario: 'A logo looks great on a slide, then turns into a blur as a 16px browser tab.',
    tldr: {
      problem: 'Functions needed a mark that felt technical without being cold, and read at any size.',
      did: 'Drew the mark on one construction grid and tested it small before showing it large.',
      outcome: 'A logo with a full brand system behind it. Add the real result here.'
    },
    context: 'Developer brands live mostly in tiny places: favicons, docs, terminals and repo avatars.',
    stats: [['16px', 'Smallest size tested'], ['1', 'Construction grid'], ['—', 'Add a real metric'], ['—', 'Add a real metric']],
    approach: [
      ['Start from the grid', 'Every curve and angle is set on one construction grid.', '40% 40%', 1.8],
      ['Read small first', 'Tested at 16px before it was ever shown large.', '75% 30%', 2.4],
      ['A system, not a logo', 'Clear space, colour and type rules so the mark travels well.', '50% 75%', 1.5]
    ],
    turning: 'The best version was not the most detailed. It was the one that survived 16px.',
    landed: {
      changed: 'The brand reads the same in a favicon and on a billboard.',
      differently: 'Define the motion rules alongside the static mark.',
      learned: 'Design for the smallest size first; the large size takes care of itself.'
    }
  }
];

/* Work grid (home + all-work page). Client work = screenshots only for now; case studies come later. */
/* metric: ['40+', 'clients per accountant, up from 5'] → shows as the big result line on the card */
window.WORK = [
  { name: 'AI-Powered Healthcare App', title: 'Booking a doctor in 2 minutes, not 15', desc: 'AI doctor matching and Arabic-first design for patients.', logo: '../assets/healthcare/logo.png', shots: ['../assets/healthcare/cover-phone.jpg', '../assets/healthcare/board-1.jpg', '../assets/healthcare/board-2.jpg', '../assets/healthcare/board-3.jpg'], label: 'Case study · Healthcare AI', cat: 'mobile', img: '../assets/healthcare/cover-phone.jpg', year: '2025', href: 'case-farabi.html', metric: ['15 → 2 min', 'to book a doctor, with AI matching'] },
  { name: 'Farabi HR Dashboard', title: 'A calm HR dashboard for a clinic group', desc: 'People, requests and payroll, plus an AI helper.', logo: '../assets/farabi-hr/logo.svg', shots: ['../assets/farabi-hr/cover.jpg', '../assets/farabi-hr/users.webp', '../assets/farabi-hr/requests.webp', '../assets/farabi-hr/aafi-intro.webp'], label: 'Case study · HR SaaS', cat: 'web', img: '../assets/farabi-hr/cover.jpg', year: '2026', lock: true, href: 'case-farabi-hr.html', metric: ['25', 'components in a bilingual design system'] },
  { name: 'Tjwaal Travel App', title: 'One app for flights, hotels and packages', desc: 'Travel booking, shaped by research and A/B tests.', logo: '../assets/tjwaal/logo.png', shots: ['../assets/tjwaal/cover.jpg', '../assets/tjwaal/hifi-hotel.jpg', '../assets/tjwaal/sol-home.jpg', '../assets/tjwaal/ab-flight.jpg'], label: 'Case study · Travel', cat: 'mobile', img: '../assets/tjwaal/cover.jpg', year: '2024', href: 'case-tjwaal.html', metric: ['+30%', 'booking conversion on flight results'] },
  { name: 'Farabi Omnichannel', title: 'One inbox for every patient message', desc: 'WhatsApp, Instagram and web chat for Farabi Clinics, in English and Arabic.', logo: '../assets/farabi-social/logo.png', shots: ['../assets/farabi-social/cover.jpg', '../assets/farabi-social/board-1.jpg', '../assets/farabi-social/board-2.jpg', '../assets/farabi-social/board-3.jpg'], label: 'Mobile app · Healthcare messaging', cat: 'mobile', img: '../assets/farabi-social/cover.jpg', year: '2026' }
];

/* Hidden for now (Ballogy, Seamless.AI, client shots, concepts). Move an entry back into WORK to show it again. */
window.WORK_HIDDEN = [
  { name: 'Ballogy', title: 'A training app for basketball players', desc: 'Mobile app design for player training and progress.', logo: '../assets/logos/ballogy.png', shots: ['../assets/designme/ballogy.webp', '../assets/designme/ballogy-1.webp', '../assets/designme/ballogy-2.webp', '../assets/designme/ballogy-3.webp'], label: 'Mobile app · Sports', cat: 'mobile', img: '../assets/designme/ballogy.webp', year: '2025' },
  { name: 'Seamless.AI', title: 'A website for a B2B sales platform', desc: 'Marketing site design for Seamless.AI.', logo: '../assets/logos/seamless.png', shots: ['../assets/designme/seamless.webp', '../assets/designme/seamless-1.webp', '../assets/designme/seamless-2.webp', '../assets/designme/seamless-3.webp'], label: 'Website · B2B SaaS', cat: 'web', img: '../assets/designme/seamless.webp', year: '2024' },
  { name: 'N3XT', title: 'A brand for a fintech', desc: 'Brand identity design for N3XT.', logo: '../assets/logos/n3xt.png', shots: ['../assets/designme/n3xt.webp', '../assets/designme/n3xt-1.webp', '../assets/designme/n3xt-2.webp', '../assets/designme/n3xt-3.webp'], label: 'Brand · Fintech', cat: 'brand', img: '../assets/designme/n3xt.webp', year: '2024' },
  { name: 'Zave.it', title: 'A fintech app for everyday money', desc: 'Mobile app design for Zave.it.', logo: '../assets/logos/zaveit.png', shots: ['../assets/designme/zaveit.webp', '../assets/designme/zaveit-1.webp', '../assets/designme/zaveit-2.webp', '../assets/designme/zaveit-3.webp'], label: 'Mobile app · Fintech', cat: 'mobile', img: '../assets/designme/zaveit.webp', year: '2023' },
  { name: 'Lightdash', title: 'A website for an open-source BI tool', desc: 'Marketing site design for Lightdash.', logo: '../assets/logos/lightdash.png', shots: ['../assets/designme/lightdash.webp', '../assets/designme/lightdash-1.webp', '../assets/designme/lightdash-2.webp', '../assets/designme/lightdash-3.webp'], label: 'Website · Data & BI', cat: 'web', img: '../assets/designme/lightdash.webp', year: '2024' },
  { name: 'Vidro Restaurant App', label: 'Concept · Mobile', cat: 'concept', img: '../assets/dribbble/vidro-restaurant.gif', year: '', slug: 'vidro' },
  { name: 'AI Generative SEO', label: 'Concept · Web app', cat: 'concept', img: '../assets/dribbble/ai-seo.webp', year: '', slug: 'ai-seo' },
  { name: 'Wireflow: Travel Booking', label: 'Concept · Mobile', cat: 'concept', img: '../assets/dribbble/wireflow-travel.webp', year: '', slug: 'travel' },
  { name: 'AI Cloud Deployment', label: 'Concept · Web', cat: 'concept', img: '../assets/dribbble/cloud-deploy.webp', year: '', slug: 'cloud' },
  { name: 'Functions', label: 'Concept · Brand', cat: 'concept', img: '../assets/dribbble/functions-brand.webp', year: '', slug: 'functions' }
];
