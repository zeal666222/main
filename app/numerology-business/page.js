import ServicePageExperience from '@/components/ServicePageExperience';
import { servicePages, serviceMetadata } from '@/lib/data';

export const metadata = serviceMetadata('numerology-business');

export default function numerologyBusinessPage() {
  return <ServicePageExperience page={servicePages['numerology-business']} slug="numerology-business" />;
}
