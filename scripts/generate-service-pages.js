const fs = require('fs');
const path = require('path');

const slugs = [
  'pending-karma',
  'full-consultation',
  'astrology-individual',
  'astrology-business',
  'numerology-personal',
  'numerology-business',
  'marriage-kundli',
  'career-wealth',
  'muhurat',
  'birth-time-rectification',
  'vastu-energy'
];

for (const slug of slugs) {
  const dir = path.join(process.cwd(), 'app', slug);
  fs.mkdirSync(dir, { recursive: true });
  const component = slug
    .split('-')
    .map((part, index) => (index === 0 ? part : part[0].toUpperCase() + part.slice(1)))
    .join('');
  const content = `import ServicePageExperience from '@/components/ServicePageExperience';
import { servicePages, serviceMetadata } from '@/lib/data';

export const metadata = serviceMetadata('${slug}');

export default function ${component}Page() {
  return <ServicePageExperience page={servicePages['${slug}']} slug="${slug}" />;
}
`;
  fs.writeFileSync(path.join(dir, 'page.js'), content);
}

console.log(`Created ${slugs.length} service pages`);