import DashboardExperience from '@/components/DashboardExperience';
import { pageMeta } from '@/lib/data';

export const metadata = pageMeta.dashboard;

export default function DashboardPage() {
  return <DashboardExperience />;
}