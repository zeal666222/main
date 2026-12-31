// Dedicated WebP visuals for every service and service page.
// Each image was chosen to match the exact chart / ritual / consultation shown.
export const serviceImages = {
  'full-consultation': {
    src: '/images/services/full-consultation.webp',
    alt: 'Astro Neelabh Shivam Ji reviewing a complete Vedic birth chart during a holistic consultation'
  },
  'past-life-karma': {
    src: '/images/services/pending-karma.webp',
    alt: 'Rudraksha mala, palm-leaf manuscripts and a karmic Rahu-Ketu chart on a research desk'
  },
  'marriage-kundli': {
    src: '/images/services/marriage-kundli.webp',
    alt: 'Couple reviewing Marriage and Kundali Matching charts with an astrologer'
  },
  'career-wealth': {
    src: '/images/services/career-wealth.webp',
    alt: 'Career and Wealth Timing Dasamsa chart with dasha timeline on a study desk'
  },
  'business-astrology': {
    src: '/images/services/astrology-business.webp',
    alt: 'Founders analysing a business natal and transit chart in a consultation'
  },
  'personal-numerology': {
    src: '/images/services/numerology-personal.webp',
    alt: 'Personal Name and Lo Shu Numerology worksheet with Mulank and Bhagyank calculations'
  },
  'business-numerology': {
    src: '/images/services/numerology-business.webp',
    alt: 'Business and Brand Numerology worksheet with brand vibration and logo guidelines'
  },
  'birth-time-rectification': {
    src: '/images/services/birth-time-rectification.webp',
    alt: 'Birth Time Rectification timeline with D9 and D60 divisional charts'
  },
  'vastu-muhurat': {
    src: '/images/services/vastu-muhurat.webp',
    alt: 'Brass compass aligned over a house blueprint for Vastu and Muhurat evaluation'
  },
  'dasha-analysis': {
    src: '/images/services/dasha-analysis.webp',
    alt: 'Dasha Transition Analysis showing Vimshottari Mahadasha timing windows'
  },
  prashna: {
    src: '/images/services/prashna.webp',
    alt: 'Cowrie shell over a North Indian Kundali for Prashna query analysis'
  },
  'health-remedies': {
    src: '/images/services/health-remedies.webp',
    alt: 'Health and Vedic Remedies chart with rudraksha, tulsi and brass diya'
  }
};

export const servicePageImages = {
  'full-consultation': serviceImages['full-consultation'],
  'pending-karma': serviceImages['past-life-karma'],
  'marriage-kundli': serviceImages['marriage-kundli'],
  'career-wealth': serviceImages['career-wealth'],
  'astrology-business': serviceImages['business-astrology'],
  'numerology-personal': serviceImages['personal-numerology'],
  'numerology-business': serviceImages['business-numerology'],
  'birth-time-rectification': serviceImages['birth-time-rectification'],
  'vastu-energy': serviceImages['vastu-muhurat'],
  muhurat: serviceImages['vastu-muhurat'],
  'astrology-individual': {
    src: '/images/services/individual-consultation.webp',
    alt: 'One-to-one Vedic astrology consultation reviewing an individual birth chart'
  }
};

export function getServiceImage(serviceId, fallbackSlug) {
  return (
    serviceImages[serviceId] ||
    (fallbackSlug ? servicePageImages[fallbackSlug] : null) ||
    serviceImages['full-consultation']
  );
}

export function getServicePageImage(slug) {
  return servicePageImages[slug] || serviceImages['full-consultation'];
}
