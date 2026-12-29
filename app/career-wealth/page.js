import ServicePageExperience from '@/components/ServicePageExperience';
import { servicePages, serviceMetadata } from '@/lib/data';

export const metadata = serviceMetadata('career-wealth');

export default function careerWealthPage() {
  return <ServicePageExperience page={servicePages['career-wealth']} slug="career-wealth" />;
}
