import AdminExperience from '@/components/AdminExperience';
import { pageMeta } from '@/lib/data';

export const metadata = pageMeta.admin;

export default function AdminPage() {
  return <AdminExperience />;
}