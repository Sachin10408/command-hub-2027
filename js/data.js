export const DEVELOPER_NAME = 'Sachin Karthik';
export const VIP_SIGN_OFF = 'lovely Bhai Sachin';
export const STORAGE_KEY = 'command_hub_2027_state_v1';

export const RIDES = [
  {
    id: 'bmw',
    label: 'BMW',
    mode: 'road',
    tagline: 'Twin-turbo twilight run',
    seatbeltNote: 'Tighten your seatbelt — sport lane locked for 2027.'
  },
  {
    id: 'porsche',
    label: 'Porsche',
    mode: 'road',
    tagline: 'High-rev midnight sprint',
    seatbeltNote: 'Tighten your seatbelt — flat-six chasing the horizon.'
  },
  {
    id: 'mercedes',
    label: 'Mercedes',
    mode: 'road',
    tagline: 'Velvet grand tourer',
    seatbeltNote: 'Tighten your seatbelt — smooth cruise into glory.'
  },
  {
    id: 'jet',
    label: 'Private Jet',
    mode: 'sky',
    tagline: 'Above the clouds runway',
    seatbeltNote: 'Tighten your seatbelt — cabin pressurized for 2027.'
  }
];

export const PLAYERS = [
  {
    id: 'dhoni',
    name: 'MS Dhoni',
    shortName: 'Dhoni',
    team: 'CSK (Mentor)',
    palette: { primary: '#F5C518', secondary: '#1B2A4A', accent: '#FFE875' },
    songs: [
      { id: 'besabariyan', title: 'Besabariyan', file: './audio/besabariyan.mp3' },
      { id: 'o-maahi', title: 'O Maahi', file: './audio/o-maahi.mp3' }
    ],
    moments: [
      {
        id: 'csk-mentor-2027',
        label: '2027 CSK IPL Trophy Lifting (as Mentor)',
        frameNote: 'MS Dhoni standing center-stage with the CSK squad lifting the 2027 IPL trophy.'
      }
    ],
    closingLine: 'Stay calm when the stadium goes quiet — finish the chase with a smile.'
  },
  {
    id: 'virat',
    name: 'Virat Kohli',
    shortName: 'Virat',
    team: 'Team India & RCB',
    palette: { primary: '#C81D25', secondary: '#1A1A1A', accent: '#E5B84B' },
    songs: [
      { id: 'nee-singham-dhan', title: 'Nee Singham Dhan', file: './audio/nee-singham-dhan.mp3' },
      { id: 'ranjha', title: 'Ranjha', file: './audio/ranjha.mp3' }
    ],
    moments: [
      {
        id: 'wc-rcb-double-2027',
        label: '2027 World Cup & 2027 RCB IPL Trophy Lifting',
        frameNote: 'Virat Kohli celebrating alongside Team India and RCB teammates with both trophies in frame.'
      }
    ],
    closingLine: 'Keep the fire honest, back your standards, and let 2027 roar.'
  },
  {
    id: 'rohit',
    name: 'Rohit Sharma',
    shortName: 'Rohit',
    team: 'Team India & MI',
    palette: { primary: '#004BA0', secondary: '#D1AB3E', accent: '#64A5FF' },
    songs: [
      { id: 'channa-mereya', title: 'Channa Mereya', file: './audio/channa-mereya.mp3' }
    ],
    moments: [
      {
        id: 'wc-2027',
        label: '2027 World Cup Trophy Lifting',
        frameNote: 'Rohit Sharma raising the trophy surrounded by the full Team India dressing room.'
      },
      {
        id: 'mi-2027',
        label: '2027 MI IPL Trophy Lifting',
        frameNote: 'Rohit Sharma lifting the 2027 IPL trophy with the Mumbai Indians squad.'
      }
    ],
    closingLine: 'Take the big moments easy — your timing in 2027 is going to be special.'
  },
  {
    id: 'abhishek',
    name: 'Abhishek Sharma',
    shortName: 'Abhishek',
    team: 'SRH',
    palette: { primary: '#FF671F', secondary: '#141414', accent: '#FFB085' },
    songs: [
      { id: 'aaya-sher', title: 'Aaya Sher (Telugu)', file: './audio/aaya-sher-telugu.mp3' },
      { id: 'ranjha', title: 'Ranjha', file: './audio/ranjha.mp3' }
    ],
    moments: [
      {
        id: 'srh-2027',
        label: '2027 SRH IPL Trophy Lifting',
        frameNote: 'Abhishek Sharma front and center with the Orange Army squad holding the 2027 trophy.'
      }
    ],
    closingLine: 'Swing fearless from ball one — 2027 belongs to bold starters.'
  },
  {
    id: 'gill',
    name: 'Shubman Gill',
    shortName: 'Gill',
    team: 'Team India & GT',
    palette: { primary: '#1B2133', secondary: '#B6986C', accent: '#79A6DC' },
    songs: [
      { id: 'gehra-hua', title: 'Gehra Hua (Dhurandhar)', file: './audio/gehra-hua-dhurandhar.mp3' }
    ],
    moments: [
      {
        id: 'wc-2027',
        label: '2027 World Cup Trophy Lifting',
        frameNote: 'Shubman Gill celebrating with Team India teammates under stadium fireworks.'
      },
      {
        id: 'gt-2027',
        label: '2027 GT IPL Trophy Lifting',
        frameNote: 'Shubman Gill lifting the 2027 IPL trophy alongside the Gujarat Titans squad.'
      }
    ],
    closingLine: 'Grace under pressure, poise in the spotlight — step into 2027.'
  },
  {
    id: 'nkr',
    name: 'Nitish Kumar Reddy',
    shortName: 'NKR',
    team: 'Team India & SRH',
    palette: { primary: '#E85D04', secondary: '#1C1917', accent: '#FDBA74' },
    songs: [
      { id: 'aaya-sher', title: 'Aaya Sher (Telugu)', file: './audio/aaya-sher-telugu.mp3' },
      { id: 'reddy-ikkada-soodu', title: 'Reddy Ikkada Soodu', file: './audio/reddy-ikkada-soodu.mp3' }
    ],
    moments: [
      {
        id: 'wc-2027',
        label: '2027 World Cup Trophy Lifting',
        frameNote: 'Nitish Kumar Reddy cheering with Team India teammates on the podium.'
      },
      {
        id: 'srh-2027',
        label: '2027 SRH IPL Trophy Lifting',
        frameNote: 'Nitish Kumar Reddy and the SRH squad lifting the 2027 IPL trophy together.'
      }
    ],
    closingLine: 'Telugu pride, all-round grit — keep rising in 2027.'
  },
  {
    id: 'vaibhav',
    name: 'Vaibhav Sooryavanshi',
    shortName: 'Vaibhav',
    team: 'RR',
    palette: { primary: '#EA4C89', secondary: '#1D3557', accent: '#FF9EBB' },
    songs: [
      { id: 'gehra-hua', title: 'Gehra Hua (Dhurandhar)', file: './audio/gehra-hua-dhurandhar.mp3' }
    ],
    moments: [
      {
        id: 'rr-2027',
        label: '2027 RR IPL Trophy Lifting',
        frameNote: 'Vaibhav Sooryavanshi celebrating with the Rajasthan Royals squad holding the trophy.'
      }
    ],
    closingLine: 'Zero fear, pure spark — write your breakout chapter in 2027.'
  },
  {
    id: 'tilak',
    name: 'Tilak Varma',
    shortName: 'Tilak',
    team: 'Mumbai Indians',
    palette: { primary: '#004BA0', secondary: '#102542', accent: '#4EA8DE' },
    songs: [
      { id: 'chuttamalle', title: 'Chuttamalle (Devara)', file: './audio/chuttamalle-devara.mp3' }
    ],
    moments: [
      {
        id: 'mi-2027',
        label: '2027 Mumbai Indians IPL Trophy Lifting',
        frameNote: 'Tilak Varma and the Mumbai Indians squad raising the 2027 IPL trophy together.'
      }
    ],
    closingLine: 'Hold your nerve in the middle overs — big nights are waiting.'
  },
  {
    id: 'siraj',
    name: 'Mohammed Siraj',
    shortName: 'Siraj',
    team: 'Team India & GT',
    palette: { primary: '#0F4C5C', secondary: '#E36414', accent: '#72EFDD' },
    songs: [
      { id: 'kun-faya-kun', title: 'Kun Faya Kun', file: './audio/kun-faya-kun.mp3' }
    ],
    moments: [
      {
        id: 'wc-2027',
        label: '2027 World Cup Trophy Lifting',
        frameNote: 'Mohammed Siraj sprinting in celebration with Team India and the trophy.'
      },
      {
        id: 'gt-2027',
        label: '2027 GT IPL Trophy Lifting',
        frameNote: 'Mohammed Siraj with the Gujarat Titans squad holding the 2027 trophy.'
      }
    ],
    closingLine: 'Heart on your sleeve, relentless energy — may 2027 answer every prayer.'
  },
  {
    id: 'sachin',
    name: 'Sachin Tendulkar',
    shortName: 'Sachin',
    team: 'Team India Icons',
    palette: { primary: '#1D4ED8', secondary: '#B45309', accent: '#FDE68A' },
    songs: [
      { id: 'arz-kiya-hai', title: 'Arz Kiya Hai (Coke Studio)', file: './audio/arz-kiya-hai-coke-studio.mp3' }
    ],
    moments: [
      {
        id: 'legacy-moments',
        label: 'His Past Best Moments',
        frameNote: 'Sachin Tendulkar alongside iconic Team India teammates reliving timeless career highs.'
      }
    ],
    closingLine: 'Chase excellence quietly — classics never go out of season.'
  }
];

