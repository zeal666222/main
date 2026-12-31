import AboutExperience from '@/components/AboutExperience';
import { pageMeta } from '@/lib/data';

export const metadata = {
  ...pageMeta.about,
  title: 'About Me | Astro Neelabh Shivam Ji',
  alternates: { canonical: '/about-me' }
};

export default function AboutMePage() {
  return <AboutExperience extended />;
}
