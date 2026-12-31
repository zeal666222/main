import { serviceImages, servicePageImages } from './service-images';

export const whatsappPhone = '918736066349';
export const contactEmail = 'karmicascension@neelabhshivam.com';
export const adminEmail = 'ceo@zealer.co.in';

export const servicesSeed = [
  {
    id: 'full-consultation',
    title: 'Full Consultation (Holistic)',
    category: 'individual',
    discipline: 'astrology',
    shortDesc: 'Complete behavioural, lineage, karma, marriage and career synthesis.',
    image: serviceImages['full-consultation'],
    priceInr: 2001,
    priceUsd: 99,
    durationMins: 60,
    pageSlug: 'full-consultation',
    isFeatured: true,
    sortOrder: 1
  },
  {
    id: 'past-life-karma',
    title: 'Past Life & Pending Karma Reading',
    category: 'individual',
    discipline: 'astrology',
    shortDesc: 'Rahu-Ketu axis, Atmakaraka, prarabdha and sanjita karma with fear-free remedies.',
    image: serviceImages['past-life-karma'],
    priceInr: 1501,
    priceUsd: 79,
    durationMins: 45,
    pageSlug: 'pending-karma',
    isFeatured: true,
    sortOrder: 2
  },
  {
    id: 'marriage-kundli',
    title: 'Marriage & Kundli Matching',
    category: 'individual',
    discipline: 'astrology',
    shortDesc: 'Ashtakoot, Navamsa (D9), Manglik nuance and marriage timing.',
    image: serviceImages['marriage-kundli'],
    priceInr: 1101,
    priceUsd: 59,
    durationMins: 30,
    pageSlug: 'marriage-kundli',
    isFeatured: true,
    sortOrder: 3
  },
  {
    id: 'career-wealth',
    title: 'Career & Wealth Timing',
    category: 'individual',
    discipline: 'astrology',
    shortDesc: 'Dasamsa, D10, 2nd/11th houses and foreign settlement yogas.',
    image: serviceImages['career-wealth'],
    priceInr: 1101,
    priceUsd: 59,
    durationMins: 30,
    pageSlug: 'career-wealth',
    isFeatured: false,
    sortOrder: 4
  },
  {
    id: 'business-astrology',
    title: 'Business & Founder Astrology',
    category: 'business',
    discipline: 'astrology',
    shortDesc: 'Founder decision matrix, partner synastry, D10 and launch timing.',
    image: serviceImages['business-astrology'],
    priceInr: 1899,
    priceUsd: 126,
    durationMins: 45,
    pageSlug: 'astrology-business',
    isFeatured: true,
    sortOrder: 5
  },
  {
    id: 'personal-numerology',
    title: 'Personal Name & Lo Shu Numerology',
    category: 'individual',
    discipline: 'numerology',
    shortDesc: 'Mulank, Bhagyank, Lo Shu planes, name spelling and lucky numbers.',
    image: serviceImages['personal-numerology'],
    priceInr: 1539,
    priceUsd: 79,
    durationMins: 30,
    pageSlug: 'numerology-personal',
    isFeatured: false,
    sortOrder: 6
  },
  {
    id: 'business-numerology',
    title: 'Business & Brand Numerology',
    category: 'business',
    discipline: 'numerology',
    shortDesc: 'Brand vibration, incorporation date, bank/mobile digits and logo colour.',
    image: serviceImages['business-numerology'],
    priceInr: 5400,
    priceUsd: 297,
    durationMins: 60,
    pageSlug: 'numerology-business',
    isFeatured: false,
    sortOrder: 7
  },
  {
    id: 'birth-time-rectification',
    title: 'Birth Time Rectification (BTR)',
    category: 'individual',
    discipline: 'astrology',
    shortDesc: 'Life-event calibration, D9/D60 vargas and Prashna for uncertain birth times.',
    image: serviceImages['birth-time-rectification'],
    priceInr: 901,
    priceUsd: 49,
    durationMins: 30,
    pageSlug: 'birth-time-rectification',
    isFeatured: false,
    sortOrder: 8
  },
  {
    id: 'vastu-muhurat',
    title: 'Vastu & Muhurat Alignment',
    category: 'business',
    discipline: 'vastu',
    shortDesc: '16-zone energy audit plus city-adjusted muhurat for launches or griha pravesh.',
    image: serviceImages['vastu-muhurat'],
    priceInr: 1899,
    priceUsd: 99,
    durationMins: 30,
    pageSlug: 'vastu-energy',
    isFeatured: false,
    sortOrder: 9
  },
  {
    id: 'dasha-analysis',
    title: 'Dasha Transition Analysis',
    category: 'individual',
    discipline: 'astrology',
    shortDesc: 'Focused Mahadasha/Antardasha forecast and practical timing windows.',
    image: serviceImages['dasha-analysis'],
    priceInr: 601,
    priceUsd: 35,
    durationMins: 20,
    pageSlug: 'astrology-individual',
    isFeatured: false,
    sortOrder: 10
  },
  {
    id: 'prashna',
    title: 'Prashna Consultation (No Birth Time)',
    category: 'individual',
    discipline: 'astrology',
    shortDesc: 'Up to two focused questions answered through horary Prashna.',
    image: serviceImages.prashna,
    priceInr: 651,
    priceUsd: 39,
    durationMins: 30,
    pageSlug: 'astrology-individual',
    isFeatured: false,
    sortOrder: 11
  },
  {
    id: 'health-remedies',
    title: 'Health & Vedic Remedies',
    category: 'individual',
    discipline: 'both',
    shortDesc: '6th/8th house review with grounded lifestyle, mantra and charitable remedies.',
    image: serviceImages['health-remedies'],
    priceInr: 501,
    priceUsd: 35,
    durationMins: 30,
    pageSlug: 'astrology-individual',
    isFeatured: false,
    sortOrder: 12
  }
];

