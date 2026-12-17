// Sample data for the prototype. Every name, code and number here is made
// up. The real app will load this from the API (see docs/specs/api.md).

export const student = {
  firstName: 'Juan',
  lastName: 'Santos',
  initials: 'JS',
  srCode: '23-04512',
  srCodeMasked: '23-•••12',
  email: 'j.santos@g.batstate-u.edu.ph',
  college: 'CICS',
};

export const election = {
  title: 'SSC General Election 2026',
  shortTitle: 'SSC Election 2026',
  campus: 'BatStateU Alangilan',
  slotCloses: '5:00 PM today',
  timeLeft: '07:18:42',
  turnout: { college: 'CICS', voted: 1212, eligible: 2960 },
};

export const parties = {
  tanglaw: 'Tanglaw Party',
  sulong: 'Sulong Alyansa',
  independent: 'Independent',
};

/** Positions in ballot order. Each allows one pick (or abstain). */
export const positions = [
  {
    id: 'president',
    title: 'President',
    candidates: [
      {
        id: 'mv',
        name: 'Mara Villanueva',
        initials: 'MV',
        party: parties.tanglaw,
        program: 'BS ECE 4',
        line: 'Open budgets, every peso posted.',
        tone: 'red',
        experience: ['SSC Treasurer ’25', 'IECEP chapter head', 'Dean’s lister'],
        promises: [
          ['Open budgets.', 'Post every SSC expense in the app within 7 days.'],
          ['Lab hours that fit.', 'Keep CICS and COE labs open until 9 PM on exam weeks.'],
          ['Org letters, faster.', 'Track approval of every letter, step by step.'],
        ],
      },
      {
        id: 'ro',
        name: 'Rafael Ocampo',
        initials: 'RO',
        party: parties.sulong,
        program: 'BS CS 4',
        line: 'Late-night study halls in every building.',
        tone: 'ink',
        experience: ['CICS Governor ’25', 'ACM student chapter'],
        promises: [
          ['Study halls.', 'Open one room per building until midnight on exam weeks.'],
          ['Free printing.', '50 free pages a semester for every student.'],
          ['Town halls.', 'A public SSC meeting every month.'],
        ],
      },
      {
        id: 'ka',
        name: 'Kristine Abad',
        initials: 'KA',
        party: parties.independent,
        program: 'BS Arch 3',
        line: 'A shuttle loop for Alangilan.',
        tone: 'grey',
        experience: ['CAFAD class mayor', 'Campus run organizer'],
        promises: [
          ['Shuttle loop.', 'A free loop between the gate and every college.'],
          ['Water stations.', 'Refill stations on every floor.'],
          ['Safe walks.', 'Lit paths and escorts after 7 PM.'],
        ],
      },
    ],
  },
  {
    id: 'vp-internal',
    title: 'Vice President, Internal',
    candidates: [
      {
        id: 'pr',
        name: 'Paolo Reyes',
        initials: 'PR',
        party: parties.tanglaw,
        program: 'BS ME 3',
        line: 'One calendar for every org.',
        tone: 'red',
      },
      {
        id: 'ag',
        name: 'Andrea Gomez',
        initials: 'AG',
        party: parties.sulong,
        program: 'BS IT 3',
        line: 'Faster org accreditation.',
        tone: 'ink',
      },
    ],
  },
  {
    id: 'secretary',
    title: 'Secretary',
    candidates: [
      {
        id: 'bl',
        name: 'Bea Lacson',
        initials: 'BL',
        party: parties.tanglaw,
        program: 'BS CpE 3',
        line: 'Minutes posted within 48 hours.',
        tone: 'red',
      },
      {
        id: 'nd',
        name: 'Nico Dizon',
        initials: 'ND',
        party: parties.independent,
        program: 'BS Arch 2',
        line: 'Every memo, searchable.',
        tone: 'grey',
      },
    ],
  },
  {
    id: 'treasurer',
    title: 'Treasurer',
    candidates: [
      {
        id: 'lm',
        name: 'Lea Mendoza',
        initials: 'LM',
        party: parties.sulong,
        program: 'BS Accountancy 3',
        line: 'Receipts for every peso.',
        tone: 'ink',
      },
      {
        id: 'jt',
        name: 'Jasper Tan',
        initials: 'JT',
        party: parties.tanglaw,
        program: 'BS EE 3',
        line: 'A fund for org events.',
        tone: 'red',
      },
    ],
  },
  {
    id: 'cics-governor',
    title: 'CICS Governor',
    candidates: [
      {
        id: 'jc',
        name: 'Jomar Castillo',
        initials: 'JC',
        party: parties.tanglaw,
        program: 'BS CS 3',
        line: 'Hackathon every semester.',
        tone: 'red',
      },
      {
        id: 'rv',
        name: 'Rina Valdez',
        initials: 'RV',
        party: parties.sulong,
        program: 'BS IT 3',
        line: 'More lab PCs, less waiting.',
        tone: 'ink',
      },
      {
        id: 'el',
        name: 'Elijah Lim',
        initials: 'EL',
        party: parties.independent,
        program: 'BS CS 2',
        line: 'Mentors for first years.',
        tone: 'grey',
      },
    ],
  },
];

export const candidateCount = positions.reduce((n, p) => n + p.candidates.length, 0);

/** Voting days per college. `state`: done | today | next. */
export const schedule = [
  { college: 'CAFAD · Architecture, Fine Arts & Design', when: 'Dec 16 · 8 AM – 5 PM', state: 'done' },
  { college: 'CICS · Informatics & Computing', when: 'Today · 8 AM – 5 PM', state: 'today' },
  { college: 'COE · Engineering', when: 'Dec 18 · 8 AM – 5 PM', state: 'next' },
  { college: 'CET · Engineering Technology', when: 'Dec 19 · 8 AM – 12 PM', state: 'next' },
];

export const upcoming = [
  { month: 'DEC', day: 18, title: 'COE voting slot', detail: '8:00 AM – 5:00 PM' },
  { month: 'DEC', day: 19, title: 'Results announced', detail: '6:00 PM · In the app' },
];

export const results = {
  updated: 'Final, Dec 19, 6:00 PM',
  totalVotes: 11286,
  eligible: 18502,
  president: [
    { name: 'Mara Villanueva', pct: 48, winner: true },
    { name: 'Rafael Ocampo', pct: 35 },
    { name: 'Kristine Abad', pct: 17 },
  ],
  others: [
    { position: 'Vice President, Internal', winner: 'Paolo Reyes', pct: 52 },
    { position: 'Secretary', winner: 'Bea Lacson', pct: 57 },
    { position: 'Treasurer', winner: 'Lea Mendoza', pct: 61 },
    { position: 'CICS Governor', winner: 'Jomar Castillo', pct: 54 },
  ],
  byCollege: [
    { college: 'CICS', pct: 72 },
    { college: 'CAFAD', pct: 66 },
    { college: 'COE', pct: 58 },
    { college: 'CET', pct: 49 },
  ],
};

/** The code the fake "From Mail" autofill offers on the verify screen. */
export const DEMO_OTP = '482913';
