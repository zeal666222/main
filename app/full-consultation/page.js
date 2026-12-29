import ServicePageExperience from '@/components/ServicePageExperience';
import { servicePages, serviceMetadata } from '@/lib/data';

export const metadata = serviceMetadata('full-consultation');

export default function fullConsultationPage() {
  return <ServicePageExperience page={servicePages['full-consultation']} slug="full-consultation" />;
}