export const gallerySeed = [
  {
    id: 'gallery-1',
    title: 'Prayagraj Sangam Sanctuary Portrait',
    caption: 'Morning Panchang and dasha chart preparation in Prayagraj.',
    url: '/images/services/full-consultation.webp',
    alt: 'Astro Neelabh Shivam Ji reviewing a Vedic birth chart at his desk'
  },
  {
    id: 'gallery-2',
    title: 'Lunar Astro Published Research Desk',
    caption: 'Author of Rahu vs Ketu - Amrit of Life (Vol. 2, 2023).',
    url: '/images/hero-neelabh.webp',
    alt: 'Astro Neelabh Shivam Ji at a research desk'
  },
  {
    id: 'gallery-3',
    title: 'Global NRI Video Consultation Studio',
    caption: 'Evening IST and international timezone sessions.',
    url: '/images/services/individual-consultation.webp',
    alt: 'Astro Neelabh Shivam Ji in a one-to-one consultation'
  },
  {
    id: 'gallery-4',
    title: 'Navagraha and Yantra Sacred Alignment',
    caption: 'Traditional invocation and remedial notes.',
    url: '/images/services/prashna.webp',
    alt: 'Traditional Prashna chart and sacred alignment'
  }
];

export const contentSeed = {
  brand_name: 'Karmic Ascension',
  brand_tagline: 'Vedic Astrology™ · Astro Neelabh Shivam Ji',
  logo_url: '/images/logo.webp',
  hero_title: 'Decode Your Pending Karma with Analytical Vedic Precision',
  hero_subtitle:
    "Rooted in Prayagraj, Astro Neelabh Shivam Ji blends formal Guru-Parampara Jyotish (since 2019), independent research (since 2009), and analytical clarity to deliver fear-free, practical remedies for India and global NRI families.",
  hero_image_url: '/images/hero-neelabh.webp',
  about_bio:
    'Astro Neelabh Shivam Ji is a Vedic Astrology Researcher & Practitioner whose study of Vedic Astrology began in 2009 during graduation, deepened under formal Guru-Parampara mentorship in 2019, and earned publication in Lunar Astro Magazine (Vol. 2, 2023). His signature methodology, Karmic Ascension, identifies prarabdha and sanjita karmic blockages without superstition.',
  about_image_url: '/images/hero-neelabh.webp',
  lineage_image_url: '/images/hero-neelabh.webp',
  concierge_avatar_url: '/images/ananya.png',
  whatsapp_number: '+91-8736066349',
  contact_email: contactEmail,
  admin_email: adminEmail,
  consultation_hours: '07:00 pm - 09:30 pm IST (by appointment)',
  instagram_url: 'https://instagram.com/karmic_ascension_vedic_astro',
  youtube_url: 'https://youtube.com/@karmicascension',
  facebook_url: 'https://facebook.com/karmicascension',
  astrosage_url: 'https://varta.astrosage.com/astrologer/neelabhastro3454',
  gallery: JSON.stringify(gallerySeed),
  service_images: JSON.stringify({ ...servicePageImages, ...serviceImages }),
  service_page_content: '{}'
};

