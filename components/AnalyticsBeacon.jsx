'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { trackActivity } from '@/lib/activity';

export default function AnalyticsBeacon() {
  const pathname = usePathname();
  const lastPath = useRef(null);

  useEffect(() => {
    if (!pathname || pathname === lastPath.current) return;
    lastPath.current = pathname;
    // Exclude admin traffic so the owner's own browsing does not skew reports.
    if (pathname.startsWith('/admin')) return;
    trackActivity('page_view', { path: pathname });
  }, [pathname]);

  return null;
}
