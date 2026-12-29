import ServicePageExperience from '@/components/ServicePageExperience';
import { servicePages, serviceMetadata } from '@/lib/data';

export const metadata = serviceMetadata('astrology-individual');

export default function astrologyIndividualPage() {
  return <ServicePageExperience page={servicePages['astrology-individual']} slug="astrology-individual" />;
}
