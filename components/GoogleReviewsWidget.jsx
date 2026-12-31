'use client';

import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';

const APP_CLASS = 'elfsight-app-662bb726-5c76-48d3-9f9a-da676ae652d2';

// Live Google Business Profile reviews via Elfsight. Auto-pulls the real 97 GBP reviews
// in real time; the widget container grows automatically with its embedded iframe.
export default function GoogleReviewsWidget({ minHeight = 620 }) {
  const hostRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (host.querySelector('iframe')) {
      setLoaded(true);
      return;
    }
    const observer = new MutationObserver(() => {
      if (host.querySelector('iframe')) {
        setLoaded(true);
        observer.disconnect();
      }
    });
    observer.observe(host, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="gbp-reviews-wrap">
      <div ref={hostRef} className="gbp-reviews-host" style={{ minHeight: `${minHeight}px` }}>
        <Script src="https://static.elfsight.com/platform/platform.js" strategy="afterInteractive" />
        <div className={APP_CLASS} data-elfsight-app-lazy="" />
      </div>
      {!loaded && (
        <p className="gbp-reviews-loading tiny muted center">Fetching live Google reviews…</p>
      )}
    </div>
  );
}
