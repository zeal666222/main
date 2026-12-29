import ServicePageExperience from '@/components/ServicePageExperience';
import { servicePages, serviceMetadata } from '@/lib/data';

export const metadata = serviceMetadata('vastu-energy');

export default function vastuEnergyPage() {
  return <ServicePageExperience page={servicePages['vastu-energy']} slug="vastu-energy" />;
}
