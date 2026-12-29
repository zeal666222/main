import ServicePageExperience from '@/components/ServicePageExperience';
import { servicePages, serviceMetadata } from '@/lib/data';

export const metadata = serviceMetadata('marriage-kundli');

export default function marriageKundliPage() {
  return <ServicePageExperience page={servicePages['marriage-kundli']} slug="marriage-kundli" />;
}
