export const competitions = [
  'UEFA Champions League',
  'Premier League',
  'La Liga',
  'Serie A',
  'Bundesliga',
  'Ligue 1',
  'World Cup',
  'Africa Cup of Nations'
];

export const channels = [
  { id: 'bein', name: 'beIN Sports', logo: '📺', currentMatch: 'Real Madrid vs Man City', nextMatch: 'PSG vs Bayern' },
  { id: 'sky', name: 'Sky Sports', logo: '🛰️', currentMatch: 'Arsenal vs Liverpool', nextMatch: 'Chelsea vs Tottenham' },
  { id: 'canal', name: 'Canal+', logo: '🎬', currentMatch: 'Marseille vs Lyon', nextMatch: 'Monaco vs Nice' },
  { id: 'espn', name: 'ESPN', logo: '🏟️', currentMatch: 'Inter vs Napoli', nextMatch: 'Milan vs Roma' }
];

export const matches = [
  {
    id: 'ucl-1',
    date: '2026-03-14',
    competition: 'UEFA Champions League',
    country: 'Europe',
    homeTeam: 'Real Madrid',
    awayTeam: 'Manchester City',
    homeLogo: '⚪',
    awayLogo: '🔵',
    startTime: '20:00',
    status: 'Live',
    minute: 55,
    score: { home: 2, away: 1 },
    cards: { yellow: 3, red: 1 },
    stadium: 'Santiago Bernabéu',
    channel: 'beIN Sports',
    timeline: ['12\' Goal Vinícius', '34\' Goal Haaland', '54\' Goal Bellingham'],
    scorers: ['Vinícius Jr', 'Haaland', 'Jude Bellingham'],
    stats: { possession: '53%-47%', shots: '11-8', corners: '6-4' },
    featured: true,
    trending: true
  },
  {
    id: 'epl-1',
    date: '2026-03-14',
    competition: 'Premier League',
    country: 'England',
    homeTeam: 'Arsenal',
    awayTeam: 'Liverpool',
    homeLogo: '🔴',
    awayLogo: '🟥',
    startTime: '18:30',
    status: 'Not Started',
    minute: 0,
    score: { home: 0, away: 0 },
    cards: { yellow: 0, red: 0 },
    stadium: 'Emirates Stadium',
    channel: 'Sky Sports',
    timeline: [],
    scorers: [],
    stats: { possession: '-', shots: '-', corners: '-' },
    featured: true,
    trending: false
  },
  {
    id: 'laliga-1',
    date: '2026-03-13',
    competition: 'La Liga',
    country: 'Spain',
    homeTeam: 'Barcelona',
    awayTeam: 'Sevilla',
    homeLogo: '🔵',
    awayLogo: '⚪',
    startTime: '21:00',
    status: 'Finished',
    minute: 90,
    score: { home: 3, away: 0 },
    cards: { yellow: 2, red: 0 },
    stadium: 'Camp Nou',
    channel: 'Canal+',
    timeline: ['25\' Goal Lewandowski', '50\' Goal Yamal', '82\' Goal Pedri'],
    scorers: ['Lewandowski', 'Lamine Yamal', 'Pedri'],
    stats: { possession: '64%-36%', shots: '15-6', corners: '8-2' },
    featured: false,
    trending: true
  }
];

export const getMatchById = (id) => matches.find((m) => m.id === id);
