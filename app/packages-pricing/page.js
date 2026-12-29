import PackagesPricing from '@/components/PackagesPricing';
import { pageMeta } from '@/lib/data';

export const metadata = pageMeta['packages-pricing'];

export default function PackagesPricingPage() {
  return <PackagesPricing />;
}