const LEGEND_IDS = new Set(['dhoni', 'virat', 'rohit', 'sachin']);

const ELDER_SISTERS = {
  nidhi: {
    relation: 'Elder Sister',
    signaturePlayerId: 'virat',
    mailNote: 'Special elder-sister love from lovely Bhai Sachin — may 2027 bring you royal confidence and every win you deserve.',
    endNote: 'To Nidhi akka, thank you for being a pillar of strength. Wishing you health, joy, and unstoppable grace in 2027.'
  },
  ridhi: {
    relation: 'Elder Sister',
    signaturePlayerId: 'rohit',
    mailNote: 'Special elder-sister love from lovely Bhai Sachin — may 2027 move at your calmest, happiest pace.',
    endNote: 'To Ridhi akka, gratitude for every laugh and check-in. May 2027 fill your home with peace and bright milestones.'
  },
  nandita: {
    relation: 'Elder Sister',
    signaturePlayerId: 'dhoni',
    mailNote: 'Special elder-sister love from lovely Bhai Sachin — may 2027 reward your patience with golden moments.',
    endNote: 'To Nandita didu, thank you for always caring. May 2027 bring clarity, warmth, and proud chapters.'
  }
};

const YOUNGER_SISTERS = {
  madhuri: {
    relation: 'Younger Sister',
    mailNote: 'Extra-warm younger-sister VIP love from lovely Bhai Sachin — dream loud, shine bright, and own 2027.',
    endNote: 'To Madhuri, keep smiling and learning without fear. Bhai is always rooting for your biggest 2027 wins.'
  }
};

