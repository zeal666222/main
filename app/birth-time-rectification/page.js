import ServicePageExperience from '@/components/ServicePageExperience';
import { servicePages, serviceMetadata } from '@/lib/data';

export const metadata = serviceMetadata('birth-time-rectification');

export default function birthTimeRectificationPage() {
  return <ServicePageExperience page={servicePages['birth-time-rectification']} slug="birth-time-rectification" />;
}
