import ServicePageExperience from '@/components/ServicePageExperience';
import { servicePages, serviceMetadata } from '@/lib/data';

export const metadata = serviceMetadata('numerology-personal');

export default function numerologyPersonalPage() {
  return <ServicePageExperience page={servicePages['numerology-personal']} slug="numerology-personal" />;
}