export function sanitizeName(raw) {
  const cleaned = String(raw || '').trim().replace(/\s+/g, ' ');
  return cleaned || 'Friend';
}

export function getVipStatus(rawName, playerId) {
  const key = sanitizeName(rawName).toLowerCase();
  if (!LEGEND_IDS.has(playerId)) {
    return { isVip: false, tier: 'none', badge: '', relation: '', note: '', endNote: '', signOff: '' };
  }

  if (ELDER_SISTERS[key]) {
    const cfg = ELDER_SISTERS[key];
    const isSignature = cfg.signaturePlayerId === playerId;
    return {
      isVip: true,
      tier: isSignature ? 'signature-elder' : 'legend-elder',
      badge: isSignature ? 'Signature VIP • Elder Sister' : 'Legend VIP • Elder Sister',
      relation: cfg.relation,
      note: cfg.mailNote,
      endNote: cfg.endNote,
      signOff: VIP_SIGN_OFF
    };
  }

  if (YOUNGER_SISTERS[key]) {
    const cfg = YOUNGER_SISTERS[key];
    return {
      isVip: true,
      tier: 'younger-sister',
      badge: 'Younger Sister VIP',
      relation: cfg.relation,
      note: cfg.mailNote,
      endNote: cfg.endNote,
      signOff: VIP_SIGN_OFF
    };
  }

  return { isVip: false, tier: 'none', badge: '', relation: '', note: '', endNote: '', signOff: '' };
}

const FORTUNE_THEMES = [
  { id: 'heritage', title: '2027 Fortune', bg: '#5C161E', accent: '#E8C574', text: '#FAF3EB' },
  { id: 'emerald', title: 'Glow-Up & Grind', bg: '#12352C', accent: '#8FE3C8', text: '#F2FBF7' },
  { id: 'indigo', title: 'Squad & Vibes', bg: '#1D234A', accent: '#F4A261', text: '#F7F8FF' },
  { id: 'terracotta', title: 'Clutch Moments', bg: '#7A3525', accent: '#FFD166', text: '#FFF8F2' },
  { id: 'plum', title: 'Surprise Win', bg: '#3B1D4A', accent: '#FF9EBB', text: '#FDF6FF' },
  { id: 'amber', title: 'Wildcard 2027', bg: '#4A3214', accent: '#FDE68A', text: '#FFFDF5' }
];

