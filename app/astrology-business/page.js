import ServicePageExperience from '@/components/ServicePageExperience';
import { servicePages, serviceMetadata } from '@/lib/data';

export const metadata = serviceMetadata('astrology-business');

export default function astrologyBusinessPage() {
  return <ServicePageExperience page={servicePages['astrology-business']} slug="astrology-business" />;
}
