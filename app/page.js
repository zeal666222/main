import HomeExperience from '@/components/HomeExperience';
import { pageMeta } from '@/lib/data';

export const metadata = pageMeta.home;

export default function HomePage() {
  return <HomeExperience />;
}