const MONTHS = ['February', 'April', 'July', 'September', 'November', 'December'];
const FORECASTS = [
  'Starts steady, accelerates after mid-year, and closes with a proud personal breakthrough.',
  'Quiet discipline in Q1 turns into visible recognition and calmer mornings by autumn.',
  'Unexpected doors open through people you already trust — say yes to one brave step.',
  'Fewer distractions, sharper focus, and one memorable trip or celebration.'
];
const MESSAGES = [
  'Your consistency this year compounds louder than any noise around you.',
  'Protect your sleep, keep your circle small, and watch your confidence rise.',
  'An overdue thank-you or reunion resets your mood in the best way.',
  'You are closer to a personal milestone than you think.'
];

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function buildUserFortuneDeck(userName, rollOffset = 0) {
  const clean = sanitizeName(userName);
  const baseSeed = hashSeed(`${clean.toLowerCase()}::${rollOffset}`);

  return FORTUNE_THEMES.map((theme, idx) => {
    const s = hashSeed(`${baseSeed}:${idx}`);
    const luck = 84 + (s % 15);
    return {
      ...theme,
      id: `${theme.id}-${rollOffset}`,
      userName: clean,
      luck,
      bestMonth: MONTHS[(s >>> 3) % MONTHS.length],
      message: MESSAGES[(s >>> 6) % MESSAGES.length],
      forecast: FORECASTS[(s >>> 9) % FORECASTS.length],
      tags: ['Momentum', 'Vibe Check', 'Timing']
    };
  });
}

export function buildUserStamps(userName, player, ride, vipStatus, luckAvg = 91) {
  const clean = sanitizeName(userName);
  const p = player || PLAYERS[0];
  const r = ride || RIDES[0];
  const vipLabel = vipStatus?.isVip ? vipStatus.badge : '2027 Fan Pass';
  const vipSub = vipStatus?.isVip
    ? `From ${vipStatus.signOff} • ${vipStatus.relation}`
    : `Crafted by ${DEVELOPER_NAME}`;

  return [
    {
      code: 'ST-01',
      title: `BIGGEST FAN • ${p.shortName.toUpperCase()}`,
      headline: `Thanks for being the biggest fan of ${p.name}`,
      subline: `${p.team} • For ${clean}`,
      bg: p.palette.secondary,
      accent: p.palette.primary,
      ink: '#FAF3EB'
    },
    {
      code: 'ST-02',
      title: '2027 MANIFEST EDITION',
      headline: p.moments[0]?.label || '2027 Glory',
      subline: `${p.shortName} + Squad in Frame`,
      bg: '#FAF3EB',
      accent: p.palette.primary,
      ink: '#1A1A1A'
    },
    {
      code: 'ST-03',
      title: `${r.label.toUpperCase()} DISPATCH`,
      headline: `${r.label} • ${r.mode === 'sky' ? 'Cloud Runway' : 'Night Lane'}`,
      subline: `Seatbelt locked for ${clean}`,
      bg: '#1D234A',
      accent: '#E8C574',
      ink: '#FAF3EB'
    },
    {
      code: 'ST-04',
      title: 'FORTUNE SEAL',
      headline: `${luckAvg}% 2027 Luck Index`,
      subline: `Personal deck • ${clean}`,
      bg: '#5C161E',
      accent: '#FFD166',
      ink: '#FFF8F2'
    },
    {
      code: 'ST-05',
      title: vipLabel.toUpperCase(),
      headline: vipStatus?.isVip ? `${clean} VIP Edition` : 'Command Hub 2027',
      subline: vipSub,
      bg: vipStatus?.isVip ? '#3B1D4A' : '#12352C',
      accent: '#F5C518',
      ink: '#FAF3EB'
    }
  ];
}

export const POLL_ROWS = [
  { id: 'viral', left: 'Goes viral', right: 'Goes offline' },
  { id: 'wealth', left: 'Gets rich', right: 'Spends it all' },
  { id: 'sleep', left: 'In bed by 11', right: 'Up till 3 a.m.' },
  { id: 'gym', left: 'Hits the gym', right: 'Pays for the gym' },
  { id: 'travel', left: 'Travels everywhere', right: 'Never leaves the couch' },
  { id: 'goals', left: 'Keeps every resolution', right: 'Forgets every goal by February' }
];
