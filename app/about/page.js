import AboutExperience from '@/components/AboutExperience';
import { pageMeta } from '@/lib/data';

export const metadata = pageMeta.about;

export default function AboutPage() {
  return <AboutExperience />;
}
