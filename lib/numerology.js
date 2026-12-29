const PLANETS = {
  1: { planet: 'Sun', symbol: '⊕', element: 'Fire', color: '#B45309' },
  2: { planet: 'Moon', symbol: '☾', element: 'Water', color: '#1D4ED8' },
  3: { planet: 'Jupiter', symbol: '♃', element: 'Fire', color: '#15803D' },
  4: { planet: 'Rahu', symbol: '☊', element: 'Earth', color: '#6B4C52' },
  5: { planet: 'Mercury', symbol: '☿', element: 'Air', color: '#0F766E' },
  6: { planet: 'Venus', symbol: '♀', element: 'Water', color: '#BE185D' },
  7: { planet: 'Ketu', symbol: '☋', element: 'Air', color: '#7C2D12' },
  8: { planet: 'Saturn', symbol: '♄', element: 'Earth', color: '#334155' },
  9: { planet: 'Mars', symbol: '♂', element: 'Fire', color: '#9B1C1C' }
};

const PLANE_INTERPRETATIONS = {
  '4-9-2': 'Mental plane: sharp analytical memory, strategic intellect and a need for mental discipline.',
  '3-5-7': 'Emotional and spiritual plane: intuitive wisdom, guru-grace and creative expression.',
  '8-1-6': 'Practical material plane: execution discipline, commercial growth and material responsibility.'
};

export function reduceToSingle(value) {
  let num = Number(value);
  if (!Number.isFinite(num)) return 0;
  while (num > 9) {
    num = String(num)
      .split('')
      .reduce((sum, digit) => sum + Number(digit), 0);
  }
  return num;
}

export function digitsOf(value) {
  return String(value ?? '')
    .replace(/\D/g, '')
    .split('')
    .map(Number);
}

export function computeKua(birthYear, gender = 'male') {
  const last = Number(String(birthYear).slice(-1));
  let kua = gender === 'female' ? 7 + last : 4 + last;
  if (kua > 9) kua -= 9;
  if (kua === 5) kua = gender === 'female' ? 8 : 2;
  return kua;
}

export function computeNumerology({ name = '', dob = '', gender = 'male' } = {}) {
  const cleanDob = (dob || '').trim();
  const [year, month, day] = cleanDob.split('-').map(Number);
  const validDate = Boolean(year && month && day) && !Number.isNaN(new Date(cleanDob).getTime());
  const dayNumber = validDate ? day : 18;
  const yearNumber = validDate ? year : 1991;
  const fullDigits = digitsOf(cleanDob || '1991-05-18');
  const digitSum = fullDigits.reduce((sum, digit) => sum + digit, 0);

  const mulank = reduceToSingle(dayNumber);
  const bhagyank = reduceToSingle(digitSum);
  const kua = validDate ? computeKua(yearNumber, gender) : computeKua(1991, gender);

  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  fullDigits.forEach((digit) => {
    if (digit >= 1 && digit <= 9) counts[digit] += 1;
  });
  counts[mulank] += 1;
  counts[bhagyank] += 1;

  const planes = [];
  if (counts[4] && counts[9] && counts[2]) planes.push(PLANE_INTERPRETATIONS['4-9-2']);
  if (counts[3] && counts[5] && counts[7]) planes.push(PLANE_INTERPRETATIONS['3-5-7']);
  if (counts[8] && counts[1] && counts[6]) planes.push(PLANE_INTERPRETATIONS['8-1-6']);

  const nameLetters = String(name || '').toUpperCase().replace(/[^A-Z]/g, '');
  const nameSum = nameLetters.split('').reduce((sum, letter) => sum + (letter.charCodeAt(0) - 64), 0);
  const nameNumber = nameLetters.length ? reduceToSingle(nameSum) : null;

  const notes = [
    `Mulank ${mulank} (${PLANETS[mulank].planet}) governs the psyche and the way you approach new beginnings.`,
    `Bhagyank ${bhagyank} (${PLANETS[bhagyank].planet}) is the life-path number of purpose, talent and karmic direction.`,
    `Your Kua number is ${kua}, which informs directional and environmental harmony.`
  ];
  if (nameNumber) notes.push(`The name vibration reduces to ${nameNumber}, suggesting an additional layer of identity and expression.`);
  if (planes.length) notes.push(...planes);
  else notes.push('No full Lo Shu plane is complete; strengthen the central 5 (Mercury) through disciplined routine and clear communication.');

  return {
    validDate,
    mulank,
    bhagyank,
    kua,
    counts,
    planes,
    nameNumber,
    notes,
    planets: PLANETS,
    gridOrder: [
      { number: 4, planet: 'Rahu · Wood' },
      { number: 9, planet: 'Mars · Fire' },
      { number: 2, planet: 'Moon · Earth' },
      { number: 3, planet: 'Jupiter · Wood' },
      { number: 5, planet: 'Mercury · Balance' },
      { number: 7, planet: 'Ketu · Metal' },
      { number: 8, planet: 'Saturn · Earth' },
      { number: 1, planet: 'Sun · Water' },
      { number: 6, planet: 'Venus · Metal' }
    ]
  };
}

export function buildNumerologyNote({ name, dob, gender = 'male' }) {
  const result = computeNumerology({ name, dob, gender });
  return [
    `Personal Numerology Note for ${name || 'the seeker'}`,
    `Date of birth: ${dob || 'not provided'}`,
    '',
    ...result.notes,
    '',
    'Practical focus: use these insights as a reflective framework for decisions, habits and environment. Numerology is symbolic and does not replace professional medical, legal or financial advice.'
  ].join('\n');
}