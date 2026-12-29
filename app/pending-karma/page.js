import ServicePageExperience from '@/components/ServicePageExperience';
import { servicePages, serviceMetadata } from '@/lib/data';

export const metadata = serviceMetadata('pending-karma');

export default function pendingKarmaPage() {
  return <ServicePageExperience page={servicePages['pending-karma']} slug="pending-karma" />;
}