export const servicePages = {
  'pending-karma': {
    eyebrow: 'Soul-Level Vedic Diagnostics',
    title: 'Pending Karma & Past-Life Reading',
    intro:
      'Every repeating challenge in career, relationships or inner peace carries a signature of prarabdha and sanjita karma. In this 45-minute deep reading, Astro Neelabh Shivam Ji maps the Rahu-Ketu nodal axis, retrograde planets, Atmakaraka in Navamsa, and the 6th, 8th and 12th-house imprints, then offers practical, fear-free remedies.',
    priceServiceId: 'past-life-karma',
    highlights: [
      'Rahu-Ketu axis: unfulfilled earthly desire versus mastered detachment',
      'Atmakaraka and D60: the core soul lesson carried forward',
      'Retrograde planets and divisional-chart stress points',
      'Practical daan, mantra, conduct and daily-shift remedies',
      'A written summary and a follow-up WhatsApp clarification window'
    ],
    includes: [
      '45-minute one-to-one video or voice consultation',
      'Birth chart, Navamsa and dashas reviewed for the karma theme',
      'Plain-language interpretation with no fear-based predictions',
      'Remedy plan with timing, frequency and verification',
      'Post-session summary email/WhatsApp'
    ],
    process: [
      'Submit birth details and the recurring pattern you want examined.',
      'Astro Neelabh Shivam Ji calibrates the chart and studies the karma signature.',
      'Attend the live session and receive the remedy plan.',
      'Review the summary and message the team for clarification.'
    ],
    faq: [
      {
        q: 'Do I need past-life memories?',
        a: 'No. The reading works from the chart, life events and the patterns you bring. Past-life references are symbolic and interpretive, not a requirement.'
      },
      {
        q: 'Is this a prediction of death or illness?',
        a: 'No. The focus is on recurring obstacles, soul lessons and practical remedies. It is not a medical or death prognostication.'
      },
      {
        q: 'Can I do this from outside India?',
        a: 'Yes. Sessions run online in IST or a mutually agreed international slot, with timing converted to your timezone.'
      }
    ],
    note: 'This reading is interpretive spiritual guidance. It does not replace medical, legal or financial advice.'
  },
  'full-consultation': {
    eyebrow: 'Complete Holistic Synthesis',
    title: 'Full Holistic Consultation',
    intro:
      'A one-hour, comprehensive reading of behavioural tendencies, family lineage, past-life imprints, married and professional life. This is the flagship session for clients who want one coherent reading rather than isolated answers.',
    priceServiceId: 'full-consultation',
    highlights: [
      'Lagna, Moon, Navamsa and dashas in a single synthesis',
      'Family lineage and relational patterns',
      'Career, wealth, marriage and health-adjacent stress points',
      'Practical remedies and a 12-month timing overview',
      'Priority follow-up clarifications within 7 days'
    ],
    includes: [
      '60-minute live consultation (video or voice)',
      'Full chart review and written summary',
      'Remedy and practice plan',
      'WhatsApp/email follow-up clarifications',
      'Optional second-look review of one theme'
    ],
    process: [
      'Share your birth details and the top three questions you want answered.',
      'Receive the pre-session note and any form of preparation.',
      'Attend the one-hour session and receive the synthesis.',
      'Use the follow-up window for clarifications.'
    ],
    faq: [
      {
        q: 'How is this different from a 30-minute reading?',
        a: 'The full consultation integrates multiple life areas and dashas instead of focusing on one question, and includes a written summary and follow-up window.'
      },
      {
        q: 'Can I bring family members?',
        a: 'Yes, for a family consultation please note the additional participants when booking so the session plan can accommodate them.'
      },
      {
        q: 'What do I need to prepare?',
        a: 'Birth date, time (if known), place, and a short note on the top three questions. Exact birth time is helpful but not always mandatory.'
      }
    ],
    note: 'Interpretive spiritual guidance; it does not replace licensed medical, legal or financial advice.'
  },
  'astrology-individual': {
    eyebrow: 'Parashari, Jaimini & KP Synthesis',
    title: 'Individual Vedic Astrology',
    intro:
      'A complete individual hub covering D1, D9, D10, Vimshottari Dasha, KP, Nadi and Jaimini integration, Ishta Devata guidance, and gemstone/mantra remedies. Use this page to choose a focused dasha check, Prashna session, or health-and-remedies consultation.',
    priceServiceId: 'full-consultation',
    highlights: [
      'D1 lagna and planetary strengths, D9 marriage/ fortune, D10 career',
      'Vimshottari Mahadasha/Antardasha timing',
      'KP sub-lord precision, Nadi and Jaimini karakas',
      'Ishta Devata, mantra and gemstone guidance',
      'Focused 20-minute Dasha Transition or 30-minute Prashna options'
    ],
    includes: [
      'Choice of full, focused or Prashna consultation',
      'Chart review in the chosen technique set',
      'Timing windows and practical remedies',
      'Written summary and follow-up clarification'
    ],
    process: [
      'Select the depth that matches your question: full chart, dasha transition, or Prashna.',
      'Share birth details and the specific timing or topic.',
      'Attend the session and receive the plan.',
      'Use the follow-up window for clarifications.'
    ],
    faq: [
      {
        q: 'Which option should I choose?',
        a: 'Choose the full consultation for a broad synthesis, Dasha Transition for a specific 20-minute timing question, or Prashna when your birth time is unavailable.'
      },
      {
        q: 'Do you recommend gemstones?',
        a: 'Only after a chart-based assessment, with caveats about safety, affordability and alternative mantra/conduct remedies.'
      },
      {
        q: 'Is birth time mandatory?',
        a: 'For a full chart it is important. If it is uncertain, consider Birth Time Rectification or a Prashna consultation.'
      }
    ],
    note: 'Technique references are classical and interpretive. Remedies are complementary, not a substitute for medical care.'
  },
  'astrology-business': {
    eyebrow: 'For Founders, Entrepreneurs & Executives',
    title: 'Business & Founder Astrology',
    intro:
      "Business astrology reads the founder's natal chart because an enterprise mirrors the person steering it. This session helps with job-versus-venture decisions, co-founder synastry, expansion, hiring, capital borrowing and launch timing.",
    priceServiceId: 'business-astrology',
    highlights: [
      '10th house (work), 7th (clients/partners), 11th (profit), 2nd (retained cash)',
      '6th house for staff, loans and rivals; D10 and dashas for timing',
      'Co-founder/partner chart comparison and overlapping hard dashas',
      'New company launch package: name, bank/PIN digits and opening muhurat',
      'Explicit disclaimer: astrological timing complements, never replaces, financial due diligence'
    ],
    includes: [
      '45-minute founder or business reading',
      'Chart review with the decision matrix explained',
      'Partner/company synastry where relevant',
      'Timing windows and practical action plan',
      'Written follow-up summary'
    ],
    process: [
      'Share the decision, business stage and relevant partner/company details.',
      'Review the chart and the decision matrix in the session.',
      'Receive timing and action guidance, including due-diligence boundaries.',
      'Use the follow-up window for clarifications.'
    ],
    faq: [
      {
        q: 'Can you replace a financial advisor?',
        a: 'No. Astrological timing is a reflective input. It never replaces due diligence, accounting, legal or investment advice.'
      },
      {
        q: 'Do I need a company name and bank digits?',
        a: 'For a launch package, yes. For an existing-business reading, the business stage and current decision are enough to begin.'
      },
      {
        q: "Can you read a co-founder's chart?",
        a: "Yes, with both partners' consent. The session covers 7th-house alignment, Moon compatibility and overlapping dashas."
      }
    ],
    note: 'Business decisions should always be validated with qualified professional advice.'
  },
  'numerology-personal': {
    eyebrow: 'Chaldean, Vedic & Lo Shu Synthesis',
    title: 'Personal Numerology Consultation',
    intro:
      'Your birth date sets your Mulank and Bhagyank, while your everyday name shapes the vibration you project. This consultation audits name spelling, Lo Shu Grid planes, mobile digits and five-year personal cycles, and includes career, colours, gems, cities and auspicious dates.',
    priceServiceId: 'personal-numerology',
    highlights: [
      'Present-name analysis and spelling correction',
      'Destiny and personality numbers, 5-year projection',
      'Career/business choice, lucky colours, numbers, gems and cities',
      'Auspicious and inauspicious dates for personal milestones',
      'Free Lo Shu and Mulank/Bhagyank preview on the tools page'
    ],
    includes: [
      '30-minute consultation or a recorded/written session',
      'Name, date-of-birth and Lo Shu analysis',
      'Personalized numerology note',
      'Practical recommendations and follow-up clarification'
    ],
    process: [
      'Enter your full name and date of birth in the free tool or booking form.',
      'Choose the consultation and share any name/spelling context.',
      'Attend or receive the written numerology note.',
      'Use the follow-up window for adjustments.'
    ],
    faq: [
      {
        q: 'Can you change my name?',
        a: 'The consultation explores spelling and usage options; legal name changes require the appropriate authority and are outside the reading.'
      },
      {
        q: 'Is the free Lo Shu tool enough?',
        a: 'The free tool gives the grid and core numbers. The consultation adds name vibration, life-cycle interpretation and practical recommendations.'
      },
      {
        q: 'Does numerology replace astrology?',
        a: 'No. It is a complementary system; many clients use both in a full consultation.'
      }
    ],
    note: 'Numerology is a symbolic and reflective system. It does not replace professional advice.'
  },
  'numerology-business': {
    eyebrow: 'Brand Identity & Commercial Vibration',
    title: 'Business & Brand Numerology',
    intro:
      'Designed for startups, LLPs, clinics and established companies. This package evaluates the owner/partner date of birth, incorporation date, brand name and spelling vibration, bank/mobile harmonization, and logo/colour guidance.',
    priceServiceId: 'business-numerology',
    highlights: [
      'Owner/partner DOB alignment and incorporation-date evaluation',
      'Brand name and spelling vibration, with name options where useful',
      'Bank account and mobile number harmonization',
      'Logo, colour and stationery guidance',
      'Company launch muhurat coordination with the Vastu/Muhurat service'
    ],
    includes: [
      '60-minute business numerology session or detailed written note',
      'Company/brand data review',
      'Name and colour recommendations',
      'Practical next-step checklist',
      'Follow-up clarification'
    ],
    process: [
      'Share company/brand details and the incorporation/launch date.',
      'Review the numbers, brand vibration and practical harmonies.',
      'Receive recommendations and any name/colour options.',
      'Coordinate timing with the muhurat service if needed.'
    ],
    faq: [
      {
        q: 'How many name options do you provide?',
        a: "The business package includes up to ten harmonious options aligned with the founder's chart and brand brief, where appropriate."
      },
      {
        q: 'Can you evaluate an existing bank account?',
        a: 'Yes, the consultation can review the number pattern for symbolic harmony; it cannot change accounts or banking outcomes.'
      },
      {
        q: 'Is this legally binding?',
        a: 'No. Brand and numerology recommendations are advisory; legal registration and compliance remain separate.'
      }
    ],
    note: 'Numerology is advisory and symbolic; it does not replace legal, financial or accounting advice.'
  },
  'marriage-kundli': {
    eyebrow: 'Beyond Surface Guna Milan',
    title: 'Marriage, Compatibility & Kundli Matching',
    intro:
      'True compatibility extends beyond a 36-point Ashtakoota score. This reading evaluates Navamsa (D9), the 7th house and Venus/Jupiter dignity, Manglik/Karmic synastry, marriage timing, and post-marriage harmony remedies.',
    priceServiceId: 'marriage-kundli',
    highlights: [
      'Ashtakoot and Navamsa (D9) matching',
      'Manglik/Karmic synastry and cancellation analysis',
      '7th house, Venus/Jupiter dignity and relationship patterns',
      'Marriage timing and muhurat coordination',
      'Post-marriage harmony remedies and practical guidance'
    ],
    includes: [
      '30-minute matching consultation',
      'Both birth charts and Ashtakoot/D9 review',
      'Compatibility summary and timing notes',
      'Harmony remedies and follow-up clarification'
    ],
    process: [
      "Share both partners' birth details and the specific question.",
      'Review the match, doshas and timing in the session.',
      'Receive the compatibility summary and remedies.',
      'Coordinate muhurat or follow-up if needed.'
    ],
    faq: [
      {
        q: 'Is a high Ashtakoot score the only factor?',
        a: 'No. D9, 7th house, planetary dignity, doshas and timing all matter; the score is one lens.'
      },
      {
        q: 'Can you match without Manglik?',
        a: 'Yes. Manglik is one factor; the reading includes the full compatibility picture and any cancellation logic.'
      },
      {
        q: 'Can this help with a second marriage or remarriage?',
        a: 'Yes. The same framework can be applied with the appropriate context and sensitivity.'
      }
    ],
    note: 'Relationship decisions are personal and should also consider values, consent, and professional counselling where needed.'
  },
  'career-wealth': {
    eyebrow: 'Dasamsa (D10) & Dhan Yoga Mapping',
    title: 'Career, Profession & Wealth Timing',
    intro:
      'Clarify whether your chart supports corporate leadership, civil services, technology, advisory or independent entrepreneurship. This reading maps the 2nd (retained cash), 6th (service), 10th (karma) and 11th (gains) houses plus foreign settlement yogas and financial stability periods.',
    priceServiceId: 'career-wealth',
    highlights: [
      'Job versus business decision matrix',
      'Promotion/switch windows and foreign settlement yogas',
      '2nd/6th/10th/11th house review',
      'Financial stability periods and risk timing',
      'Practical career and wealth action plan'
    ],
    includes: [
      '30-minute career/wealth consultation',
      'Chart review with the relevant houses and dashas',
      'Timing windows and decision framework',
      'Written summary and follow-up clarification'
    ],
    process: [
      'Share your career stage, options and the decision you face.',
      'Review the chart, houses and timing in the session.',
      'Receive the decision matrix and action plan.',
      'Use the follow-up window for clarification.'
    ],
    faq: [
      {
        q: 'Can you guarantee a promotion?',
        a: 'No. The reading identifies timing themes and predispositions; outcomes depend on actions, market conditions and other factors.'
      },
      {
        q: 'Does this cover foreign settlement?',
        a: 'Yes, foreign settlement yogas and relocation timing are included where relevant.'
      },
      {
        q: 'Can I combine this with business astrology?',
        a: 'Yes. For founder/company decisions, the Business & Founder Astrology service is the better fit.'
      }
    ],
    note: 'Career and financial decisions should be validated with qualified professional advice.'
  },
  'muhurat': {
    eyebrow: 'Electional Jyotish Adjusted to Your City',
    title: 'Muhurat Selection & Auspicious Date Check',
    intro:
      'Choose precise dates and local-timezone windows for company incorporation, Griha Pravesh, marriage, property registry, vehicle purchase or overseas launches. Two options: verify up to three proposed dates in writing, or select a full muhurat window.',
    priceServiceId: 'vastu-muhurat',
    highlights: [
      'Date check for up to three user-proposed dates',
      'Full muhurat selection for marriage, griha pravesh, incorporation, launch',
      'City/longitude/timezone-adjusted windows (IST, GMT/BST, EST/PST, GST, SGT)',
      'Traditional durbar/panchang checks with practical explanations',
      'Written summary and confirmation guidance'
    ],
    includes: [
      '30-45 minute muhurat consultation or written date-check',
      'Date inputs and city/timezone details',
      'Panchang/muhurta reasoning',
      'Written summary and follow-up clarification'
    ],
    process: [
      'Share the event, city/timezone and up to three proposed dates.',
      'Review the dates or generate the selection in the session.',
      'Receive the window and reasoning.',
      'Confirm with the relevant authority/pandit where required.'
    ],
    faq: [
      {
        q: 'Can you verify dates I already have?',
        a: 'Yes. The date-check option reviews up to three proposed dates in writing.'
      },
      {
        q: 'Do you work for overseas clients?',
        a: "Yes. Muhurat is calculated for the client's city/longitude and timezone, with the window explained in local time."
      },
      {
        q: 'Is muhurat a guarantee of success?',
        a: 'No. It is an electional ritual timing tool; outcomes depend on many factors and diligent action.'
      }
    ],
    note: 'Muhurat is a traditional timing tool. It does not replace legal, regulatory or professional advice.'
  },
  'birth-time-rectification': {
    eyebrow: 'Life-Event Calibration & Prashna',
    title: 'Birth Time Rectification (BTR) & Prashna',
    intro:
      'For clients unsure of the exact birth time, BTR uses life-event calibration and Prashna (horary) chart analysis. It is for cases where the recorded time is approximate or missing, not a substitute for a reliable birth certificate.',
    priceServiceId: 'birth-time-rectification',
    highlights: [
      'Life-event calibration using documented milestones',
      'D9/D60 varga and divisional consistency checks',
      'Prashna/horary analysis for focused questions',
      'Reconciliation of approximate times and a confidence note',
      'Follow-up chart correction if needed'
    ],
    includes: [
      '30-minute BTR or Prashna consultation',
      'Life-event questionnaire and chart review',
      'Rectified/probable time range and confidence explanation',
      'Written summary and follow-up clarification'
    ],
    process: [
      'Share what is known about the birth time and key life events.',
      'Complete the calibration details before or during the session.',
      'Receive the probable time/approach and confidence note.',
      'Use the follow-up window for further calibration.'
    ],
    faq: [
      {
        q: 'Can BTR determine the exact birth time?',
        a: 'It can narrow a probable range or refine a recorded time with life-event evidence; it is not a forensic certainty.'
      },
      {
        q: 'What if I have no birth certificate?',
        a: 'The consultation can proceed with available details, but a reliable birth record is always preferable.'
      },
      {
        q: 'Is Prashna useful without birth details?',
        a: 'Yes. Prashna/horary can address focused questions when birth data is unavailable or unreliable.'
      }
    ],
    note: 'Rectification is an interpretive technique. It should not be used for legal, medical or identity decisions.'
  },
  'vastu-energy': {
    eyebrow: 'Directional Energy & Space Harmony',
    title: 'Vastu Shastra & Spatial Energy Alignment',
    intro:
      "Non-demolition, practical Vastu alignment for Indian apartments, independent homes, and international/NRI residences or offices. The assessment combines a 16-zone compass diagnostic with the primary resident/founder's birth chart.",
    priceServiceId: 'vastu-muhurat',
    highlights: [
      'Residential, commercial and industrial energy evaluation',
      '16-zone compass diagnostics and practical corrections',
      "Harmonization with the primary resident/founder's chart",
      'Furniture, colour, entrance, water and lighting guidance',
      'Muhurat coordination for griha pravesh or launch'
    ],
    includes: [
      '30-45 minute Vastu/space consultation or site review',
      'Space details, floor plan or photos and primary chart data',
      '16-zone assessment and correction priorities',
      'Non-demolition recommendations and muhurat coordination',
      'Written summary and follow-up clarification'
    ],
    process: [
      'Share the space details, plan/photos and primary birth data.',
      'Review the zones and chart relationship in the session.',
      'Receive prioritized, practical corrections.',
      'Use the follow-up window for clarifications.'
    ],
    faq: [
      {
        q: 'Do you recommend demolition?',
        a: 'No. The approach favors non-demolition, practical adjustments and where appropriate professional structural guidance.'
      },
      {
        q: 'Can you assess an office or industrial space?',
        a: 'Yes. Residential, commercial and industrial evaluations are included.'
      },
      {
        q: 'Does Vastu replace engineering or structural advice?',
        a: 'No. Structural, safety and legal requirements remain separate professional matters.'
      }
    ],
    note: 'Vastu recommendations are traditional and practical; they do not replace engineering, safety or legal advice.'
  }
};

