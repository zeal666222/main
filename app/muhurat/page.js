import ServicePageExperience from '@/components/ServicePageExperience';
import { servicePages, serviceMetadata } from '@/lib/data';

export const metadata = serviceMetadata('muhurat');

export default function muhuratPage() {
  return <ServicePageExperience page={servicePages['muhurat']} slug="muhurat" />;
}