export function serviceMetadata(slug) {
  const page = servicePages[slug];
  if (!page) return {};
  return {
    title: `${page.title} | Karmic Ascension`,
    description: page.intro
  };
}

export const pageMeta = {
  home: {
    title: 'Karmic Ascension - Vedic Astrology | Astro Neelabh Shivam Ji',
    description:
      'Vedic astrology, pending karma, kundli, business and founder astrology, numerology, muhurat and Vastu from Prayagraj. Online sessions for India and NRI clients.'
  },
  about: {
    title: 'About Astro Neelabh Shivam Ji | Karmic Ascension',
    description:
       'Meet Astro Neelabh Shivam Ji, Vedic Astrology Researcher & Practitioner since 2009, formal Guru-Parampara training since 2019, and Lunar Astro Magazine Vol. 2 (2023) author.'
  },
  gallery: {
    title: 'Astro Neelabh Shivam Ji Gallery | Karmic Ascension',
    description: 'Curated portraits, teaching, consultation and research imagery for Astro Neelabh Shivam Ji, managed through the live CMS.'
  },
  research: {
    title: 'Published Jyotish Research | Lunar Astro Vol. 2',
    description:
      `Read Astro Neelabh Shivam Ji's "Rahu and Ketu, Desires and Amrit" (Lunar Astro Vol. 2, 2023) and the 2027 monograph "Karmic Threshold 2027".`
  },
  'tools-numerology': {
    title: 'Free Lo Shu & Numerology Calculator | Karmic Ascension',
    description:
      'Interactive 3x3 Lo Shu grid, Mulank, Bhagyank and Kua number calculator with a gated personalized AI numerology note.'
  },
  'tools-horoscope': {
    title: 'Daily Vedic Rashi & Transit Insights | Karmic Ascension',
    description:
      'Daily Vedic rashi insights, planetary transit notes and 12-rashi cards for India and international clients.'
  },
  'packages-pricing': {
    title: 'Packages & Pricing - INR & USD | Karmic Ascension',
    description:
      'Compare individual, business, numerology and muhurat packages in Indian rupees and US dollars, with direct booking links.'
  },
  reviews: {
    title: '97 Real Google Reviews | Karmic Ascension',
    description:
      'Read 97 verified Google Business Profile reviews for Astro Neelabh Shivam Ji in Prayagraj, fetched live from Google.'
  },
  'book-consultation': {
    title: 'Book a Vedic Consultation | Karmic Ascension',
    description:
      'Book a Vedic astrology, numerology, muhurat or Vastu consultation. Save birth details, choose a service, and receive a pre-filled WhatsApp confirmation.'
  },
  dashboard: {
    title: 'Client Portal | Karmic Ascension',
    description:
      'Your private birth vault, saved numerology notes, consultation status and CRM updates.'
  },
  admin: {
    title: 'Admin CRM & CMS | Karmic Ascension',
    description:
      'Admin leads pipeline, activity feed, live site content/photo CMS and services manager.'
  },
  contact: {
    title: 'Contact, Hours & Legal Policies | Karmic Ascension',
    description:
      'Contact Karmic Ascension in Prayagraj, book 07:00-09:30 PM IST sessions, and read privacy, terms and cancellation policies.'
  }
};